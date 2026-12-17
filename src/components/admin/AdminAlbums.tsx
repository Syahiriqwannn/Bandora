"use client";
import { useMemo, useState, useTransition } from "react";
import { deleteAlbum, uploadImage, upsertAlbum } from "@/app/admin/actions";
import type { Album, AlbumType, Track } from "@/lib/types";
import { duration, slugify } from "@/lib/format";
import { clampPage, spotifyId } from "@/lib/admin-input";
import { Pager } from "@/components/Pager";
import { Field, ImageField, inputCls, LinkBadge, Modal, parseDuration, Suggest, TracksEditor, type TrackDraft } from "./AdminUI";

const PAGE_SIZE = 10;
const TYPES: AlbumType[] = ["Album", "EP", "Single", "Live"];
type Draft = {
  slug?: string; title: string; bandSlug: string; year: string; type: AlbumType; genre: string; label: string;
  spotifyAlbumId: string; tracks: TrackDraft[]; imageUrl: string;
};
type BandOption = { slug: string; name: string; genres: string[] };

/** Turns the editor rows into stored tracks: numbered in order, with stable unique slugs. */
function buildTracks(rows: TrackDraft[]): Track[] {
  const used = new Set(rows.map((t) => t.slug).filter(Boolean));
  return rows.filter((t) => t.title.trim()).map((t, i) => {
    let slug = t.slug;
    if (!slug) {
      const base = slugify(t.title) || `track-${i + 1}`;
      slug = base;
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
      used.add(slug);
    }
    return { slug, number: i + 1, title: t.title.trim(), durationSec: parseDuration(t.duration), spotifyTrackId: spotifyId(t.spotifyTrackId) || null };
  });
}
const toDraft = (a: Album): Draft => ({
  slug: a.slug, title: a.title, bandSlug: a.bandSlug, year: String(a.year), type: a.type, genre: a.genre, label: a.label,
  spotifyAlbumId: a.spotifyAlbumId ?? "", imageUrl: a.imageUrl ?? "",
  tracks: a.tracks.map((t) => ({ slug: t.slug, title: t.title, duration: duration(t.durationSec), spotifyTrackId: t.spotifyTrackId ?? "" })),
});

export function AdminAlbums({ initial, bands, genres, persist }: { initial: Album[]; bands: BandOption[]; genres: string[]; persist: boolean }) {
  const [pending, start] = useTransition();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState("");
  const band = (slug: string) => bands.find((b) => b.slug === slug);
  const bandName = (slug: string) => band(slug)?.name ?? slug;
  const labels = useMemo(() => rows.map((a) => a.label), [rows]);

  /** Genre and label default to what that band used before, so most albums need no typing there. */
  const defaultsFor = (bandSlug: string) => ({
    genre: rows.find((a) => a.bandSlug === bandSlug)?.genre ?? band(bandSlug)?.genres[0] ?? "",
    label: rows.find((a) => a.bandSlug === bandSlug)?.label ?? "",
  });
  const newDraft = (): Draft => {
    const bandSlug = bands[0]?.slug ?? "";
    return { title: "", bandSlug, year: String(new Date().getFullYear()), type: "Album", ...defaultsFor(bandSlug), spotifyAlbumId: "", tracks: [], imageUrl: "" };
  };

  const shown = useMemo(() => rows.filter((a) => `${a.title} ${bandName(a.bandSlug)} ${a.genre}`.toLowerCase().includes(q.toLowerCase())),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, q]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = clampPage(page, pages);
  const visible = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setDraft((d) => d && { ...d, [k]: e.target.value });

  /** Persists to Neon when enabled, then applies to local state. */
  function commit(next: Album, apply: () => void, okMsg: string) {
    if (!persist) { apply(); setDraft(null); return say(okMsg + " (demo, not saved)"); }
    start(async () => {
      const r = await upsertAlbum(next);
      if (!r.ok) return say(r.error);
      apply(); setDraft(null); say(okMsg);
    });
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const patch = {
      title: draft.title.trim(), bandSlug: draft.bandSlug, year: Number(draft.year) || 0, type: draft.type, genre: draft.genre.trim(), label: draft.label.trim(),
      spotifyAlbumId: spotifyId(draft.spotifyAlbumId) || null, imageUrl: draft.imageUrl || null, tracks: buildTracks(draft.tracks),
    };
    if (draft.slug) {
      const next = { ...rows.find((a) => a.slug === draft.slug)!, ...patch };
      return commit(next, () => setRows((r) => r.map((a) => (a.slug === next.slug ? next : a))), "Album updated");
    }
    const slug = slugify(patch.title);
    if (rows.some((a) => a.slug === slug)) return say("An album with that title already exists");
    const next: Album = { ...patch, slug, releaseDate: `${patch.year}-01-01`, hue: Math.floor(Math.random() * 360), addedAt: new Date().toISOString().slice(0, 10) };
    return commit(next, () => { setRows((r) => [next, ...r]); setPage(1); }, "Album added");
  }

  function remove(a: Album) {
    if (!confirm(`Delete ${a.title}?`)) return;
    const apply = () => setRows((r) => r.filter((x) => x.slug !== a.slug));
    if (!persist) { apply(); return say("Album deleted (demo, not saved)"); }
    start(async () => { const r = await deleteAlbum(a.slug); if (!r.ok) return say(r.error); apply(); say("Album deleted"); });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search albums, bands, genres…" aria-label="Search albums" className={`${inputCls} max-w-sm`} />
        <span className="kicker">{shown.length} of {rows.length}</span>
        <button className="btn btn-primary ml-auto !py-2.5" onClick={() => setDraft(newDraft())}>+ Add album</button>
      </div>

      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg2"><tr className="kicker">
            <th className="p-3">Title</th><th className="p-3">Band</th><th className="p-3">Type</th><th className="p-3">Year</th><th className="p-3">Tracks</th><th className="p-3">Spotify</th><th className="p-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {visible.map((a) => (
              <tr key={a.slug} className="border-t border-line hover:bg-bg2/60">
                <td className="p-3 font-semibold">{a.title}</td>
                <td className="p-3 text-muted">{bandName(a.bandSlug)}</td>
                <td className="p-3 text-muted">{a.type}</td>
                <td className="p-3 text-muted">{a.year}</td>
                <td className="p-3 text-muted">{a.tracks.length}</td>
                <td className="p-3"><LinkBadge linked={!!a.spotifyAlbumId} /></td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button className="kicker hover:text-ink" onClick={() => setDraft(toDraft(a))}>Edit</button>
                  <button className="kicker ml-4 hover:text-red-600" onClick={() => remove(a)}>Delete</button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted">No albums match.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={current} pages={pages} onChange={setPage} className="mt-6" />

      {draft && (
        <Modal title={draft.slug ? "Edit album" : "Add album"} onClose={() => setDraft(null)}>
          <Suggest id="labels" options={labels} />
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Title"><input required autoFocus className={inputCls} value={draft.title} onChange={set("title")} /></Field></div>
            <Field label="Band">
              <select className={inputCls} value={draft.bandSlug} onChange={(e) => {
                const bandSlug = e.target.value, d = defaultsFor(bandSlug);
                setDraft((cur) => cur && { ...cur, bandSlug, genre: cur.slug ? cur.genre : d.genre, label: cur.slug ? cur.label : d.label });
              }}>
                {bands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select className={inputCls} value={draft.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Year"><input type="number" min={1900} max={2100} required className={inputCls} value={draft.year} onChange={set("year")} /></Field>
            <Field label="Genre">
              <select className={inputCls} value={draft.genre} onChange={set("genre")}>
                <option value="">None</option>
                {[...new Set([...genres, draft.genre].filter(Boolean))].map((g) => <option key={g}>{g}</option>)}
              </select>
            </Field>
            <Field label="Label"><input list="labels" className={inputCls} value={draft.label} onChange={set("label")} /></Field>
            <Field label="Spotify album" hint="Paste the Spotify link or the ID"><input className={inputCls} value={draft.spotifyAlbumId} onChange={set("spotifyAlbumId")} onBlur={(e) => setDraft((d) => d && { ...d, spotifyAlbumId: spotifyId(e.target.value) })} /></Field>
            <ImageField label="Cover image" kind="albums" slug={draft.slug ?? slugify(draft.title)} value={draft.imageUrl} upload={uploadImage}
              onChange={(imageUrl) => setDraft((d) => d && { ...d, imageUrl })} />
            <TracksEditor value={draft.tracks} onChange={(tracks) => setDraft((d) => d && { ...d, tracks })} />
            <div className="sm:col-span-2 mt-2 flex gap-3">
              <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
              <button type="button" className="btn" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[95] -translate-x-1/2 border border-line bg-card px-5 py-3 text-sm">{toast}</div>}
    </div>
  );
}
