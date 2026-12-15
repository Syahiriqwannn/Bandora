import Link from "next/link";
import type { Metadata } from "next";
import { DATA_SOURCE } from "@/services/catalog";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap pt-14 max-w-4xl mx-0 sm:mx-auto">
      <p className="kicker !text-accent-hi mb-3">About</p>
      <h1 className="display text-6xl sm:text-8xl">A World of Bands. One Music Archive.</h1>
      <div className="mt-10 space-y-6 text-lg leading-relaxed">
        <p>BANDORA is a global music encyclopedia for people who read the liner notes: band histories, line-ups, discographies and songs, in one consistent archive.</p>
        <p>Music plays through Spotify. BANDORA links to and embeds official Spotify pages, and enriches records with open metadata from MusicBrainz. Lyrics are shown only when supplied by a licensed source.</p>
        <p className="border-l-2 border-accent pl-5 text-muted">Build status: this version runs on <strong className="text-ink">{DATA_SOURCE}</strong> demo data. All bands are fictional. Accounts, the admin panel and live Spotify/MusicBrainz sync arrive in later phases.</p>
      </div>
      <Link href="/bands" className="btn btn-primary mt-10">Explore Bands</Link>
    </div>
  );
}
