import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('medical_token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('medical_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    let active = true;
    async function hydrate() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await authApi.profile();
        if (!active) return;
        setUser(data.user);
        localStorage.setItem('medical_user', JSON.stringify(data.user));
      } catch {
        if (!active) return;
        localStorage.removeItem('medical_token');
        localStorage.removeItem('medical_user');
        setToken(null);
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      async login(credentials) {
        const data = await authApi.login(credentials);
        localStorage.setItem('medical_token', data.token);
        localStorage.setItem('medical_user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return data;
      },
      logout() {
        localStorage.removeItem('medical_token');
        localStorage.removeItem('medical_user');
        setToken(null);
        setUser(null);
      },
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
