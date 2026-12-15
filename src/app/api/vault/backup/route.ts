import { NextRequest, NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/storage";
import type { StashAsset, StashCollection } from "@/types/asset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDatabase();
  const payload = {
    app: "edit-stash",
    version: db.version,
    exportedAt: new Date().toISOString(),
    collections: db.collections,
    assets: db.assets,
  };
  const dateStamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="edit-stash-backup-${dateStamp}.json"`,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      collections?: StashCollection[];
      assets?: StashAsset[];
      mode?: "merge" | "replace";
    };

    if (!Array.isArray(body.assets) || !Array.isArray(body.collections)) {
      return NextResponse.json(
        { error: "Invalid backup format: expected assets and collections arrays." },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    let importedAssets = 0;
    let importedCollections = 0;

    if (body.mode === "replace") {
      db.collections = body.collections;
      db.assets = body.assets;
      importedCollections = body.collections.length;
      importedAssets = body.assets.length;
    } else {
      const existingColIds = new Set(db.collections.map((c) => c.id));
      for (const col of body.collections) {
        if (col?.id && col?.name && !existingColIds.has(col.id)) {
          db.collections.push(col);
          existingColIds.add(col.id);
          importedCollections++;
        }
      }

      const existingAssetIds = new Set(db.assets.map((a) => a.id));
      for (const asset of body.assets) {
        if (asset?.id && asset?.title && !existingAssetIds.has(asset.id)) {
          db.assets.push(asset);
          existingAssetIds.add(asset.id);
          importedAssets++;
        }
      }
    }

    await writeDatabase(db);
    return NextResponse.json({
      importedAssets,
      importedCollections,
      assets: db.assets,
      collections: db.collections,
    });
  } catch (error) {
    console.error("POST /api/vault/backup error:", error);
    return NextResponse.json(
      { error: "Failed to import vault backup" },
      { status: 500 }
    );
  }
}
