/** True when a Neon database is configured; otherwise the app serves the mock seed. */
export const hasDb = Boolean(process.env.DATABASE_URL);
/** True when Neon Auth is configured, so /admin can be protected and writes allowed. */
export const hasAuth = Boolean(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_COOKIE_SECRET);
/** Admin writes need both the database and auth, so only verified admins can write. */
export const canWrite = hasDb && hasAuth;

export const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
