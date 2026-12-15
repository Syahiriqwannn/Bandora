import "server-only";
import { Pool } from "pg";

const g = globalThis as unknown as { __pool?: Pool };

/** Shared pool over the pooled (PgBouncer) DATABASE_URL. Reused across hot reloads in dev. */
export function db(): Pool {
  return (g.__pool ??= new Pool({ connectionString: withVerifyFull(process.env.DATABASE_URL), max: 5 }));
}

/** pg treats sslmode=require as verify-full today and warns that this will change. Say what we mean. */
function withVerifyFull(url?: string) {
  return url?.replace(/sslmode=(require|prefer|verify-ca)/, "sslmode=verify-full");
}
