import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBand, getTrack, listAlbums } from "@/services/catalog";
import { Artwork } from "@/components/Artwork";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { duration, longDate } from "@/lib/format";

export async function generateStaticParams() {
  // Cache Components needs at least one param to validate the build; an empty catalogue falls back to a placeholder that 404s.
  const rows = (await listAlbums()).flatMap((a) => a.tracks.map((t) => ({ slug: a.slug, track: t.slug })));
  return rows.length ? rows : [{ slug: "_", track: "_" }];
}
export async function generateMetadata({ params }: PageProps<"/albums/[slug]/[track]">): Promise<Metadata> {
  const { slug, track } = await params;
  const r = await getTrack(slug, track);
  return r ? { title: r.track.title } : {};
}

export default async function SongPage({ params }: PageProps<"/albums/[slug]/[track]">) {
  const { slug, track } = await params;
  const found = await getTrack(slug, track);
  if (!found) notFound();
  const { album, track: t } = found;
  const band = (await getBand(album.bandSlug))!;
  const prev = album.tracks[t.number - 2], next = album.tracks[t.number];

  return (
    <div className="wrap pt-14">
      <nav aria-label="Breadcrumb" className="kicker mb-8"><Link href={`/albums/${album.slug}`} className="hover:text-ink">{album.title}</Link> / {t.title}</nav>
      <div className="grid gap-10 md:grid-cols-[16rem_1fr] md:items-end">
        <div className="relative aspect-square overflow-hidden bg-card"><Artwork variant="cover" hue={album.hue} label={album.title} imageUrl={album.imageUrl} /></div>
        <div>
          <p className="kicker !text-accent-hi">Song · Track {t.number} of {album.tracks.length}</p>
          <h1 className="display mt-2 text-6xl sm:text-8xl [text-wrap:balance]">{t.title}</h1>
          <p className="mt-3 text-xl"><Link href={`/bands/${band.slug}`} className="underline decoration-accent underline-offset-4 hover:text-accent-hi">{band.name}</Link></p>
        </div>
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-line py-6 sm:grid-cols-4">
        {[["Album", album.title], ["Released", longDate(album.releaseDate)], ["Duration", duration(t.durationSec)], ["Label", album.label]].map(([k, v]) => (
          <div key={k}><dt className="kicker">{k}</dt><dd className="mt-1">{k === "Album" ? <Link href={`/albums/${album.slug}`} className="underline hover:text-accent-hi">{v}</Link> : v}</dd></div>))}
      </dl>

      <div className="mt-14 grid gap-14 lg:grid-cols-2">
        <section aria-labelledby="lyrics">
          <h2 id="lyrics" className="kicker mb-4 !text-accent-hi">Lyrics</h2>
          {/* Licensed lyrics slot: render here when a licensed/authorised source supplies text. */}
          <div className="border border-dashed border-line p-6">
            <p className="font-semibold">Lyrics are not available</p>
            <p className="mt-2 text-sm text-muted">BANDORA only displays lyrics supplied by a licensed provider or the rights holder. Nothing here is scraped or copied. When a license is in place, authorised lyrics will appear in this section.</p>
          </div>
        </section>
        <section aria-labelledby="listen">
          <h2 id="listen" className="kicker mb-4 !text-accent-hi">Listen</h2>
          <SpotifyEmbed type="track" id={t.spotifyTrackId} title={t.title} />
        </section>
      </div>

      <div className="mt-16 flex justify-between gap-4 border-t border-line pt-6">
        {prev ? <Link href={`/albums/${album.slug}/${prev.slug}`} className="hover:text-accent-hi">← {prev.title}</Link> : <span />}
        {next ? <Link href={`/albums/${album.slug}/${next.slug}`} className="text-right hover:text-accent-hi">{next.title} →</Link> : <span />}
      </div>
    </div>
  );
}
