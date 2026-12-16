import { Suspense } from "react";
import type { Metadata } from "next";
import { listBands, listGenres } from "@/services/catalog";
import { ExploreClient } from "@/components/ExploreClient";
import { GridSkeleton } from "@/components/Skeletons";

export const metadata: Metadata = { title: "Explore Bands" };

export default async function BandsPage() {
  const [bands, genres] = await Promise.all([listBands(), listGenres()]);
  const countries = [...new Set(bands.map((b) => b.country))].sort();
  return (
    <div className="wrap pt-14">
      <p className="kicker !text-accent-hi mb-3">The archive</p>
      <h1 className="display text-4xl sm:text-5xl mb-10">Explore Bands</h1>
      <Suspense fallback={<GridSkeleton />}>
        <ExploreClient bands={bands} genres={genres.map((g) => g.name)} countries={countries} />
      </Suspense>
    </div>
  );
}
