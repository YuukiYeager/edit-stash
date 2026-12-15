import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR, readDatabase, writeDatabase } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      action?: "move" | "favorite" | "unfavorite" | "delete";
      assetIds?: string[];
      collectionId?: string | null;
    };

    const assetIds = Array.isArray(body.assetIds) ? body.assetIds : [];
    if (!body.action || assetIds.length === 0) {
      return NextResponse.json(
        { error: "action and assetIds are required" },
        { status: 400 }
      );
    }

    const idSet = new Set(assetIds);
    const db = await readDatabase();
    const now = new Date().toISOString();

    if (body.action === "delete") {
      const toDelete = db.assets.filter((a) => idSet.has(a.id));
      db.assets = db.assets.filter((a) => !idSet.has(a.id));
      await writeDatabase(db);

      for (const removed of toDelete) {
        if (removed.source === "local" && removed.storedFileName) {
          const target = path.resolve(UPLOADS_DIR, removed.storedFileName);
          if (target.startsWith(path.resolve(UPLOADS_DIR))) {
            await fs.unlink(target).catch(() => {});
          }
        }
      }
      return NextResponse.json({
        action: "delete",
        affected: toDelete.length,
        assets: db.assets,
      });
    }

    let affected = 0;
    db.assets = db.assets.map((asset) => {
      if (!idSet.has(asset.id)) return asset;
      affected++;
      if (body.action === "move") {
        return {
          ...asset,
          collectionId: body.collectionId ?? null,
          updatedAt: now,
        };
      }
      if (body.action === "favorite") {
        return { ...asset, favorite: true, updatedAt: now };
      }
      if (body.action === "unfavorite") {
        return { ...asset, favorite: false, updatedAt: now };
      }
      return asset;
    });

    await writeDatabase(db);
    return NextResponse.json({
      action: body.action,
      affected,
      assets: db.assets,
    });
  } catch (error) {
    console.error("POST /api/assets/batch error:", error);
    return NextResponse.json(
      { error: "Batch operation failed" },
      { status: 500 }
    );
  }
}
