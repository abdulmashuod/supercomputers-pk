// Data access layer. Today it uses localStorage with seed data; replace the bodies with fetch() calls
// to your backend later — the pages only talk to this module.
import { load, save } from './storage.js';
const delay = (v, ms = 250) => new Promise((r) => setTimeout(() => r(v), ms));
const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

export const SEED = {
  configs: [
    { id: 'seed-1', name: 'Structural WS – Rev A', updated: '11 Dec', cost: 5600000, ok: true, config: null },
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

export const api = {
  listConfigs: () => load('sc.configs', SEED.configs),
  saveConfig: ({ name, config, cost, ok }) => { const list = load('sc.configs', SEED.configs); const item = { id: uid('cfg'), name, config, cost, ok, updated: today() }; save('sc.configs', [item, ...list]); return delay(item, 350); },
  deleteConfig: (id) => save('sc.configs', load('sc.configs', SEED.configs).filter((c) => c.id !== id)),
  listDocuments: () => load('sc.documents', SEED.documents),
  addDocument: (d) => save('sc.documents', [{ id: uid('d'), date: today(), ...d }, ...load('sc.documents', SEED.documents)]),
  submitRequirement: async (req, estimate) => { const ref = 'SC-REQ-' + String(Math.floor(1000 + Math.random() * 8999)); const doc = { id: uid('d'), kind: 'Requirement report', ref, date: today(), data: { req, estimate } }; save('sc.documents', [doc, ...load('sc.documents', SEED.documents)]); return delay(doc, 700); },
  listTickets: () => load('sc.tickets', SEED.tickets),
  createTicket: async (t) => { const list = load('sc.tickets', SEED.tickets); const id = 'T-' + (1043 + list.length - 3 + Math.floor(Math.random() * 5)); const ticket = { id, subject: t.subject, category: t.category, status: 'Open', updated: 'Just now', files: t.files, messages: [{ from: 'me', at: new Date().toTimeString().slice(0, 5), text: t.description }] }; save('sc.tickets', [ticket, ...list]); return delay(ticket, 500); },
  replyTicket: (id, text) => save('sc.tickets', load('sc.tickets', SEED.tickets).map((t) => (t.id === id ? { ...t, updated: 'Just now', messages: [...t.messages, { from: 'me', at: new Date().toTimeString().slice(0, 5), text }] } : t))),
  sendEnquiry: (e) => { save('sc.enquiries', [{ id: uid('e'), ...e }, ...load('sc.enquiries', [])]); return delay(true, 600); },
  getBuild: () => load('sc.build', SEED.build),
  getProfile: () => load('sc.profile', { name: 'Ahmed Khan', company: 'Structural Dynamics Ltd', email: 'ahmed@firm.com', phone: '+92 300 0000000' }),
  saveProfile: (p) => { save('sc.profile', p); return delay(true, 400); },
};
