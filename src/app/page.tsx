import Link from "next/link";
import { albumsForBand, listAlbums, listBands, listGenres, recentAlbums, recentBands } from "@/services/catalog";
import { Artwork } from "@/components/Artwork";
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
        <div className="absolute inset-0 -z-10"><Artwork hue={featured.hue} label={featured.name} imageUrl={featured.imageUrl} /><div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/60 to-transparent" /><div className="absolute inset-0 bg-gradient-to-t from-bg to-transparent" /></div>
        <div className="wrap flex min-h-[78vh] flex-col justify-end gap-8 pb-14 pt-32">
          <p className="kicker !text-accent-hi">A World of Bands. One Music Archive.</p>
          <h1 className="display max-w-4xl text-[clamp(3.5rem,11vw,10rem)]">Discover the world of music</h1>
          <p className="max-w-xl text-lg text-muted">History, line-ups, discographies and songs from {bands.length} bands in {new Set(bands.map((b) => b.country)).size} countries. Start anywhere. Follow the thread.</p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
            <Link href="/bands" className="btn btn-primary">Explore Bands</Link>
            <Link href={`/bands/${featured.slug}`} className="group flex items-center gap-4">
              <span className="kicker">Featured</span>
              <span><span className="display text-2xl group-hover:text-accent-hi transition-colors">{featured.name}</span><span className="block text-sm text-muted">{featured.genres[0]} · {featured.country} · {featuredAlbums.length} releases</span></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap mt-24">
        <SectionHeading kicker="Editor's selection" title="Featured Bands" href="/bands" cta="All bands" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {["korin", "hollow-season", "iron-meridian"].map((s) => bands.find((b) => b.slug === s)!).map((b) => <BandCard key={b.slug} band={b} ratio="aspect-[4/5] sm:aspect-[3/4]" />)}
        </div>
      </section>

      <section className="wrap mt-24">
        <SectionHeading kicker="Browse by sound" title="Explore by Genre" href="/genres" />
        <ul className="grid grid-cols-2 gap-px bg-line border border-line md:grid-cols-3">
          {genres.map((g) => (
            <li key={g.slug} className="bg-bg">
              <Link href={`/bands?genre=${encodeURIComponent(g.name)}`} className="group relative flex h-32 items-end overflow-hidden p-4 sm:h-40 sm:p-6">
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `radial-gradient(circle at 80% 0%, hsl(${g.hue} 55% 30% / .7), transparent 70%)` }} />
                <span className="display relative text-2xl sm:text-4xl">{g.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap mt-24">
        <SectionHeading kicker="Around the globe" title="Popular Bands" href="/bands" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
          {popular.map((b) => <BandCard key={b.slug} band={b} ratio="aspect-square" />)}
        </div>
      </section>

      <section className="wrap mt-24">
        <SectionHeading kicker="Fresh in the archive" title="Recently Added" />
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">{recent.map((b) => <BandCard key={b.slug} band={b} ratio="aspect-[4/5]" />)}</div>
          <div className="grid grid-cols-2 gap-4 content-start">{recentAl.map((a) => <AlbumCard key={a.slug} album={a} bandName={bandName(a.bandSlug)} />)}</div>
        </div>
      </section>

      <section className="wrap mt-24">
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
