import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "./auth/server";
import { adminEmails, hasAuth } from "./config";

/** Returns the admin's email, or null if not signed in / not on the allowlist. */
export const currentAdmin = cache(async (): Promise<string | null> => {
  if (!hasAuth) return null;
  await connection(); // session depends on the request: never read it while prerendering
  const { data: session } = await auth.getSession();
  const email = session?.user?.email?.toLowerCase();
  return email && adminEmails.includes(email) ? email : null;
});

/**
 * Guard for admin pages and actions. Without Neon Auth configured it lets
 * everyone through (mock mode), since nothing can be persisted anyway.
 */
export async function requireAdmin(): Promise<string | null> {
  if (!hasAuth) return null;
  const email = await currentAdmin();
  if (!email) redirect("/admin/login");
  return email;
}
