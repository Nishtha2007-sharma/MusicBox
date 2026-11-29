import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import { ErrorNote, FormError, TrackSkeleton } from '../../components/Status.jsx';
import { GENRES, MOODS } from '../../config.js';
import { cap } from '../../utils.js';

const EMPTY = { title: '', artist: '', album: '', genre: 'pop', mood: 'calm', audioUrl: '', coverUrl: '' };

// Used for both "Add a track" (/admin/tracks/new) and "Edit" (/admin/tracks/:id/edit).
export default function TrackForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/tracks/${id}`)
      .then((d) => setForm({ ...EMPTY, ...d.track }))
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const body = { title: form.title, artist: form.artist, album: form.album, genre: form.genre, mood: form.mood, audioUrl: form.audioUrl, coverUrl: form.coverUrl };
      await api(id ? `/tracks/${id}` : '/tracks', { method: id ? 'PUT' : 'POST', body });
      navigate('/admin/tracks');
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  if (loading) return <TrackSkeleton rows={4} />;
  if (loadError) return <ErrorNote message={loadError} />;

  return (
    <>
      <div className="page-head">
        <h1>{id ? 'Edit track' : 'Add a track'}</h1>
        <p>The mood decides which auto-built mix the track appears in.</p>
      </div>
      <form className="form-card" onSubmit={onSubmit} noValidate>
        <FormError error={error} />
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" className="input" value={form.title} onChange={onChange} required />
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="artist">Artist</label>
            <input id="artist" name="artist" className="input" value={form.artist} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="album">Album (optional)</label>
            <input id="album" name="album" className="input" value={form.album || ''} onChange={onChange} />
          </div>
          <div className="field">
            <label htmlFor="mood">Mood</label>
            <select id="mood" name="mood" className="input" value={form.mood} onChange={onChange}>
              {MOODS.map((m) => <option key={m} value={m}>{cap(m)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="genre">Genre</label>
            <select id="genre" name="genre" className="input" value={form.genre} onChange={onChange}>
              {GENRES.map((g) => <option key={g} value={g}>{cap(g)}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="audioUrl">Audio URL</label>
          <input id="audioUrl" name="audioUrl" type="url" className="input" value={form.audioUrl} onChange={onChange} placeholder="https://example.com/song.mp3" required />
          <span className="hint">Use a direct link to an MP3 you have the right to stream.</span>
          {form.audioUrl && <audio className="preview" controls src={form.audioUrl} preload="none" />}
        </div>
        <div className="field">
          <label htmlFor="coverUrl">Cover image URL (optional)</label>
          <input id="coverUrl" name="coverUrl" type="url" className="input" value={form.coverUrl || ''} onChange={onChange} placeholder="Leave empty for generated artwork" />
        </div>
        <div className="row-actions">
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Add track'}</button>
          <Link className="btn btn-ghost" to="/admin/tracks">Cancel</Link>
        </div>
      </form>
    </>
  );
}
