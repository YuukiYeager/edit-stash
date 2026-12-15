"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Plus,
  Film,
  Volume2,
  Layers,
  Palette,
  Type,
  Grid2X2,
  Smile,
  Star,
  FolderPlus,
  Folder,
  Trash2,
  LayoutGrid,
  LayoutList,
  SlidersHorizontal,
  HardDrive,
  Menu,
  X,
  Upload,
  Sparkles,
  CheckSquare,
  Archive,
  Command,
  Download,
  Cloud,
  Compass,
  Globe,
  Disc3,
  Wand2,
  Bookmark,
} from "lucide-react";
import type {
  AssetCategory,
  StashAsset,
  StashCollection,
  StashStats,
} from "@/types/asset";
import type { StorageMode } from "@/lib/storage";
import {
  hydrateAssetsWithBrowserVault,
  saveAddedAssetsToBrowserVault,
  saveAddedCollectionToBrowserVault,
  saveDeletedAssetsToBrowserVault,
  saveDeletedCollectionToBrowserVault,
  saveUpdatedAssetToBrowserVault,
} from "@/lib/browser-vault";
import { ASSET_CATEGORIES, formatBytes } from "@/lib/categories";
import { CURATED_RESOURCE_SOURCES } from "@/lib/resource-sources";
import { AssetCard } from "./AssetCard";
import { QuickStashModal } from "./QuickStashModal";
import { AssetInspector } from "./AssetInspector";
import { CommandPalette } from "./CommandPalette";
import { BrandLogo } from "./BrandLogo";
import { ResourceHubView } from "./ResourceHubView";
import { LiveDiscoverView } from "./LiveDiscoverView";
import { SoundboardView } from "./SoundboardView";
import { MemeMakerView } from "./MemeMakerView";
import { StudioToolsModal } from "./StudioToolsModal";

interface EditStashAppProps {
  initialAssets: StashAsset[];
  initialCollections: StashCollection[];
  initialStats: StashStats;
  storageMode?: StorageMode;
}

const CATEGORY_ICONS: Record<
  AssetCategory,
  React.ComponentType<{ className?: string }>
> = {
  broll: Film,
  sfx: Volume2,
  overlay: Layers,
  lut: Palette,
  font: Type,
  texture: Grid2X2,
  meme: Smile,
};

const PACK_COLORS = [
  "#E11D48",
  "#06B6D4",
  "#F59E0B",
  "#10B981",
  "#A855F7",
  "#38BDF8",
];

export function EditStashApp({
  initialAssets,
  initialCollections,
  initialStats,
  storageMode = "local-disk",
}: EditStashAppProps) {
  const [assets, setAssets] = useState<StashAsset[]>(initialAssets);
  const [collections, setCollections] =
    useState<StashCollection[]>(initialCollections);

  // Filters & view state
  const [activeView, setActiveView] = useState<
    "vault" | "discover" | "sources" | "soundboard" | "meme-maker"
  >("vault");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<AssetCategory | "all">(
    "all"
  );
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    null
  );
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"newest" | "name" | "rating" | "size">(
    "newest"
  );
  const [compactGrid, setCompactGrid] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [fontSampleText, setFontSampleText] = useState(
    "CINEMATIC EDIT STASH 24FPS"
  );

  // Batch Select & ZIP Export
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [exportingZip, setExportingZip] = useState(false);
  const [batchMoveTarget, setBatchMoveTarget] = useState<string>("");

  // Modals & Drawers
  const [quickStashOpen, setQuickStashOpen] = useState(false);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [pastedUrl, setPastedUrl] = useState("");
  const [commandOpen, setCommandOpen] = useState(false);
  const [toolsModalOpen, setToolsModalOpen] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalDragging, setGlobalDragging] = useState(false);

  // New Collection inline creator
  const [creatingPack, setCreatingPack] = useState(false);
  const [newPackName, setNewPackName] = useState("");
  const [newPackColor, setNewPackColor] = useState(PACK_COLORS[0]);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const importBackupInputRef = useRef<HTMLInputElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2800);
  }, []);

  const useBrowserPersistence = storageMode === "vercel-ephemeral";

  // Hydrate browser-persisted stashes, edits, favorites & uploads on Vercel serverless mode
  useEffect(() => {
    if (!useBrowserPersistence) return;
    let active = true;
    hydrateAssetsWithBrowserVault(initialAssets, initialCollections).then(
      ({ assets: mergedAssets, collections: mergedCols }) => {
        if (!active) return;
        setAssets(mergedAssets);
        setCollections(mergedCols);
      }
    );
    return () => {
      active = false;
    };
  }, [useBrowserPersistence, initialAssets, initialCollections]);

  const persistAddedAssets = useCallback(
    (added: StashAsset[]) => {
      if (added.length === 0) return;
      setAssets((prev) => {
        const addedIds = new Set(added.map((a) => a.id));
        return [...added, ...prev.filter((a) => !addedIds.has(a.id))];
      });
      if (useBrowserPersistence) {
        // Store /api/files/:id marker for local uploads so reload restores from IndexedDB
        const storable = added.map((a) =>
          a.source === "local" && a.mediaUrl.startsWith("blob:")
            ? { ...a, mediaUrl: `/api/files/${a.id}` }
            : a
        );
        saveAddedAssetsToBrowserVault(storable);
      }
    },
    [useBrowserPersistence]
  );

  const persistUpdatedAsset = useCallback(
    (updated: StashAsset) => {
      setAssets((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
      if (useBrowserPersistence) {
        const storable =
          updated.source === "local" && updated.mediaUrl.startsWith("blob:")
            ? { ...updated, mediaUrl: `/api/files/${updated.id}` }
            : updated;
        saveUpdatedAssetToBrowserVault(storable);
      }
    },
    [useBrowserPersistence]
  );

  const persistDeletedAssets = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      setAssets((prev) => prev.filter((a) => !idSet.has(a.id)));
      if (useBrowserPersistence) {
        saveDeletedAssetsToBrowserVault(ids);
      }
    },
    [useBrowserPersistence]
  );

  // Receive 1-Click Bookmarklet ?stashUrl=... query parameter
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const incomingUrl = params.get("stashUrl");
    if (incomingUrl && /^https?:\/\//i.test(incomingUrl)) {
      setDroppedFiles([]);
      setPastedUrl(incomingUrl);
      setQuickStashOpen(true);
      showToast("Link received from Bookmarklet!");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [showToast]);

  // Keyboard shortcuts: Ctrl+K opens Raycast Command Palette, / focuses search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (!isInput && e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && selectionMode && !quickStashOpen && !commandOpen && !selectedAssetId) {
        setSelectionMode(false);
        setSelectedIds([]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectionMode, quickStashOpen, commandOpen, selectedAssetId]);

  // Global Ctrl+V Clipboard Paste-to-Stash
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isInput || quickStashOpen || commandOpen) return;

      const items = e.clipboardData?.items;
      const pastedFiles: File[] = [];
      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === "file") {
            const f = item.getAsFile();
            if (f) {
              const ext = (f.type.split("/")[1] || "png").replace("jpeg", "jpg");
              const named =
                f.name && f.name !== "image.png"
                  ? f
                  : new File([f], `clipboard-stash-${Date.now()}.${ext}`, {
                      type: f.type,
                    });
              pastedFiles.push(named);
            }
          }
        }
      }

      if (pastedFiles.length > 0) {
        e.preventDefault();
        setPastedUrl("");
        setDroppedFiles(pastedFiles);
        setQuickStashOpen(true);
        showToast("Clipboard media ready to stash!");
        return;
      }

      const text = e.clipboardData?.getData("text/plain")?.trim() || "";
      if (/^https?:\/\/\S+$/i.test(text)) {
        e.preventDefault();
        setDroppedFiles([]);
        setPastedUrl(text);
        setQuickStashOpen(true);
        showToast("Clipboard URL detected — ready to stash!");
      }
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [quickStashOpen, commandOpen, showToast]);

  // Global drag-and-drop file stashing
  useEffect(() => {
    let dragCounter = 0;

    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
      dragCounter++;
      setGlobalDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes("Files")) return;
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) setGlobalDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      dragCounter = 0;
      setGlobalDragging(false);
      const files = Array.from(e.dataTransfer.files);
      setPastedUrl("");
      setDroppedFiles(files);
      setQuickStashOpen(true);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  // Derived stats
  const stats = useMemo<StashStats>(() => {
    const byCategory: Record<AssetCategory, number> = {
      broll: 0,
      sfx: 0,
      overlay: 0,
      lut: 0,
      font: 0,
      texture: 0,
      meme: 0,
    };
    let totalSizeBytes = 0;
    let favoriteCount = 0;
    for (const a of assets) {
      byCategory[a.category] = (byCategory[a.category] || 0) + 1;
      totalSizeBytes += a.fileSize || 0;
      if (a.favorite) favoriteCount++;
    }
    return {
      totalAssets: assets.length,
      totalSizeBytes: totalSizeBytes || initialStats.totalSizeBytes,
      favoriteCount,
      byCategory,
    };
  }, [assets, initialStats.totalSizeBytes]);

  // Filtered & sorted assets
  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = assets.filter((a) => {
      if (activeCategory !== "all" && a.category !== activeCategory) return false;
      if (activeCollectionId && a.collectionId !== activeCollectionId)
        return false;
      if (favoritesOnly && !a.favorite) return false;
      if (activeTag && !a.tags.some((t) => t.toLowerCase() === activeTag)) {
        return false;
      }
      if (q) {
        const hay = [
          a.title,
          a.description,
          a.fileName || "",
          a.notes,
          a.category,
          ...a.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list];
    switch (sortBy) {
      case "name":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "size":
        list.sort((a, b) => (b.fileSize || 0) - (a.fileSize || 0));
        break;
      default:
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }
    return list;
  }, [
    assets,
    search,
    activeCategory,
    activeCollectionId,
    favoritesOnly,
    activeTag,
    sortBy,
  ]);

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) || null,
    [assets, selectedAssetId]
  );

  // Reset visible window whenever filters change
  useEffect(() => {
    setVisibleCount(24);
  }, [search, activeCategory, activeCollectionId, favoritesOnly, activeTag, sortBy]);

  // Progressive auto-load more on scroll for smooth 60fps with 90+ assets
  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || visibleCount >= filteredAssets.length) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => Math.min(filteredAssets.length, prev + 24));
        }
      },
      { rootMargin: "320px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visibleCount, filteredAssets.length]);

  const visibleAssets = useMemo(
    () => filteredAssets.slice(0, visibleCount),
    [filteredAssets, visibleCount]
  );

  // Popular tags in current view for 1-click discovery
  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of filteredAssets) {
      for (const t of a.tags) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));
  }, [filteredAssets]);

  const handleSelectAsset = useCallback((a: StashAsset) => {
    setSelectedAssetId(a.id);
  }, []);

  const handleTagClick = useCallback((tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag));
  }, []);

  const toggleBatchSelect = useCallback((id: string) => {
    setSelectionMode(true);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const handleExportZip = async () => {
    if (selectedIds.length === 0) return;
    setExportingZip(true);
    try {
      const packName = activeCollectionObj
        ? activeCollectionObj.name
        : `edit-stash-pack-${selectedIds.length}`;
      const res = await fetch("/api/assets/export-zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetIds: selectedIds, packName }),
      });
      if (!res.ok) throw new Error("Failed to export ZIP");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${packName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Exported ${selectedIds.length} assets as Project Pack (.zip)`);
    } catch {
      showToast("Could not build ZIP pack");
    } finally {
      setExportingZip(false);
    }
  };

  const handleBatchAction = async (
    action: "move" | "favorite" | "delete",
    collectionId?: string | null
  ) => {
    if (selectedIds.length === 0) return;
    const idSet = new Set(selectedIds);
    const now = new Date().toISOString();

    if (action === "delete") {
      persistDeletedAssets(selectedIds);
      showToast(`Deleted ${selectedIds.length} selected assets`);
      setSelectedIds([]);
      setSelectionMode(false);
    } else if (action === "favorite") {
      const next = assets.map((a) =>
        idSet.has(a.id) ? { ...a, favorite: true, updatedAt: now } : a
      );
      setAssets(next);
      if (useBrowserPersistence) {
        next
          .filter((a) => idSet.has(a.id))
          .forEach((a) => saveUpdatedAssetToBrowserVault(a));
      }
      showToast(`Favorited ${selectedIds.length} assets`);
    } else if (action === "move") {
      const next = assets.map((a) =>
        idSet.has(a.id)
          ? { ...a, collectionId: collectionId ?? null, updatedAt: now }
          : a
      );
      setAssets(next);
      if (useBrowserPersistence) {
        next
          .filter((a) => idSet.has(a.id))
          .forEach((a) => saveUpdatedAssetToBrowserVault(a));
      }
      showToast(`Moved ${selectedIds.length} assets to pack`);
      setBatchMoveTarget("");
    }

    try {
      const res = await fetch("/api/assets/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, assetIds: selectedIds, collectionId }),
      });
      if (res.ok && !useBrowserPersistence) {
        const data = await res.json();
        if (Array.isArray(data.assets)) setAssets(data.assets);
      }
    } catch {
      // Browser vault already updated
    }
  };

  const handleExportBackup = () => {
    const payload = {
      app: "edit-stash",
      version: 4,
      exportedAt: new Date().toISOString(),
      collections,
      assets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `edit-stash-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${assets.length} assets backup JSON`);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const incomingAssets: StashAsset[] = Array.isArray(parsed.assets)
        ? parsed.assets
        : [];
      const incomingCols: StashCollection[] = Array.isArray(parsed.collections)
        ? parsed.collections
        : [];

      if (useBrowserPersistence) {
        const existingAssetIds = new Set(assets.map((a) => a.id));
        const newAssets = incomingAssets.filter((a) => !existingAssetIds.has(a.id));
        persistAddedAssets(newAssets);

        const existingColIds = new Set(collections.map((c) => c.id));
        const newCols = incomingCols.filter((c) => !existingColIds.has(c.id));
        if (newCols.length > 0) {
          setCollections((prev) => [...prev, ...newCols]);
          newCols.forEach((c) => saveAddedCollectionToBrowserVault(c));
        }
        showToast(`Merged ${newAssets.length} assets & ${newCols.length} packs`);
        return;
      }

      const res = await fetch("/api/vault/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collections: incomingCols,
          assets: incomingAssets,
          mode: "merge",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");
      if (Array.isArray(data.assets)) setAssets(data.assets);
      if (Array.isArray(data.collections)) setCollections(data.collections);
      showToast(
        `Merged ${data.importedAssets} assets & ${data.importedCollections} packs`
      );
    } catch {
      showToast("Invalid backup JSON file");
    }
  };

  const handleToggleFavorite = useCallback(
    async (asset: StashAsset) => {
      const updated: StashAsset = {
        ...asset,
        favorite: !asset.favorite,
        updatedAt: new Date().toISOString(),
      };
      persistUpdatedAsset(updated);
      try {
        const res = await fetch(`/api/assets/${asset.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ favorite: !asset.favorite }),
        });
        if (res.ok && !useBrowserPersistence) {
          const data = await res.json();
          setAssets((prev) =>
            prev.map((a) => (a.id === asset.id ? data.asset : a))
          );
        }
      } catch {
        // Optimistic/browser state preserved
      }
    },
    [persistUpdatedAsset, useBrowserPersistence]
  );

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newPackName.trim();
    if (!name) return;
    const res = await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color: newPackColor }),
    });
    if (res.ok) {
      const data = await res.json();
      setCollections((prev) => [...prev, data.collection]);
      if (useBrowserPersistence) {
        saveAddedCollectionToBrowserVault(data.collection);
      }
      setNewPackName("");
      setCreatingPack(false);
      showToast(`Pack "${data.collection.name}" created`);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== id));
    setAssets((prev) =>
      prev.map((a) =>
        a.collectionId === id ? { ...a, collectionId: null } : a
      )
    );
    if (activeCollectionId === id) setActiveCollectionId(null);
    if (useBrowserPersistence) {
      saveDeletedCollectionToBrowserVault(id);
    }
    try {
      await fetch(`/api/collections/${id}`, { method: "DELETE" });
    } catch {
      // ignore if serverless container didn't hold it
    }
    showToast("Collection removed");
  };

  const activeCollectionObj = collections.find(
    (c) => c.id === activeCollectionId
  );
  const showFontBar =
    activeCategory === "font" ||
    filteredAssets.some((a) => a.category === "font");

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0D0F14]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-9 w-9 shrink-0 drop-shadow-[0_0_12px_rgba(225,29,72,0.35)]" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-white">
                EDIT STASH
              </span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-rose-300">
                PRO
              </span>
            </div>
            <p className="font-mono text-[10px] text-slate-400">
              Creative Asset Vault
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Quick Stash CTA */}
      <div className="p-3.5">
        <button
          type="button"
          onClick={() => {
            setDroppedFiles([]);
            setPastedUrl("");
            setQuickStashOpen(true);
            setMobileMenuOpen(false);
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-950/50 transition-colors hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <Plus className="h-4 w-4" />
          Quick Stash Asset
        </button>
      </div>

      {/* Scrollable Nav */}
      <nav
        aria-label="Asset filters"
        className="flex-1 space-y-5 overflow-y-auto px-3 pb-4"
      >
        {/* Library */}
        <div className="space-y-1">
          <p className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Library
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveView("vault");
              setActiveCategory("all");
              setActiveCollectionId(null);
              setFavoritesOnly(false);
              setActiveTag(null);
              setMobileMenuOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              activeView === "vault" &&
              activeCategory === "all" &&
              !activeCollectionId &&
              !favoritesOnly
                ? "bg-white/[0.09] text-white"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-rose-400" />
              All Stashed Assets
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {stats.totalAssets}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView("discover");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              activeView === "discover"
                ? "border border-cyan-500/40 bg-cyan-500/15 text-cyan-100"
                : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-cyan-400" />
              Live Discover
            </span>
            <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-300">
              LIVE
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView("soundboard");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              activeView === "soundboard"
                ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-100"
                : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Disc3 className="h-4 w-4 text-emerald-400" />
              SFX Soundboard
            </span>
            <span className="font-mono text-[10px] text-emerald-300">1–9</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView("meme-maker");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              activeView === "meme-maker"
                ? "border border-rose-500/40 bg-rose-500/15 text-rose-100"
                : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Wand2 className="h-4 w-4 text-rose-400" />
              Meme &amp; Thumb Maker
            </span>
            <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9px] text-rose-300">
              PNG
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView("sources");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              activeView === "sources"
                ? "border border-rose-500/35 bg-rose-500/15 text-rose-100"
                : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-amber-400" />
              Source Hub &amp; Hunt
            </span>
            <span className="font-mono text-[11px] text-amber-300">
              {CURATED_RESOURCE_SOURCES.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView("vault");
              setFavoritesOnly((v) => !v);
              setMobileMenuOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              activeView === "vault" && favoritesOnly
                ? "border border-amber-500/30 bg-amber-500/15 text-amber-200"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Star className="h-4 w-4 text-amber-400" />
              Favorites
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {stats.favoriteCount}
            </span>
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-1">
          <p className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Asset Types
          </p>
          {ASSET_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveView("vault");
                  setActiveCategory(isActive ? "all" : cat.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                  activeView === "vault" && isActive
                    ? "bg-white/[0.1] text-white"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${cat.dotClass}`}
                  />
                  <Icon className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  <span className="truncate">{cat.label}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {stats.byCategory[cat.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Collections / Packs */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Packs &amp; Projects
            </p>
            <button
              type="button"
              onClick={() => setCreatingPack((v) => !v)}
              title="New pack"
              aria-label="Create new collection pack"
              className="cursor-pointer rounded p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </button>
          </div>

          {creatingPack && (
            <form
              onSubmit={handleCreateCollection}
              className="space-y-2 rounded-lg border border-white/10 bg-[#080A0F] p-2.5"
            >
              <input
                type="text"
                autoFocus
                value={newPackName}
                onChange={(e) => setNewPackName(e.target.value)}
                placeholder="Pack name (e.g. Reels SFX)"
                className="w-full rounded-md border border-white/10 bg-[#0D0F14] px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {PACK_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setNewPackColor(hex)}
                      aria-label={`Select color ${hex}`}
                      className={`h-4 w-4 cursor-pointer rounded-full transition-transform ${
                        newPackColor === hex
                          ? "scale-125 ring-2 ring-white"
                          : "opacity-70 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="cursor-pointer rounded bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          {collections.map((col) => {
            const count = assets.filter((a) => a.collectionId === col.id).length;
            const isActive = activeCollectionId === col.id;
            return (
              <div
                key={col.id}
                className={`group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                  isActive
                    ? "bg-white/[0.1] text-white"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveView("vault");
                    setActiveCollectionId(isActive ? null : col.id);
                    setMobileMenuOpen(false);
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left font-medium"
                >
                  <Folder
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: col.color }}
                  />
                  <span className="truncate">{col.name}</span>
                </button>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[11px] text-slate-500">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCollection(col.id)}
                    aria-label={`Delete pack ${col.name}`}
                    className="cursor-pointer rounded p-0.5 text-slate-500 opacity-0 transition-opacity hover:text-rose-400 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Vault Storage, Bookmarklet & Cloud Sync Footer */}
      <div className="border-t border-white/[0.08] p-3.5">
        <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#080A0E] p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
              {storageMode === "blob-cloud" ? (
                <Cloud className="h-3.5 w-3.5 text-emerald-400" />
              ) : storageMode === "vercel-ephemeral" ? (
                <Cloud className="h-3.5 w-3.5 text-cyan-400" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-cyan-400" />
              )}
              {storageMode === "blob-cloud"
                ? "Vercel Blob Sync"
                : storageMode === "vercel-ephemeral"
                  ? "Browser Saved Vault"
                  : "Hybrid Local Vault"}
            </span>
            <span className="font-mono text-[10px] text-emerald-400">
              {storageMode === "blob-cloud" ? "CLOUD" : "SAVED"}
            </span>
          </div>
          <p className="font-mono text-[10px] text-slate-500">
            {stats.totalAssets} assets · {formatBytes(stats.totalSizeBytes)} stored
          </p>
          <button
            type="button"
            onClick={() => {
              setToolsModalOpen(true);
              setMobileMenuOpen(false);
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 transition-colors hover:bg-rose-500/20"
          >
            <Bookmark className="h-3 w-3" />
            Bookmarklet &amp; Cloud Sync
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Download className="h-3 w-3 text-emerald-400" />
              Backup
            </button>
            <button
              type="button"
              onClick={() => importBackupInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Upload className="h-3 w-3 text-cyan-400" />
              Import
            </button>
            <input
              ref={importBackupInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#07080B] text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/[0.08] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-72 max-w-[85vw] border-r border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Studio Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Command Bar */}
        <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#07080B]/92 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 lg:px-6 lg:py-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#13161E] text-slate-300 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <BrandLogo className="h-8 w-8 shrink-0 lg:hidden" />

            {/* Search Input + Raycast Palette Trigger */}
            <div className="relative min-w-[160px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                ref={searchInputRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search B-roll, whoosh, LUT, meme, #tags..."
                className="w-full rounded-xl border border-white/[0.09] bg-[#11141C] py-2 pl-9 pr-20 text-sm text-white placeholder-slate-500 transition-colors focus:border-rose-500/70 focus:bg-[#141822] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                title="Open Command Palette (Ctrl+K)"
                className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
              >
                <Command className="h-2.5 w-2.5" />
                K
              </button>
            </div>

            {/* Action & View Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveView((v) => (v === "discover" ? "vault" : "discover"))
                }
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                  activeView === "discover"
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                    : "border-white/[0.09] bg-[#11141C] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                title="Live Discover: Imgflip 100+ Memes, Fontshare, Kevin MacLeod, Pexels & GIPHY"
              >
                <Globe className="h-3.5 w-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Discover</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveView((v) => (v === "soundboard" ? "vault" : "soundboard"))
                }
                className={`hidden h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors md:inline-flex ${
                  activeView === "soundboard"
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-white/[0.09] bg-[#11141C] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                title="SFX Soundboard Deck (Keys 1-9)"
              >
                <Disc3 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden xl:inline">Pads</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveView((v) => (v === "meme-maker" ? "vault" : "meme-maker"))
                }
                className={`hidden h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors md:inline-flex ${
                  activeView === "meme-maker"
                    ? "border-rose-400/50 bg-rose-500/20 text-rose-200"
                    : "border-white/[0.09] bg-[#11141C] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                title="Quick Meme & YouTube Thumbnail Maker"
              >
                <Wand2 className="h-3.5 w-3.5 text-rose-400" />
                <span className="hidden xl:inline">Maker</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveView((v) => (v === "sources" ? "vault" : "sources"))
                }
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                  activeView === "sources"
                    ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                    : "border-white/[0.09] bg-[#11141C] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                title={`Browse ${CURATED_RESOURCE_SOURCES.length} Curated Font, SFX, Meme & Green Screen Sources`}
              >
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Sources</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveView("vault");
                  if (selectionMode) {
                    setSelectionMode(false);
                    setSelectedIds([]);
                  } else {
                    setSelectionMode(true);
                  }
                }}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                  selectionMode
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                    : "border-white/[0.09] bg-[#11141C] text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                title="Batch Select & Export ZIP Pack"
              >
                <CheckSquare className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {selectionMode ? `Selected (${selectedIds.length})` : "Select"}
                </span>
              </button>

              <div className="hidden items-center gap-1.5 rounded-xl border border-white/[0.09] bg-[#11141C] px-2.5 py-1.5 md:flex">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "newest" | "name" | "rating" | "size"
                    )
                  }
                  aria-label="Sort assets"
                  className="cursor-pointer bg-transparent text-xs text-slate-200 focus:outline-none"
                >
                  <option value="newest" className="bg-[#0D0F14]">
                    Newest First
                  </option>
                  <option value="name" className="bg-[#0D0F14]">
                    Name A–Z
                  </option>
                  <option value="rating" className="bg-[#0D0F14]">
                    Highest Rated
                  </option>
                  <option value="size" className="bg-[#0D0F14]">
                    Largest File
                  </option>
                </select>
              </div>

              <div className="hidden rounded-xl border border-white/[0.09] bg-[#11141C] p-0.5 sm:flex">
                <button
                  type="button"
                  onClick={() => setCompactGrid(false)}
                  aria-label="Comfortable grid view"
                  title="Standard Grid"
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                    !compactGrid
                      ? "bg-white/15 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCompactGrid(true)}
                  aria-label="Compact grid view"
                  title="Compact Grid"
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                    compactGrid
                      ? "bg-white/15 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <LayoutList className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDroppedFiles([]);
                  setPastedUrl("");
                  setQuickStashOpen(true);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-rose-500 sm:px-3.5"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Category Strip (Mobile-Friendly) + Live Font Tester */}
          {activeView === "vault" && (
            <div className="flex flex-col gap-2 border-t border-white/[0.05] px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4 lg:px-6">
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    activeCategory === "all"
                      ? "bg-white text-slate-950"
                      : "bg-white/[0.05] text-slate-400 hover:bg-white/[0.1] hover:text-slate-200"
                  }`}
                >
                  All ({stats.totalAssets})
                </button>
                {ASSET_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setActiveCategory(activeCategory === cat.id ? "all" : cat.id)
                    }
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      activeCategory === cat.id
                        ? cat.badgeClass
                        : "border-transparent bg-white/[0.04] text-slate-400 hover:bg-white/[0.09] hover:text-slate-200"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
                    {cat.shortLabel}
                  </button>
                ))}
              </div>

              {showFontBar && (
                <div className="flex items-center gap-2">
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase text-sky-300">
                    <Type className="h-3 w-3" />
                    Font:
                  </span>
                  <input
                    type="text"
                    value={fontSampleText}
                    onChange={(e) => setFontSampleText(e.target.value)}
                    placeholder="Live preview text..."
                    className="w-full rounded-lg border border-sky-500/30 bg-[#0D131F] px-2.5 py-1 text-xs text-sky-100 placeholder-slate-500 focus:border-sky-400 focus:outline-none sm:w-48 lg:w-56"
                  />
                </div>
              )}
            </div>
          )}
        </header>

        {/* Main Workspace Grid, Live Discover, Soundboard, Meme Maker, or Source Hub */}
        <main className="flex-1 px-3 py-4 pb-28 sm:px-4 sm:py-5 lg:px-6">
          {activeView === "discover" ? (
            <LiveDiscoverView
              existingAssets={assets}
              onImportedAssets={(added) => {
                persistAddedAssets(added);
              }}
              onShowToast={showToast}
            />
          ) : activeView === "soundboard" ? (
            <SoundboardView
              assets={assets}
              onInspectAsset={(a) => setSelectedAssetId(a.id)}
            />
          ) : activeView === "meme-maker" ? (
            <MemeMakerView
              assets={assets}
              storageMode={storageMode}
              onSavedAsset={(created) => persistAddedAssets([created])}
              onShowToast={showToast}
            />
          ) : activeView === "sources" ? (
            <ResourceHubView
              onOpenAssetById={(id) => {
                setSelectedAssetId(id);
              }}
              onQuickStashUrl={(url) => {
                setDroppedFiles([]);
                setPastedUrl(url);
                setQuickStashOpen(true);
              }}
            />
          ) : (
            <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                {activeCollectionObj
                  ? activeCollectionObj.name
                  : activeCategory === "all"
                    ? favoritesOnly
                      ? "Favorite Assets"
                      : "All Stashed Assets"
                    : ASSET_CATEGORIES.find((c) => c.id === activeCategory)
                        ?.label}
              </h1>
              <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-xs text-slate-400">
                {filteredAssets.length} item
                {filteredAssets.length !== 1 ? "s" : ""}
              </span>

              {activeTag && (
                <button
                  type="button"
                  onClick={() => setActiveTag(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 font-mono text-xs text-rose-200 hover:bg-rose-500/25"
                >
                  #{activeTag}
                  <X className="h-3 w-3" />
                </button>
              )}

              {activeCollectionId && (
                <button
                  type="button"
                  onClick={() => setActiveCollectionId(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-xs text-slate-200 hover:bg-white/15"
                >
                  Clear Pack
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <p className="hidden font-mono text-[11px] text-slate-500 xl:block">
              Ctrl+K: Command Palette · Ctrl+V: Paste-to-Stash · Shift+Click: Batch Select · Drag files anywhere
            </p>
          </div>

          {/* Popular Quick-Tag Chips */}
          {popularTags.length > 0 && (
            <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500 mr-1">
                Quick Tags:
              </span>
              {popularTags.map(({ tag, count }) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagClick(tag)}
                  className={`shrink-0 cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                    activeTag === tag
                      ? "border-rose-500/60 bg-rose-500/20 text-rose-200"
                      : "border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-200"
                  }`}
                >
                  #{tag} <span className="text-slate-500">{count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Asset Grid */}
          {filteredAssets.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0D0F14] px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-slate-400">
                <Upload className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-white">
                No matching assets found
              </h2>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Drop video clips, SFX, overlays, .cube LUTs, fonts, textures, or
                memes here — press Ctrl+V to paste clipboard images/links.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("all");
                    setActiveCollectionId(null);
                    setFavoritesOnly(false);
                    setActiveTag(null);
                  }}
                  className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDroppedFiles([]);
                    setPastedUrl("");
                    setQuickStashOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Quick Stash Asset
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`grid gap-3.5 sm:gap-4 ${
                  compactGrid
                    ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
                    : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                }`}
              >
                {visibleAssets.map((asset) => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    compact={compactGrid}
                    selected={selectedAssetId === asset.id}
                    selectionMode={selectionMode}
                    batchSelected={selectedIds.includes(asset.id)}
                    fontSampleText={fontSampleText}
                    onSelect={handleSelectAsset}
                    onToggleBatchSelect={toggleBatchSelect}
                    onToggleFavorite={handleToggleFavorite}
                    onTagClick={handleTagClick}
                  />
                ))}
              </div>

              {visibleCount < filteredAssets.length && (
                <div
                  ref={loadMoreRef}
                  className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(filteredAssets.length, prev + 24)
                      )
                    }
                    className="cursor-pointer rounded-xl border border-white/15 bg-[#13161E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/30 hover:bg-[#1A1F2B]"
                  >
                    Load More ({filteredAssets.length - visibleCount} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredAssets.length)}
                    className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Show All {filteredAssets.length}
                  </button>
                </div>
              )}
            </>
          )}
            </>
          )}
        </main>
      </div>

      {/* Floating Batch Action Dock (Export ZIP Pack, Move, Favorite, Delete) */}
      {selectionMode && (
        <div className="fixed inset-x-3 bottom-4 z-40 mx-auto max-w-3xl rounded-2xl border border-cyan-500/40 bg-[#0D111A]/95 p-3 shadow-2xl backdrop-blur-md sm:inset-x-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-cyan-500/20 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-200 border border-cyan-500/30">
                {selectedIds.length} Selected
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedIds(filteredAssets.map((a) => a.id))
                }
                className="cursor-pointer rounded-md px-2 py-1 text-[11px] text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Select All ({filteredAssets.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setSelectionMode(false);
                }}
                className="cursor-pointer rounded-md px-2 py-1 text-[11px] text-slate-400 hover:bg-white/10 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportZip}
                disabled={selectedIds.length === 0 || exportingZip}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-40"
              >
                <Archive className="h-3.5 w-3.5" />
                {exportingZip ? "Building ZIP..." : "Export Pack (.zip)"}
              </button>

              <select
                value={batchMoveTarget}
                onChange={(e) => {
                  const val = e.target.value;
                  setBatchMoveTarget(val);
                  if (val !== "") {
                    handleBatchAction("move", val === "__none__" ? null : val);
                  }
                }}
                disabled={selectedIds.length === 0}
                aria-label="Move selected assets to pack"
                className="cursor-pointer rounded-lg border border-white/15 bg-[#141925] px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none disabled:opacity-40"
              >
                <option value="">Move to Pack...</option>
                <option value="__none__">General Stash</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => handleBatchAction("favorite")}
                disabled={selectedIds.length === 0}
                title="Favorite all selected"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-amber-300 hover:bg-white/10 disabled:opacity-40"
              >
                <Star className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleBatchAction("delete")}
                disabled={selectedIds.length === 0}
                title="Delete selected"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/15 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/25 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Drag-and-Drop Overlay */}
      {globalDragging && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-rose-500 bg-rose-500/10 px-8 py-10 text-center shadow-2xl sm:px-12">
            <Upload className="h-12 w-12 text-rose-400" />
            <p className="text-lg font-bold text-white">
              Drop Files to Quick Stash
            </p>
            <p className="font-mono text-xs text-rose-200/80">
              Auto-detects B-Roll, SFX, Overlays, .cube LUTs, Fonts, Textures &amp; Memes
            </p>
          </div>
        </div>
      )}

      {/* Raycast-style Command Palette (Ctrl+K) */}
      <CommandPalette
        open={commandOpen}
        assets={assets}
        onClose={() => setCommandOpen(false)}
        onSelectAsset={(a) => setSelectedAssetId(a.id)}
        onOpenQuickStash={() => {
          setDroppedFiles([]);
          setPastedUrl("");
          setQuickStashOpen(true);
        }}
        onOpenResourceHub={() => setActiveView("sources")}
        onOpenLiveDiscover={() => setActiveView("discover")}
        onOpenSoundboard={() => setActiveView("soundboard")}
        onOpenMemeMaker={() => setActiveView("meme-maker")}
        onToggleBatchMode={() => {
          setActiveView("vault");
          setSelectionMode((v) => !v);
        }}
        onExportBackup={handleExportBackup}
      />

      {/* Quick Stash Modal */}
      <QuickStashModal
        open={quickStashOpen}
        initialFiles={droppedFiles}
        initialUrl={pastedUrl}
        collections={collections}
        defaultCollectionId={activeCollectionId}
        storageMode={storageMode}
        onClose={() => {
          setQuickStashOpen(false);
          setDroppedFiles([]);
          setPastedUrl("");
        }}
        onAdded={(added) => {
          if (added.length > 0) {
            persistAddedAssets(added);
            showToast(
              `Stashed ${added.length} asset${added.length > 1 ? "s" : ""} (saved permanently in Vault)`
            );
          }
        }}
      />

      {/* Asset Inspector Drawer */}
      <AssetInspector
        asset={selectedAsset}
        collections={collections}
        fontSampleText={fontSampleText}
        onClose={() => setSelectedAssetId(null)}
        onUpdated={(updated) => {
          persistUpdatedAsset(updated);
        }}
        onDeleted={(id) => {
          persistDeletedAssets([id]);
          showToast("Asset deleted from stash");
        }}
      />

      {/* Bookmarklet & Cloud Sync Modal */}
      <StudioToolsModal
        open={toolsModalOpen}
        storageMode={storageMode}
        onClose={() => setToolsModalOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-white/15 bg-[#151924] px-4 py-2.5 text-xs font-medium text-white shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
