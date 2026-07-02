const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const TOKEN_KEY = 'nyaya_token';
const SESSION_KEY = 'nyaya_session_id';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// Stable anonymous id so unauthenticated drafts persist across a session
// and can be claimed once the person logs in.
export function getSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail = res.statusText;
    try { detail = (await res.json()).detail || detail; } catch { /* non-JSON error body */ }
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  signup: (email, name, password) =>
    request('/auth/signup', { method: 'POST', body: { email, name, password }, auth: false }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  me: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/me', { method: 'PATCH', body: data }),

  listMatters: () =>
    request(getToken() ? '/matters' : `/matters?session_id=${getSessionId()}`),
  listMattersForSession: (sessionId) =>
    request(`/matters?session_id=${sessionId}`, { auth: false }),
  createMatter: (domain, title) =>
    request('/matters', { method: 'POST', body: { domain, title, session_id: getToken() ? undefined : getSessionId() } }),
  getMatter: (id) =>
    request(getToken() ? `/matters/${id}` : `/matters/${id}?session_id=${getSessionId()}`),
  updateMatter: (id, data) =>
    request(`/matters/${id}${getToken() ? '' : `?session_id=${getSessionId()}`}`, { method: 'PATCH', body: data }),
  setMatterStatus: (id, status) =>
    request(`/matters/${id}/status${getToken() ? '' : `?session_id=${getSessionId()}`}`, { method: 'PATCH', body: { status } }),
  claimMatter: (id) =>
    request(`/matters/${id}/claim?session_id=${getSessionId()}`, { method: 'POST' }),

  classify: (text) =>
    request('/intake/classify', { method: 'POST', body: { text }, auth: false }),
  refine: (domain, instruction, body, recipient) =>
    request('/draft/refine', { method: 'POST', body: { domain, instruction, body, recipient }, auth: false }),
};
