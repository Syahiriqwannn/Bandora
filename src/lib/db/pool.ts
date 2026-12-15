import "server-only";
import { Pool } from "pg";

const g = globalThis as unknown as { __pool?: Pool };

/** Shared pool over the pooled (PgBouncer) DATABASE_URL. Reused across hot reloads in dev. */
export function db(): Pool {
  return (g.__pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));
}
