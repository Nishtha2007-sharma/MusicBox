import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { Empty, ErrorNote, TrackSkeleton } from '../components/Status.jsx';
import TrackRow from '../components/TrackRow.jsx';

export default function History() {
  const [tracks, setTracks] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/history').then((d) => setTracks(d.tracks)).catch((e) => setError(e.message));
  }, []);

  const clear = async () => {
    if (!window.confirm('Clear your listening history?')) return;
    try {
      await api('/history', { method: 'DELETE' });
      setTracks([]);
    } catch (e) { setError(e.message); }
  };

  return (
    <>
      <div className="page-head">
        <h1>Recently played</h1>
        <p>Your last 30 distinct tracks.</p>
        {tracks && tracks.length > 0 && (
          <div className="row-actions"><button className="btn btn-ghost btn-sm" onClick={clear}>Clear history</button></div>
        )}
      </div>
      {error && <ErrorNote message={error} />}
      {!tracks && !error && <TrackSkeleton />}
      {tracks && tracks.length === 0 && <Empty title="Nothing played yet">Everything you listen to will appear here.</Empty>}
      {tracks && tracks.length > 0 && (
        <div className="tracks">
          {tracks.map((t, i) => <TrackRow key={t._id} track={t} list={tracks} index={i} />)}
        </div>
      )}
    </>
  );
}
