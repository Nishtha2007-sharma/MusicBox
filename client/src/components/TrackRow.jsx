import { useAuth } from '../context/AuthContext.jsx';
import { useLibrary } from '../context/LibraryContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import AddToPlaylist from './AddToPlaylist.jsx';
import CoverArt from './CoverArt.jsx';
import Equalizer from './Equalizer.jsx';
import Icon from './Icon.jsx';

// One playable track. `list` is the queue that plays on (so "next" follows the visible order).
export default function TrackRow({ track, list, index = 0, onRemove }) {
  const { user } = useAuth();
  const { current, playing, play } = usePlayer();
  const { liked, toggleLike } = useLibrary();
  const isCurrent = current?._id === track._id;
  const isLiked = liked.has(track._id);

  return (
    <div className={`track ${isCurrent ? 'is-current' : ''}`}>
      <button className="track-play" onClick={() => play(track, list)} aria-label={`${isCurrent && playing ? 'Pause' : 'Play'} ${track.title}`}>
        {isCurrent && playing ? (
          <Equalizer />
        ) : (
          <>
            <span className="num">{index + 1}</span>
            <Icon name="play" className="hov" />
          </>
        )}
      </button>
      <CoverArt track={track} size={44} />
      <div className="track-meta">
        <strong>{track.title}</strong>
        <span>{track.artist}</span>
      </div>
      <span className="tag" style={{ '--c': `var(--mood-${track.mood})` }}>{track.mood}</span>
      <div className="track-actions">
        {user && (
          <>
            <button className={`icon-btn ${isLiked ? 'on' : ''}`} onClick={() => toggleLike(track._id)} aria-pressed={isLiked} aria-label={isLiked ? 'Remove from liked songs' : 'Add to liked songs'}>
              <Icon name={isLiked ? 'heartFill' : 'heart'} />
            </button>
            <AddToPlaylist trackId={track._id} />
          </>
        )}
        {onRemove && (
          <button className="icon-btn" onClick={() => onRemove(track)} aria-label={`Remove ${track.title}`}>
            <Icon name="trash" />
          </button>
        )}
      </div>
    </div>
  );
}
