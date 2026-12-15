import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR, readDatabase, writeDatabase } from "@/lib/storage";
import type { AssetCategory, PreviewBlendMode } from "@/types/asset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDatabase();
  const asset = db.assets.find((a) => a.id === id);
  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }
  return NextResponse.json({ asset });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      category?: AssetCategory;
      tags?: string[];
      collectionId?: string | null;
      favorite?: boolean;
      rating?: number;
      notes?: string;
      blendMode?: PreviewBlendMode;
    };

    const db = await readDatabase();
    const index = db.assets.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const current = db.assets[index];
    const updated = {
      ...current,
      title: body.title !== undefined ? body.title.trim() || current.title : current.title,
      description:
        body.description !== undefined ? body.description.trim() : current.description,
      category: body.category ?? current.category,
      tags:
        body.tags !== undefined
          ? Array.from(
              new Set(body.tags.map((t) => t.trim().toLowerCase()).filter(Boolean))
            )
          : current.tags,
      collectionId:
        body.collectionId !== undefined ? body.collectionId : current.collectionId,
      favorite: body.favorite !== undefined ? Boolean(body.favorite) : current.favorite,
      rating:
        body.rating !== undefined
          ? Math.max(0, Math.min(5, Math.round(body.rating)))
          : current.rating,
      notes: body.notes !== undefined ? body.notes : current.notes,
      meta: {
        ...current.meta,
        ...(body.blendMode !== undefined ? { blendMode: body.blendMode } : {}),
      },
      updatedAt: new Date().toISOString(),
    };

    db.assets[index] = updated;
    await writeDatabase(db);

    return NextResponse.json({ asset: updated });
  } catch (error) {
    console.error("PATCH /api/assets/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update asset" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const index = db.assets.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const [removed] = db.assets.splice(index, 1);
    await writeDatabase(db);

    if (removed.source === "local" && removed.storedFileName) {
      const target = path.resolve(UPLOADS_DIR, removed.storedFileName);
      if (target.startsWith(path.resolve(UPLOADS_DIR))) {
        await fs.unlink(target).catch(() => {});
      }
    }

    return NextResponse.json({ deleted: id });
  } catch (error) {
    console.error("DELETE /api/assets/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete asset" },
      { status: 500 }
    );
  }
}
