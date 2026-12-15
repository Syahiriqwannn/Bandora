import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

/** Managed Better Auth (Neon Auth). Only usable when hasAuth is true; placeholders keep the build working without env. */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? "http://localhost:0/unconfigured",
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET ?? "x".repeat(32) },
});
