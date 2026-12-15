import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { del, list, put } from "@vercel/blob";
import type {
  AssetCategory,
  StashAsset,
  StashDatabase,
  StashStats,
} from "@/types/asset";
import { detectCategoryFromFile } from "@/lib/categories";
import { CURRENT_DB_VERSION, createSeedCatalog } from "@/lib/demo-catalog";

export const IS_VERCEL_ENV = Boolean(process.env.VERCEL);
export const IS_BLOB_SYNC = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export type StorageMode = "blob-cloud" | "vercel-ephemeral" | "local-disk";
export const STORAGE_MODE: StorageMode = IS_BLOB_SYNC
  ? "blob-cloud"
  : IS_VERCEL_ENV
    ? "vercel-ephemeral"
    : "local-disk";

const BLOB_DB_PATH = "edit-stash/stash-db.json";
const DATA_DIR = IS_VERCEL_ENV
  ? path.join(os.tmpdir(), "edit-stash-data")
  : path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
export const PUBLIC_DIR = path.join(process.cwd(), "public");
const DB_FILE = path.join(DATA_DIR, "stash-db.json");

export function computeBufferSha256(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export async function saveUploadedFile(
  id: string,
  storedFileName: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (IS_BLOB_SYNC) {
    const blob = await put(`edit-stash/uploads/${storedFileName}`, buffer, {
      access: "public",
      contentType: mimeType,
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return blob.url;
  }
  await ensureDirs();
  await fs.writeFile(path.join(UPLOADS_DIR, storedFileName), buffer);
  return `/api/files/${id}`;
}

export async function deleteUploadedFile(asset: StashAsset): Promise<void> {
  if (asset.source !== "local") return;
  if (IS_BLOB_SYNC && asset.mediaUrl.startsWith("https://")) {
    await del(asset.mediaUrl).catch(() => {});
    return;
  }
  if (asset.storedFileName) {
    const target = path.resolve(UPLOADS_DIR, asset.storedFileName);
    if (target.startsWith(path.resolve(UPLOADS_DIR))) {
      await fs.unlink(target).catch(() => {});
    }
  }
}

async function ensureDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

function migrateDatabaseIfNeeded(parsed: StashDatabase): boolean {
  if ((parsed.version || 1) >= CURRENT_DB_VERSION) return false;
  const seed = createSeedCatalog();
  const existingColIds = new Set(parsed.collections.map((c) => c.id));
  for (const col of seed.collections) {
    if (!existingColIds.has(col.id)) {
      parsed.collections.push(col);
    }
  }
  const existingAssetIds = new Set(parsed.assets.map((a) => a.id));
  for (const asset of seed.assets) {
    if (!existingAssetIds.has(asset.id)) {
      parsed.assets.push(asset);
    }
  }
  parsed.version = CURRENT_DB_VERSION;
  return true;
}

export async function readDatabase(): Promise<StashDatabase> {
  if (IS_BLOB_SYNC) {
    try {
      const { blobs } = await list({ prefix: BLOB_DB_PATH, limit: 5 });
      const exact = blobs.find((b) => b.pathname === BLOB_DB_PATH) || blobs[0];
      if (exact?.url) {
        const res = await fetch(`${exact.url}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const parsed = (await res.json()) as StashDatabase;
          if (
            parsed &&
            Array.isArray(parsed.assets) &&
            Array.isArray(parsed.collections)
          ) {
            if (migrateDatabaseIfNeeded(parsed)) {
              await writeDatabase(parsed);
            }
            return parsed;
          }
        }
      }
    } catch (err) {
      console.warn("Vercel Blob readDatabase fallback:", err);
    }
    const seed = createSeedCatalog();
    await writeDatabase(seed);
    return seed;
  }

  await ensureDirs();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as StashDatabase;
    if (
      !parsed ||
      !Array.isArray(parsed.assets) ||
      !Array.isArray(parsed.collections)
    ) {
      throw new Error("Invalid DB schema");
    }

    if (migrateDatabaseIfNeeded(parsed)) {
      await writeDatabase(parsed);
    }

    return parsed;
  } catch {
    const seed = createSeedCatalog();
    await writeDatabase(seed);
    return seed;
  }
}

export async function writeDatabase(db: StashDatabase): Promise<void> {
  if (IS_BLOB_SYNC) {
    await put(BLOB_DB_PATH, JSON.stringify(db, null, 2), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }

  await ensureDirs();
  const tempFile = `${DB_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tempFile, DB_FILE);
}

export function computeStats(assets: StashAsset[]): StashStats {
  const byCategory: Record<AssetCategory, number> = {
    broll: 0,
    sfx: 0,
    overlay: 0,
    lut: 0,
    font: 0,
    texture: 0,
    meme: 0,
  };
  let totalSizeBytes = 0;
  let favoriteCount = 0;

  for (const a of assets) {
    byCategory[a.category] = (byCategory[a.category] || 0) + 1;
    totalSizeBytes += a.fileSize || 0;
    if (a.favorite) favoriteCount++;
  }

  return {
    totalAssets: assets.length,
    totalSizeBytes,
    favoriteCount,
    byCategory,
  };
}

export function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 120) || "asset.bin";
}

export function parseYouTubeId(urlStr: string): string | null {
  try {
    const u = new URL(urlStr);
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.replace("/", "").slice(0, 20) || null;
    }
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;
      const shorts = u.pathname.match(/\/shorts\/([a-zA-Z0-9_-]+)/);
      if (shorts) return shorts[1];
      const embed = u.pathname.match(/\/embed\/([a-zA-Z0-9_-]+)/);
      if (embed) return embed[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function parseGoogleFontFamily(urlStr: string): string | null {
  try {
    const u = new URL(urlStr);
    if (u.hostname.includes("fonts.googleapis.com")) {
      const fam = u.searchParams.get("family");
      if (fam) return fam.split(":")[0].replace(/\+/g, " ");
    }
    if (u.hostname.includes("fonts.google.com")) {
      const match = u.pathname.match(/\/specimen\/([^/]+)/);
      if (match) return decodeURIComponent(match[1]).replace(/\+/g, " ");
    }
  } catch {
    return null;
  }
  return null;
}

export function parseFontshareFamily(
  urlStr: string
): { family: string; slug: string; cssUrl: string } | null {
  try {
    const u = new URL(urlStr);
    if (u.hostname.includes("api.fontshare.com")) {
      const fParam = u.searchParams.get("f[]") || u.searchParams.get("f");
      if (fParam) {
        const slug = fParam.split("@")[0].trim().toLowerCase();
        const family = slug
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        return { family, slug, cssUrl: urlStr };
      }
    }
    if (u.hostname.includes("fontshare.com")) {
      const match = u.pathname.match(/\/fonts\/([a-z0-9-]+)/i);
      if (match) {
        const slug = match[1].toLowerCase();
        const family = slug
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        return {
          family,
          slug,
          cssUrl: `https://api.fontshare.com/v2/css?f[]=${slug}@400,600,700&display=swap`,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function inferCategoryFromUrl(urlStr: string): AssetCategory {
  const yt = parseYouTubeId(urlStr);
  if (yt) return "broll";
  const gf = parseGoogleFontFamily(urlStr);
  if (gf) return "font";
  const fsFont = parseFontshareFamily(urlStr);
  if (fsFont) return "font";
  try {
    const u = new URL(urlStr);
    return detectCategoryFromFile(u.pathname);
  } catch {
    return "overlay";
  }
}

export function inferMimeFromFilename(
  fileName: string,
  fallback = "application/octet-stream"
): string {
  const ext = path.extname(fileName).toLowerCase();
  const map: Record<string, string> = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mov": "video/quicktime",
    ".mkv": "video/x-matroska",
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".flac": "audio/flac",
    ".aac": "audio/aac",
    ".m4a": "audio/mp4",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".cube": "text/plain",
    ".3dl": "text/plain",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
  };
  return map[ext] || fallback;
}
