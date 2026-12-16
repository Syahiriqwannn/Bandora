import Link from "next/link";
import { NAV } from "./Header";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line bg-bg2">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-[.2em]">BAND<span className="text-accent">O</span>RA</p>
          <p className="mt-4 max-w-sm text-muted">A World of Bands. One Music Archive. An independent encyclopedia for people who read the liner notes.</p>
        </div>
        <nav aria-label="Footer">
          <p className="kicker mb-4">Navigate</p>
          <ul className="space-y-2">{NAV.map((n) => <li key={n.href}><Link href={n.href} className="text-muted hover:text-ink">{n.label}</Link></li>)}
            <li><Link href="/search" className="text-muted hover:text-ink">Search</Link></li></ul>
        </nav>
        <div>
          <p className="kicker mb-4">Follow</p>
          {/* Placeholder handles: replace with real profile URLs once accounts exist. */}
          <p className="text-sm text-muted">Official BANDORA social profiles will be linked here once they are created.</p>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="wrap py-6 text-xs text-muted">© 2026 BANDORA. Band names and data in this build are fictional demo content.</p>
      </div>
    </footer>
  );
}
