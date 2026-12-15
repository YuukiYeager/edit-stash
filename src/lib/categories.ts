import type { AssetCategory } from "@/types/asset";

export interface CategoryConfig {
  id: AssetCategory;
  label: string;
  shortLabel: string;
  description: string;
  accentHex: string;
  badgeClass: string;
  dotClass: string;
  ringClass: string;
  extensions: string[];
}

export const ASSET_CATEGORIES: CategoryConfig[] = [
  {
    id: "broll",
    label: "B-Roll & Footage",
    shortLabel: "B-Roll",
    description: "Video clips, motion backgrounds, stock shots",
    accentHex: "#06B6D4",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    dotClass: "bg-cyan-400",
    ringClass: "focus-visible:ring-cyan-400",
    extensions: [".mp4", ".mov", ".webm", ".mkv", ".m4v", ".avi"],
  },
  {
    id: "sfx",
    label: "SFX & Audio",
    shortLabel: "SFX",
    description: "Whooshes, risers, impacts, foley, music stems",
    accentHex: "#10B981",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-400",
    ringClass: "focus-visible:ring-emerald-400",
    extensions: [".wav", ".mp3", ".ogg", ".flac", ".aac", ".m4a"],
  },
  {
    id: "overlay",
    label: "Overlay & VFX",
    shortLabel: "Overlay",
    description: "HUDs, flares, alpha PNGs, transitions, green screen",
    accentHex: "#A855F7",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    dotClass: "bg-purple-400",
    ringClass: "focus-visible:ring-purple-400",
    extensions: [".png", ".svg", ".webp", ".gif"],
  },
  {
    id: "lut",
    label: "LUT & Color",
    shortLabel: "LUT",
    description: ".cube / .3dl color grading lookup tables",
    accentHex: "#F59E0B",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    dotClass: "bg-amber-400",
    ringClass: "focus-visible:ring-amber-400",
    extensions: [".cube", ".3dl", ".look"],
  },
  {
    id: "font",
    label: "Fonts & Type",
    shortLabel: "Font",
    description: "Display typefaces, subtitles, HUD mono fonts",
    accentHex: "#38BDF8",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    dotClass: "bg-sky-400",
    ringClass: "focus-visible:ring-sky-400",
    extensions: [".ttf", ".otf", ".woff", ".woff2"],
  },
  {
    id: "texture",
    label: "Textures & Grain",
    shortLabel: "Texture",
    description: "Film grain, paper grit, halftones, light leaks",
    accentHex: "#F97316",
    badgeClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    dotClass: "bg-orange-400",
    ringClass: "focus-visible:ring-orange-400",
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".svg"],
  },
  {
    id: "meme",
    label: "Memes & Graphics",
    shortLabel: "Meme",
    description: "Reaction clips, stickers, PNG cutouts, lower thirds",
    accentHex: "#F43F5E",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    dotClass: "bg-rose-400",
    ringClass: "focus-visible:ring-rose-400",
    extensions: [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".mp4", ".webm"],
  },
];

export const CATEGORY_MAP: Record<AssetCategory, CategoryConfig> =
  ASSET_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<AssetCategory, CategoryConfig>
  );

export function detectCategoryFromFile(
  fileName: string,
  mimeType?: string
): AssetCategory {
  const lower = fileName.toLowerCase();
  const mime = (mimeType || "").toLowerCase();

  if (lower.endsWith(".cube") || lower.endsWith(".3dl") || lower.endsWith(".look")) {
    return "lut";
  }
  if (
    lower.endsWith(".ttf") ||
    lower.endsWith(".otf") ||
    lower.endsWith(".woff") ||
    lower.endsWith(".woff2") ||
    mime.startsWith("font/")
  ) {
    return "font";
  }
  if (
    mime.startsWith("audio/") ||
    /\.(wav|mp3|ogg|flac|aac|m4a)$/i.test(lower)
  ) {
    return "sfx";
  }
  if (
    mime.startsWith("video/") ||
    /\.(mp4|mov|webm|mkv|m4v|avi)$/i.test(lower)
  ) {
    if (/meme|reaction|greenscreen|chroma/i.test(lower)) return "meme";
    if (/overlay|flare|transition|hud|vfx|alpha/i.test(lower)) return "overlay";
    return "broll";
  }
  if (mime.startsWith("image/") || /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(lower)) {
    if (/meme|sticker|reaction|funny|pepe|arrow/i.test(lower)) return "meme";
    if (/grain|texture|paper|grit|noise|halftone|dust|scratch|fabric/i.test(lower)) {
      return "texture";
    }
    if (/overlay|hud|flare|frame|matte|vfx|alpha|border|rec/i.test(lower)) {
      return "overlay";
    }
    if (lower.endsWith(".png") || lower.endsWith(".svg") || lower.endsWith(".gif")) {
      return "overlay";
    }
    return "texture";
  }
  return "overlay";
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx++;
  }
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

export function formatDuration(seconds?: number): string {
  if (seconds === undefined || seconds === null || Number.isNaN(seconds)) return "—";
  const total = Math.max(0, seconds);
  const mins = Math.floor(total / 60);
  const secs = Math.floor(total % 60);
  const tenths = Math.floor((total - Math.floor(total)) * 10);
  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }
  return `0:${secs.toString().padStart(2, "0")}.${tenths}`;
}
