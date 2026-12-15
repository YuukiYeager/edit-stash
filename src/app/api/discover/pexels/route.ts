import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface PexelsVideoResult {
  id: number;
  title: string;
  url: string;
  image: string;
  duration: number;
  width: number;
  height: number;
  videoUrl: string;
  author: string;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "green screen").trim();
  const orientation = searchParams.get("orientation") || "";
  const apiKey = process.env.PEXELS_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      query: q,
      setupUrl: "https://www.pexels.com/api/",
      envVar: "PEXELS_API_KEY",
      videos: [],
    });
  }

  try {
    const params = new URLSearchParams({
      query: q || "green screen",
      per_page: "20",
    });
    if (orientation === "portrait" || orientation === "landscape") {
      params.set("orientation", orientation);
    }

    const res = await fetch(
      `https://api.pexels.com/videos/search?${params.toString()}`,
      {
        headers: { Authorization: apiKey },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { configured: true, error: `Pexels API error (${res.status})`, videos: [] },
        { status: 502 }
      );
    }

    const json = (await res.json()) as {
      videos?: Array<{
        id: number;
        url: string;
        image: string;
        duration: number;
        width: number;
        height: number;
        user?: { name?: string };
        video_files?: Array<{
          link: string;
          quality?: string;
          file_type?: string;
          width?: number;
        }>;
      }>;
    };

    const videos: PexelsVideoResult[] = (json.videos || [])
      .map((v) => {
        const mp4Files = (v.video_files || []).filter(
          (f) => f.file_type === "video/mp4"
        );
        const preferred =
          mp4Files.find((f) => f.quality === "hd") ||
          mp4Files.find((f) => f.quality === "sd") ||
          mp4Files[0];
        if (!preferred?.link) return null;

        const slug = v.url
          .split("/video/")[1]
          ?.replace(/-\d+\/?$/, "")
          .replace(/-/g, " ");
        const title = slug
          ? slug.replace(/\b\w/g, (c) => c.toUpperCase())
          : `Pexels Video #${v.id}`;

        return {
          id: v.id,
          title,
          url: v.url,
          image: v.image,
          duration: v.duration,
          width: v.width,
          height: v.height,
          videoUrl: preferred.link,
          author: v.user?.name || "Pexels Creator",
        };
      })
      .filter((x): x is PexelsVideoResult => Boolean(x));

    return NextResponse.json({
      configured: true,
      query: q,
      count: videos.length,
      videos,
    });
  } catch (error) {
    console.error("GET /api/discover/pexels error:", error);
    return NextResponse.json(
      { configured: true, error: "Failed to query Pexels API", videos: [] },
      { status: 500 }
    );
  }
}
