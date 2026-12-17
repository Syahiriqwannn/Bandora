"use client";

/** Numbered pagination with prev/next and ellipses. Renders nothing for a single page. */
export function Pager({ page, pages, onChange, className = "" }: { page: number; pages: number; onChange: (p: number) => void; className?: string }) {
  if (pages <= 1) return null;
  const nums = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...nums].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const items: (number | "gap-l" | "gap-r")[] = [];
  list.forEach((n, i) => {
    if (i > 0 && n - list[i - 1] > 1) items.push(i === 1 ? "gap-l" : "gap-r");
    items.push(n);
  });
  const btn = "grid h-9 min-w-9 place-items-center rounded-full px-3 text-sm transition-colors";
  return (
    <nav aria-label="Pagination" className={`flex flex-wrap items-center justify-center gap-1 ${className}`}>
      <button type="button" className={`${btn} text-muted hover:text-ink disabled:opacity-30 disabled:hover:text-muted`} disabled={page <= 1} onClick={() => onChange(page - 1)}>← Prev</button>
      {items.map((n) =>
        typeof n === "string"
          ? <span key={n} className="px-1 text-muted" aria-hidden>…</span>
          : <button key={n} type="button" onClick={() => onChange(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}
              className={`${btn} ${n === page ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}>{n}</button>,
      )}
      <button type="button" className={`${btn} text-muted hover:text-ink disabled:opacity-30 disabled:hover:text-muted`} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next →</button>
    </nav>
  );
}
