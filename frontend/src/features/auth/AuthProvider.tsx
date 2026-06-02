'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { logout as apiLogout, me } from '@/features/auth/authApi';

type AuthContextValue = {
  userEmail: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (email: string) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    me()
      .then((data) => setUserEmail(data.email))
      .catch(() => {})
      .finally(() => setIsReady(true));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      userEmail,
      isAuthenticated: userEmail !== null,
      isReady,
      login(email: string) {
        setUserEmail(email);
      },
      async logout() {
        await apiLogout().catch(() => {});
        setUserEmail(null);
      }
    }),
    [isReady, userEmail]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
