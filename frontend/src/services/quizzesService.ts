import { API_URL, request } from "./apiClient";

export interface QuizCard {
  id: string; // Guid z C# w JSON przychodzi jako string
  title: string;
  year: number | null;
  quizType: string;
  timeLimitMinutes: number | null;
  passingScore: number | null;
}

export interface QuizAnswer {
  id: string;
  answerText: string;
  subQuestionGroup: number;
}

export interface QuizQuestion {
  id: string;
  questionNumber?: number;
  questionText: string;
  questionType: string;
  points: number;
  imageUrl: string | null;
  sourceTitle?: string;
  sourceYear?: number | null;
  quizAnswers: QuizAnswer[];
}

export interface QuizDetails {
  id: string;
  title: string;
  year: number | null;
  timeLimitMinutes: number | null;
  passingScore: number;
  quizQuestions: QuizQuestion[];
}

export interface SubmitQuizAnswer {
  questionId: string;
  selectedAnswers: string[];
  gapAnswers: GapAnswerInput[];
  selfAssessedPoints: number | null;
}

export interface GapAnswerInput {
  gapIndex: number;
  value: string;
}

export interface SubmitQuizPayload {
  quizId: string | null;
  answers: SubmitQuizAnswer[];
}

export interface QuestionResult {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
  explanation: string | null;
  selectedAnswerIds: string[];
  correctAnswerIds: string[];
  correctGapAnswers: string[];
}

export interface QuizResult {
  totalPointsEarned: number;
  maxPossiblePoints: number;
  percentage: number;
  isPassed: boolean | null;
  xpEarned: number;
  totalXp: number;
  isLevelUp: boolean;
  newLevel: number;
  questionResults: QuestionResult[];
}

const get = <T>(path: string, errorMessage: string) =>
  request<T>(path, { errorMessage, useServerMessage: false});

export const quizzesService = {
  getQuizzes: () => 
    get<QuizCard[]>('/api/quizzes', 'Nie udało się pobrać listy arkuszy.'), 
  
  getQuizById: (id: string) =>
    get<QuizDetails>(`/api/quizzes/${encodeURIComponent(id)}`, 'Nie udało się pobrać arkusza.'),

  submitQuiz: (payload: SubmitQuizPayload) =>
    request<QuizResult>(`/api/quizzes/submit`,{
      method: 'POST',
      body: payload,
      errorMessage: 'Nie udało się sprawdzić egzaminu.',
      useServerMessage: false
    }),

  getImageUrl(imageUrl: string | null): string | null {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    const cleanPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
    return `${API_URL}${cleanPath}`;
  },
};