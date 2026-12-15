"use client";
import { useMemo, useState, useTransition } from "react";
import { deleteAlbum, upsertAlbum } from "@/app/admin/actions";
import type { Album, AlbumType, Track } from "@/lib/types";
import { duration, slugify } from "@/lib/format";
import { Field, inputCls, LinkBadge, Modal, parseDuration, TracksEditor, type TrackDraft } from "./AdminUI";

const TYPES: AlbumType[] = ["Album", "EP", "Single", "Live"];
type Draft = { slug?: string; title: string; bandSlug: string; year: string; type: AlbumType; genre: string; label: string; spotifyAlbumId: string; tracks: TrackDraft[] };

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
    return { slug, number: i + 1, title: t.title.trim(), durationSec: parseDuration(t.duration), spotifyTrackId: t.spotifyTrackId.trim() || null };
  });
}
const toDraft = (a: Album): Draft => ({ slug: a.slug, title: a.title, bandSlug: a.bandSlug, year: String(a.year), type: a.type, genre: a.genre, label: a.label, spotifyAlbumId: a.spotifyAlbumId ?? "", tracks: a.tracks.map((t) => ({ slug: t.slug, title: t.title, duration: duration(t.durationSec), spotifyTrackId: t.spotifyTrackId ?? "" })) });

export function AdminAlbums({ initial, bands, persist }: { initial: Album[]; bands: { slug: string; name: string }[]; persist: boolean }) {
  const [pending, start] = useTransition();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState("");
  const bandName = (slug: string) => bands.find((b) => b.slug === slug)?.name ?? slug;
  const newDraft = (): Draft => ({ title: "", bandSlug: bands[0]?.slug ?? "", year: String(new Date().getFullYear()), type: "Album", genre: "", label: "", spotifyAlbumId: "", tracks: [] });

  const shown = useMemo(() => rows.filter((a) => `${a.title} ${bandName(a.bandSlug)} ${a.genre}`.toLowerCase().includes(q.toLowerCase())),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, q]);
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
    const patch = { title: draft.title.trim(), bandSlug: draft.bandSlug, year: Number(draft.year) || 0, type: draft.type, genre: draft.genre.trim(), label: draft.label.trim(), spotifyAlbumId: draft.spotifyAlbumId.trim() || null, tracks: buildTracks(draft.tracks) };
    if (draft.slug) {
      const next = { ...rows.find((a) => a.slug === draft.slug)!, ...patch };
      return commit(next, () => setRows((r) => r.map((a) => (a.slug === next.slug ? next : a))), "Album updated");
    } else {
      const slug = slugify(patch.title);
      if (rows.some((a) => a.slug === slug)) return say("An album with that title already exists");
      const next: Album = { ...patch, slug, releaseDate: `${patch.year}-01-01`, hue: Math.floor(Math.random() * 360), addedAt: new Date().toISOString().slice(0, 10), imageUrl: null };
      return commit(next, () => setRows((r) => [next, ...r]), "Album added");
    }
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
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search albums, bands, genres…" aria-label="Search albums" className={`${inputCls} max-w-sm`} />
        <span className="kicker">{shown.length} of {rows.length}</span>
        <button className="btn btn-primary ml-auto !py-2.5" onClick={() => setDraft(newDraft())}>+ Add album</button>
      </div>

      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg2"><tr className="kicker">
            <th className="p-3">Title</th><th className="p-3">Band</th><th className="p-3">Type</th><th className="p-3">Year</th><th className="p-3">Tracks</th><th className="p-3">Spotify</th><th className="p-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a.slug} className="border-t border-line hover:bg-bg2/60">
                <td className="p-3 font-semibold">{a.title}</td>
                <td className="p-3 text-muted">{bandName(a.bandSlug)}</td>
                <td className="p-3 text-muted">{a.type}</td>
                <td className="p-3 text-muted">{a.year}</td>
                <td className="p-3 text-muted">{a.tracks.length}</td>
                <td className="p-3"><LinkBadge linked={!!a.spotifyAlbumId} /></td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button className="kicker hover:text-ink" onClick={() => setDraft(toDraft(a))}>Edit</button>
                  <button className="kicker ml-4 hover:text-accent-hi" onClick={() => remove(a)}>Delete</button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted">No albums match.</td></tr>}
          </tbody>
        </table>
      </div>

      {draft && (
        <Modal title={draft.slug ? "Edit album" : "Add album"} onClose={() => setDraft(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Title"><input required className={inputCls} value={draft.title} onChange={set("title")} /></Field></div>
            <Field label="Band">
              <select className={inputCls} value={draft.bandSlug} onChange={set("bandSlug")}>
                {bands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select className={inputCls} value={draft.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="Year"><input type="number" min={1900} max={2100} required className={inputCls} value={draft.year} onChange={set("year")} /></Field>
            <Field label="Genre"><input className={inputCls} value={draft.genre} onChange={set("genre")} /></Field>
            <Field label="Label"><input className={inputCls} value={draft.label} onChange={set("label")} /></Field>
            <Field label="Spotify album ID"><input className={inputCls} value={draft.spotifyAlbumId} onChange={set("spotifyAlbumId")} /></Field>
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
