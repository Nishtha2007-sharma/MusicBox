import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { setAccent } from '../utils.js';
import { useAuth } from './AuthContext.jsx';

const PlayerContext = createContext(null);

// The <audio> element lives here, above the router, so music keeps playing while pages change.
export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  const current = queue[index] || null;

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !a.src) return;
    if (a.paused) a.play().catch(() => setPlaying(false)); else a.pause();
  }, []);

  const next = useCallback(() => {
    const a = audioRef.current;
    if (queue.length <= 1) { a.currentTime = 0; a.play().catch(() => {}); return; }
    setIndex((i) => (i + 1) % queue.length);
  }, [queue.length]);

  const prev = useCallback(() => {
    const a = audioRef.current;
    if (a.currentTime > 3 || index <= 0) { a.currentTime = 0; return; }
    setIndex((i) => i - 1);
  }, [index]);

  const seek = useCallback((t) => { audioRef.current.currentTime = t; setTime(t); }, []);

  const play = useCallback((track, list) => {
    if (current && current._id === track._id) return toggle();
    const l = list && list.length ? list : [track];
    setQueue(l);
    setIndex(Math.max(0, l.findIndex((t) => t._id === track._id)));
    return undefined;
  }, [current, toggle]);

  // audio element events
  useEffect(() => {
    const a = audioRef.current;
    const on = {
      timeupdate: () => setTime(a.currentTime),
      loadedmetadata: () => setDuration(a.duration || 0),
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
      ended: next,
    };
    Object.entries(on).forEach(([e, fn]) => a.addEventListener(e, fn));
    return () => Object.entries(on).forEach(([e, fn]) => a.removeEventListener(e, fn));
  }, [next]);

  useEffect(() => { audioRef.current.volume = volume; }, [volume]);

  // load + play when the current track changes
  useEffect(() => {
    if (!current) return;
    const a = audioRef.current;
    a.src = current.audioUrl;
    setTime(0);
    a.play().catch(() => setPlaying(false));
    setAccent(current.mood);
    if (user) api('/history', { method: 'POST', body: { trackId: current._id } }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?._id]);

  const value = { current, playing, time, duration, volume, queue, play, toggle, next, prev, seek, setVolume };
  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="metadata" />
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
