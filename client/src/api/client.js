// Thin fetch wrapper: adds the access token, refreshes it once on 401, and normalises errors.
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch { /* storage unavailable */ } },
};

export const getRefreshToken = () => store.get('mb_refresh');
export const hasSession = () => Boolean(store.get('mb_access') || store.get('mb_refresh'));
export const setTokens = ({ accessToken, refreshToken }) => {
  store.set('mb_access', accessToken);
  store.set('mb_refresh', refreshToken);
};
export const clearTokens = () => {
  store.del('mb_access');
  store.del('mb_refresh');
};

let refreshing = null; // share one refresh request between parallel calls

async function refreshAccess() {
  const refreshToken = store.get('mb_refresh');
  if (!refreshToken) throw new Error('No refresh token');
  const res = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    clearTokens();
    throw new Error('Session expired');
  }
  setTokens(await res.json());
}

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const send = () => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = store.get('mb_access');
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    return fetch(`${BASE}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  };

  let res;
  try {
    res = await send();
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  if (res.status === 401 && auth && store.get('mb_refresh')) {
    try {
      refreshing = refreshing || refreshAccess().finally(() => { refreshing = null; });
      await refreshing;
      res = await send();
    } catch {
      window.dispatchEvent(new Event('mb:logout'));
    }
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message || 'Something went wrong. Try again.');
    err.status = res.status;
    err.details = data?.errors;
    throw err;
  }
  return data;
}
