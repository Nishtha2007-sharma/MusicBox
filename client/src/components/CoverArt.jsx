// Generated artwork: a gradient from the track's mood colour, shifted by a hash of its title.
// (No image files needed, so there are no copyright problems.)
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export default function CoverArt({ track, size = 48 }) {
  if (track.coverUrl) {
    return (
      <span className="cover" style={{ width: size, height: size }}>
        <img src={track.coverUrl} alt="" loading="lazy" />
      </span>
    );
  }
  const h = hash(`${track.title}${track.artist}`);
  const colour = `var(--mood-${track.mood})`;
  const background = `radial-gradient(circle at ${20 + (h % 60)}% ${20 + ((h >> 3) % 60)}%, color-mix(in srgb, ${colour} 55%, white) 0%, transparent 55%), linear-gradient(${h % 360}deg, ${colour}, color-mix(in srgb, ${colour} 40%, #15111a))`;
  return (
    <span className="cover" style={{ width: size, height: size, background, fontSize: size * 0.4 }} aria-hidden="true">
      {track.title.charAt(0)}
    </span>
  );
}
