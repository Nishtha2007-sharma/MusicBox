const HEART = 'M12 20.5s-7.5-4.6-9-9.2C2 8 3.8 5 7 5c1.9 0 3.5 1 5 3 1.5-2 3.1-3 5-3 3.2 0 5 3 4 6.3-1.5 4.6-9 9.2-9 9.2z';

// f: filled glyph, otherwise stroked
const PATHS = {
  play: { d: 'M8 5v14l11-7z', f: true },
  pause: { d: 'M7 5h4v14H7zM13 5h4v14h-4z', f: true },
  next: { d: 'M6 5l10 7-10 7zM17 5h2v14h-2z', f: true },
  prev: { d: 'M18 5L8 12l10 7zM5 5h2v14H5z', f: true },
  heartFill: { d: HEART, f: true },
  heart: { d: HEART },
  plus: { d: 'M12 5v14M5 12h14' },
  trash: { d: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13' },
  edit: { d: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4' },
  search: { d: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4.5-4.5' },
  volume: { d: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6' },
  home: { d: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z' },
  library: { d: 'M5 4v16M10 4v16M15 5l4 15' },
  clock: { d: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2' },
  logout: { d: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9' },
  shield: { d: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
  music: { d: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z' },
};

export default function Icon({ name, size = 20, ...rest }) {
  const p = PATHS[name];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill={p.f ? 'currentColor' : 'none'}
      stroke={p.f ? 'none' : 'currentColor'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <path d={p.d} />
    </svg>
  );
}
