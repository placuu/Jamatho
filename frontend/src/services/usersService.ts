import { request } from "./apiClient";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string | null;
  level: number;
  experience: number;
  streak: number;
}

export interface UpdateUserProfileDto {
  username?: string;
  email?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordDto {
  email: string;
}


export const usersService = {
  getMe: () =>
    request<UserProfile>('/api/users/me', {
      method: 'GET',
      errorMessage: 'Nie udało się pobrać profilu użytkownika.'
    }),

  updateMe: (dto: UpdateUserProfileDto) =>
    request<UserProfile> ('/api/users/me', {
      method: 'PUT',
      body: dto,
      errorMessage: 'Nie udało się zaktualizować profilu.',
    }),

  changePassword: async (dto: ChangePasswordDto): Promise<string> => {
    const data = await request<{ message?: string }>('/api/auth/change-password', {
      method: 'POST',
      body: dto,
      errorMessage: 'Nie udało się zmienić hasła.',
    });

    return data?.message || 'Hasło zostało pomyślnie zmienione!';
  },

  forgotPassword: async (dto: ForgotPasswordDto): Promise<string> => {
    const data = await request<{ message?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: dto,
      errorMessage: 'Nie udało się wysłać linku resetującego hasło.',
    });

    return (
      data?.message ||
      'Jeśli podany adres e-mail istnieje w bazie, wysłaliśmy na niego link do resetu hasła.'
    );
  },
};