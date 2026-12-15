import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import {
  inferCategoryFromUrl,
  inferMimeFromFilename,
  parseFontshareFamily,
  parseGoogleFontFamily,
  parseYouTubeId,
  readDatabase,
  writeDatabase,
} from "@/lib/storage";
import type { AssetCategory, AssetTechnicalMeta, StashAsset } from "@/types/asset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CreateUrlPayload {
  url?: string;
  title?: string;
  description?: string;
  category?: AssetCategory | "auto";
  tags?: string[] | string;
  collectionId?: string | null;
  notes?: string;
  thumbnailUrl?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateUrlPayload;
    const rawUrl = (body.url || "").trim();

    if (!rawUrl) {
      return NextResponse.json({ error: "URL is required." }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        throw new Error("Unsupported protocol");
      }
    } catch {
      return NextResponse.json(
        { error: "Please enter a valid http:// or https:// URL." },
        { status: 400 }
      );
    }

    const ytId = parseYouTubeId(rawUrl);
    const googleFont = parseGoogleFontFamily(rawUrl);
    const fontshare = parseFontshareFamily(rawUrl);

    const category: AssetCategory =
      body.category && body.category !== "auto"
        ? body.category
        : inferCategoryFromUrl(rawUrl);

    const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1] || parsedUrl.hostname;
    const decodedName = decodeURIComponent(lastSegment);

    const meta: AssetTechnicalMeta = {};
    let mediaUrl = rawUrl;
    let thumbnailUrl = body.thumbnailUrl?.trim() || undefined;
    let mimeType = inferMimeFromFilename(decodedName, "text/html");

    if (ytId) {
      meta.embedProvider = "youtube";
      meta.embedId = ytId;
      thumbnailUrl = thumbnailUrl || `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      mimeType = "video/youtube";
    } else if (fontshare) {
      meta.fontFamily = fontshare.family;
      meta.googleFontUrl = fontshare.cssUrl;
      mediaUrl = fontshare.cssUrl;
      mimeType = "font/woff2";
    } else if (googleFont) {
      meta.fontFamily = googleFont;
      const cssUrl = rawUrl.includes("fonts.googleapis.com")
        ? rawUrl
        : `https://fonts.googleapis.com/css2?family=${encodeURIComponent(googleFont).replace(/%20/g, "+")}:wght@400;600;700;800&display=swap`;
      meta.googleFontUrl = cssUrl;
      mediaUrl = cssUrl;
      mimeType = "font/woff2";
    } else {
      meta.embedProvider = "direct";
      if (mimeType === "text/html") {
        if (category === "sfx") mimeType = "audio/mpeg";
        else if (category === "broll") mimeType = "video/mp4";
        else if (category === "meme" || category === "overlay" || category === "texture") {
          mimeType = "image/jpeg";
        }
      }
    }

    const defaultTitle = fontshare
      ? `${fontshare.family} (Fontshare)`
      : googleFont
        ? `${googleFont} Font`
        : ytId
          ? `YouTube Clip (${ytId})`
          : decodedName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") ||
            parsedUrl.hostname;

    const tagsArray = Array.isArray(body.tags)
      ? body.tags.map((t) => t.trim().toLowerCase()).filter(Boolean)
      : typeof body.tags === "string"
        ? body.tags
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        : [];

    const mergedTags = Array.from(
      new Set([
        ...tagsArray,
        "url-stash",
        ...(ytId ? ["youtube"] : []),
        ...(googleFont ? ["google-fonts"] : []),
      ])
    );

    const now = new Date().toISOString();
    const asset: StashAsset = {
      id: `url-${crypto.randomBytes(6).toString("hex")}`,
      title: body.title?.trim() || defaultTitle,
      description:
        body.description?.trim() || `Stashed from ${parsedUrl.hostname}`,
      category,
      source: "url",
      fileName: fontshare
        ? `${fontshare.family} (Fontshare)`
        : googleFont
          ? `${googleFont} (Google Fonts)`
          : decodedName,
      mimeType,
      mediaUrl,
      externalUrl: rawUrl,
      thumbnailUrl,
      tags: mergedTags,
      collectionId: body.collectionId || null,
      favorite: false,
      rating: 0,
      notes: (body.notes || "").trim(),
      meta,
      createdAt: now,
      updatedAt: now,
    };

    const db = await readDatabase();
    db.assets.unshift(asset);
    await writeDatabase(db);

    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    console.error("POST /api/assets/url error:", error);
    return NextResponse.json(
      { error: "Failed to stash URL asset" },
      { status: 500 }
    );
  }
}
