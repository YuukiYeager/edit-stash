"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Repeat,
  ExternalLink,
  Maximize2,
  Sparkles,
} from "lucide-react";
import type { StashAsset } from "@/types/asset";
import { formatDuration } from "@/lib/categories";
import { applyChromaKeyToImageData } from "@/lib/color-palette";
import { useInView } from "@/lib/use-in-view";
import { SafeZoneGuides, type SafeZoneMode } from "./SafeZoneGuides";

interface VideoPreviewProps {
  asset: StashAsset;
  mode: "card" | "inspector";
}

type ChromaKeyMode = "off" | "green" | "blue";

export function VideoPreview({ asset, mode }: VideoPreviewProps) {
  const { ref: containerRef, inView } = useInView(mode === "card", "200px");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const keyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(mode === "card");
  const [isLoop, setIsLoop] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(asset.meta.duration || 0);
  const [videoError, setVideoError] = useState(false);

  // Inspector overlay & chroma key controls
  const [safeZone, setSafeZone] = useState<SafeZoneMode>("off");
  const [chromaKey, setChromaKey] = useState<ChromaKeyMode>("off");
  const [chromaTolerance, setChromaTolerance] = useState(38);

  const isYouTube = asset.meta.embedProvider === "youtube" && asset.meta.embedId;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = playbackRate;
  }, [playbackRate]);

  // Live video Chroma Key render loop
  useEffect(() => {
    if (mode !== "inspector" || chromaKey === "off") return;
    const video = videoRef.current;
    const canvas = keyCanvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let rafId = 0;
    const render = () => {
      if (video.readyState >= 2 && video.videoWidth > 0) {
        const w = Math.min(480, video.videoWidth);
        const h = Math.round((video.videoHeight / video.videoWidth) * w);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.drawImage(video, 0, 0, w, h);
        try {
          const frame = ctx.getImageData(0, 0, w, h);
          applyChromaKeyToImageData(frame, chromaKey, chromaTolerance, 45);
          ctx.putImageData(frame, 0, 0);
        } catch {
          // Cross-origin video without CORS headers
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode, chromaKey, chromaTolerance]);

  if (isYouTube) {
    if (mode === "inspector") {
      return (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
          <div className="relative aspect-video w-full">
            <iframe
              src={`https://www.youtube.com/embed/${asset.meta.embedId}?rel=0`}
              title={asset.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <SafeZoneGuides mode={safeZone} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0D0F14] px-3 py-2">
            <span className="font-mono text-[11px] text-rose-300">
              YOUTUBE EMBED
            </span>
            <div className="flex items-center gap-1">
              {(["off", "reels-9x16", "youtube-16x9", "thirds"] as SafeZoneMode[]).map(
                (sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSafeZone(sz)}
                    className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] ${
                      safeZone === sz
                        ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                        : "border-white/10 bg-white/5 text-slate-400"
                    }`}
                  >
                    {sz === "off"
                      ? "Off"
                      : sz === "reels-9x16"
                        ? "9:16"
                        : sz === "youtube-16x9"
                          ? "16:9"
                          : "3rds"}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {asset.thumbnailUrl ? (
          <img
            src={asset.thumbnailUrl}
            alt={asset.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#0D1017] text-xs font-mono text-slate-400">
            YOUTUBE CLIP
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-rose-600/90 text-white shadow-lg">
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          </div>
        </div>
        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-rose-300 border border-rose-500/30">
          YOUTUBE
        </span>
      </div>
    );
  }

  const handleCardEnter = () => {
    setIsHovered(true);
    const v = videoRef.current;
    if (v && mode === "card") {
      v.muted = true;
      v.play().catch(() => {});
    }
  };

  const handleCardLeave = () => {
    setIsHovered(false);
    const v = videoRef.current;
    if (v && mode === "card") {
      v.pause();
      v.currentTime = 0;
      setProgress(0);
    }
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "card") return;
    const v = videoRef.current;
    if (!v || !v.duration || Number.isNaN(v.duration)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = ratio * v.duration;
    setProgress(ratio * 100);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  if (videoError) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-[#0B0D13] p-4 text-center">
        <span className="font-mono text-xs text-slate-400">
          Video preview unavailable
        </span>
        {asset.externalUrl && (
          <a
            href={asset.externalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-cyan-300 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Source Link
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-black ${
        mode === "inspector"
          ? "rounded-xl border border-white/10"
          : "aspect-video"
      }`}
      onMouseEnter={handleCardEnter}
      onMouseLeave={handleCardLeave}
      onMouseMove={handleCardMouseMove}
    >
      <div className="relative flex w-full items-center justify-center overflow-hidden bg-black">
        {mode === "inspector" && chromaKey !== "off" && (
          <img
            src="/demo-assets/lut-reference-frame.svg"
            alt="Chroma key backdrop"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <video
          ref={videoRef}
          src={inView ? asset.mediaUrl : undefined}
          crossOrigin="anonymous"
          muted={isMuted}
          loop={isLoop}
          playsInline
          preload={mode === "inspector" ? "metadata" : isHovered ? "auto" : "metadata"}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (d && !Number.isNaN(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            setCurrentTime(v.currentTime);
            if (v.duration) setProgress((v.currentTime / v.duration) * 100);
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => setVideoError(true)}
          className={`w-full object-contain ${
            mode === "inspector"
              ? chromaKey !== "off"
                ? "max-h-[340px] opacity-0"
                : "max-h-[340px] bg-black"
              : "aspect-video h-full object-cover"
          }`}
        />

        {mode === "inspector" && chromaKey !== "off" && (
          <canvas
            ref={keyCanvasRef}
            className="absolute inset-0 z-10 h-full w-full object-contain"
          />
        )}

        {mode === "inspector" && <SafeZoneGuides mode={safeZone} />}
      </div>

      {mode === "card" ? (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
          <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5">
            <span className="rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 border border-cyan-500/30">
              {isHovered ? "SCRUBBING" : "HOVER PLAY"}
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
            {formatDuration(duration)}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/15">
            <div
              className="h-full bg-cyan-400 transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2.5 border-t border-white/10 bg-[#0D0F14] px-3.5 py-3">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.05}
            value={currentTime}
            onChange={(e) => {
              const next = parseFloat(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = next;
              setCurrentTime(next);
            }}
            aria-label="Seek video timeline"
            className="h-1.5 w-full cursor-pointer accent-rose-500"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-rose-600 text-white transition-colors hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                aria-label={isPlaying ? "Pause video" : "Play video"}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !isMuted;
                  setIsMuted(next);
                  if (videoRef.current) videoRef.current.muted = next;
                }}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={isMuted ? "Unmute video" : "Mute video"}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsLoop((l) => !l)}
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                  isLoop
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
                aria-label="Toggle loop"
                title="Loop playback"
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono text-xs text-slate-300">
                {formatDuration(currentTime)} / {formatDuration(duration)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {[0.5, 1, 1.5, 2].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`cursor-pointer rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                    playbackRate === rate
                      ? "bg-white/15 text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* Chroma Key & Safe-Zone Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                Chroma:
              </span>
              {(["off", "green", "blue"] as ChromaKeyMode[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setChromaKey(k)}
                  className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                    chromaKey === k
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                      : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {k}
                </button>
              ))}
              {chromaKey !== "off" && (
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={chromaTolerance}
                  onChange={(e) => setChromaTolerance(Number(e.target.value))}
                  title="Chroma Key Tolerance"
                  className="ml-1 h-1.5 w-20 cursor-pointer accent-emerald-400"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Maximize2 className="h-3 w-3 text-cyan-400" />
                Safe:
              </span>
              {(
                [
                  { id: "off", label: "Off" },
                  { id: "reels-9x16", label: "9:16 Reels" },
                  { id: "youtube-16x9", label: "16:9 YT" },
                  { id: "thirds", label: "Thirds" },
                ] as { id: SafeZoneMode; label: string }[]
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setSafeZone(sz.id)}
                  className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                    safeZone === sz.id
                      ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                      : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
