import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface ImgflipMemeItem {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
  box_count: number;
}

let cachedMemes: ImgflipMemeItem[] | null = null;
let cacheExpiresAt = 0;

const FALLBACK_MEMES: ImgflipMemeItem[] = [
  {
    id: "181913649",
    name: "Drake Hotline Bling",
    url: "https://i.imgflip.com/30b1gx.jpg",
    width: 1200,
    height: 1200,
    box_count: 2,
  },
  {
    id: "87743020",
    name: "Two Buttons",
    url: "https://i.imgflip.com/1g8my4.jpg",
    width: 600,
    height: 908,
    box_count: 3,
  },
  {
    id: "112126428",
    name: "Distracted Boyfriend",
    url: "https://i.imgflip.com/1ur9b0.jpg",
    width: 1200,
    height: 800,
    box_count: 3,
  },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  let memes = cachedMemes;
  let source: "live" | "cache" | "fallback" = "cache";

  if (!memes || Date.now() > cacheExpiresAt) {
    try {
      const res = await fetch("https://api.imgflip.com/get_memes", {
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        success?: boolean;
        data?: { memes?: ImgflipMemeItem[] };
      };
      if (json.success && Array.isArray(json.data?.memes)) {
        memes = json.data.memes;
        cachedMemes = memes;
        cacheExpiresAt = Date.now() + 15 * 60 * 1000;
        source = "live";
      }
    } catch {
      memes = cachedMemes || FALLBACK_MEMES;
      source = cachedMemes ? "cache" : "fallback";
    }
  }

  const list = memes || FALLBACK_MEMES;
  const filtered = q
    ? list.filter((m) => m.name.toLowerCase().includes(q))
    : list;

  return NextResponse.json({
    source,
    total: list.length,
    count: filtered.length,
    memes: filtered,
  });
}
