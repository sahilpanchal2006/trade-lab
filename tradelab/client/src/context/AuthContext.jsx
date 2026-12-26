import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() =>
    api('/auth/me').then((d) => setUser(d.user)).catch(() => setUser(null)), []);

  useEffect(() => { refresh().finally(() => setLoading(false)); }, [refresh]);

  const send = async (path, method, body) => setUser((await api(path, method, body)).user);

  const value = {
    user, loading, refresh,
    login: (form) => send('/auth/login', 'POST', form),
    register: (form) => send('/auth/register', 'POST', form),
    setMode: (mode) => send('/auth/mode', 'PATCH', { mode }),
    logout: async () => { await api('/auth/logout', 'POST'); setUser(null); },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
