import { mock, MUTATIONS, DEMO_LOGIN } from './mock.js';
import { http } from './http.js';

// Pick the provider once: a real server if VITE_API_URL is set, otherwise the in-browser mock.
const provider = import.meta.env.VITE_API_URL ? http : mock;
export const isMock = provider.mode === 'mock';
export { DEMO_LOGIN };

// After any write, notify listeners (useApi) so lists refresh automatically.
export const api = Object.fromEntries(Object.entries(provider).filter(([, v]) => typeof v === 'function').map(([name, fn]) => [name,
  MUTATIONS.includes(name) ? async (...a) => { const r = await fn(...a); window.dispatchEvent(new CustomEvent('sc:storage', { detail: 'api' })); return r; } : fn]));
