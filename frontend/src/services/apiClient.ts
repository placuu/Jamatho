import { getToken } from '../utils/authStorage';

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number; // bez "parameter properties": tsconfig ma erasableSyntaxOnly
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Komunikat z odpowiedzi błędu: "tekst", { message }, { title } (ProblemDetails) lub surowy tekst */
const readServerMessage = async (response: Response): Promise<string | null> => {
  const text = await response.text().catch(() => '');
  if (!text) return null;
  try {
    const body: unknown = JSON.parse(text);
    if (typeof body === 'string') return body;
    if (body && typeof body === 'object') {
      const { message, title } = body as { message?: unknown; title?: unknown };
      if (typeof message === 'string') return message;
      if (typeof title === 'string') return title;
    }
    return null;
  } catch {
    return text;
  }
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean; // domyślnie true
  errorMessage: string; // komunikat awaryjny
  useServerMessage?: boolean; // domyślnie true; false = zawsze errorMessage
}

export const request = async <T>(path: string, options: RequestOptions): Promise<T> => {
  const { method = 'GET', body, auth = true, errorMessage, useServerMessage = true } = options;
  const token = auth ? getToken() : null;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Nie udało się połączyć z API. Sprawdź adres, CORS i certyfikat HTTPS.', 0);
  }

  if (!response.ok) {
    const serverMessage = useServerMessage ? await readServerMessage(response) : null;
    throw new ApiError(serverMessage || errorMessage, response.status);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T; // puste ciało (np. linkAccount) nie rzuca
};

export const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;