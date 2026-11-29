import { useAuth } from '../context/AuthContext.jsx';
import { useLibrary } from '../context/LibraryContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { fmtTime } from '../utils.js';
import CoverArt from './CoverArt.jsx';
import Icon from './Icon.jsx';

export default function PlayerBar() {
  const { user } = useAuth();
  const { liked, toggleLike } = useLibrary();
  const { current, playing, time, duration, volume, toggle, next, prev, seek, setVolume } = usePlayer();
  const total = Number.isFinite(duration) ? duration : 0;
  const pct = total ? Math.min(100, (time / total) * 100) : 0;

  return (
    <footer className="player" aria-label="Player">
      <div className="player-info">
        {current ? (
          <>
            <CoverArt track={current} size={52} />
            <div>
              <strong>{current.title}</strong>
              <span>{current.artist}</span>
            </div>
            {user && (
              <button className={`icon-btn ${liked.has(current._id) ? 'on' : ''}`} onClick={() => toggleLike(current._id)} aria-label="Like this track" aria-pressed={liked.has(current._id)}>
                <Icon name={liked.has(current._id) ? 'heartFill' : 'heart'} />
              </button>
            )}
          </>
        ) : (
          <span className="player-idle">Nothing playing. Pick a mood to start.</span>
        )}
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button className="icon-btn" onClick={prev} disabled={!current} aria-label="Previous"><Icon name="prev" /></button>
          <button className="play-btn" onClick={toggle} disabled={!current} aria-label={playing ? 'Pause' : 'Play'}>
            <Icon name={playing ? 'pause' : 'play'} size={22} />
          </button>
          <button className="icon-btn" onClick={next} disabled={!current} aria-label="Next"><Icon name="next" /></button>
        </div>
        <div className="player-seek">
          <span>{fmtTime(time)}</span>
          <input type="range" min="0" max={total || 0} step="0.1" value={Math.min(time, total || 0)} onChange={(e) => seek(Number(e.target.value))} disabled={!current} style={{ '--pct': `${pct}%` }} aria-label="Seek" />
          <span>{fmtTime(total)}</span>
        </div>
      </div>

      <div className="player-vol">
        <Icon name="volume" />
        <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(Number(e.target.value))} style={{ '--pct': `${volume * 100}%` }} aria-label="Volume" />
      </div>
    </footer>
  );
}
