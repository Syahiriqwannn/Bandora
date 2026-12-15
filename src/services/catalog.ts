/**
 * Catalog service. Reads from Neon Postgres when DATABASE_URL is set (see db/schema.sql); otherwise
 * falls back to the mock seed in src/data/seed.ts. Pages never need to know which.
 */
import { albums as seedAlbums, bands as seedBands, genres as seedGenres } from "@/data/seed";
import type { Album, Band, Genre, SearchHit, Track } from "@/lib/types";
import { albumFromRow, bandFromRow, genreFromRow } from "@/lib/mappers";
import { cacheLife, cacheTag } from "next/cache";
import { hasDb } from "@/lib/config";
import { db } from "@/lib/db/pool";

/** Invalidated by admin writes (see src/app/admin/actions.ts). */
export const CATALOG_TAG = "catalog";

export const DATA_SOURCE = hasDb ? ("neon" as const) : ("mock" as const);

async function load(): Promise<{ bands: Band[]; albums: Album[]; genres: Genre[] }> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!hasDb) return { bands: seedBands, albums: seedAlbums, genres: seedGenres };
  const pool = db();
  const [b, a, g] = await Promise.all([
    pool.query("select *, added_at::text as added_at from bands order by name"),
    pool.query("select *, added_at::text as added_at, release_date::text as release_date from albums order by year desc, title"),
    pool.query("select * from genres order by name"),
  ]);
  return { bands: b.rows.map(bandFromRow), albums: a.rows.map(albumFromRow), genres: g.rows.map(genreFromRow) };
}

export async function listBands(): Promise<Band[]> { return (await load()).bands; }
export async function getBand(slug: string): Promise<Band | undefined> { return (await load()).bands.find((b) => b.slug === slug); }
export async function listGenres() { return (await load()).genres; }
export async function listAlbums(): Promise<Album[]> { return (await load()).albums; }
export async function getAlbum(slug: string): Promise<Album | undefined> { return (await load()).albums.find((a) => a.slug === slug); }
export async function albumsForBand(bandSlug: string) {
  const { albums } = await load();
  return albums.filter((a) => a.bandSlug === bandSlug).sort((a, b) => b.year - a.year);
}
export async function getTrack(albumSlug: string, trackSlug: string): Promise<{ album: Album; track: Track } | undefined> {
  const album = await getAlbum(albumSlug);
  const track = album?.tracks.find((t) => t.slug === trackSlug);
  return album && track ? { album, track } : undefined;
}
export async function recentBands(n = 6) {
  const { bands } = await load();
  return [...bands].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, n);
}
export async function recentAlbums(n = 4) {
  const { albums } = await load();
  return [...albums].sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.year - a.year).slice(0, n);
}
export async function relatedBands(band: Band, n = 4) {
  const { bands } = await load();
  const explicit = (band.related ?? []).map((s) => bands.find((b) => b.slug === s)).filter(Boolean) as Band[];
  const similar = bands.filter(
    (b) => b.slug !== band.slug && !explicit.includes(b) &&
      (b.genres.some((g) => band.genres.includes(g)) || b.country === band.country),
  );
  return [...explicit, ...similar].slice(0, n);
}

/** Flat index used by the global search page. */
export async function searchIndex(): Promise<SearchHit[]> {
  const { bands, albums, genres } = await load();
  const hits: SearchHit[] = [];
  for (const b of bands) hits.push({ kind: "band", href: `/bands/${b.slug}`, title: b.name, subtitle: `${b.genres.join(", ")} · ${b.country}`, hue: b.hue });
  for (const a of albums) {
    const band = bands.find((b) => b.slug === a.bandSlug);
    if (!band) continue;
    hits.push({ kind: "album", href: `/albums/${a.slug}`, title: a.title, subtitle: `${a.type} · ${band.name} · ${a.year}`, hue: a.hue });
    for (const t of a.tracks) hits.push({ kind: "song", href: `/albums/${a.slug}/${t.slug}`, title: t.title, subtitle: `Song · ${band.name} · ${a.title}`, hue: a.hue });
  }
  for (const g of genres) hits.push({ kind: "genre", href: `/bands?genre=${encodeURIComponent(g.name)}`, title: g.name, subtitle: `Genre · ${g.blurb}`, hue: g.hue });
  return hits;
}
