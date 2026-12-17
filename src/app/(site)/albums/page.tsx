import type { Metadata } from "next";
import { listAlbums, listBands } from "@/services/catalog";
import { AlbumsGrid } from "@/components/AlbumsGrid";

export const metadata: Metadata = { title: "Albums" };

export default async function AlbumsPage() {
  const [albums, bands] = await Promise.all([listAlbums(), listBands()]);
  const sorted = [...albums].sort((a, b) => b.year - a.year);
  return (
    <div className="wrap pt-14">
      <p className="kicker !text-accent-hi mb-3">The shelf</p>
      <h1 className="display text-4xl sm:text-5xl mb-10">Albums</h1>
      <div className="border-t border-line pt-8">
        <AlbumsGrid items={sorted.map((a) => ({ album: a, bandName: bands.find((b) => b.slug === a.bandSlug)?.name }))} />
      </div>
    </div>
  );
}
