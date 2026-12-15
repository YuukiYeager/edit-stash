"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  ExternalLink,
  Compass,
  Play,
  BookmarkPlus,
  Sparkles,
  Type,
  Volume2,
  Music,
  Image as ImageIcon,
  Clapperboard,
  LayoutTemplate,
} from "lucide-react";
import {
  CURATED_RESOURCE_SOURCES,
  RESOURCE_GROUPS,
  buildSourceSearchUrl,
  type ResourceGroupId,
  type ResourceSource,
} from "@/lib/resource-sources";

interface ResourceHubViewProps {
  onOpenAssetById: (assetId: string) => void;
  onQuickStashUrl: (url: string) => void;
}

const GROUP_ICONS: Record<
  ResourceGroupId,
  React.ComponentType<{ className?: string }>
> = {
  fonts: Type,
  sfx: Volume2,
  "meme-audio": Music,
  "meme-png": ImageIcon,
  "green-screen": Clapperboard,
  "banners-overlays": LayoutTemplate,
};

const QUICK_HUNT_KEYWORDS = [
  "vine boom",
  "whoosh",
  "subscribe",
  "glitch",
  "metal pipe",
  "retro",
  "explosion",
  "lower third",
];

export function ResourceHubView({
  onOpenAssetById,
  onQuickStashUrl,
}: ResourceHubViewProps) {
  const [huntQuery, setHuntQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<ResourceGroupId | "all">("all");

  const filteredGroups = useMemo(() => {
    const q = huntQuery.trim().toLowerCase();
    return RESOURCE_GROUPS.filter(
      (g) => activeGroup === "all" || g.id === activeGroup
    )
      .map((group) => {
        const sources = CURATED_RESOURCE_SOURCES.filter((s) => {
          if (s.group !== group.id) return false;
          if (!q) return true;
          // If the query matches source name/tags/description, show matching;
          // if no direct site match, STILL show searchable sources so Cross-Site Hunt works!
          return true;
        });
        // Rank matching sources first when typing a keyword
        const ranked = q
          ? [...sources].sort((a, b) => {
              const aHay = `${a.name} ${a.description} ${a.tags.join(" ")}`.toLowerCase();
              const bHay = `${b.name} ${b.description} ${b.tags.join(" ")}`.toLowerCase();
              const aHit = aHay.includes(q) ? 1 : 0;
              const bHit = bHay.includes(q) ? 1 : 0;
              return bHit - aHit;
            })
          : sources;
        return { group, sources: ranked };
      })
      .filter((entry) => entry.sources.length > 0);
  }, [activeGroup, huntQuery]);

  const totalCount = CURATED_RESOURCE_SOURCES.length;

  return (
    <div className="space-y-6">
      {/* Hero Cross-Site Asset Hunter */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#131724] via-[#0D1018] to-[#0B0C12] p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-rose-300">
                <Compass className="h-3 w-3" />
                Curated Source Hub · {totalCount} Pro Sites
              </div>
              <h1 className="mt-2 text-lg font-bold tracking-tight text-white sm:text-xl">
                Cross-Site Asset Hunter &amp; Reference Vault
              </h1>
              <p className="mt-1 max-w-2xl text-xs text-slate-400 sm:text-sm">
                Ketik 1 kata kunci di bawah untuk langsung mencari di DaFont, Mixkit, Zapsplat, Voicemod Tuna, Myinstants, StickPNG, GIPHY, Kapwing, Pexels, hingga Canva — lalu tekan <kbd className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">Ctrl+V</kbd> di Edit Stash untuk simpan hasilnya!
              </p>
            </div>
          </div>

          {/* Live Cross-Site Search Box */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-400" />
            <input
              type="search"
              value={huntQuery}
              onChange={(e) => setHuntQuery(e.target.value)}
              placeholder="Ketik kata kunci pencarian lintas situs (mis. vine boom, whoosh, retro font, green screen)..."
              className="w-full rounded-xl border border-white/15 bg-[#07080B] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          {/* Preset Hunt Chips */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase text-slate-500">
              <Sparkles className="h-3 w-3 text-amber-400" />
              Try:
            </span>
            {QUICK_HUNT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setHuntQuery(huntQuery === kw ? "" : kw)}
                className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  huntQuery === kw
                    ? "border-rose-500/60 bg-rose-500/20 text-rose-200"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Group Filter Tabs */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveGroup("all")}
          className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeGroup === "all"
              ? "bg-white text-slate-950"
              : "bg-white/[0.05] text-slate-400 hover:bg-white/10 hover:text-slate-200"
          }`}
        >
          Semua ({totalCount})
        </button>
        {RESOURCE_GROUPS.map((g) => {
          const count = CURATED_RESOURCE_SOURCES.filter(
            (s) => s.group === g.id
          ).length;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() =>
                setActiveGroup(activeGroup === g.id ? "all" : g.id)
              }
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeGroup === g.id
                  ? g.badgeClass
                  : "border-transparent bg-white/[0.04] text-slate-400 hover:bg-white/10 hover:text-slate-200"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${g.dotClass}`} />
              {g.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Grouped Source Cards */}
      <div className="space-y-8">
        {filteredGroups.map(({ group, sources }) => {
          const GroupIcon = GROUP_ICONS[group.id];
          return (
            <section key={group.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border ${group.badgeClass}`}
                  >
                    <GroupIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white sm:text-base">
                      {group.label}
                    </h2>
                    <p className="text-xs text-slate-400">{group.subtitle}</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {sources.length} sumber
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {sources.map((src: ResourceSource) => {
                  const hasQuerySearch =
                    Boolean(huntQuery.trim()) && Boolean(src.searchUrlTemplate);
                  const targetUrl = hasQuerySearch
                    ? buildSourceSearchUrl(src, huntQuery)
                    : src.url;

                  return (
                    <article
                      key={src.id}
                      className="group flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#13161E] p-4 transition-all duration-200 hover:border-white/[0.2] hover:bg-[#171B26]"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-white group-hover:text-rose-200">
                            {src.name}
                          </h3>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${group.badgeClass}`}
                          >
                            {src.licenseBadge}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-300">
                          {src.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                            {src.formatBadge}
                          </span>
                          {src.tags.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-400"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            hasQuerySearch
                              ? "bg-rose-600 text-white hover:bg-rose-500"
                              : "bg-white/[0.09] text-white hover:bg-white/[0.16]"
                          }`}
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {hasQuerySearch
                              ? `Cari "${huntQuery.trim()}"`
                              : "Buka Situs"}
                          </span>
                        </a>

                        {src.linkedAssetId && (
                          <button
                            type="button"
                            onClick={() => onOpenAssetById(src.linkedAssetId!)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                            title="Tonton langsung di Edit Stash Inspector"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Play
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onQuickStashUrl(src.url)}
                          title="Simpan bookmark URL ini ke Vault"
                          aria-label={`Stash ${src.name}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <BookmarkPlus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
