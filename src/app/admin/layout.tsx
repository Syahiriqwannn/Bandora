import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { currentAdmin } from "@/lib/admin-auth";
import { canWrite, hasAuth } from "@/lib/config";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { AdminSkeleton } from "@/components/Skeletons";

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
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:bg-accent focus:px-4 focus:py-2">Skip to content</a>
      <header className="border-b border-line bg-bg2">
        <div className="wrap flex h-14 items-center justify-between">
          <Link href="/admin" className="display text-2xl">Bandora <span className="text-accent-hi">Admin</span></Link>
          <Link href="/" target="_blank" rel="noopener" className="kicker hover:text-ink">View site ↗</Link>
        </div>
      </header>
      <main id="main" className="wrap flex-1 pt-8 pb-16">
        <nav aria-label="Admin" className="flex min-h-8 items-center gap-6 border-b border-line pb-3">
          <Suspense><AdminNav /></Suspense>
        </nav>
        {!canWrite && (
          <p className="mt-4 border-l-2 border-accent pl-4 text-sm text-muted">
            Demo mode: Neon isn&apos;t fully configured, so edits work on this page only and reset on refresh. See .env.example.
          </p>
        )}
        <div className="mt-8"><Suspense fallback={<AdminSkeleton />}>{children}</Suspense></div>
      </main>
    </>
  );
}
