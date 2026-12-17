/** Small pure helpers that save the admin from typing. Safe to use in the browser. */

/** Accepts a Spotify ID or any open.spotify.com / spotify: link and returns just the ID. */
export function spotifyId(input: string): string {
  const s = input.trim();
  const m = s.match(/(?:artist|album|track)[/:]([A-Za-z0-9]{10,})/);
  return m ? m[1] : s.replace(/[?#].*$/, "");
}

/** Accepts a MusicBrainz UUID or a musicbrainz.org URL. */
export function musicbrainzId(input: string): string {
  const s = input.trim();
  const m = s.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  return m ? m[0].toLowerCase() : s;
}

/** "345" -> "3:45", "3.45" -> "3:45", "3:5" -> "3:05". Anything else is returned unchanged. */
export function normalizeDuration(input: string): string {
  const s = input.trim();
  if (/^\d{3,4}$/.test(s)) return `${s.slice(0, -2)}:${s.slice(-2)}`;
  const m = s.match(/^(\d{1,3})[:.](\d{1,2})$/);
  return m ? `${m[1]}:${m[2].padStart(2, "0")}` : s;
}

/**
 * Turns pasted text into tracks. One track per line, e.g.
 *   "1. Intro 1:23", "Intro - 1:23", "Intro\t1:23", or just "Intro".
 */
export function parseTracklist(text: string): { title: string; duration: string }[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      let rest = line.replace(/^\(?\d{1,3}[.)\-:]?\s+/, "");
      let duration = "";
      const m = rest.match(/[\s\-–—|\t]*\(?(\d{1,3}[:.]\d{2})\)?\s*$/);
      if (m && m.index !== undefined && m.index > 0) {
        duration = normalizeDuration(m[1]);
        rest = rest.slice(0, m.index);
      }
      return { title: rest.replace(/[\s\-–—|]+$/, "").trim(), duration };
    })
    .filter((t) => t.title);
}

/** Clamps a page number into 1..pages. */
export const clampPage = (page: number, pages: number) => Math.min(Math.max(1, page), Math.max(1, pages));
