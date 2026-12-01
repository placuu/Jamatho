export interface InviteCodeResponse {
  code: string;
}

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const parentStudentService = {
  async generateInviteCode(): Promise<InviteCodeResponse> {
    const response = await fetch(`${API_URL}/api/parentstudent/invite-code`, {
      method: 'POST',
      headers: authHeaders(),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || 'Nie udało się wygenerować kodu zaproszenia.');
    }

    return response.json();
  },

  async linkAccount(code: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/parentstudent/link`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ code: code.trim() }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || 'Nie udało się połączyć kont.');
    }
  },
};
