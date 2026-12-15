"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Save,
  Upload,
  Wand2,
  Type,
  Sticker,
  Loader2,
  Check,
} from "lucide-react";
import type { StashAsset } from "@/types/asset";
import type { StorageMode } from "@/lib/storage";
import { saveBlobToIdb } from "@/lib/browser-vault";

interface MemeMakerViewProps {
  assets: StashAsset[];
  storageMode?: StorageMode;
  onSavedAsset: (asset: StashAsset) => void;
  onShowToast: (msg: string) => void;
}

type CanvasPreset = "16:9" | "1:1" | "9:16";

const PRESET_DIMS: Record<CanvasPreset, { w: number; h: number; label: string }> = {
  "16:9": { w: 1280, h: 720, label: "16:9 YouTube Thumbnail" },
  "1:1": { w: 1080, h: 1080, label: "1:1 Square Meme" },
  "9:16": { w: 1080, h: 1920, label: "9:16 Reels / Shorts" },
};

const loadedMakerFonts = new Set<string>();

export function MemeMakerView({
  assets,
  storageMode = "local-disk",
  onSavedAsset,
  onShowToast,
}: MemeMakerViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const imageAssets = useMemo(
    () =>
      assets.filter(
        (a) =>
          (a.category === "meme" ||
            a.category === "texture" ||
            a.category === "overlay") &&
          !a.mimeType.startsWith("video/") &&
          a.meta.embedProvider !== "youtube"
      ),
    [assets]
  );

  const stickerAssets = useMemo(
    () =>
      assets.filter(
        (a) =>
          (a.category === "meme" || a.category === "overlay") &&
          !a.mimeType.startsWith("video/") &&
          a.meta.embedProvider !== "youtube"
      ),
    [assets]
  );

  const fontAssets = useMemo(
    () => assets.filter((a) => a.category === "font" && a.meta.fontFamily),
    [assets]
  );

  const [preset, setPreset] = useState<CanvasPreset>("16:9");
  const [baseImageUrl, setBaseImageUrl] = useState(
    "/demo-assets/lut-reference-frame.svg"
  );
  const [stickerUrl, setStickerUrl] = useState<string>(
    "/demo-assets/thumbnail-red-arrow-circle.svg"
  );
  const [stickerScale, setStickerScale] = useState(46);
  const [stickerX, setStickerX] = useState(50);
  const [stickerY, setStickerY] = useState(52);

  const [topText, setTopText] = useState("WHEN THE EDIT HITS");
  const [bottomText, setBottomText] = useState("IN 3 SECONDS FLAT");
  const [fontFamily, setFontFamily] = useState(
    fontAssets[0]?.meta.fontFamily || "Impact"
  );
  const [fontSize, setFontSize] = useState(86);
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(12);
  const [uppercase, setUppercase] = useState(true);
  const [fontLoadedTick, setFontLoadedTick] = useState(0);

  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  // Dynamically load chosen Vault Font CSS before canvas draw
  useEffect(() => {
    const matched = fontAssets.find((f) => f.meta.fontFamily === fontFamily);
    const cssUrl = matched?.meta.googleFontUrl || matched?.mediaUrl;
    if (!cssUrl || loadedMakerFonts.has(fontFamily)) {
      return;
    }

    if (
      cssUrl.includes("fonts.googleapis.com") ||
      cssUrl.includes("api.fontshare.com")
    ) {
      if (!document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = cssUrl;
        document.head.appendChild(link);
      }
      document.fonts
        .load(`800 64px "${fontFamily}"`)
        .then(() => {
          loadedMakerFonts.add(fontFamily);
          setFontLoadedTick((t) => t + 1);
        })
        .catch(() => {});
    }
  }, [fontFamily, fontAssets]);

  // Live render canvas compositor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = PRESET_DIMS[preset];
    canvas.width = w;
    canvas.height = h;

    let cancelled = false;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    Promise.all([loadImg(baseImageUrl), loadImg(stickerUrl)]).then(
      ([baseImg, stImg]) => {
        if (cancelled) return;
        ctx.fillStyle = "#090B10";
        ctx.fillRect(0, 0, w, h);

        // Draw cover-fit base image
        if (baseImg) {
          const imgRatio = baseImg.width / Math.max(1, baseImg.height);
          const canvasRatio = w / h;
          let drawW = w;
          let drawH = h;
          let ox = 0;
          let oy = 0;
          if (imgRatio > canvasRatio) {
            drawW = h * imgRatio;
            ox = (w - drawW) / 2;
          } else {
            drawH = w / imgRatio;
            oy = (h - drawH) / 2;
          }
          ctx.drawImage(baseImg, ox, oy, drawW, drawH);
        }

        // Draw sticker overlay
        if (stImg) {
          const targetW = (stickerScale / 100) * w;
          const targetH = (stImg.height / Math.max(1, stImg.width)) * targetW;
          const cx = (stickerX / 100) * w - targetW / 2;
          const cy = (stickerY / 100) * h - targetH / 2;
          ctx.drawImage(stImg, cx, cy, targetW, targetH);
        }

        // Draw headline text helper with wrap + heavy outline
        const drawHeadline = (raw: string, isTop: boolean) => {
          const text = (uppercase ? raw.toUpperCase() : raw).trim();
          if (!text) return;

          ctx.save();
          ctx.font = `800 ${fontSize}px "${fontFamily}", Impact, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = isTop ? "top" : "bottom";
          ctx.lineJoin = "round";
          ctx.miterLimit = 2;

          // Simple word wrap
          const maxWidth = w * 0.9;
          const words = text.split(/\s+/);
          const lines: string[] = [];
          let line = "";
          for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > maxWidth && line) {
              lines.push(line);
              line = word;
            } else {
              line = test;
            }
          }
          if (line) lines.push(line);

          const lineHeight = fontSize * 1.12;
          const padY = h * 0.055;

          lines.forEach((ln, idx) => {
            const y = isTop
              ? padY + idx * lineHeight
              : h - padY - (lines.length - 1 - idx) * lineHeight;

            ctx.shadowColor = "rgba(0,0,0,0.75)";
            ctx.shadowBlur = 16;
            ctx.shadowOffsetY = 6;

            if (strokeWidth > 0) {
              ctx.strokeStyle = strokeColor;
              ctx.lineWidth = strokeWidth;
              ctx.strokeText(ln, w / 2, y);
            }
            ctx.fillStyle = textColor;
            ctx.fillText(ln, w / 2, y);
          });
          ctx.restore();
        };

        drawHeadline(topText, true);
        drawHeadline(bottomText, false);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [
    preset,
    baseImageUrl,
    stickerUrl,
    stickerScale,
    stickerX,
    stickerY,
    topText,
    bottomText,
    fontFamily,
    fontSize,
    textColor,
    strokeColor,
    strokeWidth,
    uppercase,
    fontLoadedTick,
  ]);

  const handleLocalPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBaseImageUrl(URL.createObjectURL(file));
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `edit-stash-design-${preset.replace(":", "x")}-${Date.now()}.png`;
      a.click();
      onShowToast("Exported crisp PNG!");
    } catch {
      onShowToast("Cannot export external CORS image — upload it locally to export PNG.");
    }
  };

  const handleSaveToVault = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSaving(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("Canvas export blocked by CORS");
      const fileName = `studio-${preset.replace(":", "x")}-${Date.now()}.png`;
      const fd = new FormData();
      fd.append("files", new File([blob], fileName, { type: "image/png" }));
      fd.append("category", "meme");
      fd.append("collectionId", "col-meme-vault");
      fd.append("title", topText.trim() || bottomText.trim() || "Custom Meme / Thumbnail");
      fd.append("tags", `meme-maker,thumbnail,${preset.replace(":", "x")}`);
      fd.append("notes", `Created in Edit Stash Meme & Thumbnail Studio (${fontFamily}).`);
      fd.append("allowDuplicate", "true");

      const res = await fetch("/api/assets/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      if (data.created?.[0]) {
        let createdAsset: StashAsset = data.created[0];
        if (storageMode === "vercel-ephemeral") {
          await saveBlobToIdb(createdAsset.id, blob);
          createdAsset = {
            ...createdAsset,
            mediaUrl: URL.createObjectURL(blob),
          };
        }
        onSavedAsset(createdAsset);
        setSavedOk(true);
        onShowToast("Saved custom PNG directly into your Vault!");
        setTimeout(() => setSavedOk(false), 2000);
      }
    } catch {
      onShowToast("Could not save to Vault (use local/demo base image for canvas export).");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-[#1A121D] via-[#0E1018] to-[#090B10] p-4 sm:p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-rose-300">
            <Wand2 className="h-3 w-3" />
            Browser Canvas Studio
          </div>
          <h1 className="mt-2 text-lg font-bold text-white sm:text-xl">
            Quick Meme &amp; YouTube Thumbnail Maker
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Gabungkan foto, 38+ font Vault (Google Fonts + Fontshare), &amp; stiker PNG transparan → Export PNG atau simpan langsung ke Vault!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Download className="h-3.5 w-3.5" />
            Export PNG
          </button>
          <button
            type="button"
            onClick={handleSaveToVault}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : savedOk ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {savedOk ? "Saved to Vault!" : "Save to Vault"}
          </button>
        </div>
      </section>

      {/* Main Split Editor */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Live Canvas Stage */}
        <div className="flex flex-col gap-3 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(PRESET_DIMS) as CanvasPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    preset === key
                      ? "border-rose-500/50 bg-rose-500/20 text-rose-200"
                      : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  {PRESET_DIMS[key].label}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25">
              <Upload className="h-3.5 w-3.5" />
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleLocalPhoto}
                className="hidden"
              />
            </label>
          </div>

          <div className="bg-checkerboard-dark flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 p-3">
            <canvas
              ref={canvasRef}
              className="max-h-[540px] max-w-full rounded-lg shadow-2xl"
            />
          </div>
        </div>

        {/* Inspector Controls */}
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#11141C] p-4 xl:col-span-5">
          {/* Base Image Picker */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              1. Base Background
            </span>
            <select
              value={baseImageUrl}
              onChange={(e) => setBaseImageUrl(e.target.value)}
              className="w-full cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
            >
              <option value="/demo-assets/lut-reference-frame.svg">
                Cinema Sunset Reference Frame
              </option>
              {imageAssets.map((a) => (
                <option key={a.id} value={a.mediaUrl}>
                  [{a.category.toUpperCase()}] {a.title}
                </option>
              ))}
            </select>
          </div>

          {/* Text & Font Controls */}
          <div className="space-y-3 border-t border-white/10 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Type className="h-3.5 w-3.5 text-sky-400" />
              2. Headline &amp; Vault Font
            </span>

            <input
              type="text"
              value={topText}
              onChange={(e) => setTopText(e.target.value)}
              placeholder="Top headline text..."
              className="w-full rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <input
              type="text"
              value={bottomText}
              onChange={(e) => setBottomText(e.target.value)}
              placeholder="Bottom punchline text..."
              className="w-full rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-slate-400">Font Family ({fontAssets.length})</span>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-2.5 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="Impact">Impact (Classic Meme)</option>
                  {fontAssets.map((f) => (
                    <option key={f.id} value={f.meta.fontFamily}>
                      {f.meta.fontFamily}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Size</span>
                  <span className="font-mono text-sky-300">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={28}
                  max={160}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-sky-400"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-xs text-slate-300">
                Fill
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
                />
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-300">
                Stroke
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => setStrokeColor(e.target.value)}
                  className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
                />
              </label>
              <label className="flex flex-1 items-center gap-2 text-xs text-slate-400">
                Outline
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-rose-400"
                />
              </label>
              <button
                type="button"
                onClick={() => setUppercase((u) => !u)}
                className={`cursor-pointer rounded-md border px-2 py-1 font-mono text-[10px] ${
                  uppercase
                    ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                AA
              </button>
            </div>
          </div>

          {/* Sticker / Overlay Layer */}
          <div className="space-y-3 border-t border-white/10 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Sticker className="h-3.5 w-3.5 text-amber-400" />
              3. Sticker / Overlay from Vault
            </span>

            <select
              value={stickerUrl}
              onChange={(e) => setStickerUrl(e.target.value)}
              className="w-full cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="">No Sticker Overlay</option>
              {stickerAssets.map((s) => (
                <option key={s.id} value={s.mediaUrl}>
                  {s.title}
                </option>
              ))}
            </select>

            {stickerUrl && (
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1 text-[10px]">
                  <span className="text-slate-400">Scale {stickerScale}%</span>
                  <input
                    type="range"
                    min={10}
                    max={110}
                    value={stickerScale}
                    onChange={(e) => setStickerScale(Number(e.target.value))}
                    className="h-1.5 cursor-pointer accent-amber-400"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[10px]">
                  <span className="text-slate-400">Pos X {stickerX}%</span>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={stickerX}
                    onChange={(e) => setStickerX(Number(e.target.value))}
                    className="h-1.5 cursor-pointer accent-amber-400"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[10px]">
                  <span className="text-slate-400">Pos Y {stickerY}%</span>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={stickerY}
                    onChange={(e) => setStickerY(Number(e.target.value))}
                    className="h-1.5 cursor-pointer accent-amber-400"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
