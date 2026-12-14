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

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

const authHeaders = (): Record<string, string> => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const usersService = {
  async getMe(): Promise<UserProfile> {
    const response = await fetch(`${API_URL}/api/users/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || 'Nie udało się pobrać profilu użytkownika.');
    }

    return response.json();
  },

  async updateMe(dto: UpdateUserProfileDto): Promise<UserProfile> {
    const response = await fetch(`${API_URL}/api/users/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(dto),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || 'Nie udało się zaktualizować profilu.');
    }

    return response.json();
  },

  async changePassword(dto: ChangePasswordDto): Promise<string> {
    const response = await fetch(`${API_URL}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(dto),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message || 'Nie udało się zmienić hasła.');
    }

    return data?.message || 'Hasło zostało pomyślnie zmienione!';
  },
  async forgotPassword(dto: ForgotPasswordDto): Promise<string> {
    const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dto),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message || 'Nie udało się wysłać linku resetującego hasło.',
      );
    }

    return (
      data?.message ||
      'Jeśli podany adres e-mail istnieje w bazie, wysłaliśmy na niego link do resetu hasła.'
    );
  },
};