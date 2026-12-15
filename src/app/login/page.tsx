import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="wrap pt-14 max-w-2xl mx-0 sm:mx-auto">
      <p className="kicker !text-accent-hi mb-3">Accounts</p>
      <h1 className="display text-6xl sm:text-7xl">Log in</h1>
      <p className="mt-6 text-lg text-muted">Accounts aren&apos;t connected yet. Registration, favourites, collections and band suggestions will be enabled once Neon Auth is wired up for visitors. No sign-in form is shown, because it wouldn&apos;t do anything.</p>
      <Link href="/bands" className="btn mt-8">Keep exploring</Link>
    </div>
  );
}
