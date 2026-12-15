"use client";

import React, { useState } from "react";
import { Check, Palette } from "lucide-react";

interface ColorPaletteStripProps {
  colors: string[];
  label?: string;
}

export function ColorPaletteStrip({
  colors,
  label = "Extracted Palette",
}: ColorPaletteStripProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  if (!colors || colors.length === 0) return null;

  const copyHex = (hex: string) => {
    navigator.clipboard.writeText(hex).then(() => {
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex((prev) => (prev === hex ? null : prev)), 1400);
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
        <Palette className="h-3.5 w-3.5 text-amber-400" />
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {colors.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => copyHex(hex)}
            title={`Click to copy ${hex}`}
            className="group inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[#080A0E] px-2 py-1 font-mono text-[10px] text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10"
          >
            <span
              className="h-3 w-3 rounded-sm border border-white/20"
              style={{ backgroundColor: hex }}
            />
            {copiedHex === hex ? (
              <span className="inline-flex items-center gap-0.5 text-emerald-300">
                <Check className="h-3 w-3" />
                Copied
              </span>
            ) : (
              hex
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
