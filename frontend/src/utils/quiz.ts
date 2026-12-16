import type { CategoryQuestion } from '../services/categoriesService';
import type { QuizQuestion } from '../services/quizzesService';

export type Responses = Record<string, string>;

/** Jedna reguła porównania: bez spacji i wielkości liter, przecinek = kropka */
export const normalizeAnswer = (value: string) =>
  value.trim().toLowerCase().replace(',', '.').replace(/\s+/g, '');

export const isAnswerCorrect = (answer: string, expected: string) => {
  const normalized = normalizeAnswer(answer);
  return normalized !== '' && normalized === normalizeAnswer(expected);
};

export const answerKey = (questionId: string, part: number | string) => `${questionId}-${part}`;
export const optionLetter = (index: number) => String.fromCharCode(65 + index);

export const getAnswerGroups = (question: QuizQuestion): number[] =>
  Array.from(new Set(question.quizAnswers.map((a) => a.subQuestionGroup))).sort((a, b) => a - b);

/** Dzieli treść zadania z lukami na polecenie i szablon po "Odpowiedź:" */
export const parseGapFill = (questionText: string) => {
  const [first, ...rest] = questionText.split(/(?:^|\r?\n)\s*Odpowiedź:\s*/i);
  const hasMarker = rest.length > 0;
  const template = hasMarker ? rest.join('\n').trim() : questionText;
  return {
    prompt: hasMarker ? first.trim() : '',
    template,
    gapNumbers: Array.from(template.matchAll(/\{\{(\d+)\}\}/g)).map((m) => Number(m[1])),
  };
};

export const toQuizQuestion = (q: CategoryQuestion): QuizQuestion => ({
  id: q.id,
  questionNumber: q.questionNumber,
  questionText: q.questionText,
  questionType: q.questionType,
  points: q.points,
  imageUrl: q.imageUrl,
  sourceTitle: q.sourceTitle,
  sourceYear: q.sourceYear,
  quizAnswers: q.answers,
});