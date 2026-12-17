"use client";
import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Band } from "@/lib/types";
import { BandCard, BandRow } from "./Cards";
import { Pager } from "./Pager";

const PAGE = 12;
const field = "w-full rounded-lg bg-bg border border-line px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent";

export function ExploreClient({ bands, genres, countries }: { bands: Band[]; genres: string[]; countries: string[] }) {
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState(params.get("genre") ?? "");
  const [country, setCountry] = useState("");
  const [era, setEra] = useState("");
  const [sort, setSort] = useState("az");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const [from, to] = era ? era.split("-").map(Number) : [0, 9999];
    const out = bands.filter((b) =>
      (!needle || b.name.toLowerCase().includes(needle)) &&
      (!genre || b.genres.includes(genre)) && (!country || b.country === country) &&
      b.formed >= from && b.formed <= to);
    out.sort((a, b) => sort === "za" ? b.name.localeCompare(a.name) : sort === "old" ? a.formed - b.formed : sort === "new" ? b.formed - a.formed : a.name.localeCompare(b.name));
    return out;
  }, [bands, q, genre, country, era, sort]);

  const dirty = q || genre || country || era;
  const reset = () => { setQ(""); setGenre(""); setCountry(""); setEra(""); setPage(1); };
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const go = (p: number) => { setPage(p); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const visible = results.slice((Math.min(page, pages) - 1) * PAGE, Math.min(page, pages) * PAGE);
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };

  return (
    <div ref={top} className="scroll-mt-24">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 border-y border-line py-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <label className="sm:col-span-2 lg:col-span-1"><span className="sr-only">Search bands by name</span>
          <input type="search" value={q} onChange={(e) => on(setQ)(e.target.value)} placeholder="Search bands by name…" className={field} /></label>
        <label><span className="sr-only">Genre</span><select value={genre} onChange={(e) => on(setGenre)(e.target.value)} className={field}><option value="">All genres</option>{genres.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label><span className="sr-only">Country</span><select value={country} onChange={(e) => on(setCountry)(e.target.value)} className={field}><option value="">All countries</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label><span className="sr-only">Formation year</span><select value={era} onChange={(e) => on(setEra)(e.target.value)} className={field}>
          <option value="">Any year formed</option><option value="2020-9999">2020 onwards</option><option value="2015-2019">2015–2019</option><option value="2010-2014">2010–2014</option><option value="2000-2009">2000–2009</option><option value="0-1999">Before 2000</option></select></label>
        <label><span className="sr-only">Sort</span><select value={sort} onChange={(e) => setSort(e.target.value)} className={field}>
          <option value="az">Name A–Z</option><option value="za">Name Z–A</option><option value="old">Oldest first</option><option value="new">Newest first</option></select></label>
      </form>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-sm text-muted" aria-live="polite">{results.length} {results.length === 1 ? "band" : "bands"}{dirty && <> · <button onClick={reset} className="underline hover:text-ink">Clear filters</button></>}</p>
        <div className="flex overflow-hidden rounded-full border border-line" role="group" aria-label="View">
          {(["grid", "list"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`px-4 py-2 text-xs capitalize ${view === v ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}>{v}</button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-16 border border-dashed border-line py-20 text-center">
          <p className="display text-2xl">No bands found</p>
          <p className="mt-2 text-muted">Nothing matches those filters yet.</p>
          <button onClick={reset} className="btn mt-6">Clear filters</button>
        </div>
      ) : view === "grid" ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{visible.map((b) => <BandCard key={b.slug} band={b} />)}</div>
      ) : (
        <div className="mt-6 border-t border-line">{visible.map((b) => <BandRow key={b.slug} band={b} />)}</div>
      )}

      <Pager page={Math.min(page, pages)} pages={pages} onChange={go} className="mt-12" />
    </div>
  );
}
