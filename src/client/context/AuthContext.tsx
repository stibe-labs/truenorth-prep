import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UserDTO } from '../../shared/types';
import { apiRequest } from '../lib/api';

type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'authenticated'; user: UserDTO }
  | { status: 'guest'; user: null };

interface AuthContextValue {
  state: AuthState;
  user: UserDTO | null;
  refreshUser: () => Promise<void>;
  setUser: (user: UserDTO | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null });

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: UserDTO | null }>('/api/auth/me');
      if (res.user) {
        setState({ status: 'authenticated', user: res.user });
      } else {
        setState({ status: 'guest', user: null });
      }
    } catch {
      setState({ status: 'guest', user: null });
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const setUser = useCallback((user: UserDTO | null) => {
    if (user) {
      setState({ status: 'authenticated', user });
    } else {
      setState({ status: 'guest', user: null });
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setState({ status: 'guest', user: null });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ state, user: state.user, refreshUser, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
