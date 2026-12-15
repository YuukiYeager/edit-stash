"use client";

import React from "react";
import type { StashAsset } from "@/types/asset";
import { VideoPreview } from "./VideoPreview";
import { AudioWaveformPreview } from "./AudioWaveformPreview";
import { LutPreview } from "./LutPreview";
import { FontPreview } from "./FontPreview";
import { VisualOverlayPreview } from "./VisualOverlayPreview";

interface AssetPreviewProps {
  asset: StashAsset;
  mode: "card" | "inspector";
  fontSampleText?: string;
}

export function AssetPreview({
  asset,
  mode,
  fontSampleText,
}: AssetPreviewProps) {
  const isVideoMime =
    asset.mimeType.startsWith("video/") ||
    asset.meta.embedProvider === "youtube" ||
    /\.(mp4|mov|webm|mkv)(\?|$)/i.test(asset.mediaUrl);

  const isAudioMime =
    asset.mimeType.startsWith("audio/") ||
    /\.(wav|mp3|ogg|flac|aac|m4a)(\?|$)/i.test(asset.mediaUrl);

  if (asset.category === "lut") {
    return <LutPreview asset={asset} mode={mode} />;
  }
  if (asset.category === "font") {
    return (
      <FontPreview asset={asset} mode={mode} sampleText={fontSampleText} />
    );
  }
  if (asset.category === "sfx" || isAudioMime) {
    return <AudioWaveformPreview asset={asset} mode={mode} />;
  }
  if (asset.category === "broll" || isVideoMime) {
    return <VideoPreview asset={asset} mode={mode} />;
  }
  return <VisualOverlayPreview asset={asset} mode={mode} />;
}
