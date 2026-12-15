"use client";

import React, { useEffect, useRef, useState } from "react";
import { Grid2X2, Layers, Sparkles, Maximize2 } from "lucide-react";
import type { PreviewBlendMode, StashAsset } from "@/types/asset";
import {
  applyChromaKeyToImageData,
  extractPaletteFromUrl,
} from "@/lib/color-palette";
import { SafeZoneGuides, type SafeZoneMode } from "./SafeZoneGuides";
import { ColorPaletteStrip } from "./ColorPaletteStrip";

interface VisualOverlayPreviewProps {
  asset: StashAsset;
  mode: "card" | "inspector";
}

type BackdropMode = "checker-dark" | "black" | "checker-light" | "chroma" | "footage";
type ChromaKeyMode = "off" | "green" | "blue";

const BLEND_MODES: PreviewBlendMode[] = [
  "normal",
  "screen",
  "overlay",
  "multiply",
  "lighten",
];

export function VisualOverlayPreview({
  asset,
  mode,
}: VisualOverlayPreviewProps) {
  const defaultBackdrop: BackdropMode =
    asset.meta.blendMode && asset.meta.blendMode !== "normal"
      ? "footage"
      : asset.category === "overlay" || asset.category === "meme"
        ? "checker-dark"
        : "black";

  const [backdrop, setBackdrop] = useState<BackdropMode>(defaultBackdrop);
  const [blendMode, setBlendMode] = useState<PreviewBlendMode>(
    asset.meta.blendMode || "normal"
  );
  const [opacity, setOpacity] = useState(100);
  const [tileMode, setTileMode] = useState(false);

  // Inspector power tools
  const [chromaKey, setChromaKey] = useState<ChromaKeyMode>("off");
  const [chromaTolerance, setChromaTolerance] = useState(38);
  const [chromaSpill, setChromaSpill] = useState(40);
  const [safeZone, setSafeZone] = useState<SafeZoneMode>("off");
  const [palette, setPalette] = useState<string[]>(
    asset.meta.dominantColors || []
  );

  const keyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-extract color palette in Inspector
  useEffect(() => {
    if (mode !== "inspector") return;
    let active = true;
    extractPaletteFromUrl(asset.mediaUrl, 5).then((colors) => {
      if (active && colors.length > 0) setPalette(colors);
    });
    return () => {
      active = false;
    };
  }, [asset.mediaUrl, mode]);

  // Render live chroma-keyed canvas when Chroma Key is enabled
  useEffect(() => {
    if (mode !== "inspector" || chromaKey === "off") return;
    const canvas = keyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const maxW = 640;
      const scale = Math.min(1, maxW / Math.max(1, img.width));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      try {
        const frame = ctx.getImageData(0, 0, w, h);
        applyChromaKeyToImageData(frame, chromaKey, chromaTolerance, chromaSpill);
        ctx.putImageData(frame, 0, 0);
      } catch {
        // Cross-origin tainted canvas fallback
      }
    };
    img.src = asset.mediaUrl;
    return () => {
      cancelled = true;
    };
  }, [asset.mediaUrl, mode, chromaKey, chromaTolerance, chromaSpill]);

  const backdropClass =
    backdrop === "checker-dark"
      ? "bg-checkerboard-dark"
      : backdrop === "checker-light"
        ? "bg-checkerboard-light"
        : backdrop === "chroma"
          ? "bg-chroma-green"
          : "bg-black";

  return (
    <div
      className={`relative w-full overflow-hidden ${
        mode === "inspector"
          ? "rounded-xl border border-white/10 bg-[#0D0F14]"
          : "aspect-video"
      }`}
    >
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden ${backdropClass} ${
          mode === "inspector" ? "aspect-video min-h-[240px]" : "h-full"
        }`}
      >
        {backdrop === "footage" && (
          <img
            src="/demo-assets/lut-reference-frame.svg"
            alt="Footage compositing backdrop"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {mode === "inspector" && chromaKey !== "off" ? (
          <canvas
            ref={keyCanvasRef}
            style={{
              mixBlendMode: blendMode,
              opacity: opacity / 100,
            }}
            className="relative z-10 max-h-full max-w-full object-contain p-2"
          />
        ) : tileMode ? (
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("${asset.mediaUrl}")`,
              backgroundRepeat: "repeat",
              backgroundSize: "50% 50%",
              mixBlendMode: blendMode,
              opacity: opacity / 100,
            }}
          />
        ) : (
          <img
            src={asset.mediaUrl}
            alt={asset.title}
            loading="lazy"
            style={{
              mixBlendMode: blendMode,
              opacity: opacity / 100,
            }}
            className={`relative z-10 max-h-full max-w-full ${
              asset.category === "texture"
                ? "h-full w-full object-cover"
                : "object-contain p-2"
            }`}
          />
        )}

        {mode === "inspector" && <SafeZoneGuides mode={safeZone} />}

        {mode === "card" && (
          <div className="pointer-events-none absolute bottom-2 right-2 z-20 flex items-center gap-1">
            {asset.meta.blendMode && asset.meta.blendMode !== "normal" && (
              <span className="rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] uppercase text-purple-300 border border-purple-500/30">
                {asset.meta.blendMode}
              </span>
            )}
            {asset.meta.width && asset.meta.height && (
              <span className="rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {asset.meta.width}×{asset.meta.height}
              </span>
            )}
          </div>
        )}
      </div>

      {mode === "inspector" && (
        <div className="flex flex-col gap-3 border-t border-white/10 bg-[#0D0F14] p-3.5">
          {/* Backdrop + Texture Tile */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-[11px] text-slate-400">Backdrop:</span>
              {(
                [
                  { id: "checker-dark", label: "Alpha Dark" },
                  { id: "checker-light", label: "Alpha Light" },
                  { id: "black", label: "Black" },
                  { id: "chroma", label: "Green" },
                  { id: "footage", label: "Footage" },
                ] as { id: BackdropMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBackdrop(opt.id)}
                  className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                    backdrop === opt.id
                      ? "border-rose-500/50 bg-rose-500/20 text-rose-200"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {asset.category === "texture" && (
              <button
                type="button"
                onClick={() => setTileMode((t) => !t)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  tileMode
                    ? "border-orange-400/50 bg-orange-500/20 text-orange-200"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Grid2X2 className="h-3.5 w-3.5" />
                2×2 Tile
              </button>
            )}
          </div>

          {/* Blend Modes + Opacity */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                Blend:
              </span>
              {BLEND_MODES.map((bm) => (
                <button
                  key={bm}
                  type="button"
                  onClick={() => {
                    setBlendMode(bm);
                    if (bm !== "normal" && backdrop !== "footage") {
                      setBackdrop("footage");
                    }
                  }}
                  className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] capitalize transition-colors ${
                    blendMode === bm
                      ? "border-purple-400/50 bg-purple-500/20 text-purple-200"
                      : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {bm}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-[11px]">
              <span className="text-slate-400">Opacity</span>
              <input
                type="range"
                min={10}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="h-1.5 w-20 cursor-pointer accent-purple-400"
              />
              <span className="w-8 font-mono text-purple-300">{opacity}%</span>
            </label>
          </div>

          {/* Live Chroma Key & Safe-Zone Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                Key:
              </span>
              {(["off", "green", "blue"] as ChromaKeyMode[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setChromaKey(k);
                    if (k !== "off" && backdrop === "chroma") {
                      setBackdrop("footage");
                    }
                  }}
                  className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                    chromaKey === k
                      ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                      : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {k}
                </button>
              ))}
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

          {chromaKey !== "off" && (
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2.5">
              <label className="flex flex-col gap-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-300">Key Tolerance</span>
                  <span className="font-mono text-emerald-300">{chromaTolerance}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={chromaTolerance}
                  onChange={(e) => setChromaTolerance(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-emerald-400"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-300">Spill Suppress</span>
                  <span className="font-mono text-emerald-300">{chromaSpill}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={chromaSpill}
                  onChange={(e) => setChromaSpill(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-emerald-400"
                />
              </label>
            </div>
          )}

          {/* Auto-Extracted Color Palette */}
          <ColorPaletteStrip colors={palette} />
        </div>
      )}
    </div>
  );
}
