import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  const [error, setError] = useState(false);

  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  const verify = async () => {
    setLoading(true); setError(false);
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user ?? data.data);
    } catch (e) {
      if (![401, 403].includes(e.response?.status)) setError(true);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    if (localStorage.getItem('token')) verify();
    return () => window.removeEventListener('auth:logout', logout);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.data.token);
    setUser(data.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin: user?.role === 'ADMIN', loading, error, verify, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
