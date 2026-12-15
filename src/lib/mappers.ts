import type { Album, Band, Genre } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const bandFromRow = (r: any): Band => ({
  slug: r.slug, name: r.name, country: r.country, city: r.city, formed: r.formed, genres: r.genres,
  tagline: r.tagline, bio: r.bio, history: r.history, hue: r.hue, members: r.members, related: r.related,
  addedAt: r.added_at, spotifyArtistId: r.spotify_artist_id, musicbrainzId: r.musicbrainz_id, imageUrl: r.image_url,
});
export const bandToRow = (b: Band) => ({
  slug: b.slug, name: b.name, country: b.country, city: b.city, formed: b.formed, genres: b.genres,
  tagline: b.tagline, bio: b.bio, history: b.history, hue: b.hue, members: b.members, related: b.related ?? [],
  added_at: b.addedAt, spotify_artist_id: b.spotifyArtistId, musicbrainz_id: b.musicbrainzId, image_url: b.imageUrl,
});
export const albumFromRow = (r: any): Album => ({
  slug: r.slug, bandSlug: r.band_slug, title: r.title, year: r.year, releaseDate: r.release_date, type: r.type,
  genre: r.genre, hue: r.hue, label: r.label, tracks: r.tracks, addedAt: r.added_at,
  spotifyAlbumId: r.spotify_album_id, imageUrl: r.image_url,
});
export const albumToRow = (a: Album) => ({
  slug: a.slug, band_slug: a.bandSlug, title: a.title, year: a.year, release_date: a.releaseDate, type: a.type,
  genre: a.genre, hue: a.hue, label: a.label, tracks: a.tracks, added_at: a.addedAt,
  spotify_album_id: a.spotifyAlbumId, image_url: a.imageUrl,
});
export const genreToRow = (g: Genre) => ({ slug: g.slug, name: g.name, blurb: g.blurb, hue: g.hue });
export const genreFromRow = (r: any): Genre => ({ slug: r.slug, name: r.name, blurb: r.blurb, hue: r.hue });
