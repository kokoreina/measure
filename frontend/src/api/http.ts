import axios, { AxiosError } from 'axios';

const fallbackApiBaseUrl = 'http://localhost:3000';

export const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.trim() || fallbackApiBaseUrl;

const storageKey = 'p8-auth-session';

export const http = axios.create({
  baseURL: apiBaseUrl,
});

http.interceptors.request.use((config) => {
  const rawSession = window.localStorage.getItem(storageKey);
  if (rawSession) {
    const session = JSON.parse(rawSession) as { token?: string };
    if (session.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  }

  return config;
});

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Unexpected error. Please try again.';
  }

  const axiosError = error as AxiosError<{ message?: string | string[] }>;
  const message = axiosError.response?.data?.message;
  if (Array.isArray(message)) {
    return message.join(', ');
  }

  return message ?? 'Đã xảy ra lỗi. Vui lòng thử lại.';
}
