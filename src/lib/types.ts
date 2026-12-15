export type AlbumType = "Album" | "EP" | "Single" | "Live";

export interface Member {
  name: string;
  role: string;
  active: boolean;
  years: string;
}

export interface Band {
  slug: string;
  name: string;
  country: string;
  city: string;
  formed: number;
  genres: string[];
  tagline: string;
  bio: string;
  history: string[];
  hue: number; // drives generated artwork until real images are uploaded
  members: Member[];
  related?: string[];
  addedAt: string; // ISO date
  /** Spotify IDs. null until an admin links the real artist profile. */
  spotifyArtistId: string | null;
  musicbrainzId: string | null;
  imageUrl: string | null;
}

export interface Track {
  slug: string;
  number: number;
  title: string;
  durationSec: number;
  spotifyTrackId: string | null;
}

export interface Album {
  slug: string;
  bandSlug: string;
  title: string;
  year: number;
  releaseDate: string;
  type: AlbumType;
  genre: string;
  hue: number;
  label: string;
  tracks: Track[];
  addedAt: string;
  spotifyAlbumId: string | null;
  imageUrl: string | null;
}

export interface Genre {
  slug: string;
  name: string;
  blurb: string;
  hue: number;
}

export type SearchHit =
  | { kind: "band"; href: string; title: string; subtitle: string; hue: number }
  | { kind: "album"; href: string; title: string; subtitle: string; hue: number }
  | { kind: "song"; href: string; title: string; subtitle: string; hue: number }
  | { kind: "genre"; href: string; title: string; subtitle: string; hue: number };
