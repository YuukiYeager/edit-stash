import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  UPLOADS_DIR,
  computeBufferSha256,
  inferMimeFromFilename,
  readDatabase,
  sanitizeFilename,
  writeDatabase,
} from "@/lib/storage";
import { detectCategoryFromFile } from "@/lib/categories";
import { parseCubeLut } from "@/lib/lut-parser";
import type { AssetCategory, AssetTechnicalMeta, StashAsset } from "@/types/asset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData
      .getAll("files")
      .filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No files received for upload." },
        { status: 400 }
      );
    }

    const explicitCategory = (formData.get("category") as string | null) || "auto";
    const collectionIdRaw = (formData.get("collectionId") as string | null) || "";
    const collectionId = collectionIdRaw.trim() || null;
    const tagsRaw = (formData.get("tags") as string | null) || "";
    const notes = ((formData.get("notes") as string | null) || "").trim();
    const customTitle = ((formData.get("title") as string | null) || "").trim();
    const allowDuplicate = formData.get("allowDuplicate") === "true";
    const metaMapRaw = (formData.get("metaMap") as string | null) || "{}";

    let clientMetaMap: Record<string, Partial<AssetTechnicalMeta>> = {};
    try {
      clientMetaMap = JSON.parse(metaMapRaw);
    } catch {
      clientMetaMap = {};
    }

    const sharedTags = tagsRaw
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const db = await readDatabase();
    await fs.mkdir(UPLOADS_DIR, { recursive: true });

    const existingHashMap = new Map<string, StashAsset>();
    for (const existing of db.assets) {
      if (existing.meta.sha256) {
        existingHashMap.set(existing.meta.sha256, existing);
      }
    }

    const createdAssets: StashAsset[] = [];
    const duplicates: {
      fileName: string;
      existingId: string;
      existingTitle: string;
      sha256: string;
    }[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const sha256 = computeBufferSha256(buffer);

      if (!allowDuplicate && existingHashMap.has(sha256)) {
        const match = existingHashMap.get(sha256)!;
        duplicates.push({
          fileName: file.name,
          existingId: match.id,
          existingTitle: match.title,
          sha256,
        });
        continue;
      }

      const id = `ast-${crypto.randomBytes(6).toString("hex")}`;
      const safeOriginal = sanitizeFilename(file.name);
      const storedFileName = `${id}-${safeOriginal}`;
      const destPath = path.join(UPLOADS_DIR, storedFileName);

      await fs.writeFile(destPath, buffer);

      const mimeType =
        file.type && file.type !== "application/octet-stream"
          ? file.type
          : inferMimeFromFilename(file.name);

      const category: AssetCategory =
        explicitCategory !== "auto"
          ? (explicitCategory as AssetCategory)
          : detectCategoryFromFile(file.name, mimeType);

      const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      const title =
        files.length === 1 && customTitle ? customTitle : baseName || file.name;

      const meta: AssetTechnicalMeta = {
        ...(clientMetaMap[file.name] || {}),
        sha256,
      };

      if (category === "lut" && file.name.toLowerCase().endsWith(".cube")) {
        try {
          const text = buffer.toString("utf8");
          const parsed = parseCubeLut(text);
          meta.lutSize = parsed.size;
          meta.lutTitle = parsed.title;
        } catch {
          // ignore malformed LUT header
        }
      }

      if (category === "font") {
        meta.fontFamily = baseName.replace(/[^a-zA-Z0-9 ]/g, "").trim() || id;
      }

      if (category === "overlay" && !meta.blendMode) {
        meta.blendMode = "normal";
      }

      const now = new Date().toISOString();
      const extTag = path.extname(file.name).replace(".", "").toLowerCase();
      const mergedTags = Array.from(
        new Set([...sharedTags, ...(extTag ? [extTag] : [])])
      );

      const asset: StashAsset = {
        id,
        title,
        description: `Local ${category.toUpperCase()} file (${file.name})`,
        category,
        source: "local",
        fileName: file.name,
        storedFileName,
        mimeType,
        fileSize: buffer.byteLength,
        mediaUrl: `/api/files/${id}`,
        tags: mergedTags,
        collectionId,
        favorite: false,
        rating: 0,
        notes,
        meta,
        createdAt: now,
        updatedAt: now,
      };

      db.assets.unshift(asset);
      existingHashMap.set(sha256, asset);
      createdAssets.push(asset);
    }

    if (createdAssets.length > 0) {
      await writeDatabase(db);
    }

    return NextResponse.json({
      created: createdAssets,
      count: createdAssets.length,
      duplicates,
    });
  } catch (error) {
    console.error("POST /api/assets/upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload asset files" },
      { status: 500 }
    );
  }
}
