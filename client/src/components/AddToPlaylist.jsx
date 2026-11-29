import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import Icon from './Icon.jsx';

// Small popover: add a track to an existing playlist, or create a new one with it.
export default function AddToPlaylist({ trackId }) {
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState(null);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    setMsg('');
    api('/playlists').then((d) => setLists(d.playlists)).catch((e) => setMsg(e.message));
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const add = async (playlist) => {
    try {
      await api(`/playlists/${playlist._id}/tracks`, { method: 'POST', body: { trackId } });
      setMsg(`Added to ${playlist.name}`);
    } catch (e) { setMsg(e.message); }
  };

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const d = await api('/playlists', { method: 'POST', body: { name: name.trim(), trackIds: [trackId] } });
      setLists((l) => [d.playlist, ...(l || [])]);
      setName('');
      setMsg(`Created ${d.playlist.name} with this track`);
    } catch (err) { setMsg(err.details?.name || err.message); }
  };

  return (
    <span ref={ref} style={{ position: 'relative' }}>
      <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="Add to playlist" aria-expanded={open}>
        <Icon name="plus" />
      </button>
      {open && (
        <div className="pop" role="dialog" aria-label="Add to playlist">
          <h4>Add to playlist</h4>
          {lists === null && <p className="hint">Loading…</p>}
          {lists && lists.length === 0 && <p className="hint">You have no playlists yet. Create one below.</p>}
          {lists && lists.length > 0 && (
            <ul>
              {lists.map((p) => (
                <li key={p._id}><button onClick={() => add(p)}>{p.name}</button></li>
              ))}
            </ul>
          )}
          <form onSubmit={create}>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name" maxLength={80} aria-label="New playlist name" />
            <button className="btn btn-primary btn-sm" type="submit">Create</button>
          </form>
          {msg && <p className="msg" role="status">{msg}</p>}
        </div>
      )}
    </span>
  );
}
