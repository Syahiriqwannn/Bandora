import Link from "next/link";
import { MobileNav } from "./MobileNav";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/bands", label: "Explore Bands" },
  { href: "/genres", label: "Genres" },
  { href: "/albums", label: "Albums" },
  { href: "/about", label: "About" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link href="/" className="display text-2xl tracking-wider">BAND<span className="text-accent">O</span>RA</Link>
        <nav aria-label="Primary" className="hidden lg:flex gap-8">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm uppercase tracking-[.14em] text-muted hover:text-ink transition-colors">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link href="/search" aria-label="Search" className="grid h-10 w-10 place-items-center text-muted hover:text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </Link>
          <Link href="/login" className="hidden sm:inline-flex items-center gap-2 px-3 h-10 text-sm uppercase tracking-[.14em] text-muted hover:text-ink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
            Log in
          </Link>
          <MobileNav items={NAV} />
        </div>
      </div>
    </header>
  );
}
