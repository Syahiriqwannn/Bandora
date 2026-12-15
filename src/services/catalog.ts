/**
 * Catalog service. Today it reads the mock seed in src/data/seed.ts.
 * Every function is async so it can be swapped for Supabase queries
 * (see supabase/schema.sql) without changing any page or component.
 */
import { albums, bands, genres } from "@/data/seed";
import type { Album, Band, SearchHit, Track } from "@/lib/types";

export const DATA_SOURCE = "mock" as const;

export async function listBands(): Promise<Band[]> { return bands; }
export async function getBand(slug: string): Promise<Band | undefined> { return bands.find((b) => b.slug === slug); }
export async function listGenres() { return genres; }
export async function listAlbums(): Promise<Album[]> { return albums; }
export async function getAlbum(slug: string): Promise<Album | undefined> { return albums.find((a) => a.slug === slug); }
export async function albumsForBand(bandSlug: string) {
  return albums.filter((a) => a.bandSlug === bandSlug).sort((a, b) => b.year - a.year);
}
export async function getTrack(albumSlug: string, trackSlug: string): Promise<{ album: Album; track: Track } | undefined> {
  const album = await getAlbum(albumSlug);
  const track = album?.tracks.find((t) => t.slug === trackSlug);
  return album && track ? { album, track } : undefined;
}
export async function recentBands(n = 6) {
  return [...bands].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, n);
}
export async function recentAlbums(n = 4) {
  return [...albums].sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.year - a.year).slice(0, n);
}
export async function relatedBands(band: Band, n = 4) {
  const explicit = (band.related ?? []).map((s) => bands.find((b) => b.slug === s)).filter(Boolean) as Band[];
  const similar = bands.filter(
    (b) => b.slug !== band.slug && !explicit.includes(b) &&
      (b.genres.some((g) => band.genres.includes(g)) || b.country === band.country),
  );
  return [...explicit, ...similar].slice(0, n);
}

/** Flat index used by the global search page. */
export async function searchIndex(): Promise<SearchHit[]> {
  const hits: SearchHit[] = [];
  for (const b of bands) hits.push({ kind: "band", href: `/bands/${b.slug}`, title: b.name, subtitle: `${b.genres.join(", ")} · ${b.country}`, hue: b.hue });
  for (const a of albums) {
    const band = bands.find((b) => b.slug === a.bandSlug)!;
    hits.push({ kind: "album", href: `/albums/${a.slug}`, title: a.title, subtitle: `${a.type} · ${band.name} · ${a.year}`, hue: a.hue });
    for (const t of a.tracks) hits.push({ kind: "song", href: `/albums/${a.slug}/${t.slug}`, title: t.title, subtitle: `Song · ${band.name} · ${a.title}`, hue: a.hue });
  }
  for (const g of genres) hits.push({ kind: "genre", href: `/bands?genre=${encodeURIComponent(g.name)}`, title: g.name, subtitle: `Genre · ${g.blurb}`, hue: g.hue });
  return hits;
}
