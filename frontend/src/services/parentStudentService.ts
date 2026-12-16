import { request } from "./apiClient";

export interface InviteCodeResponse {
  code: string;
}

export const parentStudentService = {
  generateInviteCode: () => 
    request<InviteCodeResponse>(`/api/parentstudent/invite-code`, {
      method: 'POST',
      errorMessage: 'Nie udało się wygenerować kodu zaproszenia.',
  }),
 linkAccount: (code: string) =>
  request<void>('/api/parentstudent/link', {
    method: 'POST',
    body: { code: code.trim() },
    errorMessage: 'Nie udało się połączyć kont.',
  }),
};
