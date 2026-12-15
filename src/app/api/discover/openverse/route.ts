import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface OpenverseMediaItem {
  id: string;
  mediaType: "image" | "audio";
  title: string;
  creator: string;
  url: string;
  thumbnail: string;
  foreignUrl: string;
  license: string;
  source: string;
  width?: number;
  height?: number;
  duration?: number; // seconds
  waveform?: number[];
  tags: string[];
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") === "audio" ? "audio" : "image";
  const q = (
    searchParams.get("q") || (type === "audio" ? "whoosh" : "neon texture")
  ).trim();
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  try {
    const endpoint =
      type === "audio"
        ? `https://api.openverse.org/v1/audio/?q=${encodeURIComponent(q)}&page_size=20&page=${page}`
        : `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20&page=${page}`;

    const res = await fetch(endpoint, {
      headers: {
        "User-Agent": "EditStashPro/1.0 (https://github.com/YuukiYeager/edit-stash)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          type,
          query: q,
          error: `Openverse returned HTTP ${res.status}`,
          items: [],
        },
        { status: 200 }
      );
    }

    const json = (await res.json()) as {
      result_count?: number;
      results?: Array<{
        id: string;
        title?: string;
        creator?: string;
        url?: string;
        thumbnail?: string;
        foreign_landing_url?: string;
        license?: string;
        license_version?: string;
        source?: string;
        width?: number;
        height?: number;
        duration?: number; // ms in Openverse audio
        tags?: Array<{ name?: string }>;
      }>;
    };

    const items: OpenverseMediaItem[] = (json.results || [])
      .filter((r) => Boolean(r.url))
      .map((r) => ({
        id: r.id,
        mediaType: type,
        title: (r.title || "Untitled CC Asset").slice(0, 90),
        creator: r.creator || "CC Creator",
        url: r.url!,
        thumbnail: r.thumbnail || r.url!,
        foreignUrl: r.foreign_landing_url || r.url!,
        license: `${(r.license || "cc").toUpperCase()}${r.license_version ? ` ${r.license_version}` : ""}`,
        source: r.source || "openverse",
        width: r.width,
        height: r.height,
        duration:
          typeof r.duration === "number" ? Math.round(r.duration / 100) / 10 : undefined,
        tags: (r.tags || [])
          .map((t) => (t.name || "").trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 5),
      }));

    return NextResponse.json({
      type,
      query: q,
      page,
      totalCount: json.result_count || items.length,
      items,
    });
  } catch (error) {
    console.error("GET /api/discover/openverse error:", error);
    return NextResponse.json(
      {
        type,
        query: q,
        error: "Could not reach Openverse API right now.",
        items: [],
      },
      { status: 200 }
    );
  }
}
