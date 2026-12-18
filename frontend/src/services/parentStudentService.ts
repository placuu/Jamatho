import { request } from "./apiClient";

export interface InviteCodeResponse {
  code: string;
}
export interface LinkedAccount {
  id: string;
  username: string;
  email: string;
  linkedAt?: string | null;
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

  getLinkedParents: () =>
    request<LinkedAccount[]>('/api/parentstudent/parents', {
      errorMessage: 'Nie udało się pobrać połączonych kont rodziców.',
    }),

  getLinkedChildren: () =>
    request<LinkedAccount[]>('/api/parentstudent/children', {
      errorMessage: 'Nie udało się pobrać połączonych kont uczniów.',
    }),
};
