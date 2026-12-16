import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAlbum, getBand, listAlbums } from "@/services/catalog";
import { Artwork } from "@/components/Artwork";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { duration, longDate } from "@/lib/format";

// Cache Components needs at least one param to validate the build; an empty catalogue falls back to a placeholder that 404s.
export async function generateStaticParams() {
  const rows = (await listAlbums()).map((a) => ({ slug: a.slug }));
  return rows.length ? rows : [{ slug: "_" }];
}
export async function generateMetadata({ params }: PageProps<"/albums/[slug]">): Promise<Metadata> {
  const a = await getAlbum((await params).slug);
  return a ? { title: a.title } : {};
}

export default async function AlbumPage({ params }: PageProps<"/albums/[slug]">) {
  const album = await getAlbum((await params).slug);
  if (!album) notFound();
  const band = (await getBand(album.bandSlug))!;
  const total = album.tracks.reduce((s, t) => s + t.durationSec, 0);

  return (
    <div className="wrap pt-14">
      <nav aria-label="Breadcrumb" className="kicker mb-8"><Link href="/albums" className="hover:text-ink">Albums</Link> / {album.title}</nav>
      <div className="grid gap-10 md:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-card"><Artwork variant="cover" hue={album.hue} label={album.title} imageUrl={album.imageUrl} /></div>
        <div>
          <p className="kicker !text-accent-hi">{album.type}</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">{album.title}</h1>
          <p className="mt-3 text-2xl"><Link href={`/bands/${band.slug}`} className="underline decoration-accent underline-offset-4 hover:text-accent-hi">{band.name}</Link></p>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-4">
            {[["Released", longDate(album.releaseDate)], ["Genre", album.genre], ["Label", album.label], ["Length", `${album.tracks.length} tracks · ${Math.round(total / 60)} min`]].map(([k, v]) => (
              <div key={k}><dt className="kicker">{k}</dt><dd className="mt-1">{v}</dd></div>))}
          </dl>
        </div>
      </div>

      <div className="mt-16 grid gap-14 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="tracks">
          <h2 id="tracks" className="kicker mb-4 !text-accent-hi">Tracklist</h2>
          <ol className="border-t border-line">
            {album.tracks.map((t) => (
              <li key={t.slug} className="border-b border-line">
                <Link href={`/albums/${album.slug}/${t.slug}`} className="group flex items-center gap-5 py-4 hover:bg-bg2 sm:px-2">
                  <span className="w-6 text-right text-muted tabular-nums">{t.number}</span>
                  <span className="flex-1 font-semibold group-hover:text-accent-hi transition-colors">{t.title}</span>
                  <span className="text-muted tabular-nums">{duration(t.durationSec)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="listen">
          <h2 id="listen" className="kicker mb-4 !text-accent-hi">Listen</h2>
          <SpotifyEmbed type="album" id={album.spotifyAlbumId} title={album.title} />
        </section>
      </div>
    </div>
  );
}
