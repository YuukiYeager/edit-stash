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

interface BulkUrlPayload {
  text?: string;
  urls?: string[];
  category?: AssetCategory | "auto";
  collectionId?: string | null;
  tags?: string;
  notes?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as BulkUrlPayload;

    const rawCandidates = Array.isArray(body.urls)
      ? body.urls
      : typeof body.text === "string"
        ? body.text.split(/[\r\n]+/)
        : [];

    const uniqueValidUrls: URL[] = [];
    const seen = new Set<string>();
    const invalid: string[] = [];

    for (const rawLine of rawCandidates) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;
      // Also allow lines like "Title | https://..." or bare URLs
      const urlMatch = trimmed.match(/https?:\/\/\S+/i);
      if (!urlMatch) {
        invalid.push(trimmed);
        continue;
      }
      try {
        const u = new URL(urlMatch[0]);
        if (u.protocol !== "http:" && u.protocol !== "https:") {
          invalid.push(trimmed);
          continue;
        }
        if (!seen.has(u.toString())) {
          seen.add(u.toString());
          uniqueValidUrls.push(u);
        }
      } catch {
        invalid.push(trimmed);
      }
      if (uniqueValidUrls.length >= 50) break;
    }

    if (uniqueValidUrls.length === 0) {
      return NextResponse.json(
        { error: "No valid http:// or https:// URLs found." },
        { status: 400 }
      );
    }

    const sharedTags = (body.tags || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const db = await readDatabase();
    const existingUrls = new Set(
      db.assets.map((a) => a.externalUrl || a.mediaUrl).filter(Boolean)
    );

    const created: StashAsset[] = [];
    let skippedDuplicates = 0;
    const now = new Date().toISOString();

    for (const parsedUrl of uniqueValidUrls) {
      const rawUrl = parsedUrl.toString();
      if (existingUrls.has(rawUrl)) {
        skippedDuplicates++;
        continue;
      }

      const ytId = parseYouTubeId(rawUrl);
      const googleFont = parseGoogleFontFamily(rawUrl);
      const fontshare = parseFontshareFamily(rawUrl);

      const category: AssetCategory =
        body.category && body.category !== "auto"
          ? body.category
          : inferCategoryFromUrl(rawUrl);

      const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);
      const lastSegment =
        pathSegments[pathSegments.length - 1] || parsedUrl.hostname;
      const decodedName = decodeURIComponent(lastSegment);

      const meta: AssetTechnicalMeta = {};
      let mediaUrl = rawUrl;
      let thumbnailUrl: string | undefined;
      let mimeType = inferMimeFromFilename(decodedName, "text/html");
      let title =
        decodedName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") ||
        parsedUrl.hostname;

      if (ytId) {
        meta.embedProvider = "youtube";
        meta.embedId = ytId;
        thumbnailUrl = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
        mimeType = "video/youtube";
        title = `YouTube Clip (${ytId})`;
      } else if (fontshare) {
        meta.fontFamily = fontshare.family;
        meta.googleFontUrl = fontshare.cssUrl;
        mediaUrl = fontshare.cssUrl;
        mimeType = "font/woff2";
        title = `${fontshare.family} (Fontshare)`;
      } else if (googleFont) {
        meta.fontFamily = googleFont;
        const cssUrl = rawUrl.includes("fonts.googleapis.com")
          ? rawUrl
          : `https://fonts.googleapis.com/css2?family=${encodeURIComponent(googleFont).replace(/%20/g, "+")}:wght@400;600;700;800&display=swap`;
        meta.googleFontUrl = cssUrl;
        mediaUrl = cssUrl;
        mimeType = "font/woff2";
        title = `${googleFont} Font`;
      } else {
        meta.embedProvider = "direct";
      }

      const asset: StashAsset = {
        id: `url-${crypto.randomBytes(6).toString("hex")}`,
        title,
        description: `Bulk stashed from ${parsedUrl.hostname}`,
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
        tags: Array.from(
          new Set([
            ...sharedTags,
            "bulk-stash",
            ...(ytId ? ["youtube"] : []),
            ...(fontshare ? ["fontshare"] : []),
            ...(googleFont ? ["google-fonts"] : []),
          ])
        ),
        collectionId: body.collectionId || null,
        favorite: false,
        rating: 0,
        notes: (body.notes || "").trim(),
        meta,
        createdAt: now,
        updatedAt: now,
      };

      db.assets.unshift(asset);
      existingUrls.add(rawUrl);
      created.push(asset);
    }

    if (created.length > 0) {
      await writeDatabase(db);
    }

    return NextResponse.json(
      {
        created,
        count: created.length,
        skippedDuplicates,
        invalidCount: invalid.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/assets/bulk-url error:", error);
    return NextResponse.json(
      { error: "Failed to bulk stash URLs" },
      { status: 500 }
    );
  }
}
