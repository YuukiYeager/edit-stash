import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface GiphyStickerResult {
  id: string;
  title: string;
  pageUrl: string;
  previewUrl: string;
  originalUrl: string;
  width: number;
  height: number;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "meme").trim();
  const apiKey = process.env.GIPHY_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      query: q,
      setupUrl: "https://developers.giphy.com/",
      envVar: "GIPHY_API_KEY",
      stickers: [],
    });
  }

  try {
    const endpoint = q
      ? `https://api.giphy.com/v1/stickers/search?api_key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(q)}&limit=24&rating=pg-13`
      : `https://api.giphy.com/v1/stickers/trending?api_key=${encodeURIComponent(apiKey)}&limit=24&rating=pg-13`;

    const res = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      return NextResponse.json(
        { configured: true, error: `GIPHY API error (${res.status})`, stickers: [] },
        { status: 502 }
      );
    }

    const json = (await res.json()) as {
      data?: Array<{
        id: string;
        title?: string;
        url: string;
        images?: {
          fixed_width?: { url?: string; width?: string; height?: string };
          original?: { url?: string; width?: string; height?: string };
        };
      }>;
    };

    const stickers: GiphyStickerResult[] = (json.data || [])
      .map((item) => {
        const orig = item.images?.original;
        const preview = item.images?.fixed_width || orig;
        if (!orig?.url) return null;
        return {
          id: item.id,
          title: item.title?.trim() || `GIPHY Sticker ${item.id}`,
          pageUrl: item.url,
          previewUrl: preview?.url || orig.url,
          originalUrl: orig.url,
          width: parseInt(orig.width || "400", 10) || 400,
          height: parseInt(orig.height || "400", 10) || 400,
        };
      })
      .filter((x): x is GiphyStickerResult => Boolean(x));

    return NextResponse.json({
      configured: true,
      query: q,
      count: stickers.length,
      stickers,
    });
  } catch (error) {
    console.error("GET /api/discover/giphy error:", error);
    return NextResponse.json(
      { configured: true, error: "Failed to query GIPHY API", stickers: [] },
      { status: 500 }
    );
  }
}
