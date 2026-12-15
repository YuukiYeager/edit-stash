import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import { PUBLIC_DIR, UPLOADS_DIR, readDatabase, sanitizeFilename } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      assetIds?: string[];
      packName?: string;
    };
    const assetIds = Array.isArray(body.assetIds) ? body.assetIds : [];
    if (assetIds.length === 0) {
      return NextResponse.json(
        { error: "Select at least one asset to export." },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const selected = db.assets.filter((a) => assetIds.includes(a.id));
    if (selected.length === 0) {
      return NextResponse.json(
        { error: "No matching assets found." },
        { status: 404 }
      );
    }

    const zip = new JSZip();
    const rootName = sanitizeFilename(
      (body.packName || "edit-stash-pack").replace(/\s+/g, "-")
    );
    const root = zip.folder(rootName) || zip;

    const externalLinks: string[] = [];
    const manifestItems: Record<string, unknown>[] = [];
    const usedPaths = new Set<string>();

    const uniqueZipPath = (folder: string, fileName: string) => {
      const clean = sanitizeFilename(fileName);
      let candidate = `${folder}/${clean}`;
      let i = 1;
      while (usedPaths.has(candidate)) {
        const ext = path.extname(clean);
        const stem = clean.slice(0, clean.length - ext.length);
        candidate = `${folder}/${stem}-${i}${ext}`;
        i++;
      }
      usedPaths.add(candidate);
      return candidate;
    };

    for (const asset of selected) {
      let bundledPath: string | null = null;

      if (asset.source === "local" && asset.storedFileName) {
        const filePath = path.resolve(UPLOADS_DIR, asset.storedFileName);
        if (filePath.startsWith(path.resolve(UPLOADS_DIR))) {
          try {
            const buf = await fs.readFile(filePath);
            bundledPath = uniqueZipPath(
              asset.category,
              asset.fileName || asset.storedFileName
            );
            root.file(bundledPath, buf);
          } catch {
            // file missing on disk
          }
        }
      } else if (
        asset.source === "demo" &&
        asset.mediaUrl.startsWith("/demo-assets/")
      ) {
        const rel = asset.mediaUrl.replace(/^\/+/, "");
        const filePath = path.resolve(PUBLIC_DIR, rel);
        if (filePath.startsWith(path.resolve(PUBLIC_DIR))) {
          try {
            const buf = await fs.readFile(filePath);
            bundledPath = uniqueZipPath(
              asset.category,
              asset.fileName || path.basename(filePath)
            );
            root.file(bundledPath, buf);
          } catch {
            // demo asset missing
          }
        }
      } else if (asset.source === "url") {
        externalLinks.push(
          `[${asset.category.toUpperCase()}] ${asset.title}\n  URL: ${asset.externalUrl || asset.mediaUrl}\n  Notes: ${asset.notes || "—"}\n`
        );
      }

      manifestItems.push({
        id: asset.id,
        title: asset.title,
        category: asset.category,
        source: asset.source,
        bundledPath,
        externalUrl: asset.externalUrl || null,
        tags: asset.tags,
        notes: asset.notes,
        meta: asset.meta,
      });
    }

    root.file(
      "pack-manifest.json",
      JSON.stringify(
        {
          exportedBy: "Edit Stash",
          exportedAt: new Date().toISOString(),
          count: selected.length,
          assets: manifestItems,
        },
        null,
        2
      )
    );

    if (externalLinks.length > 0) {
      root.file(
        "external-links.txt",
        `EDIT STASH — EXTERNAL URL ASSETS\n================================\n\n${externalLinks.join("\n")}`
      );
    }

    const zipBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${rootName}.zip"`,
        "Content-Length": String(zipBuffer.byteLength),
      },
    });
  } catch (error) {
    console.error("POST /api/assets/export-zip error:", error);
    return NextResponse.json(
      { error: "Failed to build ZIP pack" },
      { status: 500 }
    );
  }
}
