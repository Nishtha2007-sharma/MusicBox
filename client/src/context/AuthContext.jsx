import { createContext, useContext, useEffect, useState } from 'react';
import { api, clearTokens, getRefreshToken, hasSession, setTokens } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session on first load
  useEffect(() => {
    (async () => {
      if (!hasSession()) return setLoading(false);
      try {
        const data = await api('/auth/me');
        setUser(data.user);
      } catch {
        clearTokens();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // The API client fires this when a refresh fails
  useEffect(() => {
    const onLogout = () => { clearTokens(); setUser(null); };
    window.addEventListener('mb:logout', onLogout);
    return () => window.removeEventListener('mb:logout', onLogout);
  }, []);

  const authenticate = async (path, body) => {
    const data = await api(path, { method: 'POST', body, auth: false });
    setTokens(data);
    setUser(data.user);
    return data.user;
  };

  const login = (email, password, role) => authenticate('/auth/login', { email, password, role });
  const register = (name, email, password, role, adminCode) =>
    authenticate('/auth/register', { name, email, password, role, adminCode });

  const logout = async () => {
    const refreshToken = getRefreshToken();
    try { await api('/auth/logout', { method: 'POST', body: { refreshToken }, auth: false }); } catch { /* ignore */ }
    clearTokens();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
