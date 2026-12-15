import React from "react";
import { IS_VERCEL_ENV, computeStats, readDatabase } from "@/lib/storage";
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
      isCloudEnv={IS_VERCEL_ENV}
    />
  );
}
