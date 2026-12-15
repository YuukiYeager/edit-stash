import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import type {
  AssetCategory,
  StashAsset,
  StashCollection,
  StashDatabase,
  StashStats,
} from "@/types/asset";
import { detectCategoryFromFile } from "@/lib/categories";

export const IS_VERCEL_ENV = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL_ENV
  ? path.join(os.tmpdir(), "edit-stash-data")
  : path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
export const PUBLIC_DIR = path.join(process.cwd(), "public");
const DB_FILE = path.join(DATA_DIR, "stash-db.json");

export function computeBufferSha256(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function createInitialSeed(): StashDatabase {
  const now = new Date().toISOString();

  const collections: StashCollection[] = [
    {
      id: "col-youtube-kit",
      name: "YouTube Edit Kit",
      description: "Core transitions, SFX, lower thirds, and impact hits",
      color: "#E11D48",
      createdAt: now,
    },
    {
      id: "col-cinema-grade",
      name: "Cinema Look Pack",
      description: "3D LUTs, 35mm grain, and anamorphic overlays",
      color: "#F59E0B",
      createdAt: now,
    },
    {
      id: "col-meme-vault",
      name: "Meme & Viral Vault",
      description: "Reaction sounds, comic stickers, and parody graphics",
      color: "#A855F7",
      createdAt: now,
    },
  ];

  const assets: StashAsset[] = [
    {
      id: "demo-lut-teal-orange",
      title: "Teal & Orange Cinema",
      description: "Classic blockbuster color grade pushing shadows teal and skin highlights warm amber.",
      category: "lut",
      source: "demo",
      fileName: "teal-orange-cinema.cube",
      mimeType: "text/plain",
      fileSize: 21800,
      mediaUrl: "/demo-assets/teal-orange-cinema.cube",
      tags: ["cinema", "blockbuster", "teal-orange", "rec709"],
      collectionId: "col-cinema-grade",
      favorite: true,
      rating: 5,
      notes: "Best at 65-80% intensity on Rec.709 footage.",
      meta: {
        lutSize: 9,
        lutTitle: "Teal & Orange Cinema",
        dominantColors: ["#0D9488", "#F59E0B", "#0F172A"],
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-sfx-sub-boom",
      title: "Cinematic Sub Boom",
      description: "Deep trailer-style pitch-drop sub impact with dark atmospheric tail.",
      category: "sfx",
      source: "demo",
      fileName: "cinematic-sub-boom.wav",
      mimeType: "audio/wav",
      fileSize: 176444,
      mediaUrl: "/demo-assets/cinematic-sub-boom.wav",
      tags: ["impact", "boom", "trailer", "bass-drop"],
      collectionId: "col-youtube-kit",
      favorite: true,
      rating: 5,
      notes: "Layer -6dB under title card reveal.",
      meta: {
        duration: 2.0,
        sampleRate: 44100,
        channels: 1,
        codec: "PCM 16-bit WAV",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-overlay-rec-hud",
      title: "Cinema 4K REC Viewfinder HUD",
      description: "Transparent camera viewfinder overlay with 24fps indicator, safe guides, and timecode.",
      category: "overlay",
      source: "demo",
      fileName: "rec-viewfinder-hud.svg",
      mimeType: "image/svg+xml",
      fileSize: 1240,
      mediaUrl: "/demo-assets/rec-viewfinder-hud.svg",
      tags: ["hud", "camera", "rec", "alpha", "viewfinder"],
      collectionId: "col-youtube-kit",
      favorite: true,
      rating: 5,
      notes: "Drop directly above B-roll track, alpha channel ready.",
      meta: {
        width: 1920,
        height: 1080,
        aspectRatio: "16:9",
        blendMode: "normal",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-sfx-whoosh",
      title: "Air Whoosh Transition",
      description: "Clean swept air whoosh ideal for whip pans, speed ramps, and text slide-ins.",
      category: "sfx",
      source: "demo",
      fileName: "whoosh-transition.wav",
      mimeType: "audio/wav",
      fileSize: 75014,
      mediaUrl: "/demo-assets/whoosh-transition.wav",
      tags: ["whoosh", "transition", "motion", "speed-ramp"],
      collectionId: "col-youtube-kit",
      favorite: false,
      rating: 4,
      notes: "Align peak transient exactly on the cut frame.",
      meta: {
        duration: 0.85,
        sampleRate: 44100,
        channels: 1,
        codec: "PCM 16-bit WAV",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-font-syne",
      title: "Syne ExtraBold Display",
      description: "Wide geometric display font for bold YouTube thumbnails, kinetic typography, and intros.",
      category: "font",
      source: "url",
      fileName: "Syne (Google Fonts)",
      mimeType: "font/woff2",
      mediaUrl: "https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&display=swap",
      externalUrl: "https://fonts.google.com/specimen/Syne",
      tags: ["display", "headline", "thumbnail", "modern"],
      collectionId: "col-youtube-kit",
      favorite: true,
      rating: 5,
      notes: "Tight tracking (-0.03em) works best for full-bleed titles.",
      meta: {
        fontFamily: "Syne",
        googleFontUrl:
          "https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&display=swap",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-overlay-flare",
      title: "Anamorphic Cyan Lens Flare",
      description: "Horizontal sci-fi optical streak flare ready for Screen or Add compositing.",
      category: "overlay",
      source: "demo",
      fileName: "anamorphic-flare-cyan.svg",
      mimeType: "image/svg+xml",
      fileSize: 1580,
      mediaUrl: "/demo-assets/anamorphic-flare-cyan.svg",
      tags: ["flare", "anamorphic", "vfx", "screen-blend", "cyan"],
      collectionId: "col-cinema-grade",
      favorite: false,
      rating: 4,
      notes: "Set blend mode to Screen or Linear Dodge (Add).",
      meta: {
        width: 1600,
        height: 900,
        aspectRatio: "16:9",
        blendMode: "screen",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-meme-tbc",
      title: "To Be Continued Arrow",
      description: "Classic transparent editing graphic sticker for cliffhanger freeze-frame cuts.",
      category: "meme",
      source: "demo",
      fileName: "to-be-continued-arrow.svg",
      mimeType: "image/svg+xml",
      fileSize: 780,
      mediaUrl: "/demo-assets/to-be-continued-arrow.svg",
      tags: ["meme", "cliffhanger", "sticker", "freeze-frame"],
      collectionId: "col-meme-vault",
      favorite: true,
      rating: 5,
      notes: "Pair with sepia tint + guitar bass drop.",
      meta: {
        width: 920,
        height: 260,
        blendMode: "normal",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-sfx-vine-boom",
      title: "Punchy Meme Bass Boom",
      description: "Overdriven meme impact sound effect for comedic zooms and deadpan reactions.",
      category: "sfx",
      source: "demo",
      fileName: "meme-vine-boom.wav",
      mimeType: "audio/wav",
      fileSize: 110294,
      mediaUrl: "/demo-assets/meme-vine-boom.wav",
      tags: ["meme", "boom", "comedy", "reaction", "sfx"],
      collectionId: "col-meme-vault",
      favorite: false,
      rating: 4,
      notes: "Classic comedic timing punctuation.",
      meta: {
        duration: 1.25,
        sampleRate: 44100,
        channels: 1,
        codec: "PCM 16-bit WAV",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-lut-fuji",
      title: "Fuji Nostalgia 35mm",
      description: "Soft lifted shadows, lush filmic greens, and warm vintage skin highlights.",
      category: "lut",
      source: "demo",
      fileName: "fuji-nostalgia-35mm.cube",
      mimeType: "text/plain",
      fileSize: 21800,
      mediaUrl: "/demo-assets/fuji-nostalgia-35mm.cube",
      tags: ["film", "fuji", "vintage", "35mm", "vlog"],
      collectionId: "col-cinema-grade",
      favorite: false,
      rating: 4,
      notes: "Great for travel vlogs and daylight portraits.",
      meta: {
        lutSize: 9,
        lutTitle: "Fuji Nostalgia 35mm",
        dominantColors: ["#15803D", "#D97706", "#1E293B"],
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-texture-grain",
      title: "35mm Fine Film Grain",
      description: "Neutral gray 35mm organic noise texture designed for Overlay / Soft Light blending.",
      category: "texture",
      source: "demo",
      fileName: "35mm-film-grain.svg",
      mimeType: "image/svg+xml",
      fileSize: 640,
      mediaUrl: "/demo-assets/35mm-film-grain.svg",
      tags: ["grain", "film", "texture", "analog", "overlay-blend"],
      collectionId: "col-cinema-grade",
      favorite: false,
      rating: 4,
      notes: "Use Overlay blend at 18-30% opacity over final timeline.",
      meta: {
        width: 600,
        height: 600,
        aspectRatio: "1:1",
        blendMode: "overlay",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-font-bebas",
      title: "Bebas Neue Condensed",
      description: "Tall all-caps impact display font for viral shorts captions and bold poster headlines.",
      category: "font",
      source: "url",
      fileName: "Bebas Neue (Google Fonts)",
      mimeType: "font/woff2",
      mediaUrl: "https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap",
      externalUrl: "https://fonts.google.com/specimen/Bebas+Neue",
      tags: ["condensed", "shorts", "captions", "poster"],
      collectionId: "col-meme-vault",
      favorite: false,
      rating: 5,
      notes: "Pair with 4px black stroke + drop shadow for Reels/TikTok.",
      meta: {
        fontFamily: "Bebas Neue",
        googleFontUrl: "https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-meme-breaking",
      title: "Breaking News Lower Third",
      description: "Broadcast-style parody lower-third graphic with transparent background.",
      category: "meme",
      source: "demo",
      fileName: "breaking-news-lower-third.svg",
      mimeType: "image/svg+xml",
      fileSize: 820,
      mediaUrl: "/demo-assets/breaking-news-lower-third.svg",
      tags: ["lower-third", "news", "parody", "meme", "broadcast"],
      collectionId: "col-meme-vault",
      favorite: false,
      rating: 4,
      notes: "Slide up from bottom with 12-frame ease-out.",
      meta: {
        width: 1280,
        height: 280,
        blendMode: "normal",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-sfx-click",
      title: "UI Crisp Shutter Click",
      description: "Short tactile mechanical click for UI pop-ups, bullet points, and photo snap cuts.",
      category: "sfx",
      source: "demo",
      fileName: "ui-crisp-click.wav",
      mimeType: "audio/wav",
      fileSize: 14156,
      mediaUrl: "/demo-assets/ui-crisp-click.wav",
      tags: ["ui", "click", "pop", "shutter", "micro-sfx"],
      collectionId: "col-youtube-kit",
      favorite: false,
      rating: 4,
      notes: "Pitch shift +2/-2 semitones for quick sequences.",
      meta: {
        duration: 0.16,
        sampleRate: 44100,
        channels: 1,
        codec: "PCM 16-bit WAV",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-lut-noir",
      title: "Noir High Contrast B&W",
      description: "Dramatic monochrome silver-gelatin contrast with subtle cool shadow depth.",
      category: "lut",
      source: "demo",
      fileName: "noir-high-contrast.cube",
      mimeType: "text/plain",
      fileSize: 21800,
      mediaUrl: "/demo-assets/noir-high-contrast.cube",
      tags: ["bw", "noir", "monochrome", "documentary"],
      collectionId: "col-cinema-grade",
      favorite: false,
      rating: 4,
      notes: "Strong contrast for dramatic flashback cuts.",
      meta: {
        lutSize: 9,
        lutTitle: "Noir High Contrast B&W",
        dominantColors: ["#E2E8F0", "#64748B", "#0F172A"],
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-texture-halftone",
      title: "Comic Halftone Dots",
      description: "High-contrast neon-accent comic halftone pattern for thumbnails and motion cutouts.",
      category: "texture",
      source: "demo",
      fileName: "halftone-comic-dots.svg",
      mimeType: "image/svg+xml",
      fileSize: 540,
      mediaUrl: "/demo-assets/halftone-comic-dots.svg",
      tags: ["halftone", "comic", "dots", "thumbnail", "texture"],
      collectionId: "col-meme-vault",
      favorite: false,
      rating: 4,
      notes: "Works well masked behind subject cutouts.",
      meta: {
        width: 600,
        height: 600,
        aspectRatio: "1:1",
        blendMode: "screen",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-overlay-letterbox",
      title: "2.35:1 Cinema Matte & Guides",
      description: "Widescreen anamorphic letterbox bars paired with rule-of-thirds framing lines.",
      category: "overlay",
      source: "demo",
      fileName: "letterbox-235-guides.svg",
      mimeType: "image/svg+xml",
      fileSize: 740,
      mediaUrl: "/demo-assets/letterbox-235-guides.svg",
      tags: ["letterbox", "2.35", "cinema", "guides", "crop"],
      collectionId: "col-cinema-grade",
      favorite: false,
      rating: 4,
      notes: "Reference guide while framing B-roll shots.",
      meta: {
        width: 1920,
        height: 1080,
        aspectRatio: "16:9",
        blendMode: "normal",
      },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "demo-broll-sample-url",
      title: "Big Buck Bunny — Sample Cinema B-Roll",
      description: "External HD MP4 B-roll reference stashed from URL to test hover-play & timeline scrubbing.",
      category: "broll",
      source: "url",
      fileName: "ForBiggerBlazes.mp4",
      mimeType: "video/mp4",
      mediaUrl:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      externalUrl:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      tags: ["b-roll", "hd", "sample", "video", "url-stash"],
      collectionId: "col-youtube-kit",
      favorite: true,
      rating: 4,
      notes: "Hover card to auto-preview silently, or open Inspector for full transport controls.",
      meta: {
        width: 1280,
        height: 720,
        duration: 15,
        fps: 24,
        aspectRatio: "16:9",
        embedProvider: "direct",
      },
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    version: 1,
    collections,
    assets,
  };
}

async function ensureDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function readDatabase(): Promise<StashDatabase> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as StashDatabase;
    if (!parsed || !Array.isArray(parsed.assets) || !Array.isArray(parsed.collections)) {
      throw new Error("Invalid DB schema");
    }
    return parsed;
  } catch {
    const seed = createInitialSeed();
    await writeDatabase(seed);
    return seed;
  }
}

export async function writeDatabase(db: StashDatabase): Promise<void> {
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

export function inferCategoryFromUrl(urlStr: string): AssetCategory {
  const yt = parseYouTubeId(urlStr);
  if (yt) return "broll";
  const gf = parseGoogleFontFamily(urlStr);
  if (gf) return "font";
  try {
    const u = new URL(urlStr);
    return detectCategoryFromFile(u.pathname);
  } catch {
    return "overlay";
  }
}

export function inferMimeFromFilename(fileName: string, fallback = "application/octet-stream"): string {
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
