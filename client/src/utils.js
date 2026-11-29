import { useEffect } from 'react';

export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

export const fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The whole interface is tinted by one --accent colour. Setting it to a mood recolours the page.
export const setAccent = (mood) => {
  if (mood) document.documentElement.style.setProperty('--accent', `var(--mood-${mood})`);
};
export function useAccent(mood) {
  useEffect(() => setAccent(mood), [mood]);
}
