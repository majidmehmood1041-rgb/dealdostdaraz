import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!localStorage.getItem('dd_token')) { setLoading(false); return; }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('dd_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const saveSession = (data) => {
    localStorage.setItem('dd_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => saveSession((await api.post('/auth/login', { email, password })).data);
  const register = async (payload) => saveSession((await api.post('/auth/register', payload)).data);
  const logout = () => { localStorage.removeItem('dd_token'); setUser(null); };

  const toggleWishlist = async (productId) => {
    const { data } = await api.post(`/auth/wishlist/${productId}`);
    await loadUser();
    return data.added;
  };

  const inWishlist = (id) => !!user?.wishlist?.some((p) => (p._id || p) === id);

  return (
    <AuthContext.Provider value={{
      user, setUser, loading, login, register, logout, isAdmin: user?.role === 'admin', toggleWishlist, inWishlist, saveSession,
    }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
