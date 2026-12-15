import React from "react";
import { STORAGE_MODE, computeStats, readDatabase } from "@/lib/storage";
import { EditStashApp } from "@/components/EditStashApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDatabase();
  const stats = computeStats(db.assets);

  return (
    <EditStashApp
      initialAssets={db.assets}
      initialCollections={db.collections}
      initialStats={stats}
      storageMode={STORAGE_MODE}
    />
  );
}
