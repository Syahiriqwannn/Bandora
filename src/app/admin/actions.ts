"use server";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { canWrite } from "@/lib/config";
import { db } from "@/lib/db/pool";
import { albumToRow, bandToRow, genreToRow } from "@/lib/mappers";
import { albums as seedAlbums, bands as seedBands, genres as seedGenres } from "@/data/seed";
import type { Album, Band } from "@/lib/types";

export type Result = { ok: true } | { ok: false; error: string };

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const TYPES = ["Album", "EP", "Single", "Live"];

async function guard(): Promise<Result | null> {
  await requireAdmin();
  if (!canWrite) return { ok: false, error: "Neon is not fully configured for writes (DATABASE_URL, NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET)." };
  return null;
}

function refresh() { updateTag("catalog"); }

type Row = Record<string, unknown>;
const JSON_COLS = new Set(["members", "tracks"]);

/** Builds an `insert ... on conflict (slug) do update`. Column names come from our own mappers, never user input. */
function upsertSql(table: string, row: Row) {
  const cols = Object.keys(row);
  const values = cols.map((c) => (JSON_COLS.has(c) ? JSON.stringify(row[c]) : row[c]));
  const ph = cols.map((c, i) => `$${i + 1}${JSON_COLS.has(c) ? "::jsonb" : ""}`);
  const set = cols.filter((c) => c !== "slug").map((c) => `${c} = excluded.${c}`).join(", ");
  return { text: `insert into ${table} (${cols.join(", ")}) values (${ph.join(", ")}) on conflict (slug) do update set ${set}`, values };
}

async function run(fn: () => Promise<unknown>): Promise<Result> {
  try { await fn(); refresh(); return { ok: true }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : "Database error." }; }
}

export async function upsertBand(band: Band): Promise<Result> {
  const blocked = await guard(); if (blocked) return blocked;
  if (!SLUG.test(band.slug) || !band.name?.trim()) return { ok: false, error: "A band needs a name and a valid slug." };
  const q = upsertSql("bands", bandToRow(band));
  return run(() => db().query(q.text, q.values));
}

export async function deleteBand(slug: string): Promise<Result> {
  const blocked = await guard(); if (blocked) return blocked;
  return run(() => db().query("delete from bands where slug = $1", [slug]));
}

export async function upsertAlbum(album: Album): Promise<Result> {
  const blocked = await guard(); if (blocked) return blocked;
  if (!SLUG.test(album.slug) || !album.title?.trim()) return { ok: false, error: "An album needs a title and a valid slug." };
  if (!TYPES.includes(album.type)) return { ok: false, error: "Invalid album type." };
  const q = upsertSql("albums", albumToRow(album));
  return run(() => db().query(q.text, q.values));
}

export async function deleteAlbum(slug: string): Promise<Result> {
  const blocked = await guard(); if (blocked) return blocked;
  return run(() => db().query("delete from albums where slug = $1", [slug]));
}

/** Copies the fictional demo catalogue into Neon in one transaction. Safe to re-run (upsert). */
export async function importDemoData(): Promise<Result> {
  const blocked = await guard(); if (blocked) return blocked;
  return run(async () => {
    const client = await db().connect();
    try {
      await client.query("begin");
      for (const g of seedGenres) { const q = upsertSql("genres", genreToRow(g)); await client.query(q.text, q.values); }
      for (const b of seedBands) { const q = upsertSql("bands", bandToRow(b)); await client.query(q.text, q.values); }
      for (const a of seedAlbums) { const q = upsertSql("albums", albumToRow(a)); await client.query(q.text, q.values); }
      await client.query("commit");
    } catch (e) { await client.query("rollback"); throw e; }
    finally { client.release(); }
  });
}
