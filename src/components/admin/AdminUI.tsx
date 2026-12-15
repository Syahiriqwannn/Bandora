"use client";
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
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4" onClick={onClose}>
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
    <span className={`inline-block border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-widest ${linked ? "border-emerald-500/50 text-emerald-400" : "border-line text-muted"}`}>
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

export function MembersEditor({ value, onChange }: { value: MemberDraft[]; onChange: (v: MemberDraft[]) => void }) {
  const patch = (i: number, p: Partial<MemberDraft>) => onChange(value.map((m, k) => (k === i ? { ...m, ...p } : m)));
  return (
    <fieldset className="sm:col-span-2 border border-line p-4">
      <legend className="kicker px-2">Members ({value.length})</legend>
      <div className="grid gap-3">
        {value.map((m, i) => (
          <div key={i} className="grid grid-cols-2 items-center gap-2 border-b border-line pb-3 last:border-b-0 sm:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
            <input aria-label={`Member ${i + 1} name`} placeholder="Name" className={inputCls} value={m.name} onChange={(e) => patch(i, { name: e.target.value })} />
            <input aria-label={`Member ${i + 1} role`} placeholder="Role (e.g. Guitar)" className={inputCls} value={m.role} onChange={(e) => patch(i, { role: e.target.value })} />
            <input aria-label={`Member ${i + 1} years`} placeholder="2014–present" className={inputCls} value={m.years} onChange={(e) => patch(i, { years: e.target.value })} />
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={m.active} onChange={(e) => patch(i, { active: e.target.checked })} />Active</label>
            <span className="flex justify-end">
              <button type="button" className={miniBtn} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
              <button type="button" className={miniBtn} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
              <button type="button" className={`${miniBtn} hover:!text-accent-hi`} onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove member">✕</button>
            </span>
          </div>
        ))}
        {value.length === 0 && <p className="text-sm text-muted">No members yet.</p>}
      </div>
      <button type="button" className="kicker mt-3 hover:text-ink" onClick={() => onChange([...value, { name: "", role: "", years: "", active: true }])}>+ Add member</button>
    </fieldset>
  );
}

/** `slug` is kept for existing tracks so their URLs don't change when a title is edited. */
export type TrackDraft = { slug?: string; title: string; duration: string; spotifyTrackId: string };

export function TracksEditor({ value, onChange }: { value: TrackDraft[]; onChange: (v: TrackDraft[]) => void }) {
  const patch = (i: number, p: Partial<TrackDraft>) => onChange(value.map((t, k) => (k === i ? { ...t, ...p } : t)));
  return (
    <fieldset className="sm:col-span-2 border border-line p-4">
      <legend className="kicker px-2">Tracks ({value.length})</legend>
      <div className="grid gap-3">
        {value.map((t, i) => (
          <div key={i} className="grid grid-cols-[2rem_1fr_5rem] items-center gap-2 border-b border-line pb-3 last:border-b-0 sm:grid-cols-[2rem_2fr_5rem_1.5fr_auto]">
            <span className="text-sm text-muted">{i + 1}</span>
            <input aria-label={`Track ${i + 1} title`} placeholder="Title" className={inputCls} value={t.title} onChange={(e) => patch(i, { title: e.target.value })} />
            <input aria-label={`Track ${i + 1} duration`} placeholder="3:45" inputMode="numeric" pattern="\d{1,3}(:[0-5]\d)?" title="m:ss or seconds" className={inputCls} value={t.duration} onChange={(e) => patch(i, { duration: e.target.value })} />
            <input aria-label={`Track ${i + 1} Spotify ID`} placeholder="Spotify track ID" className={`${inputCls} col-span-2 sm:col-span-1`} value={t.spotifyTrackId} onChange={(e) => patch(i, { spotifyTrackId: e.target.value })} />
            <span className="flex justify-end">
              <button type="button" className={miniBtn} disabled={i === 0} onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
              <button type="button" className={miniBtn} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
              <button type="button" className={`${miniBtn} hover:!text-accent-hi`} onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove track">✕</button>
            </span>
          </div>
        ))}
        {value.length === 0 && <p className="text-sm text-muted">No tracks yet.</p>}
      </div>
      <button type="button" className="kicker mt-3 hover:text-ink" onClick={() => onChange([...value, { title: "", duration: "", spotifyTrackId: "" }])}>+ Add track</button>
    </fieldset>
  );
}

/** Parses "m:ss" or plain seconds. Returns 0 for empty or invalid input. */
export function parseDuration(s: string): number {
  const m = s.trim().match(/^(\d{1,3})(?::([0-5]\d))?$/);
  if (!m) return 0;
  return m[2] === undefined ? Number(m[1]) : Number(m[1]) * 60 + Number(m[2]);
}
