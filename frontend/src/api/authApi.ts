import { http } from './http';
import type { AuthUser, UserRole } from '../types';

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthResponse = {
  accessToken?: string;
  token?: string;
  user: AuthUser;
};

export async function login(payload: LoginPayload & { role?: UserRole }) {
  const { data } = await http.post<AuthResponse>('/auth/login', {
    email: payload.email,
    password: payload.password,
  });

  return data;
}

export async function register(payload: RegisterPayload) {
  const { data: user } = await http.post<AuthUser>('/auth/register', payload);
  const { data } = await http.post<AuthResponse>('/auth/login', {
    email: payload.email,
    password: payload.password,
  });

  return {
    ...data,
    user: data.user ?? user,
  };
}
