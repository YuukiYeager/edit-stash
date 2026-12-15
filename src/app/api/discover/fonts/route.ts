import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface GoogleFontCatalogItem {
  family: string;
  category: string;
  popularity: number;
  weights: string[];
  cssUrl: string;
  pageUrl: string;
}

let cachedFonts: GoogleFontCatalogItem[] | null = null;
let cacheExpiresAt = 0;

const FALLBACK_FONTS: GoogleFontCatalogItem[] = [
  "Syne",
  "Bebas Neue",
  "Anton",
  "Montserrat",
  "Poppins",
  "Oswald",
  "Bangers",
  "Orbitron",
  "Playfair Display",
  "JetBrains Mono",
  "Archivo Black",
  "Press Start 2P",
].map((family, i) => {
  const enc = encodeURIComponent(family).replace(/%20/g, "+");
  return {
    family,
    category: "Display",
    popularity: i + 1,
    weights: ["400", "700"],
    cssUrl: `https://fonts.googleapis.com/css2?family=${enc}:wght@400;700&display=swap`,
    pageUrl: `https://fonts.google.com/specimen/${enc}`,
  };
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const category = (searchParams.get("category") || "All").trim();
  const limit = Math.min(60, Math.max(12, parseInt(searchParams.get("limit") || "24", 10) || 24));
  const offset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);

  let fonts = cachedFonts;
  let source: "live" | "cache" | "fallback" = "cache";

  if (!fonts || Date.now() > cacheExpiresAt) {
    try {
      const res = await fetch("https://fonts.google.com/metadata/fonts", {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(9000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        familyMetadataList?: Array<{
          family: string;
          category?: string;
          popularity?: number;
          fonts?: Record<string, unknown>;
        }>;
      };
      if (Array.isArray(json.familyMetadataList)) {
        fonts = json.familyMetadataList
          .map((item, idx) => {
            const weights = Object.keys(item.fonts || {})
              .filter((k) => /^\d{3}$/.test(k))
              .sort();
            const pickedWeights =
              weights.includes("700") && weights.includes("400")
                ? "400;700"
                : weights.slice(0, 2).join(";");
            const enc = encodeURIComponent(item.family).replace(/%20/g, "+");
            const cssUrl = pickedWeights
              ? `https://fonts.googleapis.com/css2?family=${enc}:wght@${pickedWeights}&display=swap`
              : `https://fonts.googleapis.com/css2?family=${enc}&display=swap`;
            return {
              family: item.family,
              category: item.category || "Sans Serif",
              popularity: item.popularity ?? idx + 1,
              weights: weights.length > 0 ? weights : ["400"],
              cssUrl,
              pageUrl: `https://fonts.google.com/specimen/${enc}`,
            };
          })
          .sort((a, b) => a.popularity - b.popularity);

        cachedFonts = fonts;
        cacheExpiresAt = Date.now() + 60 * 60 * 1000;
        source = "live";
      }
    } catch {
      fonts = cachedFonts || FALLBACK_FONTS;
      source = cachedFonts ? "cache" : "fallback";
    }
  }

  const all = fonts || FALLBACK_FONTS;
  const filtered = all.filter((f) => {
    if (category && category !== "All" && f.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (q && !f.family.toLowerCase().includes(q)) return false;
    return true;
  });

  return NextResponse.json({
    source,
    totalCatalog: all.length,
    totalMatched: filtered.length,
    offset,
    limit,
    fonts: filtered.slice(offset, offset + limit),
  });
}
