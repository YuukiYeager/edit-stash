import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { UPLOADS_DIR, readDatabase } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const asset = db.assets.find((a) => a.id === id);

    if (!asset || !asset.storedFileName) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const resolvedDir = path.resolve(UPLOADS_DIR);
    const filePath = path.resolve(UPLOADS_DIR, asset.storedFileName);
    if (!filePath.startsWith(resolvedDir)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let stat;
    try {
      stat = await fsp.stat(filePath);
    } catch {
      return NextResponse.json({ error: "Stored file missing" }, { status: 404 });
    }

    const fileSize = stat.size;
    const mimeType = asset.mimeType || "application/octet-stream";
    const download = new URL(request.url).searchParams.get("download") === "1";
    const safeDownloadName = (asset.fileName || asset.storedFileName).replace(
      /["\r\n]/g,
      "_"
    );

    const range = request.headers.get("range");
    if (range) {
      const match = range.match(/bytes=(\d+)-(\d*)/);
      if (match) {
        const start = parseInt(match[1], 10);
        const end = match[2] ? Math.min(parseInt(match[2], 10), fileSize - 1) : fileSize - 1;
        if (start >= fileSize || start > end) {
          return new NextResponse(null, {
            status: 416,
            headers: { "Content-Range": `bytes */${fileSize}` },
          });
        }
        const chunkSize = end - start + 1;
        const stream = fs.createReadStream(filePath, { start, end });
        const webStream = Readable.toWeb(stream) as ReadableStream;

        return new NextResponse(webStream, {
          status: 206,
          headers: {
            "Content-Range": `bytes ${start}-${end}/${fileSize}`,
            "Accept-Ranges": "bytes",
            "Content-Length": String(chunkSize),
            "Content-Type": mimeType,
            "Cache-Control": "private, max-age=3600",
          },
        });
      }
    }

    const stream = fs.createReadStream(filePath);
    const webStream = Readable.toWeb(stream) as ReadableStream;
    const headers: Record<string, string> = {
      "Content-Type": mimeType,
      "Content-Length": String(fileSize),
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, max-age=3600",
    };

    if (download) {
      headers["Content-Disposition"] = `attachment; filename="${safeDownloadName}"`;
    }

    return new NextResponse(webStream, { status: 200, headers });
  } catch (error) {
    console.error("GET /api/files/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to stream asset file" },
      { status: 500 }
    );
  }
}
