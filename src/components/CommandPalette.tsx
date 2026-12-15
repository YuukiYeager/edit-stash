"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Play,
  Pause,
  Download,
  Copy,
  Check,
  X,
  Plus,
  CheckSquare,
  HardDriveDownload,
  CornerDownLeft,
  Volume2,
  Compass,
  ExternalLink,
  Globe,
  Disc3,
  Wand2,
} from "lucide-react";
import type { StashAsset } from "@/types/asset";
import { CATEGORY_MAP } from "@/lib/categories";
import {
  CURATED_RESOURCE_SOURCES,
  buildSourceSearchUrl,
} from "@/lib/resource-sources";

interface CommandPaletteProps {
  open: boolean;
  assets: StashAsset[];
  onClose: () => void;
  onSelectAsset: (asset: StashAsset) => void;
  onOpenQuickStash: () => void;
  onOpenResourceHub: () => void;
  onOpenLiveDiscover: () => void;
  onOpenSoundboard: () => void;
  onOpenMemeMaker: () => void;
  onToggleBatchMode: () => void;
  onExportBackup: () => void;
}

export function CommandPalette({
  open,
  assets,
  onClose,
  onSelectAsset,
  onOpenQuickStash,
  onOpenResourceHub,
  onOpenLiveDiscover,
  onOpenSoundboard,
  onOpenMemeMaker,
  onToggleBatchMode,
  onExportBackup,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingId(null);
  };

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      stopAudio();
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assets.slice(0, 12);
    return assets
      .filter((a) => {
        const hay = [
          a.title,
          a.description,
          a.category,
          a.fileName || "",
          ...a.tags,
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [assets, query]);

  const matchingSources = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CURATED_RESOURCE_SOURCES.filter((s) => {
      const hay = `${s.name} ${s.description} ${s.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 5);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const auditionAsset = (asset: StashAsset) => {
    const isAudio =
      asset.category === "sfx" ||
      asset.mimeType.startsWith("audio/") ||
      /\.(wav|mp3|ogg|flac|aac|m4a)$/i.test(asset.mediaUrl);
    if (!isAudio) return;

    if (playingId === asset.id) {
      stopAudio();
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingId(null);
    }
    audioRef.current.src = asset.mediaUrl;
    audioRef.current.play().catch(() => {});
    setPlayingId(asset.id);
  };

  const copyAssetLink = (asset: StashAsset) => {
    const target =
      asset.externalUrl ||
      (typeof window !== "undefined"
        ? `${window.location.origin}${asset.mediaUrl}`
        : asset.mediaUrl);
    navigator.clipboard.writeText(target).then(() => {
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId((p) => (p === asset.id ? null : p)), 1300);
    });
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(results.length - 1, i + 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        return;
      }
      const focused = results[activeIndex];
      if (!focused) return;

      // Space auditions audio when query is empty or cursor is at end & shift/ctrl not held
      if (
        e.key === " " &&
        (document.activeElement !== inputRef.current || query.trim() === "")
      ) {
        e.preventDefault();
        auditionAsset(focused);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        stopAudio();
        onSelectAsset(focused);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, activeIndex, query, onClose, onSelectAsset, playingId]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-3 pt-[10vh] backdrop-blur-sm sm:px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#0D0F14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-rose-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any SFX, LUT, B-roll, Overlay, Font, or Meme..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Actions Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.07] bg-[#090B10] px-4 py-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenQuickStash();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-500/25"
          >
            <Plus className="h-3 w-3" />
            Quick Stash
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLiveDiscover();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/25"
          >
            <Globe className="h-3 w-3" />
            Live Discover
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSoundboard();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25"
          >
            <Disc3 className="h-3 w-3" />
            Soundboard
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMemeMaker();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/15 px-2.5 py-1 text-[11px] font-medium text-purple-200 hover:bg-purple-500/25"
          >
            <Wand2 className="h-3 w-3" />
            Meme Maker
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenResourceHub();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25"
          >
            <Compass className="h-3 w-3" />
            Source Hub ({CURATED_RESOURCE_SOURCES.length})
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onToggleBatchMode();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/10"
          >
            <CheckSquare className="h-3 w-3 text-cyan-400" />
            Batch Select &amp; ZIP
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onExportBackup();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/10"
          >
            <HardDriveDownload className="h-3 w-3 text-emerald-400" />
            Export Vault JSON
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && matchingSources.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No assets or sources matched &ldquo;{query}&rdquo;
            </div>
          ) : (
            <>
              {results.map((asset, idx) => {
              const cat = CATEGORY_MAP[asset.category];
              const isSelected = idx === activeIndex;
              const isAudio =
                asset.category === "sfx" || asset.mimeType.startsWith("audio/");
              const isPlaying = playingId === asset.id;
              const downloadHref =
                asset.source === "local"
                  ? `${asset.mediaUrl}?download=1`
                  : asset.mediaUrl;

              return (
                <div
                  key={asset.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    stopAudio();
                    onSelectAsset(asset);
                    onClose();
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    isSelected
                      ? "bg-white/[0.09] text-white"
                      : "text-slate-300 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${cat.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
                      {cat.shortLabel}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {asset.title}
                      </p>
                      <p className="truncate font-mono text-[10px] text-slate-400">
                        {asset.tags.slice(0, 4).map((t) => `#${t}`).join(" ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {isAudio && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          auditionAsset(asset);
                        }}
                        title="Audition SFX (Space)"
                        className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                          isPlaying
                            ? "border-emerald-400 bg-emerald-500 text-slate-950"
                            : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/30"
                        }`}
                      >
                        {isPlaying ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyAssetLink(asset);
                      }}
                      title="Copy Link"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
                    >
                      {copiedId === asset.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {asset.source !== "url" && (
                      <a
                        href={downloadHref}
                        download={asset.fileName || true}
                        onClick={(e) => e.stopPropagation()}
                        title="Download"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}

              {matchingSources.length > 0 && (
                <div className="mt-2 border-t border-white/10 pt-2">
                  <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    Curated External Sources
                  </p>
                  {matchingSources.map((src) => (
                    <a
                      key={src.id}
                      href={buildSourceSearchUrl(src, query)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => onClose()}
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-slate-300 transition-colors hover:bg-white/[0.07] hover:text-white"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {src.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {src.description}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                        <ExternalLink className="h-3 w-3" />
                        Open
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Keyboard Hints Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#080A0E] px-4 py-2 font-mono text-[10px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" /> Enter: Inspect
            </span>
            <span className="inline-flex items-center gap-1">
              <Volume2 className="h-3 w-3 text-emerald-400" /> Click Play / Space: Audition SFX
            </span>
          </div>
          <span>Esc: Close</span>
        </div>
      </div>
    </div>
  );
}
