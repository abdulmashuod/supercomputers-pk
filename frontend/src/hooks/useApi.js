import { useCallback, useEffect, useRef, useState } from 'react';

// Loads data from the API layer with loading / error state, and refreshes after any write.
export function useApi(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const alive = useRef(true); const fnRef = useRef(fn); fnRef.current = fn;
  const run = useCallback((silent) => {
    if (!enabled) return;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current().then((data) => alive.current && setState({ data, loading: false, error: null }), (error) => alive.current && setState((s) => ({ data: silent ? s.data : null, loading: false, error })));
  }, [enabled]); // eslint-disable-line
  useEffect(() => { alive.current = true; run(false); return () => { alive.current = false; }; }, [run, ...deps]); // eslint-disable-line
  useEffect(() => { const h = () => run(true); window.addEventListener('sc:storage', h); return () => window.removeEventListener('sc:storage', h); }, [run]);
  return { ...state, reload: () => run(false) };
}
