"use client";

import React, { useEffect, useRef, useState } from "react";
import { Upload, SlidersHorizontal, Maximize2 } from "lucide-react";
import type { StashAsset } from "@/types/asset";
import {
  applyCubeLutToImageData,
  parseCubeLut,
  type ParsedCubeLut,
} from "@/lib/lut-parser";
import { extractPaletteFromImageData } from "@/lib/color-palette";
import { useInView } from "@/lib/use-in-view";
import { SafeZoneGuides, type SafeZoneMode } from "./SafeZoneGuides";
import { ColorPaletteStrip } from "./ColorPaletteStrip";

interface LutPreviewProps {
  asset: StashAsset;
  mode: "card" | "inspector";
}

const lutCache = new Map<string, ParsedCubeLut>();
const refImageCache = new Map<string, HTMLImageElement>();

function loadCachedImage(url: string): Promise<HTMLImageElement> {
  const existing = refImageCache.get(url);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (url.startsWith("/")) refImageCache.set(url, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

export function LutPreview({ asset, mode }: LutPreviewProps) {
  const { ref: containerRef, inView } = useInView(mode === "card", "260px");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [lut, setLut] = useState<ParsedCubeLut | null>(
    () => lutCache.get(asset.mediaUrl) || null
  );
  const [split, setSplit] = useState(mode === "inspector" ? 50 : 52);
  const [intensity, setIntensity] = useState(100);
  const [testImageUrl, setTestImageUrl] = useState(
    "/demo-assets/lut-reference-frame.svg"
  );
  const [imgVersion, setImgVersion] = useState(0);
  const [safeZone, setSafeZone] = useState<SafeZoneMode>("off");
  const [gradedPalette, setGradedPalette] = useState<string[]>(
    asset.meta.dominantColors || []
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!inView) return;
    if (lutCache.has(asset.mediaUrl)) {
      setLut(lutCache.get(asset.mediaUrl)!);
      return;
    }

    let cancelled = false;
    async function loadLut() {
      try {
        const res = await fetch(asset.mediaUrl);
        if (!res.ok) throw new Error("Could not load LUT file");
        const text = await res.text();
        const parsed = parseCubeLut(text);
        lutCache.set(asset.mediaUrl, parsed);
        if (!cancelled) {
          setLut(parsed);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("LUT file preview unavailable");
      }
    }
    loadLut();
    return () => {
      cancelled = true;
    };
  }, [asset.mediaUrl, inView]);

  useEffect(() => {
    if (!inView) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let cancelled = false;
    loadCachedImage(testImageUrl)
      .then((img) => {
        if (cancelled) return;
        const targetW = mode === "inspector" ? 640 : 320;
        const targetH = Math.round((targetW * 9) / 16);
        canvas.width = targetW;
        canvas.height = targetH;

        const imgAspect = img.width / Math.max(1, img.height);
        const canvasAspect = targetW / targetH;
        let drawW = targetW;
        let drawH = targetH;
        let offsetX = 0;
        let offsetY = 0;
        if (imgAspect > canvasAspect) {
          drawW = targetH * imgAspect;
          offsetX = (targetW - drawW) / 2;
        } else {
          drawH = targetW / imgAspect;
          offsetY = (targetH - drawH) / 2;
        }

        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

        if (lut) {
          const splitX = Math.round((split / 100) * targetW);
          const gradedWidth = targetW - splitX;
          if (gradedWidth > 0) {
            const region = ctx.getImageData(splitX, 0, gradedWidth, targetH);
            applyCubeLutToImageData(region, lut, intensity / 100);
            ctx.putImageData(region, splitX, 0);
            if (mode === "inspector" && gradedWidth >= 64) {
              const colors = extractPaletteFromImageData(region, 5);
              if (colors.length > 0) setGradedPalette(colors);
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [lut, split, intensity, testImageUrl, mode, imgVersion, inView]);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "card") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
    setSplit(pct);
  };

  const handleCustomFrame = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setTestImageUrl(objectUrl);
    setImgVersion((v) => v + 1);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#0A0C12] ${
        mode === "inspector" ? "rounded-xl border border-amber-500/20" : "aspect-video"
      }`}
    >
      <div
        className="relative aspect-video w-full select-none overflow-hidden"
        onMouseMove={handleCardMouseMove}
        onMouseLeave={() => mode === "card" && setSplit(50)}
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full object-cover"
          aria-label={`LUT before/after preview for ${asset.title}`}
        />

        <div
          className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.9)]"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-300 bg-black/85 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
            ⇄
          </div>
        </div>

        {mode === "inspector" && <SafeZoneGuides mode={safeZone} />}

        <span className="pointer-events-none absolute left-2 top-2 z-20 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 border border-white/10">
          RAW
        </span>
        <span className="pointer-events-none absolute right-2 top-2 z-20 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-300 border border-amber-500/40">
          LUT {intensity}%
        </span>

        {lut && mode === "card" && (
          <span className="pointer-events-none absolute bottom-2 right-2 z-20 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
            {lut.size}³ .CUBE
          </span>
        )}

        {error && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 font-mono text-xs text-amber-300">
            {error}
          </div>
        )}
      </div>

      {mode === "inspector" && (
        <div className="flex flex-col gap-3 border-t border-white/10 bg-[#0D0F14] p-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Before / After Split</span>
                <span className="font-mono text-amber-300">{Math.round(split)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-amber-400"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <SlidersHorizontal className="h-3 w-3" />
                  LUT Intensity
                </span>
                <span className="font-mono text-amber-300">{intensity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-amber-400"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Maximize2 className="h-3 w-3 text-cyan-400" />
                Safe:
              </span>
              {(["off", "reels-9x16", "youtube-16x9", "thirds"] as SafeZoneMode[]).map(
                (sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSafeZone(sz)}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                      safeZone === sz
                        ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                        : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200"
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

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10">
              <Upload className="h-3.5 w-3.5 text-amber-300" />
              Test on Your Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleCustomFrame}
                className="hidden"
              />
            </label>
          </div>

          <ColorPaletteStrip colors={gradedPalette} label="Graded Grade Palette" />
        </div>
      )}
    </div>
  );
}
