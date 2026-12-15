"use client";

import React from "react";

export type SafeZoneMode = "off" | "reels-9x16" | "youtube-16x9" | "thirds";

interface SafeZoneGuidesProps {
  mode: SafeZoneMode;
}

export function SafeZoneGuides({ mode }: SafeZoneGuidesProps) {
  if (mode === "off") return null;

  if (mode === "thirds") {
    return (
      <div className="pointer-events-none absolute inset-0 z-30">
        <div className="absolute inset-y-0 left-1/3 w-px bg-cyan-400/50" />
        <div className="absolute inset-y-0 left-2/3 w-px bg-cyan-400/50" />
        <div className="absolute inset-x-0 top-1/3 h-px bg-cyan-400/50" />
        <div className="absolute inset-x-0 top-2/3 h-px bg-cyan-400/50" />
        <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300 border border-cyan-500/30">
          RULE OF THIRDS
        </span>
      </div>
    );
  }

  if (mode === "youtube-16x9") {
    return (
      <div className="pointer-events-none absolute inset-0 z-30">
        {/* Action Safe 93% */}
        <div className="absolute inset-[3.5%] border border-dashed border-amber-400/55" />
        {/* Title Safe 90% */}
        <div className="absolute inset-[7%] border border-emerald-400/75">
          <span className="absolute left-1.5 top-1 rounded bg-black/80 px-1 py-0.5 font-mono text-[9px] text-emerald-300">
            16:9 TITLE SAFE
          </span>
        </div>
        {/* YouTube Bottom Scrubber Bar & Timestamp Danger Zone */}
        <div className="absolute inset-x-0 bottom-0 h-[13%] border-t border-rose-500/60 bg-rose-500/15">
          <span className="absolute bottom-1 right-2 rounded bg-black/80 px-1 py-0.5 font-mono text-[9px] text-rose-300">
            PLAYER CONTROLS ZONE
          </span>
        </div>
      </div>
    );
  }

  // TikTok / Reels / Shorts 9:16 safe-zone crop overlay centered inside preview
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <div className="relative h-full aspect-[9/16] max-w-full border-x-2 border-rose-400/80 bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.48)]">
        {/* Top UI Status/Following bar danger zone */}
        <div className="absolute inset-x-0 top-0 h-[13%] border-b border-rose-500/60 bg-rose-500/20 flex items-end justify-center pb-0.5">
          <span className="font-mono text-[8px] font-semibold text-rose-200">
            TOP UI
          </span>
        </div>
        {/* Right-side Like / Comment / Share icons danger zone */}
        <div className="absolute bottom-[22%] right-0 top-[46%] w-[19%] border-l border-y border-rose-500/60 bg-rose-500/20 flex flex-col items-center justify-around py-1">
          <span className="h-3 w-3 rounded-full border border-rose-200/80" />
          <span className="h-3 w-3 rounded-full border border-rose-200/80" />
          <span className="h-3 w-3 rounded-full border border-rose-200/80" />
        </div>
        {/* Bottom Caption / Username / Audio ticker danger zone */}
        <div className="absolute inset-x-0 bottom-0 h-[22%] border-t border-rose-500/60 bg-rose-500/20 flex items-start justify-center pt-1">
          <span className="font-mono text-[8px] font-semibold text-rose-200">
            CAPTION / UI DANGER
          </span>
        </div>
        {/* Safe Green Inner Box */}
        <div className="absolute left-[6%] right-[21%] top-[14%] bottom-[23%] border border-dashed border-emerald-400/80 flex items-start justify-start p-1">
          <span className="rounded bg-black/80 px-1 py-0.5 font-mono text-[8px] text-emerald-300">
            9:16 SAFE
          </span>
        </div>
      </div>
    </div>
  );
}
