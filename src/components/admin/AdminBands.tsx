"use client";
import { useMemo, useState, useTransition } from "react";
import { deleteBand, uploadImage, upsertBand } from "@/app/admin/actions";
import type { Band } from "@/lib/types";
import { slugify } from "@/lib/format";
import { clampPage, musicbrainzId, spotifyId } from "@/lib/admin-input";
import { Pager } from "@/components/Pager";
import { Field, GenrePicker, ImageField, inputCls, LinkBadge, MembersEditor, Modal, Suggest, type MemberDraft } from "./AdminUI";

const PAGE_SIZE = 10;
const COMMON_ROLES = ["Vocals", "Guitar", "Bass", "Drums", "Keys", "Vocals, guitar", "Synth", "Percussion"];

type Draft = {
  slug?: string; name: string; country: string; city: string; formed: string; genres: string[]; tagline: string; bio: string;
  spotifyArtistId: string; musicbrainzId: string; members: MemberDraft[]; imageUrl: string;
};

const newDraft = (): Draft => ({ name: "", country: "", city: "", formed: String(new Date().getFullYear()), genres: [], tagline: "", bio: "", spotifyArtistId: "", musicbrainzId: "", members: [], imageUrl: "" });
const toDraft = (b: Band): Draft => ({
  slug: b.slug, name: b.name, country: b.country, city: b.city, formed: String(b.formed), genres: b.genres, tagline: b.tagline, bio: b.bio,
  spotifyArtistId: b.spotifyArtistId ?? "", musicbrainzId: b.musicbrainzId ?? "", imageUrl: b.imageUrl ?? "",
  members: b.members.map((m) => ({ name: m.name, role: m.role, years: m.years, active: m.active })),
});

export function AdminBands({ initial, genres, persist }: { initial: Band[]; genres: string[]; persist: boolean }) {
  const [pending, start] = useTransition();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState("");

  const shown = useMemo(() => rows.filter((b) => `${b.name} ${b.country} ${b.genres.join(" ")}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = clampPage(page, pages);
  const visible = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const countries = useMemo(() => rows.map((b) => b.country), [rows]);
  const cities = useMemo(() => rows.map((b) => b.city), [rows]);
  const roles = useMemo(() => [...COMMON_ROLES, ...rows.flatMap((b) => b.members.map((m) => m.role))], [rows]);

  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft((d) => d && { ...d, [k]: e.target.value });
  const fixId = (k: "spotifyArtistId" | "musicbrainzId", fn: (s: string) => string) => (e: React.FocusEvent<HTMLInputElement>) => setDraft((d) => d && { ...d, [k]: fn(e.target.value) });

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
      genres: draft.genres, tagline: draft.tagline.trim(), bio: draft.bio.trim(),
      spotifyArtistId: spotifyId(draft.spotifyArtistId) || null, musicbrainzId: musicbrainzId(draft.musicbrainzId) || null,
      imageUrl: draft.imageUrl || null,
      members: draft.members.map((m) => ({ name: m.name.trim(), role: m.role.trim(), years: m.years.trim(), active: m.active })).filter((m) => m.name),
    };
    if (draft.slug) {
      const next = { ...rows.find((b) => b.slug === draft.slug)!, ...patch };
      return commit(next, () => setRows((r) => r.map((b) => (b.slug === next.slug ? next : b))), "Band updated");
    }
    const slug = slugify(patch.name);
    if (rows.some((b) => b.slug === slug)) return say("A band with that name already exists");
    const next: Band = { ...patch, slug, history: [], hue: Math.floor(Math.random() * 360), related: [], addedAt: new Date().toISOString().slice(0, 10) };
    return commit(next, () => { setRows((r) => [next, ...r]); setPage(1); }, "Band added");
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
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search bands, countries, genres…" aria-label="Search bands" className={`${inputCls} max-w-sm`} />
        <span className="kicker">{shown.length} of {rows.length}</span>
        <button className="btn btn-primary ml-auto !py-2.5" onClick={() => setDraft(newDraft())}>+ Add band</button>
      </div>

      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg2"><tr className="kicker">
            <th className="p-3">Band</th><th className="p-3">Country</th><th className="p-3">Genres</th><th className="p-3">Formed</th><th className="p-3">Image</th><th className="p-3">Spotify</th><th className="p-3 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {visible.map((b) => (
              <tr key={b.slug} className="border-t border-line hover:bg-bg2/60">
                <td className="p-3 font-semibold">{b.name}</td>
                <td className="p-3 text-muted">{b.country}</td>
                <td className="p-3 text-muted">{b.genres.join(", ")}</td>
                <td className="p-3 text-muted">{b.formed}</td>
                <td className="p-3"><LinkBadge linked={!!b.imageUrl} /></td>
                <td className="p-3"><LinkBadge linked={!!b.spotifyArtistId} /></td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button className="kicker hover:text-ink" onClick={() => setDraft(toDraft(b))}>Edit</button>
                  <button className="kicker ml-4 hover:text-red-600" onClick={() => remove(b)}>Delete</button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted">No bands match.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={current} pages={pages} onChange={setPage} className="mt-6" />

      {draft && (
        <Modal title={draft.slug ? "Edit band" : "Add band"} onClose={() => setDraft(null)}>
          <Suggest id="countries" options={countries} />
          <Suggest id="cities" options={cities} />
          <Suggest id="member-roles" options={roles} />
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Name"><input required autoFocus className={inputCls} value={draft.name} onChange={set("name")} /></Field></div>
            <ImageField label="Band image" kind="bands" slug={draft.slug ?? slugify(draft.name)} value={draft.imageUrl} upload={uploadImage}
              onChange={(imageUrl) => setDraft((d) => d && { ...d, imageUrl })} />
            <Field label="Country"><input required list="countries" className={inputCls} value={draft.country} onChange={set("country")} /></Field>
            <Field label="City"><input list="cities" className={inputCls} value={draft.city} onChange={set("city")} /></Field>
            <Field label="Formed (year)"><input type="number" min={1900} max={2100} className={inputCls} value={draft.formed} onChange={set("formed")} /></Field>
            <div className="sm:col-span-2"><span className="kicker">Genres</span><div className="mt-1.5"><GenrePicker options={genres} value={draft.genres} onChange={(g) => setDraft((d) => d && { ...d, genres: g })} /></div></div>
            <div className="sm:col-span-2"><Field label="Tagline"><input className={inputCls} value={draft.tagline} onChange={set("tagline")} /></Field></div>
            <div className="sm:col-span-2"><Field label="Bio"><textarea rows={4} className={inputCls} value={draft.bio} onChange={set("bio")} /></Field></div>
            <Field label="Spotify artist" hint="Paste the Spotify link or the ID"><input className={inputCls} value={draft.spotifyArtistId} onChange={set("spotifyArtistId")} onBlur={fixId("spotifyArtistId", spotifyId)} /></Field>
            <Field label="MusicBrainz" hint="Paste the link or the ID"><input className={inputCls} value={draft.musicbrainzId} onChange={set("musicbrainzId")} onBlur={fixId("musicbrainzId", musicbrainzId)} /></Field>
            <MembersEditor value={draft.members} defaultYears={draft.formed ? `${draft.formed}–present` : ""} onChange={(members) => setDraft((d) => d && { ...d, members })} />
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
