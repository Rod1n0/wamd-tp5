import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const TOKEN_KEY = '@dztech_auth_token';
const USER_KEY = '@dztech_auth_user';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  const persistSession = useCallback(async (nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    setSessionNotice('');
    try {
      await AsyncStorage.multiSet([
        [TOKEN_KEY, nextToken],
        [USER_KEY, JSON.stringify(nextUser)],
      ]);
    } catch {
      // Ignore storage persistence errors
    }
  }, []);

  const clearSession = useCallback(async (notice = '') => {
    setUser(null);
    setToken(null);
    if (notice) {
      setSessionNotice(notice);
    }
    try {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateAuth() {
      try {
        const pairs = await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY]);
        const savedToken = pairs[0]?.[1];
        const savedUserRaw = pairs[1]?.[1];

        if (!savedToken) {
          return;
        }

        if (!cancelled) {
          setToken(savedToken);
          if (savedUserRaw) {
            try {
              setUser(JSON.parse(savedUserRaw));
            } catch {
              // Ignore malformed JSON
            }
          }
        }

        // Verify saved JWT against GET /api/auth/me
        try {
          const res = await api.getCurrentUser(savedToken);
          if (!cancelled && res?.user) {
            setUser(res.user);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
          }
        } catch (err) {
          if (!cancelled && err.status === 401) {
            await clearSession('Your session expired. Please sign in again.');
          }
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    }

    hydrateAuth();
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await api.login({ email, password });
      await persistSession(res.user, res.token);
      return res;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const res = await api.register({ name, email, password });
      if (res.token) {
        await persistSession(res.user, res.token);
        return res;
      }
      const loginRes = await api.login({ email, password });
      await persistSession(loginRes.user, loginRes.token);
      return loginRes;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    await clearSession('');
  }, [clearSession]);

  const handleAuthExpired = useCallback(async () => {
    await clearSession('Your session expired. Please sign in again.');
  }, [clearSession]);

  const dismissNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        initializing,
        sessionNotice,
        dismissNotice,
        login,
        register,
        logout,
        handleAuthExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
