import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { readDatabase, writeDatabase } from "@/lib/storage";
import type { StashCollection } from "@/types/asset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json({ collections: db.collections });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      color?: string;
    };
    const name = (body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Collection name is required" },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const collection: StashCollection = {
      id: `col-${crypto.randomBytes(5).toString("hex")}`,
      name,
      description: (body.description || "").trim(),
      color: body.color || "#E11D48",
      createdAt: new Date().toISOString(),
    };

    db.collections.push(collection);
    await writeDatabase(db);
    return NextResponse.json({ collection }, { status: 201 });
  } catch (error) {
    console.error("POST /api/collections error:", error);
    return NextResponse.json(
      { error: "Failed to create collection" },
      { status: 500 }
    );
  }
}
