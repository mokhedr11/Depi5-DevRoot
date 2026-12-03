const TOKEN_KEY = 'rems_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class ApiError extends Error {
  constructor(message, { code, status, details } = {}) {
    super(message);
    this.code = code || 'UNKNOWN';
    this.status = status || 0;
    this.details = details || [];
  }
}

/** Single place that talks to the API. Normalises errors so pages never parse responses themselves. */
export async function request(path, { method = 'GET', body, formData, params } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let url = `/api${path}`;
  if (params) {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    const s = q.toString();
    if (s) url += (url.includes('?') ? '&' : '?') + s;
  }
  let res;
  try {
    res = await fetch(url, { method, headers, body: formData || (body !== undefined ? JSON.stringify(body) : undefined) });
  } catch {
    throw new ApiError('Network error', { code: 'NETWORK' });
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = data?.error;
    if (res.status === 401 && token) window.dispatchEvent(new Event('rems:unauthorized'));
    throw new ApiError(e?.message || `Request failed (${res.status})`, { code: e?.code || (res.status >= 500 ? 'INTERNAL' : 'UNKNOWN'), status: res.status, details: e?.details });
  }
  return data;
}
