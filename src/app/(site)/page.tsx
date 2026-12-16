import Link from "next/link";
import { albumsForBand, listAlbums, listBands, listGenres, recentAlbums, recentBands } from "@/services/catalog";
import { AlbumCard, BandCard, SectionHeading } from "@/components/Cards";

export default async function Home() {
  const [bands, genres, albums, recent, recentAl] = await Promise.all([listBands(), listGenres(), listAlbums(), recentBands(4), recentAlbums(4)]);
  const featured = bands.find((b) => b.slug === "velvet-static")!;
  const featuredAlbums = await albumsForBand(featured.slug);
  const popular = ["hollow-season", "rust-and-rivers", "korin", "iron-meridian", "paper-lanterns", "ashfall-parade"].map((s) => bands.find((b) => b.slug === s)).filter(Boolean) as typeof bands;
  const bandName = (slug: string) => bands.find((b) => b.slug === slug)?.name;

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="flex flex-col items-start gap-7">
          <p className="kicker">A World of Bands. One Music Archive.</p>
          <h1 className="display max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] [text-wrap:balance]">Discover the world of music</h1>
          <p className="max-w-xl text-lg text-muted">History, line-ups, discographies and songs from {bands.length} bands in {new Set(bands.map((b) => b.country)).size} countries. Start anywhere. Follow the thread.</p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
            <Link href="/bands" className="btn btn-primary">Explore Bands</Link>
            <Link href={`/bands/${featured.slug}`} className="group flex items-center gap-4">
              <span className="kicker">Featured</span>
              <span><span className="block font-medium group-hover:text-accent-hi transition-colors">{featured.name}</span><span className="block text-sm text-muted">{featured.genres[0]} · {featured.country} · {featuredAlbums.length} releases</span></span>
            </Link>
          </div>
          <dl className="grid w-full max-w-lg grid-cols-3 border-t border-line pt-6">
            {([["Bands", bands.length], ["Albums", albums.length], ["Genres", genres.length]] as const).map(([k, v]) => (
              <div key={k}><dt className="kicker">{k}</dt><dd className="mt-1 text-2xl font-medium tabular-nums">{v}</dd></div>))}
          </dl>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            {albums.slice(0, 4).map((a) => <AlbumCard key={a.slug} album={a} bandName={bandName(a.bandSlug)} />)}
          </div>
        </div>
      </section>

      <section className="wrap mt-16">
        <SectionHeading kicker="Editor's selection" title="Featured Bands" href="/bands" cta="All bands" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {["korin", "hollow-season", "iron-meridian"].map((s) => bands.find((b) => b.slug === s)!).map((b) => <BandCard key={b.slug} band={b} ratio="aspect-[4/5] sm:aspect-[3/4]" />)}
        </div>
      </section>

      <section className="wrap mt-16">
        <SectionHeading kicker="Browse by sound" title="Explore by Genre" href="/genres" />
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-line border border-line md:grid-cols-3">
          {genres.map((g) => (
            <li key={g.slug} className="bg-bg">
              <Link href={`/bands?genre=${encodeURIComponent(g.name)}`} className="group relative flex h-32 items-end overflow-hidden p-4 sm:h-40 sm:p-6">
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(circle at 80% 0%, hsl(${g.hue} 45% 90% / .7), transparent 70%)` }} />
                <span className="display relative text-lg sm:text-2xl">{g.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap mt-16">
        <SectionHeading kicker="Around the globe" title="Popular Bands" href="/bands" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
          {popular.map((b) => <BandCard key={b.slug} band={b} ratio="aspect-square" />)}
        </div>
      </section>

      <section className="wrap mt-16">
        <SectionHeading kicker="Fresh in the archive" title="Recently Added" />
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">{recent.map((b) => <BandCard key={b.slug} band={b} ratio="aspect-[4/5]" />)}</div>
          <div className="grid grid-cols-2 gap-4 content-start">{recentAl.map((a) => <AlbumCard key={a.slug} album={a} bandName={bandName(a.bandSlug)} />)}</div>
        </div>
      </section>

      <section className="wrap mt-16">
        <SectionHeading kicker="On the shelf" title="Featured Albums" href="/albums" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {albums.slice(0, 12).map((a, i) => (
            <div key={a.slug} className={i === 0 ? "col-span-2 row-span-2" : ""}><AlbumCard album={a} bandName={bandName(a.bandSlug)} /></div>
          ))}
        </div>
      </section>
    </>
  );
}
