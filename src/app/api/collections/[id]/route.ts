import { NextRequest, NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const idx = db.collections.findIndex((c) => c.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { error: "Collection not found" },
        { status: 404 }
      );
    }

    db.collections.splice(idx, 1);
    for (const asset of db.assets) {
      if (asset.collectionId === id) {
        asset.collectionId = null;
      }
    }

    await writeDatabase(db);
    return NextResponse.json({ deleted: id });
  } catch (error) {
    console.error("DELETE /api/collections/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete collection" },
      { status: 500 }
    );
  }
}
