"use client";

import React from "react";
import {
  Star,
  Download,
  ExternalLink,
  Copy,
  Check,
  HardDrive,
  Globe,
} from "lucide-react";
import type { StashAsset } from "@/types/asset";
import { CATEGORY_MAP, formatBytes } from "@/lib/categories";
import { AssetPreview } from "./previews/AssetPreview";

interface AssetCardProps {
  asset: StashAsset;
  compact?: boolean;
  selected?: boolean;
  selectionMode?: boolean;
  batchSelected?: boolean;
  fontSampleText?: string;
  onSelect: (asset: StashAsset) => void;
  onToggleBatchSelect: (id: string) => void;
  onToggleFavorite: (asset: StashAsset) => void;
  onTagClick: (tag: string) => void;
}

export const AssetCard = React.memo(function AssetCard({
  asset,
  compact = false,
  selected = false,
  selectionMode = false,
  batchSelected = false,
  fontSampleText,
  onSelect,
  onToggleBatchSelect,
  onToggleFavorite,
  onTagClick,
}: AssetCardProps) {
  const [copied, setCopied] = React.useState(false);
  const cat = CATEGORY_MAP[asset.category];

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const target =
      asset.externalUrl ||
      (typeof window !== "undefined"
        ? `${window.location.origin}${asset.mediaUrl}`
        : asset.mediaUrl);
    navigator.clipboard.writeText(target).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const downloadHref =
    asset.source === "local"
      ? `${asset.mediaUrl}?download=1`
      : asset.mediaUrl;

  const handleCardClick = (e: React.MouseEvent) => {
    if (selectionMode || e.shiftKey) {
      e.preventDefault();
      onToggleBatchSelect(asset.id);
      return;
    }
    onSelect(asset);
  };

  return (
    <article
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (selectionMode) onToggleBatchSelect(asset.id);
          else onSelect(asset);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Inspect ${asset.title}`}
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-[#13161E] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
        batchSelected
          ? "border-cyan-400/80 ring-1 ring-cyan-400/40 bg-[#141C28]"
          : selected
            ? "border-rose-500/70 shadow-[0_0_0_1px_rgba(225,29,72,0.45),0_12px_32px_rgba(0,0,0,0.55)]"
            : "border-white/[0.08] hover:border-white/[0.2] hover:bg-[#171B25]"
      }`}
    >
      {/* Top Preview Frame */}
      <div className="relative overflow-hidden border-b border-white/[0.06]">
        <AssetPreview
          asset={asset}
          mode="card"
          fontSampleText={fontSampleText}
        />

        {/* Batch Select Checkbox + Category Badge top-left */}
        <div className="absolute left-2 top-2 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBatchSelect(asset.id);
            }}
            aria-label={batchSelected ? "Deselect asset" : "Select asset for batch pack"}
            className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border backdrop-blur-md transition-all ${
              batchSelected
                ? "border-cyan-400 bg-cyan-500 text-slate-950"
                : selectionMode
                  ? "border-white/30 bg-black/75 text-transparent hover:border-cyan-400"
                  : "border-white/15 bg-black/60 text-transparent opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:border-cyan-400"
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </button>

          <span
            className={`pointer-events-none inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide backdrop-blur-md ${cat.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
            {cat.shortLabel}
          </span>
        </div>

        {/* Quick Favorite Action top-right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(asset);
          }}
          aria-label={
            asset.favorite ? "Remove from favorites" : "Add to favorites"
          }
          className={`absolute right-2 top-2 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
            asset.favorite
              ? "border-amber-400/50 bg-amber-500/20 text-amber-300"
              : "border-white/10 bg-black/60 text-slate-300 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-black/80 hover:text-white"
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 ${asset.favorite ? "fill-amber-400 text-amber-400" : ""}`}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className={`flex flex-1 flex-col gap-2 ${compact ? "p-2.5" : "p-3.5"}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-100 group-hover:text-white">
              {asset.title}
            </h3>
            {!compact && (
              <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                {asset.description || asset.fileName}
              </p>
            )}
          </div>
        </div>

        {/* Tags */}
        {!compact && asset.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {asset.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(tag);
                }}
                className="cursor-pointer rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:bg-white/[0.12] hover:text-slate-100"
              >
                #{tag}
              </button>
            ))}
            {asset.tags.length > 3 && (
              <span className="font-mono text-[10px] text-slate-500">
                +{asset.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer metadata & actions */}
        <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span
              className="inline-flex items-center gap-1 text-slate-400"
              title={
                asset.source === "url"
                  ? "External URL Stash"
                  : asset.source === "demo"
                    ? "Demo Starter Pack"
                    : "Stored Locally"
              }
            >
              {asset.source === "url" ? (
                <Globe className="h-3 w-3 text-sky-400" />
              ) : (
                <HardDrive className="h-3 w-3 text-slate-400" />
              )}
              {asset.source === "url" ? "URL" : formatBytes(asset.fileSize)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopy}
              title="Copy link / path"
              aria-label="Copy asset link"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {asset.source === "url" ? (
              <a
                href={asset.externalUrl || asset.mediaUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Open source URL"
                aria-label="Open external URL"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <a
                href={downloadHref}
                download={asset.fileName || true}
                onClick={(e) => e.stopPropagation()}
                title="Download asset"
                aria-label="Download asset"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});
