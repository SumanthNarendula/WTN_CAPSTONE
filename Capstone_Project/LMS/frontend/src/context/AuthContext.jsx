import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ls_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const persistAuth = useCallback((authData) => {
    localStorage.setItem('ls_access_token', authData.accessToken);
    localStorage.setItem('ls_refresh_token', authData.refreshToken);
    localStorage.setItem('ls_user', JSON.stringify(authData.user));
    setUser(authData.user);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('ls_access_token');
    localStorage.removeItem('ls_refresh_token');
    localStorage.removeItem('ls_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('ls_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/users/me')
      .then((res) => {
        const d = res.data.data;
        const nextUser = {
          id: d.id,
          fullName: d.fullName,
          email: d.email,
          role: d.role,
          status: d.status,
          department: d.department,
          avatarUrl: d.avatarUrl,
        };
        localStorage.setItem('ls_user', JSON.stringify(nextUser));
        setUser(nextUser);
      })
      .catch(() => clearAuth())
      .finally(() => setLoading(false));
  }, [clearAuth]);

  const login = async (email, password, expectedRole) => {
    const res = await api.post('/auth/login', { email, password });
    const auth = res.data.data;
    const role = auth?.user?.role;

    // The backend role is authoritative. Never trust a role chosen in the UI:
    // if the selected portal does not match the account, revoke the freshly
    // issued refresh token and refuse to establish a session.
    if (expectedRole && role !== expectedRole) {
      try {
        await api.post('/auth/logout', { refreshToken: auth.refreshToken });
      } catch {
        // Clear the local session regardless so the UI stays deterministic.
      }
      clearAuth();
      const error = new Error('ROLE_MISMATCH');
      error.code = 'ROLE_MISMATCH';
      error.actualRole = role;
      throw error;
    }

    persistAuth(auth);
    return auth.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    persistAuth(res.data.data);
    return res.data.data.user;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('ls_refresh_token');
    try {
      await api.post('/auth/logout', { refreshToken });
    } catch {
      // Clear local session regardless
    }
    clearAuth();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
