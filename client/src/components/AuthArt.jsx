import { MOODS } from '../config.js';

// Decorative side panel for login and register: the six moods, each in its own colour.
export default function AuthArt() {
  return (
    <div className="auth-art" aria-hidden="true">
      {MOODS.map((m) => <span key={m} style={{ '--c': `var(--mood-${m})` }}>{m}</span>)}
    </div>
  );
}
