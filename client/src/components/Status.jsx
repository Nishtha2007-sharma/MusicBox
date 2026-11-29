// Small shared loading / empty / error pieces so every page handles these states the same way.
export function TrackSkeleton({ rows = 5 }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" />)}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

export function ErrorNote({ message }) {
  return <div className="alert" role="alert">{message}</div>;
}

// Shows a server message plus per-field validation errors ({ field: message }) when present.
export function FormError({ error }) {
  if (!error) return null;
  const details = Object.values(error.details || {});
  return (
    <div className="alert" role="alert">
      {error.message}
      {details.length > 0 && <ul>{details.map((d) => <li key={d}>{d}</li>)}</ul>}
    </div>
  );
}
