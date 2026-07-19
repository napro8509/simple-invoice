import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  bootstrapSession,
  registerSessionExpiredHandler,
  setSession,
} from '@app/helpers/axios';
import { saveSession, clearSession } from '@app/helpers/secureStorage';
import { authService } from '@app/services';
import type { AuthSession } from '@app/types';

interface AuthContextValue {
  isBootstrapping: boolean;
  session: AuthSession | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [session, setSessionState] = useState<AuthSession | null>(null);

  useEffect(() => {
    registerSessionExpiredHandler(() => setSessionState(null));
    bootstrapSession()
      .then(restored => setSessionState(restored))
      .finally(() => setIsBootstrapping(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const tokens = await authService.login(username, password);
    const profile = await authService.getUserProfile(tokens.access_token);

    const orgToken = profile.memberships?.[0]?.token;
    if (!orgToken) {
      throw new Error('No organisation found for this user.');
    }

    const newSession: AuthSession = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      orgToken,
      user: profile,
    };

    setSession(newSession);
    await saveSession(newSession);
    setSessionState(newSession);
  }, []);

  const logout = useCallback(async () => {
    setSession(null);
    await clearSession();
    setSessionState(null);
  }, []);

  const value = useMemo(
    () => ({ isBootstrapping, session, login, logout }),
    [isBootstrapping, session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
