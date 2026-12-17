"use client";
import Link from "next/link";
import { useDeferredValue, useRef, useState } from "react";
import type { SearchHit } from "@/lib/types";
import { Pager } from "./Pager";

const PAGE = 20;

const KINDS = ["all", "band", "album", "song", "genre"] as const;

export function SearchClient({ index }: { index: SearchHit[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("all");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const dq = useDeferredValue(q);
  const needle = dq.trim().toLowerCase();
  const pending = q !== dq;
  const hits = needle ? index.filter((h) => (kind === "all" || h.kind === kind) && `${h.title} ${h.subtitle}`.toLowerCase().includes(needle)) : [];
  const pages = Math.max(1, Math.ceil(hits.length / PAGE));
  const cur = Math.min(page, pages);
  const go = (p: number) => { setPage(p); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div ref={top} className="scroll-mt-24">
      <label className="block"><span className="sr-only">Search bands, albums, songs and genres</span>
        <input autoFocus type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search bands, albums, songs, genres…"
          className="display w-full border-b border-line bg-transparent py-4 text-2xl sm:text-3xl outline-none placeholder:text-muted/60 focus:border-accent" /></label>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        {KINDS.map((k) => <button key={k} onClick={() => { setKind(k); setPage(1); }} aria-pressed={kind === k} className={`rounded-full px-4 py-2 text-xs capitalize border ${kind === k ? "bg-ink text-bg border-ink" : "border-line text-muted hover:text-ink"}`}>{k === "all" ? "All" : k + "s"}</button>)}
      </div>
      <div className="mt-8" aria-live="polite">
        {!needle ? <p className="text-muted">Start typing to search the archive.</p>
          : pending ? <p className="text-muted" role="status">Searching…</p>
          : hits.length === 0 ? <div className="border border-dashed border-line py-16 text-center"><p className="display text-2xl">No results</p><p className="mt-2 text-muted">Nothing matched “{dq}”.</p></div>
          : <ul className="border-t border-line">{hits.slice((cur - 1) * PAGE, cur * PAGE).map((h) => (
              <li key={h.href + h.kind + h.title} className="border-b border-line">
                <Link href={h.href} className="group flex items-center gap-4 py-4 hover:bg-bg2 sm:px-2">
                  <span className="h-12 w-12 shrink-0 rounded-lg" style={{ background: `radial-gradient(circle at 30% 30%, hsl(${h.hue} 45% 86%), hsl(${(h.hue + 40) % 360} 40% 94%))` }} aria-hidden />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold group-hover:text-accent-hi">{h.title}</span><span className="block truncate text-sm text-muted">{h.subtitle}</span></span>
                  <span className="kicker">{h.kind}</span>
                </Link></li>))}</ul>}
        {needle && !pending && hits.length > PAGE && <Pager page={cur} pages={pages} onChange={go} className="mt-10" />}
      </div>
    </div>
  );
}
