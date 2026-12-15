// Real backend client. Enabled automatically when VITE_API_URL is set (see .env.example).
// Every method matches the mock in mock.js; endpoint shapes are documented in docs/API.md.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN = 'sc.token';

async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem(TOKEN);
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw Object.assign(new Error('Cannot reach the server. Check your connection and try again.'), { status: 0 }); }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || `Request failed (${res.status})`), { status: res.status, fields: data.fields });
  return data;
}
const authed = (p) => p.then((d) => { if (d?.token) localStorage.setItem(TOKEN, d.token); return d; });

export const http = {
  mode: 'http',
  login: (b) => authed(request('/auth/login', { method: 'POST', body: b })),
  register: (b) => authed(request('/auth/register', { method: 'POST', body: b })),
  forgot: (b) => request('/auth/forgot', { method: 'POST', body: b }),
  me: () => request('/auth/me').catch((e) => (e.status === 401 ? null : Promise.reject(e))),
  logout: () => request('/auth/logout', { method: 'POST' }).finally(() => localStorage.removeItem(TOKEN)),
  getProfile: () => request('/profile'),
  saveProfile: (b) => request('/profile', { method: 'PUT', body: b }),
  listConfigs: () => request('/configs'),
  saveConfig: (b) => request('/configs', { method: 'POST', body: b }),
  deleteConfig: (id) => request(`/configs/${id}`, { method: 'DELETE' }),
  listDocuments: () => request('/documents'),
  addDocument: (b) => request('/documents', { method: 'POST', body: b }),
  submitRequirement: (req, estimate) => request('/requirements', { method: 'POST', body: { req, estimate } }),
  listTickets: () => request('/tickets'),
  createTicket: (b) => request('/tickets', { method: 'POST', body: b }),
  replyTicket: (id, text) => request(`/tickets/${id}/messages`, { method: 'POST', body: { text } }),
  getBuild: () => request('/builds/current'),
  sendEnquiry: (b) => request('/enquiries', { method: 'POST', body: b }),
};
