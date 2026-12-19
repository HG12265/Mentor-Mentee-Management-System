import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.service';
import { STORAGE_KEYS, API_ROUTES } from '../constants';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      if (token) {
        try {
          const res = await api.get(API_ROUTES.AUTH.ME);
          if (res.data) {
            setUser(res.data);
            localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(res.data));
          }
        } catch (err) {
          logout();
        }
      }
      setIsLoading(false);
    };
    verifySession();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post(API_ROUTES.AUTH.LOGIN, { email, password });
    if (res.data && res.data.token) {
      const newToken = res.data.token;
      const userData = res.data.user;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, newToken);
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userData));
      return userData;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_INFO);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
