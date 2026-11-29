// Playlist artwork: colour of the first track's mood, or a neutral surface when empty.
export default function PlaylistCover({ playlist, size }) {
  const first = playlist.tracks?.[0];
  const colour = first ? `var(--mood-${first.mood})` : null;
  const background = colour
    ? `linear-gradient(145deg, color-mix(in srgb, ${colour} 70%, white), ${colour} 55%, color-mix(in srgb, ${colour} 45%, #15111a))`
    : 'var(--surface-2)';
  return (
    <span className="cover" style={{ background, color: colour ? 'var(--on-accent)' : 'var(--text-faint)', ...(size ? { width: size, height: size } : {}) }} aria-hidden="true">
      {playlist.name.charAt(0).toUpperCase()}
    </span>
  );
}
