import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, setToken } from '../services/api';
import { normalizeUser } from '../utils/adapters';

const AuthContext = createContext(null);
const USER_KEY = 'edunexus-user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return normalizeUser(JSON.parse(localStorage.getItem(USER_KEY))); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const restore = async () => {
      const hasToken = localStorage.getItem('edunexus-token');
      if (!hasToken) { if (mounted) setLoading(false); return; }
      try {
        const data = await authApi.me();
        const next = normalizeUser(data.user);
        if (!mounted) return;
        setUser(next);
        localStorage.setItem(USER_KEY, JSON.stringify(next));
      } catch {
        setToken(null);
        localStorage.removeItem(USER_KEY);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    restore();
    return () => { mounted = false; };
  }, []);

  const persistSession = (data) => {
    const next = normalizeUser(data.user);
    setToken(data.token);
    setUser(next);
    localStorage.setItem(USER_KEY, JSON.stringify(next));
    return next;
  };

  const login = async ({ email, password }) => persistSession(await authApi.login(email, password));
  const register = async ({ name, email, password, role }) => persistSession(await authApi.register({ name, email, password, role }));
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(USER_KEY);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
