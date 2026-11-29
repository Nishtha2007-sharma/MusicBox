import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const LibraryContext = createContext(null);

// Keeps the set of liked track ids so hearts stay in sync everywhere.
export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(new Set());

  useEffect(() => {
    if (!user) return setLiked(new Set());
    api('/users/likes').then((d) => setLiked(new Set(d.tracks.map((t) => t._id)))).catch(() => {});
  }, [user]);

  const flip = (id) =>
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const toggleLike = async (id) => {
    flip(id); // optimistic
    try {
      await api(`/users/likes/${id}`, { method: 'POST' });
    } catch {
      flip(id); // revert
    }
  };

  return <LibraryContext.Provider value={{ liked, toggleLike }}>{children}</LibraryContext.Provider>;
}

export const useLibrary = () => useContext(LibraryContext);
