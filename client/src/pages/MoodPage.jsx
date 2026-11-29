import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Icon from '../components/Icon.jsx';
import { Empty, ErrorNote, TrackSkeleton } from '../components/Status.jsx';
import TrackRow from '../components/TrackRow.jsx';
import { MOODS } from '../config.js';
import { usePlayer } from '../context/PlayerContext.jsx';
import { plural, useAccent } from '../utils.js';

// The auto-built mood playlist: the server filters the catalogue by the mood tag.
export default function MoodPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { play } = usePlayer();
  const valid = MOODS.includes(slug);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useAccent(valid ? slug : null);

  useEffect(() => {
    if (!valid) return;
    setData(null);
    setError('');
    api(`/tracks/mood/${slug}`).then(setData).catch((e) => setError(e.message));
  }, [slug, valid]);

  if (!valid) return <Navigate to="/home" replace />;

  const saveAsPlaylist = async () => {
    setSaving(true);
    setError('');
    try {
      const d = await api('/playlists', {
        method: 'POST',
        body: { name: data.name, description: `Built from tracks tagged ${slug}.`, trackIds: data.tracks.map((t) => t._id) },
      });
      navigate(`/playlists/${d.playlist._id}`);
    } catch (e) {
      setError(e.status === 409 ? `${data.name} is already in your library.` : e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>{data ? data.name : 'Loading mix'}</h1>
        {data && <p>{plural(data.count, 'track')} tagged {slug}, built automatically.</p>}
        {data && data.tracks.length > 0 && (
          <div className="row-actions">
            <button className="btn btn-primary" onClick={() => play(data.tracks[0], data.tracks)}><Icon name="play" /> Play mix</button>
            <button className="btn btn-ghost" onClick={saveAsPlaylist} disabled={saving}>{saving ? 'Saving…' : 'Save to library'}</button>
          </div>
        )}
      </div>
      {error && <ErrorNote message={error} />}
      {!data && !error && <TrackSkeleton />}
      {data && data.tracks.length === 0 && <Empty title={`No ${slug} tracks yet`}>Ask an admin to add some, or run the seed script.</Empty>}
      {data && data.tracks.length > 0 && (
        <div className="tracks">
          {data.tracks.map((t, i) => <TrackRow key={t._id} track={t} list={data.tracks} index={i} />)}
        </div>
      )}
    </>
  );
}
