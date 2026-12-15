"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Repeat, Volume2, Scissors, RotateCcw } from "lucide-react";
import type { StashAsset } from "@/types/asset";
import { formatDuration } from "@/lib/categories";
import { exportTrimmedWavBlob } from "@/lib/audio-utils";
import { useInView } from "@/lib/use-in-view";

interface AudioWaveformPreviewProps {
  asset: StashAsset;
  mode: "card" | "inspector";
}

const AUDIO_EVENT = "edit-stash:audio-play";
const peaksCache = new Map<string, number[]>();
let sharedAudioCtx: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

function generateFallbackPeaks(seedStr: string, bars: number): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const out: number[] = [];
  for (let i = 0; i < bars; i++) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const env = Math.sin((i / Math.max(1, bars - 1)) * Math.PI);
    const val = 0.16 + ((Math.abs(hash) % 100) / 100) * 0.72 * (0.4 + env * 0.6);
    out.push(val);
  }
  return out;
}

export function AudioWaveformPreview({ asset, mode }: AudioWaveformPreviewProps) {
  const { ref: containerRef, inView } = useInView(mode === "card", "240px");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const decodedBufferRef = useRef<AudioBuffer | null>(null);
  const barsCount = mode === "inspector" ? 72 : 44;

  const fallbackPeaks = useMemo(
    () => generateFallbackPeaks(asset.id, barsCount),
    [asset.id, barsCount]
  );

  const [peaks, setPeaks] = useState<number[]>(
    () => peaksCache.get(`${asset.mediaUrl}:${barsCount}`) || fallbackPeaks
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoop, setIsLoop] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(asset.meta.duration || 0);

  // Inspector Trim & Pitch Audition controls
  const [trimInPct, setTrimInPct] = useState(0);
  const [trimOutPct, setTrimOutPct] = useState(100);
  const [pitchSemitones, setPitchSemitones] = useState(0);
  const [canExportWav, setCanExportWav] = useState(false);
  const [exporting, setExporting] = useState(false);

  const playbackRate = useMemo(
    () => Math.pow(2, pitchSemitones / 12),
    [pitchSemitones]
  );

  // Reset inspector state when switching asset
  useEffect(() => {
    setTrimInPct(0);
    setTrimOutPct(100);
    setPitchSemitones(0);
    decodedBufferRef.current = null;
    setCanExportWav(false);
  }, [asset.id]);

  // Apply pitch shift via playbackRate + preservesPitch=false
  useEffect(() => {
    const audio = audioRef.current as
      | (HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
          mozPreservesPitch?: boolean;
        })
      | null;
    if (!audio) return;
    audio.playbackRate = playbackRate;
    if ("preservesPitch" in audio) audio.preservesPitch = false;
    if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = false;
    if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = false;
  }, [playbackRate]);

  // Decode real audio peaks lazily when visible & reuse a single shared AudioContext
  useEffect(() => {
    if (!inView) return;
    const cacheKey = `${asset.mediaUrl}:${barsCount}`;
    if (peaksCache.has(cacheKey) && mode === "card") {
      setPeaks(peaksCache.get(cacheKey)!);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    async function decode() {
      try {
        const res = await fetch(asset.mediaUrl, { signal: controller.signal });
        if (!res.ok) return;
        const arrayBuf = await res.arrayBuffer();
        const ctx = getSharedAudioContext();
        if (!ctx) return;
        const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (cancelled) return;
        if (mode === "inspector") {
          decodedBufferRef.current = audioBuffer;
          setCanExportWav(true);
        }
        const channelData = audioBuffer.getChannelData(0);
        const blockSize = Math.max(1, Math.floor(channelData.length / barsCount));
        const computed: number[] = [];
        let maxPeak = 0.001;
        for (let i = 0; i < barsCount; i++) {
          let sum = 0;
          const start = i * blockSize;
          for (let j = 0; j < blockSize; j++) {
            const amp = Math.abs(channelData[start + j] || 0);
            if (amp > sum) sum = amp;
          }
          computed.push(sum);
          if (sum > maxPeak) maxPeak = sum;
        }
        const normalized = computed.map((v) => Math.max(0.08, v / maxPeak));
        peaksCache.set(cacheKey, normalized);
        if (!cancelled) {
          setPeaks(normalized);
          if (audioBuffer.duration) setDuration(audioBuffer.duration);
        }
      } catch {
        // Fallback peaks remain active for CORS external streams
      }
    }

    decode();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [asset.mediaUrl, barsCount, mode, inView]);

  // Single-active audio sync
  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail !== `${asset.id}-${mode}` && audioRef.current) {
        audioRef.current.pause();
      }
    };
    window.addEventListener(AUDIO_EVENT, handler);
    return () => window.removeEventListener(AUDIO_EVENT, handler);
  }, [asset.id, mode]);

  // Draw waveform + Trim In/Out region overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 320;
    const height = canvas.clientHeight || 84;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;
    const inRatio = trimInPct / 100;
    const outRatio = trimOutPct / 100;

    // Highlight trimmed active region in Inspector
    if (mode === "inspector" && (trimInPct > 0 || trimOutPct < 100)) {
      ctx.fillStyle = "rgba(16, 185, 129, 0.12)";
      ctx.fillRect(inRatio * width, 0, (outRatio - inRatio) * width, height);
    }

    const gap = 2.5;
    const barWidth = Math.max(2, (width - gap * (peaks.length - 1)) / peaks.length);
    const midY = height / 2;

    ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
    ctx.fillRect(0, midY - 0.5, width, 1);

    peaks.forEach((p, idx) => {
      const x = idx * (barWidth + gap);
      const barH = Math.max(4, p * (height - 14));
      const y = midY - barH / 2;
      const barRatio = idx / peaks.length;
      const outsideTrim =
        mode === "inspector" && (barRatio < inRatio || barRatio > outRatio);

      if (outsideTrim) {
        ctx.fillStyle = "rgba(100, 116, 139, 0.18)";
      } else if (isPlaying && barRatio <= progressRatio) {
        ctx.fillStyle = "#10B981";
      } else if (barRatio <= progressRatio && progressRatio > 0) {
        ctx.fillStyle = "#34D399";
      } else {
        ctx.fillStyle = "rgba(148, 163, 184, 0.42)";
      }

      const r = Math.min(2, barWidth / 2);
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, r);
      ctx.fill();
    });

    // Draw Trim In & Out vertical markers in Inspector
    if (mode === "inspector" && (trimInPct > 0 || trimOutPct < 100)) {
      ctx.fillStyle = "#22D3EE";
      ctx.fillRect(inRatio * width, 0, 2, height);
      ctx.fillStyle = "#F43F5E";
      ctx.fillRect(Math.max(0, outRatio * width - 2), 0, 2, height);
    }
  }, [peaks, currentTime, duration, isPlaying, mode, trimInPct, trimOutPct]);

  const trimInSec = (trimInPct / 100) * duration;
  const trimOutSec = (trimOutPct / 100) * duration;

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      window.dispatchEvent(
        new CustomEvent(AUDIO_EVENT, { detail: `${asset.id}-${mode}` })
      );
      if (mode === "inspector" && duration > 0) {
        if (audio.currentTime < trimInSec || audio.currentTime >= trimOutSec - 0.03) {
          audio.currentTime = trimInSec;
        }
      } else if (audio.ended || (duration > 0 && audio.currentTime >= duration - 0.02)) {
        audio.currentTime = 0;
      }
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const handleWaveformClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
    window.dispatchEvent(
      new CustomEvent(AUDIO_EVENT, { detail: `${asset.id}-${mode}` })
    );
    audio.play().catch(() => {});
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    const audio = e.currentTarget;
    setCurrentTime(audio.currentTime);
    if (mode === "inspector" && duration > 0 && trimOutPct < 100) {
      if (audio.currentTime >= trimOutSec) {
        if (isLoop) {
          audio.currentTime = trimInSec;
        } else {
          audio.pause();
          audio.currentTime = trimInSec;
        }
      }
    }
  };

  const handleExportTrim = async () => {
    const buf = decodedBufferRef.current;
    if (!buf) return;
    setExporting(true);
    try {
      const start = (trimInPct / 100) * buf.duration;
      const end = (trimOutPct / 100) * buf.duration;
      const wavBlob = await exportTrimmedWavBlob(buf, start, end, playbackRate);
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement("a");
      const safeTitle = asset.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const pitchTag =
        pitchSemitones !== 0
          ? `_${pitchSemitones > 0 ? "+" : ""}${pitchSemitones}st`
          : "";
      a.href = url;
      a.download = `${safeTitle}-trim${pitchTag}.wav`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0A1312] via-[#0C1016] to-[#0A0C12] ${
        mode === "inspector"
          ? "rounded-xl border border-emerald-500/20 p-4 gap-3.5"
          : "aspect-video p-3"
      }`}
    >
      <audio
        ref={audioRef}
        src={inView ? asset.mediaUrl : undefined}
        loop={isLoop}
        preload="none"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (d && !Number.isNaN(d)) setDuration(d);
        }}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(mode === "inspector" ? trimInSec : 0);
        }}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className={`flex cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              isPlaying
                ? "bg-emerald-500 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.4)]"
                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500 hover:text-slate-950"
            } ${mode === "inspector" ? "h-10 w-10" : "h-8 w-8"}`}
            aria-label={isPlaying ? `Pause ${asset.title}` : `Play ${asset.title}`}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
          <div className="flex flex-col">
            <span className="font-mono text-[11px] font-medium text-emerald-300">
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {asset.meta.sampleRate
                ? `${(asset.meta.sampleRate / 1000).toFixed(1)}kHz`
                : "AUDIO"}{" "}
              {asset.meta.codec ? `· ${asset.meta.codec}` : ""}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {mode === "inspector" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLoop((l) => !l);
              }}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                isLoop
                  ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
              title="Toggle loop"
              aria-label="Toggle audio loop"
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          )}
          <span className="inline-flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300 border border-emerald-500/20">
            <Volume2 className="h-3 w-3" />
            WAV/SFX
          </span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onClick={handleWaveformClick}
        className={`w-full cursor-pointer ${
          mode === "inspector" ? "h-24" : "h-16"
        }`}
        title="Click waveform to scrub & play"
      />

      {mode === "inspector" && (
        <div className="space-y-3 border-t border-white/10 pt-3">
          {/* In / Out Trim Sliders */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-cyan-300 font-mono">TRIM IN</span>
                <span className="font-mono text-slate-300">
                  {formatDuration(trimInSec)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, trimOutPct - 2)}
                step={1}
                value={trimInPct}
                onChange={(e) => setTrimInPct(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-cyan-400"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-rose-300 font-mono">TRIM OUT</span>
                <span className="font-mono text-slate-300">
                  {formatDuration(trimOutSec)}
                </span>
              </div>
              <input
                type="range"
                min={Math.min(100, trimInPct + 2)}
                max={100}
                step={1}
                value={trimOutPct}
                onChange={(e) => setTrimOutPct(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-rose-400"
              />
            </label>
          </div>

          {/* Pitch / Speed Audition + Export WAV */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex min-w-[180px] flex-1 flex-col gap-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">Pitch / Speed Audition</span>
                <span className="font-mono text-emerald-300">
                  {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} st ({playbackRate.toFixed(2)}x)
                </span>
              </div>
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={pitchSemitones}
                onChange={(e) => setPitchSemitones(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-emerald-400"
              />
            </label>

            <div className="flex items-center gap-1.5">
              {(trimInPct > 0 || trimOutPct < 100 || pitchSemitones !== 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setTrimInPct(0);
                    setTrimOutPct(100);
                    setPitchSemitones(0);
                  }}
                  title="Reset trim & pitch"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}

              {canExportWav && (
                <button
                  type="button"
                  onClick={handleExportTrim}
                  disabled={exporting}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/30 disabled:opacity-50"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  {exporting ? "Rendering..." : "Export Cut (.wav)"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
