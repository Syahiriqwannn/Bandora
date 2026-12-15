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
