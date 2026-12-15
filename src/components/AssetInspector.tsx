"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Star,
  Download,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Save,
  Plus,
  Tag,
  Sparkles,
  Fingerprint,
} from "lucide-react";
import type {
  AssetCategory,
  StashAsset,
  StashCollection,
} from "@/types/asset";
import {
  ASSET_CATEGORIES,
  CATEGORY_MAP,
  formatBytes,
  formatDuration,
} from "@/lib/categories";
import { AssetPreview } from "./previews/AssetPreview";

interface AssetInspectorProps {
  asset: StashAsset | null;
  collections: StashCollection[];
  fontSampleText?: string;
  onClose: () => void;
  onUpdated: (updated: StashAsset) => void;
  onDeleted: (id: string) => void;
}

export function AssetInspector({
  asset,
  collections,
  fontSampleText,
  onClose,
  onUpdated,
  onDeleted,
}: AssetInspectorProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<AssetCategory>("overlay");
  const [collectionId, setCollectionId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [autoTagging, setAutoTagging] = useState(false);
  const [autoTagBadge, setAutoTagBadge] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!asset) return;
    setTitle(asset.title);
    setDescription(asset.description);
    setCategory(asset.category);
    setCollectionId(asset.collectionId || "");
    setNotes(asset.notes);
    setRating(asset.rating);
    setTags(asset.tags);
    setNewTag("");
    setConfirmDelete(false);
    setSavedToast(false);
    setAutoTagBadge(null);
  }, [asset]);

  useEffect(() => {
    if (!asset) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [asset, onClose]);

  if (!asset) return null;

  const cat = CATEGORY_MAP[category];

  const handleSave = async () => {
    setSaving(true);
    const localUpdated: StashAsset = {
      ...asset,
      title: title.trim() || asset.title,
      description: description.trim(),
      category,
      collectionId: collectionId || null,
      notes,
      rating,
      tags,
      updatedAt: new Date().toISOString(),
    };
    try {
      const res = await fetch(`/api/assets/${asset.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          collectionId: collectionId || null,
          notes,
          rating,
          tags,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.asset);
      } else {
        // Fallback cleanly when running across isolated serverless containers
        onUpdated(localUpdated);
      }
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 1800);
    } catch {
      onUpdated(localUpdated);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  const handleAutoTag = async () => {
    setAutoTagging(true);
    setAutoTagBadge(null);
    try {
      const res = await fetch("/api/assets/auto-tag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId: asset.id }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.title) setTitle(data.title);
        if (Array.isArray(data.tags)) {
          setTags((prev) => Array.from(new Set([...prev, ...data.tags])));
        }
        if (data.notes && !notes.trim()) setNotes(data.notes);
        if (data.category) setCategory(data.category);
        setAutoTagBadge(
          data.provider === "gemini" ? "Gemini AI Applied" : "Studio Smart Applied"
        );
      }
    } finally {
      setAutoTagging(false);
    }
  };

  const handleToggleFavorite = async () => {
    const optimistic: StashAsset = {
      ...asset,
      favorite: !asset.favorite,
      updatedAt: new Date().toISOString(),
    };
    onUpdated(optimistic);
    try {
      const res = await fetch(`/api/assets/${asset.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite: !asset.favorite }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdated(data.asset);
      }
    } catch {
      // keep optimistic update
    }
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/assets/${asset.id}`, { method: "DELETE" });
    } catch {
      // ignore if isolated serverless lambda doesn't hold browser-stashed id
    }
    onDeleted(asset.id);
    onClose();
  };

  const handleAddTag = () => {
    const clean = newTag.trim().toLowerCase();
    if (!clean) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setNewTag("");
  };

  const handleCopyLink = () => {
    const url =
      asset.externalUrl ||
      (typeof window !== "undefined"
        ? `${window.location.origin}${asset.mediaUrl}`
        : asset.mediaUrl);
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const downloadHref =
    asset.source === "local" ? `${asset.mediaUrl}?download=1` : asset.mediaUrl;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        aria-label="Asset Inspector"
        className="flex h-full w-full max-w-xl flex-col border-l border-white/10 bg-[#0D0F14] shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${cat.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
              {cat.shortLabel}
            </span>
            <h2 className="truncate text-sm font-semibold text-white">
              {asset.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label="Toggle favorite"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                asset.favorite
                  ? "border-amber-400/40 bg-amber-500/20 text-amber-300"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              <Star
                className={`h-4 w-4 ${asset.favorite ? "fill-amber-400" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* Interactive Preview Stage */}
          <AssetPreview
            asset={asset}
            mode="inspector"
            fontSampleText={fontSampleText}
          />

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {asset.source !== "url" ? (
              <a
                href={downloadHref}
                download={asset.fileName || true}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
              >
                <Download className="h-3.5 w-3.5" />
                Download File
              </a>
            ) : (
              <a
                href={asset.externalUrl || asset.mediaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Source URL
              </a>
            )}

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy URL
                </>
              )}
            </button>

            <div className="ml-auto">
              {confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="cursor-pointer rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer rounded-lg border border-white/10 px-2.5 py-2 text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Technical Specs Readout */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#080A0E] p-3 font-mono text-[11px] sm:grid-cols-3">
            <div>
              <span className="block text-[10px] text-slate-500">SOURCE</span>
              <span className="uppercase text-slate-200">{asset.source}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">FILE SIZE</span>
              <span className="text-slate-200">{formatBytes(asset.fileSize)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">MIME / TYPE</span>
              <span className="block truncate text-slate-200">{asset.mimeType}</span>
            </div>
            {asset.meta.width && asset.meta.height && (
              <div>
                <span className="block text-[10px] text-slate-500">DIMENSIONS</span>
                <span className="text-slate-200">
                  {asset.meta.width} × {asset.meta.height}
                </span>
              </div>
            )}
            {asset.meta.duration !== undefined && (
              <div>
                <span className="block text-[10px] text-slate-500">DURATION</span>
                <span className="text-slate-200">
                  {formatDuration(asset.meta.duration)}
                </span>
              </div>
            )}
            {asset.meta.lutSize && (
              <div>
                <span className="block text-[10px] text-slate-500">LUT CUBE</span>
                <span className="text-amber-300">
                  {asset.meta.lutSize}×{asset.meta.lutSize}×{asset.meta.lutSize}
                </span>
              </div>
            )}
            {asset.meta.sha256 && (
              <div className="col-span-2 sm:col-span-3 flex items-center gap-1.5 border-t border-white/[0.06] pt-2 text-[10px] text-slate-400">
                <Fingerprint className="h-3.5 w-3.5 text-cyan-400" />
                <span>SHA-256: {asset.meta.sha256.slice(0, 18)}…</span>
              </div>
            )}
          </div>

          {/* Editable Metadata Form */}
          <div className="space-y-3.5 rounded-xl border border-white/10 bg-[#11141C] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Metadata &amp; Organization
                </h3>
                <button
                  type="button"
                  onClick={handleAutoTag}
                  disabled={autoTagging}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-purple-400/40 bg-purple-500/15 px-2 py-1 text-[11px] font-medium text-purple-200 transition-colors hover:bg-purple-500/25 disabled:opacity-50"
                >
                  <Sparkles className="h-3 w-3" />
                  {autoTagging ? "Analyzing..." : "Auto-Tag"}
                </button>
              </div>

              {/* Star Rating */}
              <div className="flex items-center gap-0.5" aria-label="Asset rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n === rating ? 0 : n)}
                    className="cursor-pointer p-0.5 text-slate-500 transition-colors hover:text-amber-300"
                    title={`Rate ${n} star`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        n <= rating ? "fill-amber-400 text-amber-400" : ""
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {autoTagBadge && (
              <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 font-mono text-[11px] text-purple-200">
                {autoTagBadge} — review suggestions &amp; click Save Changes.
              </div>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-xs text-slate-400">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs text-slate-400">Description</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-slate-400">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AssetCategory)}
                  className="cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                >
                  {ASSET_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs text-slate-400">Collection / Pack</span>
                <select
                  value={collectionId}
                  onChange={(e) => setCollectionId(e.target.value)}
                  className="cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                >
                  <option value="">General Stash</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Tags Editor */}
            <div className="flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Tag className="h-3 w-3" />
                Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-slate-200"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((x) => x !== t))}
                      aria-label={`Remove tag ${t}`}
                      className="cursor-pointer text-slate-400 hover:text-rose-300"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add tag & press Enter..."
                  className="flex-1 rounded-lg border border-white/10 bg-[#07080B] px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs text-slate-400">Editor Notes</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Blend mode tips, audio dB level, credit link, usage notes..."
                className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-end gap-2 pt-1">
              {savedToast && (
                <span className="inline-flex items-center gap-1 font-mono text-xs text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Saved
                </span>
              )}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-slate-200 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
