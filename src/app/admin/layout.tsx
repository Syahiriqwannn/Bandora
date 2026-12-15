import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { currentAdmin } from "@/lib/admin-auth";
import { canWrite, hasAuth } from "@/lib/config";
import { SignOutButton } from "@/components/admin/SignOutButton";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/bands", label: "Bands" },
  { href: "/admin/albums", label: "Albums" },
];

/** Reads the session, so it streams in behind a Suspense boundary. */
async function AdminNav() {
  const email = await currentAdmin();
  return (
    <>
      {(email || !hasAuth) && links.map((l) => <Link key={l.href} href={l.href} className="kicker hover:text-ink">{l.label}</Link>)}
      {email && (
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-xs text-muted sm:inline">{email}</span>
          <SignOutButton />
        </div>
      )}
    </>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="wrap pt-10 pb-16">
      <p className="kicker !text-accent-hi mb-3">Admin</p>
      <nav aria-label="Admin" className="flex items-center gap-6 border-b border-line pb-3 min-h-8">
        <Suspense><AdminNav /></Suspense>
      </nav>
      {!canWrite && (
        <p className="mt-4 border-l-2 border-accent pl-4 text-sm text-muted">
          Demo mode: Neon isn&apos;t fully configured, so edits work on this page only and reset on refresh. See .env.example.
        </p>
      )}
      <div className="mt-8"><Suspense fallback={<p className="text-muted">Loading…</p>}>{children}</Suspense></div>
    </div>
  );
}
