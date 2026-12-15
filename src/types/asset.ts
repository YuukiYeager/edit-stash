export type AssetCategory =
  | "broll"
  | "sfx"
  | "overlay"
  | "lut"
  | "font"
  | "texture"
  | "meme";

export type AssetSource = "local" | "url" | "demo";

export type PreviewBlendMode =
  | "normal"
  | "screen"
  | "multiply"
  | "overlay"
  | "lighten";

export interface AssetTechnicalMeta {
  width?: number;
  height?: number;
  duration?: number;
  fps?: number;
  codec?: string;
  sampleRate?: number;
  channels?: number;
  lutSize?: number;
  lutTitle?: string;
  fontFamily?: string;
  googleFontUrl?: string;
  blendMode?: PreviewBlendMode;
  dominantColors?: string[];
  aspectRatio?: string;
  embedProvider?: "youtube" | "vimeo" | "direct";
  embedId?: string;
  sha256?: string;
}

export interface StashAsset {
  id: string;
  title: string;
  description: string;
  category: AssetCategory;
  source: AssetSource;
  fileName?: string;
  storedFileName?: string;
  mimeType: string;
  fileSize?: number;
  mediaUrl: string;
  externalUrl?: string;
  thumbnailUrl?: string;
  tags: string[];
  collectionId: string | null;
  favorite: boolean;
  rating: number;
  notes: string;
  meta: AssetTechnicalMeta;
  createdAt: string;
  updatedAt: string;
}

export interface StashCollection {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
}

export interface StashDatabase {
  version: number;
  assets: StashAsset[];
  collections: StashCollection[];
}

export interface StashStats {
  totalAssets: number;
  totalSizeBytes: number;
  favoriteCount: number;
  byCategory: Record<AssetCategory, number>;
}
