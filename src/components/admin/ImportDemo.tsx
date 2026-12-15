"use client";
import { useState, useTransition } from "react";
import { importDemoData } from "@/app/admin/actions";

export function ImportDemo() {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="mt-12 border border-line p-5">
      <h2 className="kicker mb-2">Demo data</h2>
      <p className="text-sm text-muted">Copy the fictional demo bands, albums and genres into Neon. Safe to re-run; existing rows with the same slug are overwritten.</p>
      <button className="btn mt-4 !py-2.5" disabled={pending}
        onClick={() => start(async () => { const r = await importDemoData(); setMsg(r.ok ? "Imported." : r.error); })}>
        {pending ? "Importing…" : "Import demo data"}
      </button>
      {msg && <p role="status" className="mt-3 text-sm">{msg}</p>}
    </div>
  );
}
