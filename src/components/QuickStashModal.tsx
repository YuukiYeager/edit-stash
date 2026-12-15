"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Upload,
  Link2,
  FileUp,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Fingerprint,
  ListPlus,
  FolderOpen,
} from "lucide-react";
import type {
  AssetCategory,
  AssetTechnicalMeta,
  StashAsset,
  StashCollection,
} from "@/types/asset";
import {
  ASSET_CATEGORIES,
  detectCategoryFromFile,
  formatBytes,
} from "@/lib/categories";
import { saveBlobToIdb } from "@/lib/browser-vault";
import type { StorageMode } from "@/lib/storage";

interface DuplicateNotice {
  fileName: string;
  existingId: string;
  existingTitle: string;
}

interface QuickStashModalProps {
  open: boolean;
  initialFiles?: File[];
  initialUrl?: string;
  collections: StashCollection[];
  defaultCollectionId?: string | null;
  storageMode?: StorageMode;
  onClose: () => void;
  onAdded: (assets: StashAsset[]) => void;
}

async function extractClientFileMeta(
  file: File
): Promise<Partial<AssetTechnicalMeta>> {
  const mime = file.type || "";
  if (mime.startsWith("image/")) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({});
      };
      img.src = url;
    });
  }
  if (mime.startsWith("video/")) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve({
          width: video.videoWidth || undefined,
          height: video.videoHeight || undefined,
          duration: Number.isFinite(video.duration) ? video.duration : undefined,
        });
      };
      video.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({});
      };
      video.src = url;
    });
  }
  if (mime.startsWith("audio/")) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const audio = document.createElement("audio");
      audio.preload = "metadata";
      audio.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve({
          duration: Number.isFinite(audio.duration) ? audio.duration : undefined,
        });
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({});
      };
      audio.src = url;
    });
  }
  return {};
}

export function QuickStashModal({
  open,
  initialFiles = [],
  initialUrl = "",
  collections,
  defaultCollectionId = null,
  storageMode = "local-disk",
  onClose,
  onAdded,
}: QuickStashModalProps) {
  const [tab, setTab] = useState<"upload" | "url" | "bulk">("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [bulkUrlsText, setBulkUrlsText] = useState("");

  const [category, setCategory] = useState<AssetCategory | "auto">("auto");
  const [collectionId, setCollectionId] = useState<string>(
    defaultCollectionId || ""
  );
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");
  const [title, setTitle] = useState("");

  const [urlValue, setUrlValue] = useState("");
  const [description, setDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateNotice[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      setDuplicates([]);
      setCollectionId(defaultCollectionId || "");
      if (initialFiles.length > 0) {
        setTab("upload");
        setFiles(initialFiles);
      } else if (initialUrl) {
        setTab("url");
        setUrlValue(initialUrl);
      }
    } else {
      setFiles([]);
      setTitle("");
      setUrlValue("");
      setBulkUrlsText("");
      setDescription("");
      setTags("");
      setNotes("");
      setCategory("auto");
      setDuplicates([]);
    }
  }, [open, initialFiles, initialUrl, defaultCollectionId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkUrlsText.trim()) {
      setError("Paste at least one URL (one per line).");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/assets/bulk-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: bulkUrlsText,
          category,
          collectionId: collectionId || null,
          tags,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bulk import failed");
      if (Array.isArray(data.created) && data.created.length > 0) {
        let finalAssets: StashAsset[] = data.created;
        if (storageMode === "vercel-ephemeral") {
          // Persist binary blobs in browser IndexedDB so uploads survive Vercel lambda isolation & refresh
          finalAssets = await Promise.all(
            (data.created as StashAsset[]).map(async (asset) => {
              const matchedFile = files.find((f) => f.name === asset.fileName);
              if (matchedFile) {
                await saveBlobToIdb(asset.id, matchedFile);
                return {
                  ...asset,
                  mediaUrl: URL.createObjectURL(matchedFile),
                };
              }
              return asset;
            })
          );
        }
        onAdded(finalAssets);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk import failed");
    } finally {
      setSubmitting(false);
    }
  };

  return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const appendFiles = (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    if (arr.length === 0) return;
    setFiles((prev) => [...prev, ...arr]);
    setError(null);
    setDuplicates([]);
  };

  const executeUpload = async (allowDuplicate: boolean) => {
    if (files.length === 0) {
      setError("Drop or pick at least one asset file to stash.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const metaMap: Record<string, Partial<AssetTechnicalMeta>> = {};
      await Promise.all(
        files.map(async (f) => {
          metaMap[f.name] = await extractClientFileMeta(f);
        })
      );

      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));
      formData.append("category", category);
      formData.append("collectionId", collectionId);
      formData.append("tags", tags);
      formData.append("notes", notes);
      if (allowDuplicate) formData.append("allowDuplicate", "true");
      if (files.length === 1 && title.trim()) {
        formData.append("title", title.trim());
      }
      formData.append("metaMap", JSON.stringify(metaMap));

      const res = await fetch("/api/assets/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      if (Array.isArray(data.created) && data.created.length > 0) {
        let finalAssets: StashAsset[] = data.created;
        if (storageMode === "vercel-ephemeral") {
          // Persist binary blobs in browser IndexedDB so uploads survive Vercel lambda isolation & refresh
          finalAssets = await Promise.all(
            (data.created as StashAsset[]).map(async (asset) => {
              const matchedFile = files.find((f) => f.name === asset.fileName);
              if (matchedFile) {
                await saveBlobToIdb(asset.id, matchedFile);
                return {
                  ...asset,
                  mediaUrl: URL.createObjectURL(matchedFile),
                };
              }
              return asset;
            })
          );
        }
        onAdded(finalAssets);
      }

      if (Array.isArray(data.duplicates) && data.duplicates.length > 0) {
        setDuplicates(data.duplicates);
        // Keep only duplicate files in queue in case user wants to force upload
        const dupNames = new Set(
          data.duplicates.map((d: DuplicateNotice) => d.fileName)
        );
        setFiles((prev) => prev.filter((f) => dupNames.has(f.name)));
        return;
      }

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeUpload(false);
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlValue.trim()) {
      setError("Paste a valid URL to stash.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/assets/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: urlValue.trim(),
          title: title.trim() || undefined,
          description: description.trim() || undefined,
          category,
          collectionId: collectionId || null,
          tags,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to stash URL");

      onAdded(data.asset ? [data.asset] : []);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to stash URL");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkUrlsText.trim()) {
      setError("Paste at least one URL (one per line).");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/assets/bulk-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: bulkUrlsText,
          category,
          collectionId: collectionId || null,
          tags,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bulk import failed");
      if (Array.isArray(data.created) && data.created.length > 0) {
        let finalAssets: StashAsset[] = data.created;
        if (storageMode === "vercel-ephemeral") {
          // Persist binary blobs in browser IndexedDB so uploads survive Vercel lambda isolation & refresh
          finalAssets = await Promise.all(
            (data.created as StashAsset[]).map(async (asset) => {
              const matchedFile = files.find((f) => f.name === asset.fileName);
              if (matchedFile) {
                await saveBlobToIdb(asset.id, matchedFile);
                return {
                  ...asset,
                  mediaUrl: URL.createObjectURL(matchedFile),
                };
              }
              return asset;
            })
          );
        }
        onAdded(finalAssets);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk import failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-stash-title"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#0D0F14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-600/20 text-rose-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="quick-stash-title"
                className="text-base font-semibold text-white"
              >
                Quick Stash Asset
              </h2>
              <p className="text-xs text-slate-400">
                Upload files (with SHA-256 duplicate guard), paste Ctrl+V, or stash URLs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-[#0A0C10] p-1.5 gap-1">
          <button
            type="button"
            onClick={() => {
              setTab("upload");
              setError(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              tab === "upload"
                ? "border border-white/10 bg-[#181C26] text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Upload className="h-3.5 w-3.5 text-rose-400" />
            Files / Folder
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("url");
              setError(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              tab === "url"
                ? "border border-white/10 bg-[#181C26] text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Link2 className="h-3.5 w-3.5 text-cyan-400" />
            Single URL
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("bulk");
              setError(null);
            }}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
              tab === "bulk"
                ? "border border-white/10 bg-[#181C26] text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ListPlus className="h-3.5 w-3.5 text-emerald-400" />
            Bulk URLs
          </button>
        </div>

        <form
          onSubmit={
            tab === "upload"
              ? handleUploadSubmit
              : tab === "url"
                ? handleUrlSubmit
                : handleBulkSubmit
          }
          className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto p-4 sm:p-5"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {duplicates.length > 0 && (
            <div className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-100">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <Fingerprint className="h-4 w-4 shrink-0" />
                <span>
                  Duplicate File{duplicates.length > 1 ? "s" : ""} Detected (SHA-256 Match)
                </span>
              </div>
              <ul className="space-y-1 pl-6 font-mono text-[11px] text-amber-200/90 list-disc">
                {duplicates.map((d) => (
                  <li key={d.fileName}>
                    {d.fileName} already exists as &ldquo;{d.existingTitle}&rdquo;
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => executeUpload(true)}
                  disabled={submitting}
                  className="cursor-pointer rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30"
                >
                  Keep Copy Anyway
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
                >
                  Skip &amp; Close
                </button>
              </div>
            </div>
          )}

          {tab === "upload" ? (
            <div className="flex flex-col gap-3">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files?.length) {
                    appendFiles(e.dataTransfer.files);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition-colors sm:p-6 ${
                  dragActive
                    ? "border-rose-500 bg-rose-500/10"
                    : "border-white/15 bg-[#0A0C11] hover:border-white/30 hover:bg-[#11141C]"
                }`}
              >
                <FileUp className="h-8 w-8 text-rose-400" />
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    Drop B-roll, SFX, PNGs, .cube LUTs, Fonts, or Memes here
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    MP4 · MOV · WEBM · WAV · MP3 · PNG · GIF · SVG · CUBE · TTF · WOFF2
                  </p>
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="cursor-pointer rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15"
                  >
                    Choose Files
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      folderInputRef.current?.click();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Import Entire Folder
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) appendFiles(e.target.files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
                <input
                  ref={folderInputRef}
                  type="file"
                  multiple
                  {...({ webkitdirectory: "", directory: "" } as React.InputHTMLAttributes<HTMLInputElement>)}
                  onChange={(e) => {
                    if (e.target.files) appendFiles(e.target.files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </div>

              {files.length > 0 && (
                <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-[#0A0C11] p-2.5">
                  {files.map((f, idx) => {
                    const guessed = detectCategoryFromFile(f.name, f.type);
                    const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkUrlsText.trim()) {
      setError("Paste at least one URL (one per line).");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/assets/bulk-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: bulkUrlsText,
          category,
          collectionId: collectionId || null,
          tags,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bulk import failed");
      if (Array.isArray(data.created) && data.created.length > 0) {
        let finalAssets: StashAsset[] = data.created;
        if (storageMode === "vercel-ephemeral") {
          // Persist binary blobs in browser IndexedDB so uploads survive Vercel lambda isolation & refresh
          finalAssets = await Promise.all(
            (data.created as StashAsset[]).map(async (asset) => {
              const matchedFile = files.find((f) => f.name === asset.fileName);
              if (matchedFile) {
                await saveBlobToIdb(asset.id, matchedFile);
                return {
                  ...asset,
                  mediaUrl: URL.createObjectURL(matchedFile),
                };
              }
              return asset;
            })
          );
        }
        onAdded(finalAssets);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk import failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
                      <div
                        key={`${f.name}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span className="truncate font-medium text-slate-200">
                            {f.name}
                          </span>
                          <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                            {category === "auto" ? guessed : category}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-slate-500">
                            {formatBytes(f.size)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Remove ${f.name}`}
                          className="cursor-pointer rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {files.length <= 1 && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-300">
                    Custom Title (optional)
                  </span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Leave blank to use filename"
                    className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
                  />
                </label>
              )}
            </div>
          ) : tab === "url" ? (
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-300">
                  Asset URL (YouTube, Google Fonts, Fontshare, MP4/WAV/PNG/GIF/Meme link)
                </span>
                <input
                  type="url"
                  required
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... or https://fonts.google.com/specimen/..."
                  className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-300">
                    Title (optional)
                  </span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Auto-named from URL if empty"
                    className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-300">
                    Short Description (optional)
                  </span>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Green screen explosion meme"
                    className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-slate-300">
                  Paste up to 50 URLs (one URL per line — YouTube, Fontshare, Google Fonts, PNG/GIF/MP4/WAV)
                </span>
                <textarea
                  rows={6}
                  required
                  value={bulkUrlsText}
                  onChange={(e) => setBulkUrlsText(e.target.value)}
                  placeholder={"https://www.youtube.com/watch?v=...\nhttps://www.fontshare.com/fonts/clash-display\nhttps://i.imgflip.com/30b1gx.jpg"}
                  className="rounded-lg border border-white/10 bg-[#07080B] p-3 font-mono text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </label>
              <p className="font-mono text-[11px] text-slate-400">
                Auto-detects category per URL &amp; automatically skips URLs already in your Vault.
              </p>
            </div>
          )}

          {/* Common Organization Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-300">
                Category
              </span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as AssetCategory | "auto")
                }
                className="cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="auto">Auto-Detect by File / URL</option>
                {ASSET_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-300">
                Collection / Pack
              </span>
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="cursor-pointer rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="">No Pack (General Stash)</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-300">
                Tags (comma-separated)
              </span>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="whoosh, intro, viral, 4k"
                className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-300">
                Editor Notes (optional)
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Use Screen blend at 70%"
                className="rounded-lg border border-white/10 bg-[#07080B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-rose-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-950/50 transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Stashing..."
                : tab === "upload"
                  ? `Stash ${files.length > 0 ? `${files.length} File${files.length > 1 ? "s" : ""}` : "Files"}`
                  : tab === "bulk"
                    ? "Bulk Import URLs"
                    : "Save URL to Stash"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
