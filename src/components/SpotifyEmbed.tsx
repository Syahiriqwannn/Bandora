/**
 * Renders an official Spotify embed when an ID is linked. Otherwise it says
 * so plainly — no fake player. IDs are public identifiers, not secrets.
 */
export function SpotifyEmbed({ type, id, title }: { type: "artist" | "album" | "track"; id: string | null; title: string }) {
  if (!id) {
    return (
      <div className="border border-dashed border-line p-6 text-sm text-muted">
        <p className="text-ink font-semibold">Spotify link not added yet</p>
        <p className="mt-1">An admin can attach the official Spotify {type} for {title}. It will appear here as a playable embed.</p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <iframe title={`Spotify player: ${title}`} src={`https://open.spotify.com/embed/${type}/${id}?theme=0`} width="100%" height={type === "track" ? 152 : 380}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" className="border-0" />
      <a href={`https://open.spotify.com/${type}/${id}`} target="_blank" rel="noopener noreferrer" className="text-sm underline text-muted hover:text-ink">Open in Spotify ↗</a>
    </div>
  );
}
