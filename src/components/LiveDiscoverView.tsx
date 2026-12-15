"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Check,
  ExternalLink,
  Copy,
  Sparkles,
  Type,
  Music,
  Image as ImageIcon,
  Clapperboard,
  Smile,
  KeyRound,
  Download,
  Loader2,
  Volume2,
  Play,
  Pause,
  Globe,
} from "lucide-react";
import type { StashAsset } from "@/types/asset";
import {
  FONTSHARE_CATALOG,
  KEVIN_MACLEOD_CATALOG,
  type FontshareItem,
  type KevinMacleodTrack,
} from "@/lib/discover-catalog";
import { useInView } from "@/lib/use-in-view";

interface ImgflipMemeItem {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
  box_count: number;
}

interface PexelsVideoResult {
  id: number;
  title: string;
  url: string;
  image: string;
  duration: number;
  width: number;
  height: number;
  videoUrl: string;
  author: string;
}

interface GiphyStickerResult {
  id: string;
  title: string;
  pageUrl: string;
  previewUrl: string;
  originalUrl: string;
  width: number;
  height: number;
}

interface GoogleFontCatalogItem {
  family: string;
  category: string;
  popularity: number;
  weights: string[];
  cssUrl: string;
  pageUrl: string;
}

interface OpenverseMediaItem {
  id: string;
  mediaType: "image" | "audio";
  title: string;
  creator: string;
  url: string;
  thumbnail: string;
  foreignUrl: string;
  license: string;
  source: string;
  width?: number;
  height?: number;
  duration?: number;
  tags: string[];
}

interface LiveDiscoverViewProps {
  existingAssets: StashAsset[];
  onImportedAssets: (assets: StashAsset[]) => void;
  onShowToast: (msg: string) => void;
}

type DiscoverTab =
  | "openverse-audio"
  | "openverse-images"
  | "google-fonts"
  | "memes"
  | "fontshare"
  | "macleod"
  | "pexels"
  | "giphy";

const loadedGoogleExplorerFonts = new Set<string>();

function GoogleFontExplorerCard({
  font,
  sampleText,
  inVault,
  importing,
  onImport,
}: {
  font: GoogleFontCatalogItem;
  sampleText: string;
  inVault: boolean;
  importing: boolean;
  onImport: () => void;
}) {
  const { ref, inView } = useInView(true, "240px");

  useEffect(() => {
    if (!inView || loadedGoogleExplorerFonts.has(font.family)) return;
    if (!document.querySelector(`link[href="${font.cssUrl}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = font.cssUrl;
      document.head.appendChild(link);
    }
    loadedGoogleExplorerFonts.add(font.family);
  }, [inView, font.family, font.cssUrl]);

  return (
    <article
      ref={ref}
      className="flex flex-col justify-between gap-2.5 rounded-xl border border-white/[0.08] bg-[#13161E] p-3.5 transition-colors hover:border-white/20"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-white">
              {font.family}
            </h3>
            <span className="font-mono text-[10px] text-sky-300">
              #{font.popularity} · {font.category}
            </span>
          </div>
          <a
            href={font.pageUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white"
            title="Open on Google Fonts"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex min-h-[66px] items-center overflow-hidden rounded-lg border border-white/[0.06] bg-[#090B10] px-3 py-2">
          <p
            style={{ fontFamily: `"${font.family}", sans-serif` }}
            className="w-full truncate text-2xl font-bold text-white"
          >
            {sampleText || font.family}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={inVault || importing}
        onClick={onImport}
        className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
          inVault
            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default"
            : "border border-sky-500/40 bg-sky-500/20 text-sky-200 hover:bg-sky-500 hover:text-slate-950"
        }`}
      >
        {inVault ? (
          <>
            <Check className="h-3.5 w-3.5" />
            In Vault
          </>
        ) : importing ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" />
            + Stash Font
          </>
        )}
      </button>
    </article>
  );
}

const loadedFontshareSlugs = new Set<string>();

function FontshareSpecimenCard({
  font,
  sampleText,
  inVault,
  importing,
  onImport,
}: {
  font: FontshareItem;
  sampleText: string;
  inVault: boolean;
  importing: boolean;
  onImport: () => void;
}) {
  const { ref, inView } = useInView(true, "240px");

  useEffect(() => {
    if (!inView || loadedFontshareSlugs.has(font.slug)) return;
    if (!document.querySelector(`link[href="${font.cssUrl}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = font.cssUrl;
      document.head.appendChild(link);
    }
    loadedFontshareSlugs.add(font.slug);
  }, [inView, font.slug, font.cssUrl]);

  return (
    <article
      ref={ref}
      className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#13161E] p-4 transition-colors hover:border-white/20 hover:bg-[#171B26]"
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-white">
              {font.family}
            </h3>
            <span className="font-mono text-[10px] text-sky-300">
              {font.style} · 100% Commercial Free
            </span>
          </div>
          <a
            href={font.pageUrl}
            target="_blank"
            rel="noreferrer"
            title="Open on Fontshare"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex min-h-[76px] items-center overflow-hidden rounded-lg border border-white/[0.06] bg-[#090B10] px-3 py-2.5">
          <p
            style={{
              fontFamily: `"${font.family}", var(--font-fira-sans), sans-serif`,
            }}
            className="w-full truncate text-2xl font-bold text-white"
          >
            {sampleText || font.family}
          </p>
        </div>

        <p className="line-clamp-2 text-xs text-slate-400">{font.description}</p>
      </div>

      <button
        type="button"
        disabled={inVault || importing}
        onClick={onImport}
        className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
          inVault
            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default"
            : "bg-sky-500/20 text-sky-200 border border-sky-500/40 hover:bg-sky-500 hover:text-slate-950"
        }`}
      >
        {inVault ? (
          <>
            <Check className="h-3.5 w-3.5" />
            In Your Vault
          </>
        ) : importing ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Importing...
          </>
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" />
            Import to Vault
          </>
        )}
      </button>
    </article>
  );
}

export function LiveDiscoverView({
  existingAssets,
  onImportedAssets,
  onShowToast,
}: LiveDiscoverViewProps) {
  const [tab, setTab] = useState<DiscoverTab>("openverse-audio");

  // Openverse Live CC Audio & Images state
  const [ovAudioQuery, setOvAudioQuery] = useState("whoosh");
  const [ovAudioItems, setOvAudioItems] = useState<OpenverseMediaItem[]>([]);
  const [ovAudioTotal, setOvAudioTotal] = useState(0);
  const [ovAudioLoading, setOvAudioLoading] = useState(false);
  const [playingOvId, setPlayingOvId] = useState<string | null>(null);
  const ovAudioPlayerRef = React.useRef<HTMLAudioElement | null>(null);

  const [ovImgQuery, setOvImgQuery] = useState("neon texture");
  const [ovImgItems, setOvImgItems] = useState<OpenverseMediaItem[]>([]);
  const [ovImgTotal, setOvImgTotal] = useState(0);
  const [ovImgLoading, setOvImgLoading] = useState(false);

  // Full Google Fonts Explorer (1,961+ Live Fonts)
  const [gfQuery, setGfQuery] = useState("");
  const [gfCategory, setGfCategory] = useState("All");
  const [gfFonts, setGfFonts] = useState<GoogleFontCatalogItem[]>([]);
  const [gfTotalCatalog, setGfTotalCatalog] = useState(1961);
  const [gfTotalMatched, setGfTotalMatched] = useState(0);
  const [gfLoading, setGfLoading] = useState(false);

  // Imgflip Memes state
  const [memes, setMemes] = useState<ImgflipMemeItem[]>([]);
  const [memesLoading, setMemesLoading] = useState(false);
  const [memeQuery, setMemeQuery] = useState("");
  const [memeLimit, setMemeLimit] = useState(24);

  // Fontshare state
  const [fontQuery, setFontQuery] = useState("");
  const [fontStyleFilter, setFontStyleFilter] = useState<string>("All");
  const [fontSampleText, setFontSampleText] = useState("EDIT STASH PRO 24FPS");

  // Kevin MacLeod state
  const [macleodMood, setMacleodMood] = useState<string>("All");
  const [copiedCreditId, setCopiedCreditId] = useState<string | null>(null);

  // Pexels live API state
  const [pexelsQuery, setPexelsQuery] = useState("green screen");
  const [pexelsConfigured, setPexelsConfigured] = useState<boolean | null>(null);
  const [pexelsVideos, setPexelsVideos] = useState<PexelsVideoResult[]>([]);
  const [pexelsLoading, setPexelsLoading] = useState(false);

  // GIPHY live API state
  const [giphyQuery, setGiphyQuery] = useState("meme");
  const [giphyConfigured, setGiphyConfigured] = useState<boolean | null>(null);
  const [giphyStickers, setGiphyStickers] = useState<GiphyStickerResult[]>([]);
  const [giphyLoading, setGiphyLoading] = useState(false);

  // Import state tracker
  const [importingIds, setImportingIds] = useState<Record<string, boolean>>({});
  const [bulkImporting, setBulkImporting] = useState(false);

  const existingUrlsSet = useMemo(() => {
    const s = new Set<string>();
    for (const a of existingAssets) {
      if (a.mediaUrl) s.add(a.mediaUrl);
      if (a.externalUrl) s.add(a.externalUrl);
    }
    return s;
  }, [existingAssets]);

  const fetchOpenverseAudio = async (q: string) => {
    setOvAudioLoading(true);
    try {
      const res = await fetch(
        `/api/discover/openverse?type=audio&q=${encodeURIComponent(q || "whoosh")}`
      );
      const d = await res.json();
      setOvAudioItems(Array.isArray(d.items) ? d.items : []);
      setOvAudioTotal(d.totalCount || 0);
    } finally {
      setOvAudioLoading(false);
    }
  };

  const fetchOpenverseImages = async (q: string) => {
    setOvImgLoading(true);
    try {
      const res = await fetch(
        `/api/discover/openverse?type=image&q=${encodeURIComponent(q || "neon texture")}`
      );
      const d = await res.json();
      setOvImgItems(Array.isArray(d.items) ? d.items : []);
      setOvImgTotal(d.totalCount || 0);
    } finally {
      setOvImgLoading(false);
    }
  };

  const fetchGoogleFonts = async (q: string, cat: string, offset = 0, append = false) => {
    setGfLoading(true);
    try {
      const res = await fetch(
        `/api/discover/fonts?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}&limit=24&offset=${offset}`
      );
      const d = await res.json();
      if (d.totalCatalog) setGfTotalCatalog(d.totalCatalog);
      setGfTotalMatched(d.totalMatched || 0);
      const list = Array.isArray(d.fonts) ? d.fonts : [];
      setGfFonts((prev) => (append ? [...prev, ...list] : list));
    } finally {
      setGfLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "openverse-audio" && ovAudioItems.length === 0) {
      fetchOpenverseAudio(ovAudioQuery);
    }
    if (tab === "openverse-images" && ovImgItems.length === 0) {
      fetchOpenverseImages(ovImgQuery);
    }
    if (tab === "google-fonts" && gfFonts.length === 0) {
      fetchGoogleFonts(gfQuery, gfCategory, 0, false);
    }
  }, [tab]);

  useEffect(() => {
    return () => {
      if (ovAudioPlayerRef.current) {
        ovAudioPlayerRef.current.pause();
      }
    };
  }, []);

  const toggleOpenversePlay = (item: OpenverseMediaItem) => {
    if (playingOvId === item.id && ovAudioPlayerRef.current) {
      ovAudioPlayerRef.current.pause();
      setPlayingOvId(null);
      return;
    }
    if (!ovAudioPlayerRef.current) {
      ovAudioPlayerRef.current = new Audio();
      ovAudioPlayerRef.current.onended = () => setPlayingOvId(null);
      ovAudioPlayerRef.current.onerror = () => setPlayingOvId(null);
    }
    ovAudioPlayerRef.current.src = item.url;
    ovAudioPlayerRef.current.play().catch(() => setPlayingOvId(null));
    setPlayingOvId(item.id);
  };

  // Fetch Imgflip 100 Memes on first load of Memes tab
  useEffect(() => {
    if (tab !== "memes" || memes.length > 0) return;
    setMemesLoading(true);
    fetch("/api/discover/memes")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.memes)) setMemes(d.memes);
      })
      .catch(() => {})
      .finally(() => setMemesLoading(false));
  }, [tab, memes.length]);

  const fetchPexels = async (q: string) => {
    setPexelsLoading(true);
    try {
      const res = await fetch(
        `/api/discover/pexels?q=${encodeURIComponent(q || "green screen")}`
      );
      const data = await res.json();
      setPexelsConfigured(Boolean(data.configured));
      setPexelsVideos(Array.isArray(data.videos) ? data.videos : []);
    } finally {
      setPexelsLoading(false);
    }
  };

  const fetchGiphy = async (q: string) => {
    setGiphyLoading(true);
    try {
      const res = await fetch(
        `/api/discover/giphy?q=${encodeURIComponent(q || "meme")}`
      );
      const data = await res.json();
      setGiphyConfigured(Boolean(data.configured));
      setGiphyStickers(Array.isArray(data.stickers) ? data.stickers : []);
    } finally {
      setGiphyLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "pexels" && pexelsConfigured === null) {
      fetchPexels(pexelsQuery);
    }
    if (tab === "giphy" && giphyConfigured === null) {
      fetchGiphy(giphyQuery);
    }
  }, [tab, pexelsConfigured, giphyConfigured, pexelsQuery, giphyQuery]);

  const stashSingleUrl = async (
    key: string,
    payload: {
      url: string;
      title: string;
      description: string;
      category: "meme" | "font" | "sfx" | "broll" | "overlay";
      tags: string[];
      collectionId?: string;
      notes?: string;
      thumbnailUrl?: string;
    }
  ) => {
    setImportingIds((p) => ({ ...p, [key]: true }));
    try {
      const res = await fetch("/api/assets/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.asset) {
        onImportedAssets([data.asset]);
        onShowToast(
          `Stashed "${payload.title}" — Vault now ${existingAssets.length + 1} assets!`
        );
      } else {
        onShowToast(data.error || "Failed to stash asset");
      }
    } catch {
      onShowToast("Network error while stashing asset");
    } finally {
      setImportingIds((p) => ({ ...p, [key]: false }));
    }
  };

  const filteredMemes = useMemo(() => {
    const q = memeQuery.trim().toLowerCase();
    return q
      ? memes.filter((m) => m.name.toLowerCase().includes(q))
      : memes;
  }, [memes, memeQuery]);

  const filteredFontshare = useMemo(() => {
    const q = fontQuery.trim().toLowerCase();
    return FONTSHARE_CATALOG.filter((f) => {
      if (fontStyleFilter !== "All" && f.style !== fontStyleFilter) return false;
      if (!q) return true;
      return `${f.family} ${f.description} ${f.tags.join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [fontQuery, fontStyleFilter]);

  const filteredMacleod = useMemo(() => {
    return macleodMood === "All"
      ? KEVIN_MACLEOD_CATALOG
      : KEVIN_MACLEOD_CATALOG.filter((t) => t.mood === macleodMood);
  }, [macleodMood]);

  const handleBulkImportTopMemes = async () => {
    const candidates = filteredMemes
      .filter((m) => !existingUrlsSet.has(m.url))
      .slice(0, 12);
    if (candidates.length === 0) {
      onShowToast("Top memes are already in your Vault!");
      return;
    }
    setBulkImporting(true);
    try {
      const created: StashAsset[] = [];
      for (const m of candidates) {
        const res = await fetch("/api/assets/url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: m.url,
            title: m.name,
            description: `Viral meme template (${m.width}×${m.height}) from Imgflip`,
            category: "meme",
            tags: ["meme", "imgflip", "template", "viral"],
            collectionId: "col-meme-vault",
            notes: `Original template ${m.width}×${m.height}.`,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.asset) created.push(data.asset);
        }
      }
      if (created.length > 0) {
        onImportedAssets(created);
        onShowToast(`Bulk imported ${created.length} viral meme templates!`);
      }
    } finally {
      setBulkImporting(false);
    }
  };

  const handleBulkImportFontshare = async () => {
    const missing = FONTSHARE_CATALOG.filter(
      (f) => !existingUrlsSet.has(f.cssUrl) && !existingUrlsSet.has(f.pageUrl)
    );
    if (missing.length === 0) {
      onShowToast("All 24 Fontshare fonts are already in your Vault!");
      return;
    }
    setBulkImporting(true);
    try {
      const res = await fetch("/api/assets/bulk-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urls: missing.map((f) => f.cssUrl),
          category: "font",
          collectionId: "col-type-pack",
          tags: "fontshare,commercial-free",
          notes: "100% free commercial font from Fontshare.",
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.created)) {
        onImportedAssets(data.created);
        onShowToast(`Imported ${data.created.length} Fontshare fonts to Vault!`);
      }
    } finally {
      setBulkImporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#141726] via-[#0D1018] to-[#090B10] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-cyan-300">
              <Sparkles className="h-3 w-3" />
              Live Discover &amp; 1-Click Import
            </div>
            <h1 className="mt-2 text-lg font-bold text-white sm:text-xl">
              Browse &amp; Import Live Creative Libraries
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Cari &amp; import langsung jutaan CC0 Audio/SFX &amp; Gambar Openverse, 1.900+ Google Fonts, 100+ Meme Imgflip, 24 Fontshare, 16 BGM Kevin MacLeod, Pexels &amp; GIPHY — 1 klik masuk Vault!
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-right">
            <span className="block font-mono text-[10px] uppercase text-emerald-300">
              Your Vault
            </span>
            <span className="font-mono text-base font-bold text-white">
              {existingAssets.length} Assets
            </span>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              {
                id: "openverse-audio",
                label: "Openverse CC Audio/SFX",
                icon: Volume2,
                activeClass:
                  "border-emerald-500/50 bg-emerald-500/20 text-emerald-200",
              },
              {
                id: "openverse-images",
                label: "Openverse CC Images",
                icon: Globe,
                activeClass: "border-cyan-500/50 bg-cyan-500/20 text-cyan-200",
              },
              {
                id: "google-fonts",
                label: `Google Fonts (${gfTotalCatalog.toLocaleString()})`,
                icon: Type,
                activeClass: "border-sky-500/50 bg-sky-500/20 text-sky-200",
              },
              {
                id: "memes",
                label: `Imgflip Memes (${memes.length || 100})`,
                icon: Smile,
                activeClass: "border-rose-500/50 bg-rose-500/20 text-rose-200",
              },
              {
                id: "fontshare",
                label: `Fontshare (${FONTSHARE_CATALOG.length})`,
                icon: Type,
                activeClass: "border-indigo-500/50 bg-indigo-500/20 text-indigo-200",
              },
              {
                id: "macleod",
                label: `Kevin MacLeod (${KEVIN_MACLEOD_CATALOG.length})`,
                icon: Music,
                activeClass: "border-amber-500/50 bg-amber-500/20 text-amber-200",
              },
              {
                id: "pexels",
                label: "Pexels 4K",
                icon: Clapperboard,
                activeClass:
                  "border-green-500/50 bg-green-500/20 text-green-200",
              },
              {
                id: "giphy",
                label: "GIPHY GIFs",
                icon: ImageIcon,
                activeClass:
                  "border-purple-500/50 bg-purple-500/20 text-purple-200",
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? item.activeClass
                    : "border-white/[0.08] bg-white/[0.04] text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB A: OPENVERSE LIVE CC AUDIO / SFX */}
      {tab === "openverse-audio" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOpenverseAudio(ovAudioQuery);
            }}
            className="flex flex-wrap gap-2"
          >
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={ovAudioQuery}
                onChange={(e) => setOvAudioQuery(e.target.value)}
                placeholder="Cari jutaan audio/SFX CC0 (whoosh, explosion, glitch, applause, bell, rain)..."
                className="w-full rounded-xl border border-white/10 bg-[#11141C] py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Search Audio
            </button>
          </form>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {["whoosh", "explosion", "glitch", "click", "laughter", "thunder", "siren", "piano"].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => {
                  setOvAudioQuery(kw);
                  fetchOpenverseAudio(kw);
                }}
                className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                  ovAudioQuery === kw
                    ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                    : "border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
                }`}
              >
                {kw}
              </button>
            ))}
            {ovAudioTotal > 0 && (
              <span className="ml-auto shrink-0 font-mono text-[10px] text-slate-500">
                {ovAudioTotal.toLocaleString()} CC results
              </span>
            )}
          </div>

          {ovAudioLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              Searching Openverse Freesound/CC audio catalog...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {ovAudioItems.map((item) => {
                const inVault = existingUrlsSet.has(item.url);
                const busy = Boolean(importingIds[`ova-${item.id}`]);
                const playing = playingOvId === item.id;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#13161E] p-3.5 hover:border-emerald-500/35"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleOpenversePlay(item)}
                        className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
                          playing
                            ? "bg-emerald-500 text-slate-950"
                            : "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                        }`}
                        aria-label={`Play ${item.title}`}
                      >
                        {playing ? (
                          <Pause className="h-4 w-4 fill-current" />
                        ) : (
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-xs font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                          {item.creator} · {item.license} {item.duration ? `· ${item.duration}s` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 border-t border-white/[0.06] pt-2.5">
                      <button
                        type="button"
                        disabled={inVault || busy}
                        onClick={() =>
                          stashSingleUrl(`ova-${item.id}`, {
                            url: item.url,
                            title: item.title,
                            description: `CC Audio (${item.license}) by ${item.creator} via Openverse`,
                            category: "sfx",
                            tags: [...item.tags, "openverse", "cc-audio"],
                            collectionId: "col-sfx-foley",
                            notes: `Credit: ${item.creator} (${item.license}) — ${item.foreignUrl}`,
                          })
                        }
                        className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          inVault
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "bg-emerald-600/90 text-white hover:bg-emerald-500"
                        }`}
                      >
                        {inVault ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        {inVault ? "Stashed" : "+ Stash SFX"}
                      </button>
                      <a
                        href={item.foreignUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                        title="View License & Source"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB B: OPENVERSE LIVE CC IMAGES & TEXTURES */}
      {tab === "openverse-images" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOpenverseImages(ovImgQuery);
            }}
            className="flex flex-wrap gap-2"
          >
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={ovImgQuery}
                onChange={(e) => setOvImgQuery(e.target.value)}
                placeholder="Cari jutaan gambar/tekstur/background CC0 (paper texture, neon city, film grain, smoke)..."
                className="w-full rounded-xl border border-white/10 bg-[#11141C] py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
            >
              Search Images
            </button>
          </form>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {["neon texture", "paper grunge", "cyberpunk street", "smoke dark", "retro collage", "galaxy"].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => {
                  setOvImgQuery(kw);
                  fetchOpenverseImages(kw);
                }}
                className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                  ovImgQuery === kw
                    ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-200"
                    : "border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
                }`}
              >
                {kw}
              </button>
            ))}
            {ovImgTotal > 0 && (
              <span className="ml-auto shrink-0 font-mono text-[10px] text-slate-500">
                {ovImgTotal.toLocaleString()} CC results
              </span>
            )}
          </div>

          {ovImgLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
              Searching Openverse CC images...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {ovImgItems.map((item) => {
                const inVault = existingUrlsSet.has(item.url);
                const busy = Boolean(importingIds[`ovi-${item.id}`]);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#13161E]"
                  >
                    <div className="relative aspect-video bg-[#080A0F]">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300">
                        {item.license}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                      <p className="line-clamp-1 text-xs font-semibold text-white">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        disabled={inVault || busy}
                        onClick={() =>
                          stashSingleUrl(`ovi-${item.id}`, {
                            url: item.url,
                            title: item.title,
                            description: `CC Image (${item.license}) by ${item.creator}`,
                            category: "overlay",
                            tags: [...item.tags, "openverse", "cc-image"],
                            collectionId: "col-vfx-hud",
                            notes: `Credit: ${item.creator} (${item.license}) — ${item.foreignUrl}`,
                          })
                        }
                        className={`inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          inVault
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "bg-cyan-600 text-white hover:bg-cyan-500"
                        }`}
                      >
                        {inVault ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        {inVault ? "Stashed" : "+ Stash Image"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB C: FULL GOOGLE FONTS LIVE EXPLORER (1,961+ FONTS) */}
      {tab === "google-fonts" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchGoogleFonts(gfQuery, gfCategory, 0, false);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={gfQuery}
                onChange={(e) => setGfQuery(e.target.value)}
                placeholder={`Search all ${gfTotalCatalog.toLocaleString()} Google Fonts (Roboto, Inter, Bricolage, Rubik, Lobster)...`}
                className="w-full rounded-xl border border-white/10 bg-[#11141C] py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={fontSampleText}
              onChange={(e) => setFontSampleText(e.target.value)}
              placeholder="Live preview text..."
              className="w-full rounded-xl border border-sky-500/30 bg-[#0D131F] px-3 py-2 text-xs text-sky-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none sm:w-52"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Search
            </button>
          </form>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {["All", "Display", "Sans Serif", "Serif", "Handwriting", "Monospace"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setGfCategory(cat);
                  fetchGoogleFonts(gfQuery, cat, 0, false);
                }}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1 text-xs font-medium ${
                  gfCategory === cat
                    ? "bg-sky-500 font-semibold text-slate-950"
                    : "bg-white/[0.05] text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
            <span className="ml-auto shrink-0 font-mono text-[10px] text-slate-500">
              {gfTotalMatched.toLocaleString()} fonts matched
            </span>
          </div>

          {gfLoading && gfFonts.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
              Loading full Google Fonts directory...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {gfFonts.map((font) => {
                  const inVault =
                    existingUrlsSet.has(font.cssUrl) ||
                    existingUrlsSet.has(font.pageUrl) ||
                    existingAssets.some(
                      (a) =>
                        a.category === "font" &&
                        a.meta.fontFamily?.toLowerCase() ===
                          font.family.toLowerCase()
                    );
                  return (
                    <GoogleFontExplorerCard
                      key={font.family}
                      font={font}
                      sampleText={fontSampleText}
                      inVault={inVault}
                      importing={Boolean(importingIds[`gf-${font.family}`])}
                      onImport={() =>
                        stashSingleUrl(`gf-${font.family}`, {
                          url: font.cssUrl,
                          title: `${font.family} (Google Fonts)`,
                          description: `${font.category} font from Google Fonts full directory (#${font.popularity})`,
                          category: "font",
                          tags: [
                            font.category.toLowerCase().replace(/\s+/g, "-"),
                            "google-fonts",
                            "commercial-free",
                          ],
                          collectionId: "col-type-pack",
                          notes: `Free open-source font: ${font.pageUrl}`,
                        })
                      }
                    />
                  );
                })}
              </div>

              {gfFonts.length < gfTotalMatched && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    disabled={gfLoading}
                    onClick={() =>
                      fetchGoogleFonts(gfQuery, gfCategory, gfFonts.length, true)
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#13161E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1B202C] disabled:opacity-50"
                  >
                    {gfLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Load More Fonts ({(gfTotalMatched - gfFonts.length).toLocaleString()} left)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 1: IMGFLIP 100+ VIRAL MEMES */}
      {tab === "memes" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={memeQuery}
                onChange={(e) => {
                  setMemeQuery(e.target.value);
                  setMemeLimit(24);
                }}
                placeholder="Filter 100+ Imgflip meme templates (drake, distracted, buttons, cat, uno)..."
                className="w-full rounded-xl border border-white/10 bg-[#11141C] py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleBulkImportTopMemes}
              disabled={bulkImporting || filteredMemes.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
            >
              {bulkImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Import Top 12 to Vault
            </button>
          </div>

          {memesLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-rose-400" />
              Loading live meme templates from Imgflip...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {filteredMemes.slice(0, memeLimit).map((m) => {
                  const inVault = existingUrlsSet.has(m.url);
                  const busy = Boolean(importingIds[`meme-${m.id}`]);
                  return (
                    <article
                      key={m.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#13161E] transition-colors hover:border-white/20"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#0A0C11]">
                        <img
                          src={m.url}
                          alt={m.name}
                          loading="lazy"
                          className="h-full w-full object-contain p-1.5"
                        />
                        <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {m.width}×{m.height}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
                        <h3 className="line-clamp-1 text-xs font-semibold text-white">
                          {m.name}
                        </h3>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={inVault || busy}
                            onClick={() =>
                              stashSingleUrl(`meme-${m.id}`, {
                                url: m.url,
                                title: m.name,
                                description: `Imgflip viral meme template (${m.width}×${m.height})`,
                                category: "meme",
                                tags: ["meme", "imgflip", "template", "viral"],
                                collectionId: "col-meme-vault",
                                notes: `Template dimensions ${m.width}×${m.height}.`,
                              })
                            }
                            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                              inVault
                                ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default"
                                : "bg-rose-600/90 text-white hover:bg-rose-500"
                            }`}
                          >
                            {inVault ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Stashed
                              </>
                            ) : busy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                + Stash
                              </>
                            )}
                          </button>
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noreferrer"
                            title="Open Full Image"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {memeLimit < filteredMemes.length && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setMemeLimit((n) => n + 24)}
                    className="cursor-pointer rounded-xl border border-white/15 bg-[#13161E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1B202C]"
                  >
                    Load More Memes ({filteredMemes.length - memeLimit} left)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: FONTSHARE PRO (24 COMMERCIAL-FREE FONTS) */}
      {tab === "fontshare" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={fontQuery}
                onChange={(e) => setFontQuery(e.target.value)}
                placeholder="Search Fontshare fonts (Clash, Satoshi, Boska, Array)..."
                className="w-full rounded-xl border border-white/10 bg-[#11141C] py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <input
              type="text"
              value={fontSampleText}
              onChange={(e) => setFontSampleText(e.target.value)}
              placeholder="Live preview text..."
              className="w-full rounded-xl border border-sky-500/30 bg-[#0D131F] px-3 py-2 text-xs text-sky-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none sm:w-56"
            />

            <button
              type="button"
              onClick={handleBulkImportFontshare}
              disabled={bulkImporting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50"
            >
              {bulkImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Import All 24 Fonts
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {["All", "Display", "Sans", "Serif", "Slab", "Script"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFontStyleFilter(st)}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  fontStyleFilter === st
                    ? "bg-sky-500 text-slate-950 font-semibold"
                    : "bg-white/[0.05] text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredFontshare.map((font) => {
              const inVault =
                existingUrlsSet.has(font.cssUrl) ||
                existingUrlsSet.has(font.pageUrl);
              return (
                <FontshareSpecimenCard
                  key={font.slug}
                  font={font}
                  sampleText={fontSampleText}
                  inVault={inVault}
                  importing={Boolean(importingIds[`fs-${font.slug}`])}
                  onImport={() =>
                    stashSingleUrl(`fs-${font.slug}`, {
                      url: font.cssUrl,
                      title: `${font.family} (Fontshare Free)`,
                      description: font.description,
                      category: "font",
                      tags: [...font.tags, "fontshare", "commercial-free"],
                      collectionId: "col-type-pack",
                      notes: `100% free commercial font from Fontshare (${font.pageUrl}).`,
                    })
                  }
                />
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: KEVIN MACLEOD CLASSIC YOUTUBE BGM (CC BY 4.0) */}
      {tab === "macleod" && (
        <div className="space-y-4">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {["All", "Comedy", "Sneaky", "Elevator", "8-Bit", "Suspense", "Vlog"].map(
              (mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setMacleodMood(mood)}
                  className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    macleodMood === mood
                      ? "bg-amber-500 text-slate-950 font-semibold"
                      : "bg-white/[0.05] text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {mood}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredMacleod.map((track: KevinMacleodTrack) => {
              const inVault = existingUrlsSet.has(track.incompetechUrl);
              const busy = Boolean(importingIds[track.id]);
              return (
                <article
                  key={track.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#13161E] p-4 hover:border-amber-500/30"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {track.title}
                        </h3>
                        <p className="font-mono text-[10px] text-amber-300">
                          {track.mood} · {track.bpm} BPM · {track.duration} · CC BY 4.0
                        </p>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {track.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {track.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-400"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(track.creditText).then(() => {
                          setCopiedCreditId(track.id);
                          onShowToast(`Copied CC BY 4.0 credit for "${track.title}"`);
                          setTimeout(
                            () =>
                              setCopiedCreditId((prev) =>
                                prev === track.id ? null : prev
                              ),
                            1800
                          );
                        });
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      {copiedCreditId === track.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-300" />
                          Credit Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy Credit
                        </>
                      )}
                    </button>

                    <a
                      href={track.incompetechUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/15"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Incompetech
                    </a>

                    <button
                      type="button"
                      disabled={inVault || busy}
                      onClick={() =>
                        stashSingleUrl(track.id, {
                          url: track.incompetechUrl,
                          title: `${track.title} — Kevin MacLeod`,
                          description: track.description,
                          category: "sfx",
                          tags: [...track.tags, "kevin-macleod", "bgm", "cc-by-4"],
                          collectionId: "col-meme-vault",
                          notes: track.creditText,
                        })
                      }
                      className={`ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                        inVault
                          ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default"
                          : "bg-white/10 text-white hover:bg-rose-600"
                      }`}
                    >
                      {inVault ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {inVault ? "Stashed" : "Stash"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PEXELS LIVE 4K GREEN SCREEN */}
      {tab === "pexels" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchPexels(pexelsQuery);
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="search"
              value={pexelsQuery}
              onChange={(e) => setPexelsQuery(e.target.value)}
              placeholder="Search Pexels 4K video (green screen, explosion, smoke, vertical b-roll)..."
              className="min-w-[200px] flex-1 rounded-xl border border-white/10 bg-[#11141C] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Search Pexels
            </button>
          </form>

          {pexelsLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              Searching Pexels 4K video catalog...
            </div>
          ) : pexelsConfigured === false ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <KeyRound className="h-4 w-4" />
                Aktifkan Live Pexels 4K Green Screen Search (Gratis)
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Pexels menyediakan API gratis tanpa batas watermark. Untuk menampilkan &amp; memutar ribuan video 4K Green Screen langsung di dalam Edit Stash, ambil API Key gratis lalu tambahkan Environment Variable <code className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-emerald-300">PEXELS_API_KEY</code> di Vercel Project Settings (atau <code className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-emerald-300">.env.local</code>).
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="https://www.pexels.com/api/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Ambil Pexels API Key (Gratis)
                </a>
                <a
                  href={`https://www.pexels.com/search/videos/${encodeURIComponent(pexelsQuery || "funny memes green screen")}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Cari &ldquo;{pexelsQuery}&rdquo; Langsung di Pexels
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {pexelsVideos.map((v) => {
                const inVault = existingUrlsSet.has(v.videoUrl);
                const busy = Boolean(importingIds[`px-${v.id}`]);
                return (
                  <article
                    key={v.id}
                    className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#13161E]"
                  >
                    <div className="relative aspect-video bg-black">
                      <video
                        src={v.videoUrl}
                        poster={v.image}
                        muted
                        loop
                        playsInline
                        preload="none"
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                        onMouseLeave={(e) => {
                          e.currentTarget.pause();
                          e.currentTarget.currentTime = 0;
                        }}
                        className="h-full w-full object-cover"
                      />
                      <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        {v.duration}s · {v.width}×{v.height}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-xs font-semibold text-white">
                          {v.title}
                        </h3>
                        <p className="truncate text-[10px] text-slate-400">
                          by {v.author}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={inVault || busy}
                        onClick={() =>
                          stashSingleUrl(`px-${v.id}`, {
                            url: v.videoUrl,
                            title: v.title,
                            description: `Pexels HD/4K video by ${v.author}`,
                            category: "broll",
                            tags: ["pexels", "green-screen", "b-roll", "no-watermark"],
                            collectionId: "col-youtube-kit",
                            thumbnailUrl: v.image,
                          })
                        }
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          inVault
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "bg-emerald-600 text-white hover:bg-emerald-500"
                        }`}
                      >
                        {inVault ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        {inVault ? "Stashed" : "Stash"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: GIPHY LIVE TRANSPARENT STICKERS */}
      {tab === "giphy" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchGiphy(giphyQuery);
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="search"
              value={giphyQuery}
              onChange={(e) => setGiphyQuery(e.target.value)}
              placeholder="Search GIPHY transparent stickers (meme, fire, subscribe, arrow, cat)..."
              className="min-w-[200px] flex-1 rounded-xl border border-white/10 bg-[#11141C] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500"
            >
              Search GIPHY
            </button>
          </form>

          {giphyLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
              Loading transparent GIF stickers...
            </div>
          ) : giphyConfigured === false ? (
            <div className="rounded-2xl border border-purple-500/30 bg-purple-950/20 p-5 space-y-3">
              <div className="flex items-center gap-2 text-purple-300 font-semibold text-sm">
                <KeyRound className="h-4 w-4" />
                Aktifkan Live GIPHY Transparent Stickers Search (Gratis)
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Tambahkan API Key gratis dari GIPHY Developers sebagai Environment Variable <code className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-purple-300">GIPHY_API_KEY</code> di Vercel Project Settings (atau <code className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-purple-300">.env.local</code>) untuk langsung mencari &amp; menyimpan stiker GIF transparan di dalam Edit Stash.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="https://developers.giphy.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Ambil GIPHY API Key (Gratis)
                </a>
                <a
                  href={`https://giphy.com/search/${encodeURIComponent(giphyQuery || "meme")}-stickers`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Cari &ldquo;{giphyQuery}&rdquo; Langsung di GIPHY
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {giphyStickers.map((st) => {
                const inVault = existingUrlsSet.has(st.originalUrl);
                const busy = Boolean(importingIds[`gp-${st.id}`]);
                return (
                  <article
                    key={st.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#13161E]"
                  >
                    <div className="bg-checkerboard-dark flex aspect-square items-center justify-center p-2">
                      <img
                        src={st.previewUrl}
                        alt={st.title}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-col gap-2 p-2.5">
                      <p className="truncate text-[11px] font-medium text-white">
                        {st.title}
                      </p>
                      <button
                        type="button"
                        disabled={inVault || busy}
                        onClick={() =>
                          stashSingleUrl(`gp-${st.id}`, {
                            url: st.originalUrl,
                            title: st.title,
                            description: "Animated transparent GIF sticker from GIPHY",
                            category: "meme",
                            tags: ["giphy", "gif", "sticker", "transparent"],
                            collectionId: "col-meme-vault",
                          })
                        }
                        className={`inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold ${
                          inVault
                            ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                            : "bg-purple-600 text-white hover:bg-purple-500"
                        }`}
                      >
                        {inVault ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        {inVault ? "Stashed" : "+ Stash"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
