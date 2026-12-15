// Mock backend: runs entirely in the browser (localStorage) so the whole app works without a server.
// It implements EXACTLY the same interface as http.js — see docs/API.md for the contract.
import { load, save } from '../lib/storage.js';

const delay = (v, ms = 250) => new Promise((r) => setTimeout(() => r(v), ms));
const fail = (status, message, fields) => Promise.reject(Object.assign(new Error(message), { status, fields }));
const failLater = (status, message, fields, ms = 250) => new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error(message), { status, fields })), ms));
const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
const hhmm = () => new Date().toTimeString().slice(0, 5);

const DEMO = { email: 'demo@supercomputers.pk', password: 'Demo1234!', name: 'Ahmed Khan', company: 'Structural Dynamics Ltd', phone: '+92 300 0000000' };
const SEED = {
  configs: [
    { id: 'seed-1', name: 'Structural WS – Rev A', updated: '11 Dec', cost: 3600000, ok: true, config: null },
    { id: 'seed-2', name: 'CFD Compute Node – Draft', updated: '02 Dec', cost: 8900000, ok: false, config: null },
    { id: 'seed-3', name: 'AI Fine-tune Box', updated: '21 Nov', cost: 6400000, ok: true, config: null },
  ],
  documents: [
    { id: 'd1', kind: 'Requirement report', ref: 'SC-REQ-0427', date: '08 Dec' }, { id: 'd2', kind: 'Verification report', ref: 'Compatibility', date: '10 Dec' },
    { id: 'd3', kind: 'Quotation', ref: 'QT-2026-0611', date: '09 Dec' }, { id: 'd4', kind: 'Site-readiness report', ref: 'SR-0098', date: '11 Dec' },
  ],
  tickets: [
    { id: 'T-1042', subject: 'GPU fan noise under load', category: 'Hardware fault', status: 'In progress', updated: 'Today, 10:42', messages: [
      { from: 'me', at: '10:12', text: 'The GPU fan gets loud after ~20 minutes of rendering. Logs attached.' },
      { from: 'support', at: '10:42', text: 'Thanks Ahmed. The logs show normal temperatures. We will remotely check the fan curve first, then arrange a replacement if needed.' }] },
    { id: 'T-1031', subject: 'Software licence help', category: 'Software / drivers', status: 'Resolved', updated: '4 Dec', messages: [{ from: 'me', at: '09:10', text: 'Need help activating the CAD licence.' }, { from: 'support', at: '11:00', text: 'Activated remotely — please confirm it works.' }] },
    { id: 'T-1019', subject: 'Delivery scheduling', category: 'Other', status: 'Resolved', updated: '28 Nov', messages: [{ from: 'me', at: '14:00', text: 'Can delivery be moved to Thursday?' }, { from: 'support', at: '15:20', text: 'Confirmed for Thursday morning.' }] },
  ],
  build: { order: 'SC-2026-0184', name: 'Structural WS – Rev A', stage: 4, expected: 'Thu, 18 Dec 2026', burnHours: 36, burnTotal: 48 },
};

const users = () => load('sc.users', [DEMO]);
const email = () => load('sc.session', null);
const requireUser = () => { const e = email(); const u = users().find((x) => x.email === e); return u ? u : null; };
const key = (k) => `sc.u.${email()}.${k}`;
const isDemo = () => email() === DEMO.email;
const get = (k, seed) => load(key(k), isDemo() ? seed : []);
const put = (k, v) => save(key(k), v);
const pub = (u) => ({ email: u.email, name: u.name, company: u.company, phone: u.phone });
const guard = (fn) => (...a) => (requireUser() ? fn(...a) : fail(401, 'Please sign in'));

export const mock = {
  mode: 'mock',
  // ---- auth
  login: async ({ email: e, password }) => {
    const u = users().find((x) => x.email.toLowerCase() === String(e).trim().toLowerCase());
    if (!u || u.password !== password) return failLater(401, 'Incorrect email or password');
    save('sc.session', u.email); return delay({ user: pub(u) });
  },
  register: async ({ name, company, email: e, password, phone = '' }) => {
    const em = String(e).trim().toLowerCase();
    if (users().some((x) => x.email === em)) return failLater(409, 'An account with this email already exists', { email: 'Already registered — try signing in' });
    const u = { email: em, password, name, company, phone }; save('sc.users', [...users(), u]); save('sc.session', em); return delay({ user: pub(u) });
  },
  forgot: ({ email: e }) => delay({ ok: true }, 500), // never reveal whether an account exists
  me: async () => { const u = requireUser(); return delay(u ? pub(u) : null, 120); },
  logout: async () => { save('sc.session', null); return delay({ ok: true }, 100); },
  // ---- profile
  getProfile: guard(async () => delay(pub(requireUser()))),
  saveProfile: guard(async (p) => { save('sc.users', users().map((u) => (u.email === email() ? { ...u, name: p.name, company: p.company, phone: p.phone } : u))); return delay(pub(requireUser()), 350); }),
  // ---- saved configurations
  listConfigs: guard(async () => delay(get('configs', SEED.configs), 150)),
  saveConfig: guard(async ({ name, config, cost, ok }) => { const item = { id: uid('cfg'), name, config, cost, ok, updated: today() }; put('configs', [item, ...get('configs', SEED.configs)]); return delay(item, 350); }),
  deleteConfig: guard(async (id) => { put('configs', get('configs', SEED.configs).filter((c) => c.id !== id)); return delay({ ok: true }, 150); }),
  // ---- documents / requirements
  listDocuments: guard(async () => delay(get('documents', SEED.documents), 150)),
  addDocument: guard(async (d) => { const doc = { id: uid('d'), date: today(), ...d }; put('documents', [doc, ...get('documents', SEED.documents)]); return delay(doc, 150); }),
  submitRequirement: guard(async (req, estimate) => { const ref = 'SC-REQ-' + String(Math.floor(1000 + Math.random() * 8999)); const doc = { id: uid('d'), kind: 'Requirement report', ref, date: today(), data: { req, estimate } }; put('documents', [doc, ...get('documents', SEED.documents)]); return delay(doc, 700); }),
  // ---- support tickets
  listTickets: guard(async () => delay(get('tickets', SEED.tickets), 150)),
  createTicket: guard(async (t) => { const list = get('tickets', SEED.tickets); const id = 'T-' + (1043 + list.length); const ticket = { id, subject: t.subject, category: t.category, status: 'Open', updated: 'Just now', files: t.files || [], messages: [{ from: 'me', at: hhmm(), text: t.description }] }; put('tickets', [ticket, ...list]); return delay(ticket, 500); }),
  replyTicket: guard(async (id, text) => { put('tickets', get('tickets', SEED.tickets).map((t) => (t.id === id ? { ...t, updated: 'Just now', messages: [...t.messages, { from: 'me', at: hhmm(), text }] } : t))); return delay({ ok: true }, 200); }),
  // ---- builds
  getBuild: guard(async () => delay(isDemo() ? load(key('build'), SEED.build) : null, 150)),
  // ---- public
  sendEnquiry: async (e) => { save('sc.enquiries', [{ id: uid('e'), ...e }, ...load('sc.enquiries', [])]); return delay({ ok: true }, 600); },
};
export const MUTATIONS = ['login', 'register', 'logout', 'saveProfile', 'saveConfig', 'deleteConfig', 'addDocument', 'submitRequirement', 'createTicket', 'replyTicket'];
export const DEMO_LOGIN = { email: DEMO.email, password: DEMO.password };
