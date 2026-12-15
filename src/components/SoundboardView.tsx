"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Volume2,
  Square,
  Sliders,
  Search,
  Star,
  Download,
  Layers,
} from "lucide-react";
import type { StashAsset } from "@/types/asset";
import { formatDuration } from "@/lib/categories";

interface SoundboardViewProps {
  assets: StashAsset[];
  onInspectAsset: (asset: StashAsset) => void;
}

const HOTKEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "Q",
  "W",
  "E",
  "R",
  "T",
  "Y",
  "U",
  "I",
  "O",
];

const PAD_ACCENTS = [
  "border-rose-500/40 hover:border-rose-400 bg-rose-500/10",
  "border-emerald-500/40 hover:border-emerald-400 bg-emerald-500/10",
  "border-cyan-500/40 hover:border-cyan-400 bg-cyan-500/10",
  "border-amber-500/40 hover:border-amber-400 bg-amber-500/10",
  "border-purple-500/40 hover:border-purple-400 bg-purple-500/10",
  "border-sky-500/40 hover:border-sky-400 bg-sky-500/10",
];

export function SoundboardView({
  assets,
  onInspectAsset,
}: SoundboardViewProps) {
  const [query, setQuery] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  const [overlapMode, setOverlapMode] = useState(true);
  const [volume, setVolume] = useState(90);
  const [pitchSemitones, setPitchSemitones] = useState(0);
  const [activePadIds, setActivePadIds] = useState<Record<string, number>>({});

  const activeAudiosRef = useRef<Set<HTMLAudioElement>>(new Set());

  const sfxAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      const isAudio =
        a.category === "sfx" ||
        a.mimeType.startsWith("audio/") ||
        /\.(wav|mp3|ogg|flac|aac|m4a)(\?|$)/i.test(a.mediaUrl);
      if (!isAudio) return false;
      // Exclude non-playable external bookmark pages
      if (a.source === "url" && a.mimeType === "text/html") return false;
      if (favOnly && !a.favorite) return false;
      if (q) {
        const hay = `${a.title} ${a.description} ${a.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, query, favOnly]);

  const stopAll = useCallback(() => {
    activeAudiosRef.current.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
    activeAudiosRef.current.clear();
    setActivePadIds({});
  }, []);

  useEffect(() => {
    return () => stopAll();
  }, [stopAll]);

  const triggerPad = useCallback(
    (asset: StashAsset) => {
      if (!overlapMode) {
        stopAll();
      }
      const audio = new Audio(asset.mediaUrl) as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      audio.volume = Math.max(0, Math.min(1, volume / 100));
      audio.playbackRate = Math.pow(2, pitchSemitones / 12);
      if ("preservesPitch" in audio) audio.preservesPitch = false;
      if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = false;

      activeAudiosRef.current.add(audio);
      setActivePadIds((prev) => ({
        ...prev,
        [asset.id]: (prev[asset.id] || 0) + 1,
      }));

      const cleanup = () => {
        activeAudiosRef.current.delete(audio);
        setActivePadIds((prev) => {
          const next = (prev[asset.id] || 1) - 1;
          if (next <= 0) {
            const copy = { ...prev };
            delete copy[asset.id];
            return copy;
          }
          return { ...prev, [asset.id]: next };
        });
      };

      audio.onended = cleanup;
      audio.onerror = cleanup;
      audio.play().catch(cleanup);
    },
    [overlapMode, volume, pitchSemitones, stopAll]
  );

  // Hotkeys 1-9 & Q-O to fire pads, Space/Esc to stop all
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isInput || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Escape") {
        e.preventDefault();
        stopAll();
        return;
      }

      const key = e.key.toUpperCase();
      const idx = HOTKEYS.indexOf(key);
      if (idx !== -1 && sfxAssets[idx]) {
        e.preventDefault();
        triggerPad(sfxAssets[idx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sfxAssets, triggerPad, stopAll]);

  return (
    <div className="space-y-5">
      {/* Studio Deck Control Header */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#11191A] via-[#0D1017] to-[#0A0C12] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
              <Volume2 className="h-3 w-3" />
              Live SFX &amp; Meme Soundboard · {sfxAssets.length} Pads
            </div>
            <h1 className="mt-2 text-lg font-bold text-white sm:text-xl">
              Instant Trigger Soundboard Deck
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Klik pad atau tekan keyboard <kbd className="rounded border border-white/15 bg-white/10 px-1 py-0.5 font-mono text-[10px] text-white">1–9</kbd> / <kbd className="rounded border border-white/15 bg-white/10 px-1 py-0.5 font-mono text-[10px] text-white">Q–O</kbd> untuk audition &amp; spam SFX seketika. Tekan <kbd className="rounded border border-white/15 bg-white/10 px-1 py-0.5 font-mono text-[10px] text-white">Esc</kbd> untuk Stop All.
            </p>
          </div>

          <button
            type="button"
            onClick={stopAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-600 hover:text-white"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop All Audio
          </button>
        </div>

        {/* Deck Controls */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter pads (boom, pipe, whoosh)..."
              className="w-full rounded-xl border border-white/10 bg-[#080A0F] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <label className="flex flex-col justify-center gap-1 rounded-xl border border-white/10 bg-[#080A0F] px-3 py-1.5">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-slate-400">MASTER VOL</span>
              <span className="text-emerald-300">{volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-emerald-400"
            />
          </label>

          <label className="flex flex-col justify-center gap-1 rounded-xl border border-white/10 bg-[#080A0F] px-3 py-1.5">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Sliders className="h-3 w-3" /> PITCH SHIFT
              </span>
              <span className="text-cyan-300">
                {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} st
              </span>
            </div>
            <input
              type="range"
              min={-12}
              max={12}
              step={1}
              value={pitchSemitones}
              onChange={(e) => setPitchSemitones(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-cyan-400"
            />
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOverlapMode((v) => !v)}
              className={`flex-1 cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                overlapMode
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
              title="Allow rapid overlapping hits"
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                {overlapMode ? "Overlap: ON" : "Single Cut"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFavOnly((v) => !v)}
              className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                favOnly
                  ? "border-amber-400/50 bg-amber-500/20 text-amber-300"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
              title="Favorites only"
            >
              <Star className={`h-4 w-4 ${favOnly ? "fill-amber-400" : ""}`} />
            </button>
          </div>
        </div>
      </section>

      {/* Pad Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {sfxAssets.map((asset, idx) => {
          const hotkey = HOTKEYS[idx];
          const isPlaying = Boolean(activePadIds[asset.id]);
          const accent = PAD_ACCENTS[idx % PAD_ACCENTS.length];
          const downloadHref =
            asset.source === "local"
              ? `${asset.mediaUrl}?download=1`
              : asset.mediaUrl;

          return (
            <div
              key={asset.id}
              onClick={() => triggerPad(asset)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  triggerPad(asset);
                }
              }}
              className={`group relative flex min-h-[124px] cursor-pointer flex-col justify-between rounded-2xl border p-3.5 transition-all duration-150 select-none active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isPlaying
                  ? "border-emerald-400 bg-emerald-500/25 shadow-[0_0_24px_rgba(16,185,129,0.35)]"
                  : accent
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                {hotkey ? (
                  <kbd className="rounded-md border border-white/20 bg-black/60 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {hotkey}
                  </kbd>
                ) : (
                  <span className="h-5 w-5" />
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectAsset(asset);
                    }}
                    title="Open in SFX Trim Inspector"
                    className="cursor-pointer rounded bg-black/50 px-1.5 py-0.5 font-mono text-[9px] text-slate-300 hover:bg-black/80 hover:text-white"
                  >
                    TRIM
                  </button>
                  <a
                    href={downloadHref}
                    download={asset.fileName || true}
                    onClick={(e) => e.stopPropagation()}
                    title="Download SFX"
                    className="flex h-5 w-5 cursor-pointer items-center justify-center rounded bg-black/50 text-slate-300 hover:bg-black/80 hover:text-white"
                  >
                    <Download className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="my-2">
                <p className="line-clamp-2 text-xs font-bold leading-snug text-white sm:text-sm">
                  {asset.title}
                </p>
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] text-slate-300/80">
                <span>{formatDuration(asset.meta.duration)}</span>
                <span className={isPlaying ? "text-emerald-300 font-bold" : ""}>
                  {isPlaying ? "PLAYING" : "TAP"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
