import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import CoverArt from '../components/CoverArt.jsx';
import Icon from '../components/Icon.jsx';
import { Empty, ErrorNote, TrackSkeleton } from '../components/Status.jsx';
import Top10 from '../components/Top10.jsx';
import TrackRow from '../components/TrackRow.jsx';
import { LINKS, MOODS } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { cap, useAccent } from '../utils.js';

export default function Landing() {
  const { user } = useAuth();
  const { play } = usePlayer();
  const [mood, setMood] = useState('calm');
  const [mix, setMix] = useState({ tracks: [], loading: true, error: '' });
  const [chart, setChart] = useState(null);
  const [chartError, setChartError] = useState('');

  useAccent(mood);

  useEffect(() => {
    let stale = false;
    setMix((m) => ({ ...m, loading: true, error: '' }));
    api(`/tracks?mood=${mood}&limit=4`, { auth: false })
      .then((d) => !stale && setMix({ tracks: d.tracks, loading: false, error: '' }))
      .catch((e) => !stale && setMix({ tracks: [], loading: false, error: e.message }));
    return () => { stale = true; };
  }, [mood]);

  useEffect(() => {
    api('/tracks/chart/top10', { auth: false }).then((d) => setChart(d.chart)).catch((e) => setChartError(e.message));
  }, []);

  const first = mix.tracks[0];

  return (
    <>
      <header className="container nav">
        <Link to="/" className="brand">
          <span className="brand-mark"><Icon name="music" size={18} /></span>
          MusicBox
        </Link>
        <nav className="nav-links" aria-label="Account">
          {user ? (
            <Link className="btn btn-ghost btn-sm" to="/home">Open MusicBox</Link>
          ) : (
            <>
              <Link to="/login" className="dim">Log in</Link>
              <Link className="btn btn-ghost btn-sm" to="/register">Create account</Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="container hero" aria-labelledby="hero-title">
          <div>
            <h1 id="hero-title">Pick a feeling. We’ll build the playlist.</h1>
            <div className="moodcloud" role="radiogroup" aria-label="Choose a mood">
              {MOODS.map((m) => (
                <button key={m} role="radio" aria-checked={m === mood} className="mood-word" style={{ '--c': `var(--mood-${m})` }} onClick={() => setMood(m)}>
                  {m}
                </button>
              ))}
            </div>
            <div className="cta-row">
              <Link className="btn btn-primary" to={user ? '/home' : '/register'}>Start listening</Link>
              {!user && <Link className="btn btn-ghost" to="/login">I have an account</Link>}
            </div>
          </div>

          <aside className="mix" aria-live="polite" aria-label={`${cap(mood)} mix`}>
            <div className="mix-head">
              {first && <CoverArt track={first} size={72} />}
              <div>
                <h2>{cap(mood)} mix</h2>
                <p>Every track tagged {mood}, newest first.</p>
              </div>
              {first && <button className="btn btn-primary btn-sm" onClick={() => play(first, mix.tracks)}>Play mix</button>}
            </div>
            {mix.loading && <TrackSkeleton rows={4} />}
            {mix.error && <ErrorNote message={mix.error} />}
            {!mix.loading && !mix.error && mix.tracks.length === 0 && (
              <Empty title="No tracks for this mood yet">An admin needs to add some. Run the seed script to load demo tracks.</Empty>
            )}
            {!mix.loading && mix.tracks.length > 0 && (
              <div className="tracks">
                {mix.tracks.map((t, i) => <TrackRow key={t._id} track={t} list={mix.tracks} index={i} />)}
              </div>
            )}
          </aside>
        </section>

        <section className="container section" aria-labelledby="chart-title">
          <div className="section-head">
            <h2 id="chart-title">Top 10 this week</h2>
            <p>Counted from every play in the last seven days. Press any row to listen.</p>
          </div>
          {chartError && <ErrorNote message={chartError} />}
          {!chart && !chartError && <TrackSkeleton rows={5} />}
          {chart && chart.length === 0 && <Empty title="No plays yet this week">Listen to something and the chart will start to fill in.</Empty>}
          {chart && chart.length > 0 && <Top10 chart={chart} />}
        </section>

        <section className="container section" aria-labelledby="how-title">
          <div className="section-head">
            <h2 id="how-title">How a mix gets built</h2>
          </div>
          <ol className="steps">
            <li>
              <h3>Admins tag every track</h3>
              <p>When a track is added it gets one mood and one genre.</p>
            </li>
            <li>
              <h3>Picking a mood runs a filter</h3>
              <p>Choosing calm asks the database for tracks where the mood is calm. Nobody curates the list by hand.</p>
            </li>
            <li>
              <h3>Plays build the chart</h3>
              <p>Each play is logged. The chart keeps the last seven days, groups plays by track, sorts them and joins the track details.</p>
              <div className="pipeline" aria-label="Aggregation stages">
                {['$match', '$group', '$sort', '$limit', '$lookup'].map((s) => <code key={s}>{s}</code>)}
              </div>
            </li>
          </ol>
        </section>

        <section className="container section" aria-labelledby="notes-title">
          <div className="section-head">
            <h2 id="notes-title">Build notes</h2>
            <p>Everything submitted with this project, one click away.</p>
          </div>
          <div className="notes">
            <a href={LINKS.repo} target="_blank" rel="noreferrer">Repository<small>Source code and commit history</small></a>
            <a href={LINKS.postman} target="_blank" rel="noreferrer">Postman collection<small>Every endpoint, with tests</small></a>
            <a href={LINKS.er} target="_blank" rel="noreferrer">ER diagram<small>Four collections and how they relate</small></a>
            <a href={LINKS.api} target="_blank" rel="noreferrer">API reference<small>Routes, bodies and status codes</small></a>
          </div>
        </section>
      </main>

      <footer className="container footer" style={{ paddingBottom: 'calc(var(--player-h) + var(--s4))' }}>
        MusicBox is a course project built with Express, MongoDB, React and Node.
      </footer>
    </>
  );
}
