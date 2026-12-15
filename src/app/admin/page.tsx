import Link from "next/link";
import { ImportDemo } from "@/components/admin/ImportDemo";
import { requireAdmin } from "@/lib/admin-auth";
import { canWrite } from "@/lib/config";
import { listAlbums, listBands, listGenres } from "@/services/catalog";

export default async function AdminDashboard() {
  await requireAdmin();
  const [bands, albums, genres] = await Promise.all([listBands(), listAlbums(), listGenres()]);
  const tracks = albums.reduce((n, a) => n + a.tracks.length, 0);
  const unlinked = bands.filter((b) => !b.spotifyArtistId).length;
  const stats = [
    { label: "Bands", value: bands.length, href: "/admin/bands" },
    { label: "Albums", value: albums.length, href: "/admin/albums" },
    { label: "Tracks", value: tracks },
    { label: "Genres", value: genres.length },
    { label: "Bands without Spotify", value: unlinked, href: "/admin/bands" },
  ];
  const recent = [...bands].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 5);

  return (
    <div>
      <h1 className="display text-5xl sm:text-6xl">Dashboard</h1>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {stats.map((s) => {
          const body = (<><p className="display text-5xl">{s.value}</p><p className="kicker mt-2">{s.label}</p></>);
          return s.href
            ? <Link key={s.label} href={s.href} className="border border-line bg-card p-5 hover:border-accent-hi">{body}</Link>
            : <div key={s.label} className="border border-line bg-card p-5">{body}</div>;
        })}
      </div>
      <h2 className="kicker mt-12 mb-3">Recently added bands</h2>
      <ul className="border border-line">
        {recent.map((b) => (
          <li key={b.slug} className="flex justify-between border-b border-line p-3 text-sm last:border-b-0">
            <span className="font-semibold">{b.name}</span><span className="text-muted">{b.addedAt}</span>
          </li>
        ))}
        {recent.length === 0 && <li className="p-3 text-sm text-muted">No bands yet.</li>}
      </ul>
      {canWrite && <ImportDemo />}
    </div>
  );
}
