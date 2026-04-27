import { useCallback, useMemo, useState, type PropsWithChildren } from 'react';
import { login as loginRequest, register as registerRequest } from '../api/authApi';
import {
  AuthContext,
  type AuthContextValue,
  type AuthSession,
  type LoginInput,
  type RegisterInput,
} from './authContextValue';

const storageKey = 'p8-auth-session';

function readSession(): AuthSession | null {
  const rawSession = window.localStorage.getItem(storageKey);
  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession) as AuthSession;
  } catch {
    window.localStorage.removeItem(storageKey);
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession());

  const saveSession = useCallback((nextSession: AuthSession) => {
    window.localStorage.setItem(storageKey, JSON.stringify(nextSession));
    setSession(nextSession);
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const response = await loginRequest(input);
      const token = response.accessToken ?? response.token;
      if (!token) {
        throw new Error('Phản hồi đăng nhập không có JWT token');
      }

      saveSession({
        token,
        user: response.user,
      });
    },
    [saveSession],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const response = await registerRequest(input);
      const token = response.accessToken ?? response.token;
      if (!token) {
        throw new Error('Phản hồi đăng ký không có JWT token');
      }

      saveSession({
        token,
        user: response.user,
      });
    },
    [saveSession],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(storageKey);
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: session?.token ?? null,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      login,
      register,
      logout,
    }),
    [login, logout, register, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
