import { usePlayer } from '../context/PlayerContext.jsx';
import CoverArt from './CoverArt.jsx';
import Equalizer from './Equalizer.jsx';

// "Top 10 this week": rows come from the aggregation endpoint (rank, plays, listeners, track).
export default function Top10({ chart }) {
  const { current, playing, play } = usePlayer();
  const tracks = chart.map((row) => row.track);
  const max = Math.max(1, ...chart.map((r) => r.plays));

  return (
    <ol className="chart">
      {chart.map(({ rank, plays, listeners, track }) => {
        const isCurrent = current?._id === track._id;
        return (
          <li key={track._id}>
            <button className={`chart-row ${isCurrent ? 'is-current' : ''}`} onClick={() => play(track, tracks)} aria-label={`Play ${track.title}, number ${rank}`}>
              <span className="rank">{rank}</span>
              <CoverArt track={track} size={44} />
              <span className="track-meta">
                <strong>{track.title} {isCurrent && playing && <Equalizer />}</strong>
                <span>{track.artist}</span>
              </span>
              <span className="bar" style={{ '--c': `var(--mood-${track.mood})` }} title={`${listeners} listeners`}>
                <i style={{ width: `${(plays / max) * 100}%` }} />
              </span>
              <span className="plays">{plays} plays</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
