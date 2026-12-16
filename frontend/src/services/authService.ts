import { request } from './apiClient';

export interface LoginResult {
  id: number | string;
  username: string;
  email: string;
  role: string;
  token: string;
  experience: number;
}

export const authService = {
  login: (username: string, password: string) =>
    request<LoginResult>('/api/auth/login', {
      method: 'POST', auth: false, body: { username, password },
      errorMessage: 'Nie udało się zalogować.',
    }),

  registerStudent: (body: { username: string; email: string; password: string }) =>
    request<{ token: string }>('/api/auth/register/student', {
      method: 'POST', auth: false, body, errorMessage: 'Nie udało się utworzyć konta.',
    }),

  registerParent: (body: { email: string; password: string; displayName: string | null }) =>
    request<{ token: string }>('/api/auth/register/parent', {
      method: 'POST', auth: false, body, errorMessage: 'Nie udało się utworzyć konta.',
    }),

  resetPassword: (token: string, newPassword: string) =>
    request<void>('/api/auth/reset-password', {
      method: 'POST', auth: false, body: { token, newPassword },
      errorMessage: 'Nie udało się zmienić hasła. Link mógł wygasnąć.',
    }),
};