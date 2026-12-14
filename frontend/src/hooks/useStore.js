import { useEffect, useState, useCallback } from 'react';
import { load, save } from '../lib/storage.js';

// useState that persists to localStorage and stays in sync across components/tabs.
export function useStore(key, initial) {
  const [value, setValue] = useState(() => load(key, initial));
  useEffect(() => {
    const sync = (e) => { if (!e.detail || e.detail === key) setValue(load(key, initial)); };
    const storage = (e) => { if (e.key === key) setValue(load(key, initial)); };
    window.addEventListener('sc:storage', sync); window.addEventListener('storage', storage);
    return () => { window.removeEventListener('sc:storage', sync); window.removeEventListener('storage', storage); };
  }, [key]); // eslint-disable-line
  const set = useCallback((next) => {
    setValue((prev) => { const v = typeof next === 'function' ? next(prev) : next; save(key, v); return v; });
  }, [key]);
  return [value, set];
}
