import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import PlaylistCover from '../components/PlaylistCover.jsx';
import { Empty, ErrorNote, FormError, TrackSkeleton } from '../components/Status.jsx';
import TrackRow from '../components/TrackRow.jsx';
import { plural } from '../utils.js';

export default function Library() {
  const [tab, setTab] = useState('playlists');
  const [playlists, setPlaylists] = useState(null);
  const [likes, setLikes] = useState(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [formError, setFormError] = useState(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    Promise.all([api('/playlists'), api('/users/likes')])
      .then(([p, l]) => { setPlaylists(p.playlists); setLikes(l.tracks); })
      .catch((e) => setError(e.message));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setFormError(null);
    setCreating(true);
    try {
      const d = await api('/playlists', { method: 'POST', body: { name: name.trim() } });
      setPlaylists((prev) => [d.playlist, ...prev]);
      setName('');
    } catch (err) {
      setFormError(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="page-head"><h1>Your library</h1></div>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'playlists'} className={`chip ${tab === 'playlists' ? 'active' : ''}`} onClick={() => setTab('playlists')}>Playlists</button>
        <button role="tab" aria-selected={tab === 'liked'} className={`chip ${tab === 'liked' ? 'active' : ''}`} onClick={() => setTab('liked')}>Liked songs</button>
      </div>
      {error && <ErrorNote message={error} />}

      {tab === 'playlists' && (
        <>
          <form className="inline-form" onSubmit={create}>
            <label htmlFor="pl-name" className="sr-only">New playlist name</label>
            <input id="pl-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name a new playlist" maxLength={80} />
            <button className="btn btn-primary" type="submit" disabled={creating || !name.trim()}>Create</button>
          </form>
          <FormError error={formError} />
          {!playlists && !error && <TrackSkeleton rows={3} />}
          {playlists && playlists.length === 0 && (
            <Empty title="No playlists yet">Name one above, or press the plus on any track.</Empty>
          )}
          {playlists && playlists.length > 0 && (
            <div className="grid-cards">
              {playlists.map((p) => (
                <Link key={p._id} to={`/playlists/${p._id}`} className="pl-card">
                  <PlaylistCover playlist={p} />
                  <strong>{p.name}</strong>
                  <span>{plural(p.tracks.length, 'track')}</span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'liked' && (
        <>
          {!likes && !error && <TrackSkeleton />}
          {likes && likes.length === 0 && <Empty title="No liked songs yet">Press the heart on any track to keep it here.</Empty>}
          {likes && likes.length > 0 && (
            <div className="tracks">
              {likes.map((t, i) => <TrackRow key={t._id} track={t} list={likes} index={i} />)}
            </div>
          )}
        </>
      )}
    </>
  );
}
