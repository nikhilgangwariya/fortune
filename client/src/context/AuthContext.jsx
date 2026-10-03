import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('sara_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      if (res.success && res.user) {
        setUser(res.user);
      } else {
        localStorage.removeItem('sara_token');
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
    // Auto-refresh balance every 12 seconds when logged in
    const interval = setInterval(() => {
      if (localStorage.getItem('sara_token')) {
        api.getBalance().then((res) => {
          if (res.success && res.balance !== undefined) {
            setUser((prev) => (prev ? { ...prev, balance: res.balance } : prev));
          }
        }).catch(() => {});
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [fetchUser]);

  const login = async (mobile, password) => {
    const res = await api.login({ mobile, password });
    if (res.success && res.token) {
      localStorage.setItem('sara_token', res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, mobile, password, referralCode) => {
    const res = await api.register({ name, mobile, password, referralCode });
    if (res.success && res.token) {
      localStorage.setItem('sara_token', res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('sara_token');
    setUser(null);
  };

  const refreshBalance = async () => {
    if (!localStorage.getItem('sara_token')) return;
    try {
      const res = await api.getBalance();
      if (res.success && res.balance !== undefined) {
        setUser((prev) => (prev ? { ...prev, balance: res.balance } : prev));
      }
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        fetchUser,
        refreshBalance,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
