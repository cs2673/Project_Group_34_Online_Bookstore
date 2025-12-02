import React, { createContext, useContext, useEffect, useState } from 'react';
import { login as apiLogin, signup as apiSignup } from './api.js';

const AuthContext = createContext(null);

const STORAGE_KEY = 'bookstore_auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed.user || null);
        setToken(parsed.token || null);
      }
    } catch (e) {
      console.warn('Failed to load auth from storage', e);
    } finally {
      setInitializing(false);
    }
  }, []);

  function saveAuth(next) {
    if (!next || !next.user || !next.token) {
      localStorage.removeItem(STORAGE_KEY);
      setUser(null);
      setToken(null);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setUser(next.user);
    setToken(next.token);
  }

  async function login(credentials) {
    const data = await apiLogin(credentials);
    saveAuth(data);
    return data;
  }

  async function signup(credentials) {
    const data = await apiSignup(credentials);
    saveAuth(data);
    return data;
  }

  function logout() {
    saveAuth(null);
  }

  const value = {
    user,
    token,
    initializing,
    login,
    signup,
    logout,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
