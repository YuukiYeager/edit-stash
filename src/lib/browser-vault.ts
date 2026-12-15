"use client";

import type { StashAsset, StashCollection } from "@/types/asset";

const STORAGE_KEY = "edit-stash:browser-vault:v1";
const IDB_NAME = "edit-stash-files-v1";
const IDB_STORE = "files";

export interface BrowserVaultState {
  customAssets: StashAsset[];
  patchedAssets: Record<string, Partial<StashAsset>>;
  deletedAssetIds: string[];
  customCollections: StashCollection[];
  deletedCollectionIds: string[];
}

function emptyState(): BrowserVaultState {
  return {
    customAssets: [],
    patchedAssets: {},
    deletedAssetIds: [],
    customCollections: [],
    deletedCollectionIds: [],
  };
}

export function readBrowserVault(): BrowserVaultState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<BrowserVaultState>;
    return {
      customAssets: Array.isArray(parsed.customAssets) ? parsed.customAssets : [],
      patchedAssets:
        parsed.patchedAssets && typeof parsed.patchedAssets === "object"
          ? parsed.patchedAssets
          : {},
      deletedAssetIds: Array.isArray(parsed.deletedAssetIds)
        ? parsed.deletedAssetIds
        : [],
      customCollections: Array.isArray(parsed.customCollections)
        ? parsed.customCollections
        : [],
      deletedCollectionIds: Array.isArray(parsed.deletedCollectionIds)
        ? parsed.deletedCollectionIds
        : [],
    };
  } catch {
    return emptyState();
  }
}

export function writeBrowserVault(state: BrowserVaultState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota exceeded or private browsing
  }
}

export function saveAddedAssetsToBrowserVault(added: StashAsset[]): void {
  if (added.length === 0) return;
  const state = readBrowserVault();
  const deletedSet = new Set(state.deletedAssetIds);
  const existingMap = new Map(state.customAssets.map((a) => [a.id, a]));

  for (const asset of added) {
    deletedSet.delete(asset.id);
    existingMap.set(asset.id, asset);
  }

  state.deletedAssetIds = Array.from(deletedSet);
  state.customAssets = [
    ...added,
    ...state.customAssets.filter((a) => !added.some((n) => n.id === a.id)),
  ];
  writeBrowserVault(state);
}

export function saveUpdatedAssetToBrowserVault(updated: StashAsset): void {
  const state = readBrowserVault();
  const customIdx = state.customAssets.findIndex((a) => a.id === updated.id);
  if (customIdx !== -1) {
    state.customAssets[customIdx] = updated;
  } else {
    state.patchedAssets[updated.id] = {
      title: updated.title,
      description: updated.description,
      category: updated.category,
      tags: updated.tags,
      collectionId: updated.collectionId,
      favorite: updated.favorite,
      rating: updated.rating,
      notes: updated.notes,
      meta: updated.meta,
      updatedAt: updated.updatedAt,
    };
  }
  writeBrowserVault(state);
}

export function saveDeletedAssetsToBrowserVault(ids: string[]): void {
  if (ids.length === 0) return;
  const idSet = new Set(ids);
  const state = readBrowserVault();
  state.customAssets = state.customAssets.filter((a) => !idSet.has(a.id));
  for (const id of ids) {
    delete state.patchedAssets[id];
  }
  state.deletedAssetIds = Array.from(new Set([...state.deletedAssetIds, ...ids]));
  writeBrowserVault(state);
  ids.forEach((id) => {
    deleteBlobFromIdb(id).catch(() => {});
  });
}

export function saveAddedCollectionToBrowserVault(col: StashCollection): void {
  const state = readBrowserVault();
  state.deletedCollectionIds = state.deletedCollectionIds.filter(
    (id) => id !== col.id
  );
  if (!state.customCollections.some((c) => c.id === col.id)) {
    state.customCollections.push(col);
  }
  writeBrowserVault(state);
}

export function saveDeletedCollectionToBrowserVault(colId: string): void {
  const state = readBrowserVault();
  state.customCollections = state.customCollections.filter((c) => c.id !== colId);
  state.deletedCollectionIds = Array.from(
    new Set([...state.deletedCollectionIds, colId])
  );
  state.customAssets = state.customAssets.map((a) =>
    a.collectionId === colId ? { ...a, collectionId: null } : a
  );
  writeBrowserVault(state);
}

// ---- IndexedDB persistence for locally uploaded binary files on Vercel ----
function openFilesIdb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveBlobToIdb(assetId: string, blob: Blob): Promise<void> {
  const db = await openFilesIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(blob, assetId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function getBlobFromIdb(assetId: string): Promise<Blob | null> {
  const db = await openFilesIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(assetId);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => resolve(null);
  });
}

export async function deleteBlobFromIdb(assetId: string): Promise<void> {
  const db = await openFilesIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(assetId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function hydrateAssetsWithBrowserVault(
  serverAssets: StashAsset[],
  serverCollections: StashCollection[]
): Promise<{ assets: StashAsset[]; collections: StashCollection[] }> {
  const state = readBrowserVault();
  const deletedAssetSet = new Set(state.deletedAssetIds);
  const deletedColSet = new Set(state.deletedCollectionIds);

  // Merge collections
  const colMap = new Map<string, StashCollection>();
  for (const c of serverCollections) {
    if (!deletedColSet.has(c.id)) colMap.set(c.id, c);
  }
  for (const c of state.customCollections) {
    if (!deletedColSet.has(c.id)) colMap.set(c.id, c);
  }

  // Merge assets (custom browser assets first, then server assets patched)
  const assetMap = new Map<string, StashAsset>();

  for (const custom of state.customAssets) {
    if (deletedAssetSet.has(custom.id)) continue;
    let hydrated = custom;
    if (custom.source === "local" && custom.mediaUrl.startsWith("/api/files/")) {
      const blob = await getBlobFromIdb(custom.id);
      if (blob) {
        hydrated = { ...custom, mediaUrl: URL.createObjectURL(blob) };
      }
    }
    assetMap.set(hydrated.id, hydrated);
  }

  for (const sAsset of serverAssets) {
    if (deletedAssetSet.has(sAsset.id) || assetMap.has(sAsset.id)) continue;
    const patch = state.patchedAssets[sAsset.id];
    assetMap.set(sAsset.id, patch ? { ...sAsset, ...patch } : sAsset);
  }

  return {
    assets: Array.from(assetMap.values()),
    collections: Array.from(colMap.values()),
  };
}
