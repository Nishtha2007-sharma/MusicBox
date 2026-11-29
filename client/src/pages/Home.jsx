import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Empty, ErrorNote, TrackSkeleton } from '../components/Status.jsx';
import Top10 from '../components/Top10.jsx';
import TrackRow from '../components/TrackRow.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { cap, greeting, plural } from '../utils.js';

export default function Home() {
  const { user } = useAuth();
  const [moods, setMoods] = useState(null);
  const [chart, setChart] = useState(null);
  const [recent, setRecent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/tracks/moods'), api('/tracks/chart/top10'), api('/history')])
      .then(([m, c, h]) => { setMoods(m.moods); setChart(c.chart); setRecent(h.tracks); })
      .catch((e) => setError(e.message));
  }, []);

  const jumpBack = (recent || []).slice(0, 5);

  return (
    <>
      <div className="page-head">
        <h1>{greeting()}, {user.name.split(' ')[0]}</h1>
        <p>How do you want to feel right now?</p>
      </div>
      {error && <ErrorNote message={error} />}

      <section aria-label="Moods">
        {!moods && !error && <TrackSkeleton rows={2} />}
        {moods && (
          <div className="tiles">
            {moods.map(({ mood, count }) => (
              <Link key={mood} to={`/mood/${mood}`} className="tile" style={{ '--c': `var(--mood-${mood})` }}>
                <strong>{cap(mood)}</strong>
                <span>{plural(count, 'track')}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="block" aria-labelledby="top-title">
        <h2 id="top-title">Top 10 this week</h2>
        {!chart && !error && <TrackSkeleton />}
        {chart && chart.length === 0 && <Empty title="No plays yet this week">Start a track and it will show up here.</Empty>}
        {chart && chart.length > 0 && <Top10 chart={chart} />}
      </section>

      {jumpBack.length > 0 && (
        <section className="block" aria-labelledby="recent-title">
          <h2 id="recent-title">Jump back in</h2>
          <div className="tracks">
            {jumpBack.map((t, i) => <TrackRow key={t._id} track={t} list={jumpBack} index={i} />)}
          </div>
        </section>
      )}
    </>
  );
}
