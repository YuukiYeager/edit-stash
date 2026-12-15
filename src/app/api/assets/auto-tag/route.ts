import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { PUBLIC_DIR, UPLOADS_DIR, readDatabase } from "@/lib/storage";
import type { AssetCategory, AssetTechnicalMeta, StashAsset } from "@/types/asset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface AutoTagResult {
  title: string;
  tags: string[];
  notes: string;
  category: AssetCategory;
  provider: "gemini" | "studio-smart";
}

function buildSmartFallback(input: {
  title: string;
  fileName?: string;
  category: AssetCategory;
  mimeType?: string;
  meta?: AssetTechnicalMeta;
  existingTags?: string[];
}): AutoTagResult {
  const tokens = `${input.title} ${input.fileName || ""}`
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !/^(img|vid|aud|dsc|copy|final|new|untitled)$/.test(w));

  const tags = new Set<string>(input.existingTags || []);
  tokens.slice(0, 5).forEach((t) => tags.add(t));

  const meta = input.meta || {};
  if (meta.width && meta.height) {
    if (meta.width >= 3840 || meta.height >= 2160) tags.add("4k");
    else if (meta.width >= 1920 || meta.height >= 1080) tags.add("1080p");

    const ratio = meta.width / Math.max(1, meta.height);
    if (ratio < 0.7) tags.add("vertical-9x16");
    else if (ratio > 1.6) tags.add("widescreen-16x9");
    else if (Math.abs(ratio - 1) < 0.1) tags.add("square-1x1");
  }

  if (meta.duration !== undefined) {
    if (meta.duration <= 0.6) tags.add("micro-sfx");
    else if (meta.duration <= 3) tags.add("oneshot");
    else if (meta.duration >= 10) tags.add("ambient-clip");
  }

  const notesByCategory: Record<AssetCategory, string> = {
    broll: "Ready for timeline B-roll track; test hover-scrub to pick best In/Out moment.",
    sfx: "Audition waveform & align peak transient directly on cut frame (-6dB recommended).",
    overlay: "Check alpha backdrop & test Screen/Overlay blend mode over main footage.",
    lut: "Apply on adjustment layer at 60–85% intensity for balanced Rec.709 grading.",
    font: "Ideal for titles, captions, or YouTube thumbnails; test tracking in Font Inspector.",
    texture: "Blend with Overlay or Soft Light at 15–30% opacity for organic surface feel.",
    meme: "Great for comedic timing cuts; pair with punchy SFX or freeze-frame zoom.",
  };

  if (input.category === "lut") tags.add("color-grade");
  if (input.category === "overlay") tags.add("vfx");
  if (input.category === "sfx") tags.add("sound-design");
  if (input.category === "meme") tags.add("reaction");
  if (input.category === "texture") tags.add("grit");
  if (input.category === "font") tags.add("typography");

  const cleanTitle = input.title
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: cleanTitle || input.title,
    tags: Array.from(tags).slice(0, 8),
    notes: notesByCategory[input.category],
    category: input.category,
    provider: "studio-smart",
  };
}

async function resolveInlineImageBase64(
  asset: StashAsset
): Promise<{ data: string; mimeType: string } | null> {
  if (
    !asset.mimeType.startsWith("image/") ||
    asset.mimeType === "image/svg+xml"
  ) {
    return null;
  }
  try {
    let filePath: string | null = null;
    if (asset.source === "local" && asset.storedFileName) {
      const candidate = path.resolve(UPLOADS_DIR, asset.storedFileName);
      if (candidate.startsWith(path.resolve(UPLOADS_DIR))) filePath = candidate;
    } else if (
      asset.source === "demo" &&
      asset.mediaUrl.startsWith("/demo-assets/")
    ) {
      const candidate = path.resolve(
        PUBLIC_DIR,
        asset.mediaUrl.replace(/^\/+/, "")
      );
      if (candidate.startsWith(path.resolve(PUBLIC_DIR))) filePath = candidate;
    }
    if (!filePath) return null;
    const buf = await fs.readFile(filePath);
    if (buf.byteLength > 2 * 1024 * 1024) return null;
    return { data: buf.toString("base64"), mimeType: asset.mimeType };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { assetId?: string };
    if (!body.assetId) {
      return NextResponse.json(
        { error: "assetId is required" },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const asset = db.assets.find((a) => a.id === body.assetId);
    if (!asset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const fallback = buildSmartFallback({
      title: asset.title,
      fileName: asset.fileName,
      category: asset.category,
      mimeType: asset.mimeType,
      meta: asset.meta,
      existingTags: asset.tags,
    });

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(fallback);
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const inlineImg = await resolveInlineImageBase64(asset);
      const promptText = `You are a pro video & photo editing assistant. Analyze this creative asset and return JSON ONLY with keys: title (concise studio title), tags (array of 5-7 lowercase hyphenated tags useful to an editor), notes (1 short practical editing tip on blend mode, audio dB, pacing, or grading), category (one of: broll, sfx, overlay, lut, font, texture, meme).
Asset metadata:
- Current Title: ${asset.title}
- Filename: ${asset.fileName || "unknown"}
- Category: ${asset.category}
- MIME: ${asset.mimeType}
- Description: ${asset.description}
- Technical Meta: ${JSON.stringify(asset.meta)}`;

      const inputPayload = inlineImg
        ? [
            { type: "text" as const, text: promptText },
            {
              type: "image" as const,
              data: inlineImg.data,
              mime_type: inlineImg.mimeType,
            },
          ]
        : promptText;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: inputPayload,
        response_format: {
          type: "object",
          properties: {
            title: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            notes: { type: "string" },
            category: {
              type: "string",
              enum: ["broll", "sfx", "overlay", "lut", "font", "texture", "meme"],
            },
          },
          required: ["title", "tags", "notes", "category"],
        },
      });

      const interactionAny = interaction as unknown as {
        output_text?: string;
        outputs?: Array<{ text?: string }>;
      };
      const rawText =
        interactionAny.output_text ||
        (Array.isArray(interactionAny.outputs)
          ? interactionAny.outputs
              .map((o) => (typeof o?.text === "string" ? o.text : ""))
              .join("")
          : "");

      const parsed = JSON.parse(rawText) as Partial<AutoTagResult>;
      return NextResponse.json({
        title: parsed.title?.trim() || fallback.title,
        tags: Array.isArray(parsed.tags)
          ? Array.from(
              new Set(
                parsed.tags
                  .map((t) => String(t).trim().toLowerCase())
                  .filter(Boolean)
              )
            ).slice(0, 8)
          : fallback.tags,
        notes: parsed.notes?.trim() || fallback.notes,
        category: parsed.category || fallback.category,
        provider: "gemini",
      });
    } catch (aiError) {
      console.warn("Gemini Auto-Tag fallback triggered:", aiError);
      return NextResponse.json(fallback);
    }
  } catch (error) {
    console.error("POST /api/assets/auto-tag error:", error);
    return NextResponse.json(
      { error: "Failed to auto-tag asset" },
      { status: 500 }
    );
  }
}
