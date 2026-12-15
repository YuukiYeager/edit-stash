"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Bookmark,
  Copy,
  Check,
  Cloud,
  HardDrive,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import type { StorageMode } from "@/lib/storage";

interface StudioToolsModalProps {
  open: boolean;
  storageMode: StorageMode;
  onClose: () => void;
}

export function StudioToolsModal({
  open,
  storageMode,
  onClose,
}: StudioToolsModalProps) {
  const [origin, setOrigin] = useState("https://edit-stash-skyq.vercel.app");
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const bookmarkletHref = `javascript:(function(){var u=encodeURIComponent(location.href);var t=encodeURIComponent(document.title||'');window.open('${origin}/?stashUrl='+u+'&stashTitle='+t,'_blank');})();`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Bookmarklet & Cloud Sync"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#0D0F14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/15 text-cyan-300">
              <Bookmark className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Bookmarklet &amp; Permanent Cloud Sync
              </h2>
              <p className="text-xs text-slate-400">
                1-Click Web Clipper &amp; Vercel Blob multi-device persistence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[76vh] space-y-5 overflow-y-auto p-5">
          {/* 1-Click Bookmarklet Section */}
          <section className="space-y-3 rounded-xl border border-white/10 bg-[#11141C] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">
                1. Browser Bookmarklet (&ldquo;Send to Edit Stash&rdquo;)
              </h3>
              <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] text-rose-300 border border-rose-500/30">
                1-CLICK CLIP
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Tarik tombol merah di bawah langsung ke <strong>Bookmarks Bar</strong> browser kamu (atau klik Copy Code lalu buat bookmark manual). Saat kamu browsing YouTube, DaFont, Mixkit, Voicemod Tuna, StickPNG, atau Pinterest — cukup 1 klik bookmark ini untuk langsung mengirim URL-nya ke Edit Stash!
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={bookmarkletHref}
                onClick={(e) => e.preventDefault()}
                draggable
                title="Drag this button to your browser Bookmarks Bar!"
                className="inline-flex cursor-grab items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-950/50 hover:bg-rose-500 active:cursor-grabbing"
              >
                <Bookmark className="h-3.5 w-3.5 fill-current" />
                + Send to Edit Stash
              </a>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(bookmarkletHref).then(() => {
                    setCopiedBookmarklet(true);
                    setTimeout(() => setCopiedBookmarklet(false), 1800);
                  });
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                {copiedBookmarklet ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Bookmarklet Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Bookmarklet Code
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Permanent Cloud Storage (Vercel Blob) Section */}
          <section className="space-y-3 rounded-xl border border-white/10 bg-[#11141C] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-sm font-bold text-white">
                {storageMode === "blob-cloud" ? (
                  <Cloud className="h-4 w-4 text-emerald-400" />
                ) : (
                  <HardDrive className="h-4 w-4 text-cyan-400" />
                )}
                2. Permanent Cloud Storage (Vercel Blob)
              </h3>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  storageMode === "blob-cloud"
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                }`}
              >
                {storageMode === "blob-cloud"
                  ? "CLOUD SYNC ACTIVE"
                  : storageMode === "vercel-ephemeral"
                    ? "TEMP SERVERLESS"
                    : "LOCAL DISK"}
              </span>
            </div>

            {storageMode === "blob-cloud" ? (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/25 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Vercel Blob aktif! Semua file upload, tag, koleksi, dan bookmark kamu tersimpan permanen di cloud &amp; otomatis sinkron antara PC dan HP.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                <p>
                  Adapter <strong>@vercel/blob</strong> sudah terpasang penuh di kode Edit Stash! Untuk mengaktifkan penyimpanan cloud permanen (PC ↔ HP sinkron tanpa hilang saat redeploy), cukup 3 langkah di Vercel Dashboard:
                </p>
                <ol className="list-decimal space-y-1 pl-5 text-slate-300">
                  <li>Buka project <strong>edit-stash-skyq</strong> di Vercel Dashboard → Tab <strong>Storage</strong>.</li>
                  <li>Klik <strong>Create Database / Store</strong> → pilih <strong>Blob</strong> (Gratis di Hobby plan).</li>
                  <li>Hubungkan ke project (otomatis mengisi env <code className="rounded bg-black/50 px-1 font-mono text-cyan-300">BLOB_READ_WRITE_TOKEN</code>) → klik <strong>Redeploy</strong>.</li>
                </ol>
                <a
                  href="https://vercel.com/hush-ken-workspace/edit-stash-skyq/stores"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka Vercel Storage Settings
                </a>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
