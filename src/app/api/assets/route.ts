import { NextRequest, NextResponse } from "next/server";
import { computeStats, readDatabase } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const db = await readDatabase();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const category = searchParams.get("category") || "all";
    const collectionId = searchParams.get("collectionId") || "";
    const favorite = searchParams.get("favorite") === "true";
    const tag = (searchParams.get("tag") || "").trim().toLowerCase();
    const sort = searchParams.get("sort") || "newest";

    const stats = computeStats(db.assets);

    let filtered = [...db.assets];
    if (category && category !== "all") {
      filtered = filtered.filter((a) => a.category === category);
    }
    if (collectionId) {
      filtered = filtered.filter((a) => a.collectionId === collectionId);
    }
    if (favorite) {
      filtered = filtered.filter((a) => a.favorite);
    }
    if (tag) {
      filtered = filtered.filter((a) =>
        a.tags.some((t) => t.toLowerCase() === tag)
      );
    }
    if (q) {
      filtered = filtered.filter((a) => {
        const haystack = [
          a.title,
          a.description,
          a.fileName || "",
          a.notes,
          a.category,
          ...a.tags,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    switch (sort) {
      case "oldest":
        filtered.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        break;
      case "name":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "size":
        filtered.sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0));
        break;
      case "rating":
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      default:
        filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }

    return NextResponse.json({
      assets: filtered,
      allAssetsCount: db.assets.length,
      collections: db.collections,
      stats,
    });
  } catch (error) {
    console.error("GET /api/assets error:", error);
    return NextResponse.json(
      { error: "Failed to load stash assets" },
      { status: 500 }
    );
  }
}
