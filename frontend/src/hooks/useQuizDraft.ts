import { useEffect } from 'react';
import type { Responses } from '../utils/quiz';

export interface QuizDraft {
  responses: Responses;
  isStarted: boolean;
}

const draftKey = (draftId: string) => `quiz-progress:${draftId}`;

const isQuizDraft = (value: unknown): value is QuizDraft => {
  if (typeof value !== 'object' || value === null) return false;
  const { responses, isStarted } = value as Record<string, unknown>;
  return (
    typeof isStarted === 'boolean' &&
    typeof responses === 'object' &&
    responses !== null &&
    Object.values(responses).every((item) => typeof item === 'string')
  );
};

export const clearQuizDraft = (draftId: string) => localStorage.removeItem(draftKey(draftId));

export const readQuizDraft = (draftId: string): QuizDraft | null => {
  const saved = localStorage.getItem(draftKey(draftId));
  if (!saved) return null;
  try {
    const parsed: unknown = JSON.parse(saved);
    if (isQuizDraft(parsed)) return parsed;
  } catch {
    // uszkodzony wpis – usuwamy poniżej
  }
  clearQuizDraft(draftId);
  return null;
};

export const useQuizDraftSync = (
  draftId: string,
  responses: Responses,
  isStarted: boolean,
  enabled: boolean
) => {
  useEffect(() => {
    if (!enabled) return;
    const hasProgress = isStarted || Object.values(responses).some((v) => v.length > 0);
    if (hasProgress) {
      localStorage.setItem(draftKey(draftId), JSON.stringify({ responses, isStarted }));
    } else {
      clearQuizDraft(draftId);
    }
  }, [draftId, responses, isStarted, enabled]);
};