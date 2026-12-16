import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { albumsForBand, getBand, listBands, relatedBands } from "@/services/catalog";
import { Artwork } from "@/components/Artwork";
import { AlbumCard, BandCard, SectionHeading } from "@/components/Cards";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";

// Cache Components needs at least one param to validate the build; an empty catalogue falls back to a placeholder that 404s.
export async function generateStaticParams() {
  const rows = (await listBands()).map((b) => ({ slug: b.slug }));
  return rows.length ? rows : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/bands/[slug]">): Promise<Metadata> {
  const band = await getBand((await params).slug);
  return band ? { title: band.name, description: band.tagline } : {};
}

export default async function BandPage({ params }: PageProps<"/bands/[slug]">) {
  const band = await getBand((await params).slug);
  if (!band) notFound();
  const [albums, related] = await Promise.all([albumsForBand(band.slug), relatedBands(band)]);
  const active = band.members.filter((m) => m.active), former = band.members.filter((m) => !m.active);

  return (
    <>
      <section className="relative isolate border-b border-line">
        <div className="absolute inset-0 -z-10"><Artwork hue={band.hue} label={band.name} imageUrl={band.imageUrl} /><div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" /></div>
        <div className="wrap flex min-h-[38vh] flex-col justify-end pb-10 pt-24">
          <nav aria-label="Breadcrumb" className="kicker mb-5"><Link href="/bands" className="hover:text-ink">Bands</Link> / {band.name}</nav>
          <h1 className="display text-[clamp(2.5rem,7vw,5rem)]">{band.name}</h1>
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
            {[["Origin", `${band.city}, ${band.country}`], ["Formed", String(band.formed)], ["Genre", band.genres.join(", ")]].map(([k, v]) => (
              <div key={k}><dt className="kicker">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>))}
          </dl>
        </div>
      </section>

      <div className="wrap mt-16 grid gap-16 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="about">
          <p className="display text-2xl sm:text-3xl text-ink/90 [text-wrap:balance]">{band.tagline}</p>
          <p className="mt-6 text-lg text-muted">{band.bio}</p>
          <h2 id="about" className="kicker mt-12 mb-4 !text-accent-hi">About the band</h2>
          <div className="space-y-5 text-lg leading-relaxed max-w-prose">{band.history.map((p, i) => <p key={i}>{p}</p>)}</div>
        </section>
        <aside aria-labelledby="music">
          <h2 id="music" className="kicker mb-4 !text-accent-hi">Music &amp; Spotify</h2>
          <SpotifyEmbed type="artist" id={band.spotifyArtistId} title={band.name} />
        </aside>
      </div>

      <section className="wrap mt-24" aria-labelledby="members">
        <SectionHeading kicker="The line-up" title="Band Members" />
        <ul id="members" className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {[...active, ...former].map((m) => (
            <li key={m.name}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-card"><Artwork hue={band.hue + m.name.length * 7} label={m.name.split(" ").map((n) => n[0]).join("")} /></div>
              <h3 className="mt-3 font-semibold">{m.name}</h3>
              <p className="text-sm text-muted">{m.role}</p>
              <p className="mt-1 text-xs uppercase tracking-[.14em]"><span className={m.active ? "text-accent-hi" : "text-muted"}>{m.active ? "Active" : "Former"}</span> <span className="text-muted">· {m.years}</span></p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap mt-24">
        <SectionHeading kicker="Records" title="Discography" />
        {albums.length === 0 ? <p className="text-muted">No releases catalogued yet.</p> : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">{albums.map((a) => <AlbumCard key={a.slug} album={a} />)}</div>)}
      </section>

      {related.length > 0 && (
        <section className="wrap mt-24">
          <SectionHeading kicker="If you like this" title="Related Bands" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((b) => <BandCard key={b.slug} band={b} ratio="aspect-square" />)}</div>
        </section>
      )}
    </>
  );
}
