import Link from "next/link";
import type { Metadata } from "next";
import { listBands, listGenres } from "@/services/catalog";

export const metadata: Metadata = { title: "Genres" };

export default async function GenresPage() {
  const [genres, bands] = await Promise.all([listGenres(), listBands()]);
  return (
    <div className="wrap pt-14">
      <p className="kicker !text-accent-hi mb-3">Browse by sound</p>
      <h1 className="display text-6xl sm:text-8xl mb-10">Genres</h1>
      <ul className="border-t border-line">
        {genres.map((g) => {
          const n = bands.filter((b) => b.genres.includes(g.name)).length;
          return (
            <li key={g.slug} className="border-b border-line">
              <Link href={`/bands?genre=${encodeURIComponent(g.name)}`} className="group grid items-baseline gap-2 py-6 sm:grid-cols-[2fr_3fr_auto] sm:gap-8 hover:bg-bg2 sm:px-2">
                <span className="display text-4xl sm:text-5xl group-hover:text-accent-hi transition-colors">{g.name}</span>
                <span className="text-muted">{g.blurb}</span>
                <span className="kicker">{n} {n === 1 ? "band" : "bands"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
