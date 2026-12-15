"use client";
import { useMemo, useState, useTransition } from "react";
import { deleteBand, upsertBand } from "@/app/admin/actions";
import type { Band } from "@/lib/types";
import { slugify } from "@/lib/format";
import { Field, inputCls, LinkBadge, MembersEditor, Modal, type MemberDraft } from "./AdminUI";

type Draft = { slug?: string; name: string; country: string; city: string; formed: string; genres: string; tagline: string; bio: string; spotifyArtistId: string; musicbrainzId: string; members: MemberDraft[] };

const empty: Draft = { name: "", country: "", city: "", formed: "", genres: "", tagline: "", bio: "", spotifyArtistId: "", musicbrainzId: "", members: [] };
const toDraft = (b: Band): Draft => ({ slug: b.slug, name: b.name, country: b.country, city: b.city, formed: String(b.formed), genres: b.genres.join(", "), tagline: b.tagline, bio: b.bio, spotifyArtistId: b.spotifyArtistId ?? "", musicbrainzId: b.musicbrainzId ?? "", members: b.members.map((m) => ({ name: m.name, role: m.role, years: m.years, active: m.active })) });

export function AdminBands({ initial, persist }: { initial: Band[]; persist: boolean }) {
  const [pending, start] = useTransition();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState("");

  const shown = useMemo(() => rows.filter((b) => `${b.name} ${b.country} ${b.genres.join(" ")}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft((d) => d && { ...d, [k]: e.target.value });

  /** Persists to Neon when enabled, then applies to local state. */
  function commit(next: Band, apply: () => void, okMsg: string) {
    if (!persist) { apply(); setDraft(null); return say(okMsg + " (demo, not saved)"); }
    start(async () => {
      const r = await upsertBand(next);
      if (!r.ok) return say(r.error);
      apply(); setDraft(null); say(okMsg);
    });
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const patch = {
      name: draft.name.trim(), country: draft.country.trim(), city: draft.city.trim(), formed: Number(draft.formed) || 0,
      genres: draft.genres.split(",").map((g) => g.trim()).filter(Boolean), tagline: draft.tagline.trim(), bio: draft.bio.trim(),
      spotifyArtistId: draft.spotifyArtistId.trim() || null, musicbrainzId: draft.musicbrainzId.trim() || null,
      members: draft.members.map((m) => ({ name: m.name.trim(), role: m.role.trim(), years: m.years.trim(), active: m.active })).filter((m) => m.name),
    };
    if (draft.slug) {
      const next = { ...rows.find((b) => b.slug === draft.slug)!, ...patch };
      return commit(next, () => setRows((r) => r.map((b) => (b.slug === next.slug ? next : b))), "Band updated");
    } else {
      const slug = slugify(patch.name);
      if (rows.some((b) => b.slug === slug)) return say("A band with that name already exists");
      const next: Band = { ...patch, slug, history: [], hue: Math.floor(Math.random() * 360), members: [], related: [], addedAt: new Date().toISOString().slice(0, 10), imageUrl: null };
      return commit(next, () => setRows((r) => [next, ...r]), "Band added");
    }
  }

  function remove(b: Band) {
    if (!confirm(`Delete ${b.name}?`)) return;
    const apply = () => setRows((r) => r.filter((x) => x.slug !== b.slug));
    if (!persist) { apply(); return say("Band deleted (demo, not saved)"); }
    start(async () => { const r = await deleteBand(b.slug); if (!r.ok) return say(r.error); apply(); say("Band deleted"); });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bands, countries, genres…" aria-label="Search bands" className={`${inputCls} max-w-sm`} />
        <span className="kicker">{shown.length} of {rows.length}</span>
        <button className="btn btn-primary ml-auto !py-2.5" onClick={() => setDraft(empty)}>+ Add band</button>
      </div>

      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg2"><tr className="kicker">
            <th className="p-3">Band</th><th className="p-3">Country</th><th className="p-3">Genres</th><th className="p-3">Formed</th><th className="p-3">Spotify</th><th className="p-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b.slug} className="border-t border-line hover:bg-bg2/60">
                <td className="p-3 font-semibold">{b.name}</td>
                <td className="p-3 text-muted">{b.country}</td>
                <td className="p-3 text-muted">{b.genres.join(", ")}</td>
                <td className="p-3 text-muted">{b.formed}</td>
                <td className="p-3"><LinkBadge linked={!!b.spotifyArtistId} /></td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button className="kicker hover:text-ink" onClick={() => setDraft(toDraft(b))}>Edit</button>
                  <button className="kicker ml-4 hover:text-accent-hi" onClick={() => remove(b)}>Delete</button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted">No bands match.</td></tr>}
          </tbody>
        </table>
      </div>

      {draft && (
        <Modal title={draft.slug ? "Edit band" : "Add band"} onClose={() => setDraft(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Name"><input required className={inputCls} value={draft.name} onChange={set("name")} /></Field></div>
            <Field label="Country"><input required className={inputCls} value={draft.country} onChange={set("country")} /></Field>
            <Field label="City"><input className={inputCls} value={draft.city} onChange={set("city")} /></Field>
            <Field label="Formed (year)"><input type="number" min={1900} max={2100} className={inputCls} value={draft.formed} onChange={set("formed")} /></Field>
            <Field label="Genres" hint="Comma separated"><input className={inputCls} value={draft.genres} onChange={set("genres")} /></Field>
            <div className="sm:col-span-2"><Field label="Tagline"><input className={inputCls} value={draft.tagline} onChange={set("tagline")} /></Field></div>
            <div className="sm:col-span-2"><Field label="Bio"><textarea rows={4} className={inputCls} value={draft.bio} onChange={set("bio")} /></Field></div>
            <Field label="Spotify artist ID"><input className={inputCls} value={draft.spotifyArtistId} onChange={set("spotifyArtistId")} /></Field>
            <Field label="MusicBrainz ID"><input className={inputCls} value={draft.musicbrainzId} onChange={set("musicbrainzId")} /></Field>
            <MembersEditor value={draft.members} onChange={(members) => setDraft((d) => d && { ...d, members })} />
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
