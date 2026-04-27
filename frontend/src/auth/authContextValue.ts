import { createContext } from 'react';
import type { AuthUser, UserRole } from '../types';

export type LoginInput = {
  email: string;
  password: string;
  role?: UserRole;
};

export type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
