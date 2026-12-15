import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { api } from '../api/index.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [ready, setReady] = useState(false);
  useEffect(() => { let on = true; api.me().then((u) => on && setUser(u), () => on && setUser(null)).finally(() => on && setReady(true)); return () => { on = false; }; }, []);
  const login = useCallback(async (b) => { const r = await api.login(b); setUser(r.user); return r.user; }, []);
  const register = useCallback(async (b) => { const r = await api.register(b); setUser(r.user); return r.user; }, []);
  const logout = useCallback(async () => { await api.logout(); setUser(null); }, []);
  const refresh = useCallback(async () => setUser(await api.me()), []);
  const value = useMemo(() => ({ user, ready, login, register, logout, refresh }), [user, ready, login, register, logout, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
