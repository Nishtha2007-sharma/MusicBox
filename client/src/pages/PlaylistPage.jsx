import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Icon from '../components/Icon.jsx';
import PlaylistCover from '../components/PlaylistCover.jsx';
import { Empty, ErrorNote, FormError, TrackSkeleton } from '../components/Status.jsx';
import TrackRow from '../components/TrackRow.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { plural } from '../utils.js';

export default function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { play } = usePlayer();
  const [playlist, setPlaylist] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    setPlaylist(null);
    setError('');
    api(`/playlists/${id}`)
      .then((d) => { setPlaylist(d.playlist); setForm({ name: d.playlist.name, description: d.playlist.description || '' }); })
      .catch((e) => setError(e.status === 403 || e.status === 404 ? 'This playlist doesn’t exist or isn’t yours.' : e.message));
  }, [id]);

  const save = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      const d = await api(`/playlists/${id}`, { method: 'PUT', body: form });
      setPlaylist((p) => ({ ...p, name: d.playlist.name, description: d.playlist.description }));
      setEditing(false);
    } catch (err) {
      setFormError(err);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete “${playlist.name}”? This can’t be undone.`)) return;
    try {
      await api(`/playlists/${id}`, { method: 'DELETE' });
      navigate('/library', { replace: true });
    } catch (e) { setError(e.message); }
  };

  const removeTrack = async (track) => {
    try {
      const d = await api(`/playlists/${id}/tracks/${track._id}`, { method: 'DELETE' });
      setPlaylist(d.playlist);
    } catch (e) { setError(e.message); }
  };

  if (error && !playlist) {
    return (
      <>
        <ErrorNote message={error} />
        <Link className="btn btn-ghost" to="/library">Back to your library</Link>
      </>
    );
  }
  if (!playlist) return <TrackSkeleton />;

  return (
    <>
      <div className="playlist-head">
        <PlaylistCover playlist={playlist} size={160} />
        <div style={{ flex: 1, minWidth: 240 }}>
          {!editing ? (
            <>
              <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.4rem)' }}>{playlist.name}</h1>
              {playlist.description && <p className="dim" style={{ marginTop: 8 }}>{playlist.description}</p>}
              <p className="dim" style={{ marginTop: 4 }}>{plural(playlist.tracks.length, 'track')}</p>
              <div className="row-actions">
                {playlist.tracks.length > 0 && (
                  <button className="btn btn-primary" onClick={() => play(playlist.tracks[0], playlist.tracks)}><Icon name="play" /> Play</button>
                )}
                <button className="btn btn-ghost" onClick={() => setEditing(true)}><Icon name="edit" /> Rename</button>
                <button className="btn btn-danger" onClick={remove}><Icon name="trash" /> Delete</button>
              </div>
            </>
          ) : (
            <form onSubmit={save}>
              <FormError error={formError} />
              <div className="field">
                <label htmlFor="pname">Name</label>
                <input id="pname" className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={80} required />
              </div>
              <div className="field">
                <label htmlFor="pdesc">Description</label>
                <input id="pdesc" className="input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} maxLength={300} />
              </div>
              <div className="row-actions">
                <button className="btn btn-primary" type="submit">Save changes</button>
                <button className="btn btn-ghost" type="button" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          )}
        </div>
      </div>
      {error && <ErrorNote message={error} />}
      {playlist.tracks.length === 0 ? (
        <Empty title="This playlist is empty">Press the plus on any track to add it here.</Empty>
      ) : (
        <div className="tracks">
          {playlist.tracks.map((t, i) => <TrackRow key={t._id} track={t} list={playlist.tracks} index={i} onRemove={removeTrack} />)}
        </div>
      )}
    </>
  );
}
