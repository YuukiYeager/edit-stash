"use client";

import React, { useEffect, useState } from "react";
import { Type } from "lucide-react";
import type { StashAsset } from "@/types/asset";
import { useInView } from "@/lib/use-in-view";

interface FontPreviewProps {
  asset: StashAsset;
  mode: "card" | "inspector";
  sampleText?: string;
}

const loadedFonts = new Set<string>();

export function FontPreview({ asset, mode, sampleText }: FontPreviewProps) {
  const { ref: containerRef, inView } = useInView(mode === "card", "260px");
  const familyName = asset.meta.fontFamily || `StashFont_${asset.id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [ready, setReady] = useState(loadedFonts.has(familyName));
  const [customText, setCustomText] = useState(
    sampleText || "THE QUICK STUDIO CUT 24FPS"
  );
  const [fontSize, setFontSize] = useState(42);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [outlineMode, setOutlineMode] = useState(false);

  useEffect(() => {
    if (sampleText) setCustomText(sampleText);
  }, [sampleText]);

  useEffect(() => {
    if (!inView) return;
    if (loadedFonts.has(familyName)) {
      setReady(true);
      return;
    }

    let cancelled = false;

    async function load() {
      // Case 1: Google Fonts or Fontshare CSS stylesheet
      if (
        asset.meta.googleFontUrl ||
        asset.mediaUrl.includes("fonts.googleapis.com") ||
        asset.mediaUrl.includes("api.fontshare.com")
      ) {
        const href = asset.meta.googleFontUrl || asset.mediaUrl;
        const existing = document.querySelector(`link[href="${href}"]`);
        if (!existing) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = href;
          document.head.appendChild(link);
        }
        try {
          await document.fonts.load(`700 24px "${familyName}"`);
        } catch {
          // ignore
        }
        loadedFonts.add(familyName);
        if (!cancelled) setReady(true);
        return;
      }

      // Case 2: Local or direct font file (.ttf, .otf, .woff, .woff2)
      try {
        const fontFace = new FontFace(familyName, `url("${asset.mediaUrl}")`);
        const loaded = await fontFace.load();
        document.fonts.add(loaded);
        loadedFonts.add(familyName);
        if (!cancelled) setReady(true);
      } catch {
        if (!cancelled) setReady(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [asset.mediaUrl, asset.meta.googleFontUrl, familyName, inView]);

  const previewFontStyle: React.CSSProperties = {
    fontFamily: `"${familyName}", var(--font-fira-sans), sans-serif`,
  };

  if (mode === "card") {
    return (
      <div
        ref={containerRef}
        className="relative flex aspect-video w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0A101D] via-[#0E121B] to-[#090B10] p-4"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-sky-300/90 uppercase tracking-wider">
            {familyName}
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-300 border border-sky-500/30">
            <Type className="h-3 w-3" />
            {ready ? "LIVE" : "LOAD"}
          </span>
        </div>

        <div className="my-auto flex items-baseline gap-3 overflow-hidden">
          <span
            style={previewFontStyle}
            className="shrink-0 text-4xl font-bold leading-none text-white"
          >
            Aa
          </span>
          <p
            style={previewFontStyle}
            className="truncate text-lg font-semibold text-slate-200"
          >
            {customText}
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
          <span>ABCDEFGHIJKLMNOPQRSTUVWXYZ</span>
          <span>0123456789</span>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-sky-500/20 bg-[#0A0E17]">
      <div className="flex min-h-[190px] items-center justify-center bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_65%)] p-6 text-center">
        <div
          style={{
            ...previewFontStyle,
            fontSize: `${fontSize}px`,
            letterSpacing: `${letterSpacing}px`,
            WebkitTextStroke: outlineMode ? "1.5px #38BDF8" : undefined,
            color: outlineMode ? "transparent" : "#F8FAFC",
          }}
          className="max-w-full break-words font-bold leading-tight"
        >
          {customText || "Type something to preview..."}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-white/10 bg-[#0D0F14] p-3.5">
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Type title, subtitle, or thumbnail headline..."
          className="w-full rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Size</span>
              <span className="font-mono text-sky-300">{fontSize}px</span>
            </div>
            <input
              type="range"
              min={16}
              max={84}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-sky-400"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Tracking</span>
              <span className="font-mono text-sky-300">{letterSpacing}px</span>
            </div>
            <input
              type="range"
              min={-4}
              max={16}
              step={0.5}
              value={letterSpacing}
              onChange={(e) => setLetterSpacing(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-sky-400"
            />
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setOutlineMode((v) => !v)}
              className={`w-full cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                outlineMode
                  ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                  : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {outlineMode ? "Outline Stroke: ON" : "Outline Stroke: OFF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
