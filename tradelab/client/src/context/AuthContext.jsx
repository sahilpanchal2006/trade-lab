import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';
import i18n from '../i18n.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() =>
    api('/auth/me').then((d) => setUser(d.user)).catch((error) => { if (error.status === 401) setUser(null); }), []);

  useEffect(() => { refresh().finally(() => setLoading(false)); }, [refresh]);
  useEffect(() => { if (user?.language) i18n.changeLanguage(user.language); }, [user?.language]);

  const send = async (path, method, body) => setUser((await api(path, method, body)).user);

  const value = {
    user, loading, refresh,
    login: (form) => send('/auth/login', 'POST', form),
    register: (form) => send('/auth/register', 'POST', form),
    setMode: (mode) => send('/auth/mode', 'PATCH', { mode }),
    preferences: (body) => send('/auth/preferences', 'PATCH', body),
    riskQuiz: (answers) => send('/auth/risk-quiz', 'POST', { answers }),
    logout: async () => { await api('/auth/logout', 'POST'); setUser(null); },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
