import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Icon from '../../components/Icon.jsx';
import { Empty, ErrorNote, TrackSkeleton } from '../../components/Status.jsx';
import { cap } from '../../utils.js';

export default function AdminTracks() {
  const [tracks, setTracks] = useState(null);
  const [stats, setStats] = useState(null);
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    api('/admin/stats').then((d) => setStats(d.stats)).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let stale = false;
    const params = new URLSearchParams({ limit: '100', sort: 'title' });
    if (debounced) params.set('q', debounced);
    api(`/tracks?${params}`).then((d) => !stale && setTracks(d.tracks)).catch((e) => !stale && setError(e.message));
    return () => { stale = true; };
  }, [debounced]);

  const remove = async (track) => {
    if (!window.confirm(`Delete “${track.title}”? It will also leave every playlist, like and history entry.`)) return;
    try {
      await api(`/tracks/${track._id}`, { method: 'DELETE' });
      setTracks((prev) => prev.filter((t) => t._id !== track._id));
      setStats((s) => (s ? { ...s, tracks: s.tracks - 1 } : s));
    } catch (e) { setError(e.message); }
  };

  return (
    <>
      <div className="page-head">
        <h1>Manage tracks</h1>
        <p>Add songs to the catalogue and tag each one with a mood and genre.</p>
        <div className="row-actions">
          <Link className="btn btn-primary" to="/admin/tracks/new"><Icon name="plus" /> Add a track</Link>
        </div>
      </div>

      {stats && (
        <div className="stats">
          <div className="stat"><strong>{stats.tracks}</strong><span>tracks</span></div>
          <div className="stat"><strong>{stats.users}</strong><span>users</span></div>
          <div className="stat"><strong>{stats.playlists}</strong><span>playlists</span></div>
          <div className="stat"><strong>{stats.playsThisWeek}</strong><span>plays this week</span></div>
        </div>
      )}

      <div className="field" style={{ maxWidth: 360 }}>
        <label htmlFor="aq" className="sr-only">Filter tracks</label>
        <input id="aq" className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title, artist or album" />
      </div>

      {error && <ErrorNote message={error} />}
      {!tracks && !error && <TrackSkeleton />}
      {tracks && tracks.length === 0 && <Empty title="No tracks found">Add one with the button above.</Empty>}
      {tracks && tracks.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Title</th><th>Artist</th><th>Genre</th><th>Mood</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {tracks.map((t) => (
                <tr key={t._id}>
                  <td>{t.title}</td>
                  <td className="dim">{t.artist}</td>
                  <td>{cap(t.genre)}</td>
                  <td><span className="tag" style={{ '--c': `var(--mood-${t.mood})` }}>{t.mood}</span></td>
                  <td className="actions">
                    <Link className="icon-btn" to={`/admin/tracks/${t._id}/edit`} aria-label={`Edit ${t.title}`}><Icon name="edit" /></Link>
                    <button className="icon-btn" onClick={() => remove(t)} aria-label={`Delete ${t.title}`}><Icon name="trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
