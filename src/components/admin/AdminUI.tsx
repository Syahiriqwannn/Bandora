"use client";
import { useState } from "react";
import { normalizeDuration, parseTracklist, spotifyId } from "@/lib/admin-input";
import type { ReactNode } from "react";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="kicker">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputCls = "w-full bg-bg border border-line px-3 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent-hi outline-none";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[90] grid place-items-center bg-black/30 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-line bg-card p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="display text-3xl">{title}</h2>
          <button onClick={onClose} className="kicker hover:text-ink" aria-label="Close">Close ✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function LinkBadge({ linked }: { linked: boolean }) {
  return (
    <span className={`inline-block border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-widest ${linked ? "border-emerald-600/40 text-emerald-700" : "border-line text-muted"}`}>
      {linked ? "Linked" : "Not linked"}
    </span>
  );
}

const miniBtn = "kicker px-2 py-1 hover:text-ink disabled:opacity-30 disabled:hover:text-muted";

/** Moves item i by delta within a list, returning a new list. */
function move<T>(list: T[], i: number, delta: number): T[] {
  const j = i + delta;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export type MemberDraft = { name: string; role: string; years: string; active: boolean };

export function MembersEditor({ value, onChange, defaultYears = "" }: { value: MemberDraft[]; onChange: (v: MemberDraft[]) => void; defaultYears?: string }) {
  const patch = (i: number, p: Partial<MemberDraft>) => onChange(value.map((m, k) => (k === i ? { ...m, ...p } : m)));
  return (
    <fieldset className="sm:col-span-2 border border-line p-4">
      <legend className="kicker px-2">Members ({value.length})</legend>
      <div className="grid gap-3">
        {value.map((m, i) => (
          <div key={i} className="grid grid-cols-2 items-center gap-2 border-b border-line pb-3 last:border-b-0 sm:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
            <input aria-label={`Member ${i + 1} name`} placeholder="Name" className={inputCls} value={m.name} onChange={(e) => patch(i, { name: e.target.value })} />
            <input aria-label={`Member ${i + 1} role`} list="member-roles" placeholder="Role (e.g. Guitar)" className={inputCls} value={m.role} onChange={(e) => patch(i, { role: e.target.value })} />
            <input aria-label={`Member ${i + 1} years`} placeholder="2014–present" className={inputCls} value={m.years} onChange={(e) => patch(i, { years: e.target.value })} />
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={m.active} onChange={(e) => patch(i, { active: e.target.checked })} />Active</label>
            <span className="flex justify-end">
              <button type="button" className={miniBtn} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
              <button type="button" className={miniBtn} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
              <button type="button" className={`${miniBtn} hover:!text-red-600`} onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove member">✕</button>
            </span>
          </div>
        ))}
        {value.length === 0 && <p className="text-sm text-muted">No members yet.</p>}
      </div>
      <button type="button" className="kicker mt-3 hover:text-ink" onClick={() => onChange([...value, { name: "", role: "", years: defaultYears, active: true }])}>+ Add member</button>
    </fieldset>
  );
}

/** `slug` is kept for existing tracks so their URLs don't change when a title is edited. */
export type TrackDraft = { slug?: string; title: string; duration: string; spotifyTrackId: string };

export function TracksEditor({ value, onChange }: { value: TrackDraft[]; onChange: (v: TrackDraft[]) => void }) {
  const [bulk, setBulk] = useState(false);
  const [text, setText] = useState("");
  const addBulk = () => {
    const added = parseTracklist(text).map((t) => ({ title: t.title, duration: t.duration, spotifyTrackId: "" }));
    onChange([...value.filter((t) => t.title.trim()), ...added]);
    setText(""); setBulk(false);
  };
  const patch = (i: number, p: Partial<TrackDraft>) => onChange(value.map((t, k) => (k === i ? { ...t, ...p } : t)));
  return (
    <fieldset className="sm:col-span-2 border border-line p-4">
      <legend className="kicker px-2">Tracks ({value.length})</legend>
      <div className="grid gap-3">
        {value.map((t, i) => (
          <div key={i} className="grid grid-cols-[2rem_1fr_5rem] items-center gap-2 border-b border-line pb-3 last:border-b-0 sm:grid-cols-[2rem_2fr_5rem_1.5fr_auto]">
            <span className="text-sm text-muted">{i + 1}</span>
            <input aria-label={`Track ${i + 1} title`} placeholder="Title" className={inputCls} value={t.title} onChange={(e) => patch(i, { title: e.target.value })} />
            <input aria-label={`Track ${i + 1} duration`} placeholder="3:45" inputMode="numeric" title="m:ss, or just digits like 345" className={inputCls} value={t.duration} onChange={(e) => patch(i, { duration: e.target.value })} onBlur={(e) => patch(i, { duration: normalizeDuration(e.target.value) })} />
            <input aria-label={`Track ${i + 1} Spotify ID`} placeholder="Spotify track ID" className={`${inputCls} col-span-2 sm:col-span-1`} value={t.spotifyTrackId} onChange={(e) => patch(i, { spotifyTrackId: e.target.value })} onBlur={(e) => patch(i, { spotifyTrackId: spotifyId(e.target.value) })} />
            <span className="flex justify-end">
              <button type="button" className={miniBtn} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
              <button type="button" className={miniBtn} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
              <button type="button" className={`${miniBtn} hover:!text-red-600`} onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove track">✕</button>
            </span>
          </div>
        ))}
        {value.length === 0 && <p className="text-sm text-muted">No tracks yet.</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <button type="button" className="kicker hover:text-ink" onClick={() => onChange([...value, { title: "", duration: "", spotifyTrackId: "" }])}>+ Add track</button>
        <button type="button" className="kicker hover:text-ink" aria-expanded={bulk} onClick={() => setBulk(!bulk)}>Paste tracklist</button>
      </div>
      {bulk && (
        <div className="mt-3 grid gap-2">
          <textarea rows={6} className={inputCls} value={text} onChange={(e) => setText(e.target.value)} aria-label="Paste tracklist"
            placeholder={"One track per line. Numbers and times are picked up:\n1. Intro 1:23\n2. Tyre Garage - 3:45\nSlow Rain"} />
          <div><button type="button" className="btn !px-4 !py-2" onClick={addBulk} disabled={!text.trim()}>Add tracks</button></div>
        </div>
      )}
    </fieldset>
  );
}

/** Parses "m:ss" or plain seconds. Returns 0 for empty or invalid input. */
export function parseDuration(s: string): number {
  const m = s.trim().match(/^(\d{1,3})(?::([0-5]\d))?$/);
  if (!m) return 0;
  return m[2] === undefined ? Number(m[1]) : Number(m[1]) * 60 + Number(m[2]);
}

/** Shrinks an image in the browser so uploads stay small: max 1600px on the long side, WebP. */
async function resizeImage(file: File, max = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.85));
  if (!blob) throw new Error("Could not process that image.");
  return blob;
}

/** Pick or drop an image; it is resized, uploaded straight away, and the URL is handed to onChange. */
export function ImageField({ label, value, onChange, kind, slug, upload }: {
  label: string; value: string; onChange: (url: string) => void; kind: "bands" | "albums"; slug: string;
  upload: (form: FormData) => Promise<{ ok: true; url: string } | { ok: false; error: string }>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Choose an image file.");
    if (!slug) return setError("Type the name first, then add the image.");
    setBusy(true); setError("");
    try {
      const form = new FormData();
      form.set("file", await resizeImage(file), "image.webp");
      form.set("kind", kind);
      form.set("slug", slug);
      const r = await upload(form);
      if (r.ok) onChange(r.url); else setError(r.error);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally { setBusy(false); }
  }

  return (
    <div className="sm:col-span-2">
      <span className="kicker">{label}</span>
      <div className="mt-1.5 flex items-center gap-4">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-card text-xs text-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : "No image"}
        </div>
        <div className="grid gap-2 text-sm">
          <label className="btn cursor-pointer !px-4 !py-2">
            {busy ? "Uploading…" : value ? "Replace image" : "Choose image"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {value && !busy && <button type="button" className="kicker text-left hover:text-red-600" onClick={() => onChange("")}>Remove image</button>}
          {error && <p role="alert" className="text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}

/** Genre chips: click to toggle. Genres already on the item but not in the list are still shown. */
export function GenrePicker({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const all = [...new Set([...options, ...value])];
  const toggle = (g: string) => onChange(value.includes(g) ? value.filter((x) => x !== g) : [...value, g]);
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Genres">
      {all.map((g) => (
        <button key={g} type="button" aria-pressed={value.includes(g)} onClick={() => toggle(g)}
          className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${value.includes(g) ? "border-ink bg-ink text-bg" : "border-line text-muted hover:text-ink"}`}>{g}</button>
      ))}
    </div>
  );
}

/** Shared <datalist> so text inputs suggest existing values (countries, cities, labels, roles). */
export function Suggest({ id, options }: { id: string; options: string[] }) {
  return <datalist id={id}>{[...new Set(options.filter(Boolean))].sort().map((o) => <option key={o} value={o} />)}</datalist>;
}
