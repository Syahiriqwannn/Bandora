import Link from "next/link";
import type { Album, Band } from "@/lib/types";
import { Artwork } from "./Artwork";

export function BandCard({ band, ratio = "aspect-[4/5]" }: { band: Band; ratio?: string }) {
  return (
    <Link href={`/bands/${band.slug}`} className="group block">
      <div className={`relative overflow-hidden ${ratio} bg-card`}>
        <Artwork hue={band.hue} label={band.name} imageUrl={band.imageUrl} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="kicker !text-ink/80">{band.country}</p>
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="display text-2xl group-hover:text-accent-hi transition-colors">{band.name}</h3>
        <span className="text-sm text-muted tabular-nums">{band.formed}</span>
      </div>
      <p className="text-sm text-muted">{band.genres.join(" · ")}</p>
    </Link>
  );
}

export function BandRow({ band }: { band: Band }) {
  return (
    <Link href={`/bands/${band.slug}`} className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 border-b border-line py-4 hover:bg-bg2 sm:grid-cols-[5rem_2fr_1fr_1fr_auto] sm:px-2">
      <div className="relative h-16 w-16 sm:h-20 sm:w-20 overflow-hidden bg-card"><Artwork hue={band.hue} label={band.name} imageUrl={band.imageUrl} /></div>
      <div><h3 className="display text-2xl group-hover:text-accent-hi transition-colors">{band.name}</h3><p className="text-sm text-muted sm:hidden">{band.country} · {band.genres.join(", ")}</p></div>
      <p className="hidden sm:block text-muted">{band.country}</p>
      <p className="hidden sm:block text-muted">{band.genres.join(", ")}</p>
      <p className="text-muted tabular-nums">{band.formed}</p>
    </Link>
  );
}

export function AlbumCard({ album, bandName }: { album: Album; bandName?: string }) {
  return (
    <Link href={`/albums/${album.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden bg-card">
        <Artwork variant="cover" hue={album.hue} label={album.title} imageUrl={album.imageUrl} />
      </div>
      <h3 className="mt-3 font-semibold leading-tight group-hover:text-accent-hi transition-colors">{album.title}</h3>
      <p className="text-sm text-muted">{bandName ? `${bandName} · ` : ""}{album.year} · {album.type}</p>
    </Link>
  );
}

export function SectionHeading({ kicker, title, href, cta }: { kicker: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 border-b border-line pb-4">
      <div><p className="kicker mb-2 !text-accent-hi">{kicker}</p><h2 className="display text-4xl sm:text-6xl">{title}</h2></div>
      {href && <Link href={href} className="shrink-0 text-sm uppercase tracking-[.14em] text-muted hover:text-ink">{cta ?? "View all"} →</Link>}
    </div>
  );
}
