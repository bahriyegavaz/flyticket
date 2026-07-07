import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:5001';
const TOKEN_KEY = 'flyticketAuthToken';
const USER_KEY = 'flyticketAuthUser';

const AuthContext = createContext(null);

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(() => loadSavedUser());
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = () => {
    setToken('');
    setUser(null);
    setLoading(false);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    delete axios.defaults.headers.common.Authorization;
  };

  const saveSession = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    setLoading(false);
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    axios.defaults.headers.common.Authorization = `Bearer ${nextToken}`;
  };

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const savedUser = loadSavedUser();

    if (!savedToken) {
      setLoading(false);
      return;
    }

    if (savedUser) {
      setUser(savedUser);
    }

    axios
      .get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${savedToken}` },
      })
      .then(res => {
        saveSession(savedToken, res.data.user);
      })
      .catch(() => {
        clearSession();
      });
  }, []);

  const login = async ({ email, password }) => {
    const res = await axios.post(`${API}/auth/login`, { email, password });
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await axios.post(`${API}/auth/register`, payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        register,
        logout: clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}