import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { Empty, ErrorNote, TrackSkeleton } from '../components/Status.jsx';
import TrackRow from '../components/TrackRow.jsx';
import { GENRES, MOODS } from '../config.js';
import { cap, plural } from '../utils.js';

const buildQuery = ({ q, mood, genre, page }) => {
  const p = new URLSearchParams({ limit: '20', page: String(page) });
  if (q) p.set('q', q);
  if (mood) p.set('mood', mood);
  if (genre) p.set('genre', genre);
  return `/tracks?${p}`;
};

export default function Search() {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [mood, setMood] = useState('');
  const [genre, setGenre] = useState('');
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    setError('');
    api(buildQuery({ q: debounced, mood, genre, page: 1 }))
      .then((d) => { if (stale) return; setItems(d.tracks); setMeta({ page: 1, pages: d.pages, total: d.total }); })
      .catch((e) => !stale && setError(e.message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [debounced, mood, genre]);

  const loadMore = async () => {
    setMore(true);
    try {
      const page = meta.page + 1;
      const d = await api(buildQuery({ q: debounced, mood, genre, page }));
      setItems((prev) => [...prev, ...d.tracks]);
      setMeta({ page, pages: d.pages, total: d.total });
    } catch (e) {
      setError(e.message);
    } finally {
      setMore(false);
    }
  };

  const clear = () => { setQ(''); setMood(''); setGenre(''); };
  const filtered = q || mood || genre;

  return (
    <>
      <div className="page-head">
        <h1>Search</h1>
        <p>Find a song by title, artist or album, then narrow it by mood or genre.</p>
      </div>

      <div className="field">
        <label htmlFor="q" className="sr-only">Search tracks</label>
        <input id="q" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tracks, artists, albums" autoFocus />
      </div>

      <div className="chips" role="group" aria-label="Filter by mood" style={{ marginBottom: 'var(--s3)' }}>
        {MOODS.map((m) => (
          <button key={m} className={`chip ${mood === m ? 'active' : ''}`} style={{ '--c': `var(--mood-${m})` }} aria-pressed={mood === m} onClick={() => setMood(mood === m ? '' : m)}>
            <span className="dot" />{cap(m)}
          </button>
        ))}
      </div>

      <div className="field" style={{ maxWidth: 240 }}>
        <label htmlFor="genre">Genre</label>
        <select id="genre" className="input" value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">All genres</option>
          {GENRES.map((g) => <option key={g} value={g}>{cap(g)}</option>)}
        </select>
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <TrackSkeleton />}
      {!loading && !error && items.length === 0 && (
        <Empty title="No tracks match">
          Try a shorter search or remove a filter.{' '}
          {filtered && <button className="btn btn-ghost btn-sm" onClick={clear} style={{ marginTop: 12 }}>Clear search</button>}
        </Empty>
      )}
      {!loading && items.length > 0 && (
        <>
          <p className="dim" style={{ marginBottom: 'var(--s2)' }}>{plural(meta.total, 'track')}</p>
          <div className="tracks">
            {items.map((t, i) => <TrackRow key={t._id} track={t} list={items} index={i} />)}
          </div>
          {meta.page < meta.pages && (
            <div className="row-actions">
              <button className="btn btn-ghost" onClick={loadMore} disabled={more}>{more ? 'Loading…' : 'Show more'}</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
