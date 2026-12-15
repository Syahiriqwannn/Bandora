import { Suspense } from "react";
import type { Metadata } from "next";
import { listBands, listGenres } from "@/services/catalog";
import { ExploreClient } from "@/components/ExploreClient";

export const metadata: Metadata = { title: "Explore Bands" };

export default async function BandsPage() {
  const [bands, genres] = await Promise.all([listBands(), listGenres()]);
  const countries = [...new Set(bands.map((b) => b.country))].sort();
  return (
    <div className="wrap pt-14">
      <p className="kicker !text-accent-hi mb-3">The archive</p>
      <h1 className="display text-6xl sm:text-8xl mb-10">Explore Bands</h1>
      <Suspense fallback={<p className="py-20 text-muted" role="status">Loading bands…</p>}>
        <ExploreClient bands={bands} genres={genres.map((g) => g.name)} countries={countries} />
      </Suspense>
    </div>
  );
}
