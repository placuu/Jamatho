import { ApiError, request } from "./apiClient";

export interface Category {
  id: string;
  name: string;
  description: string | null;
  lessonsCount: number;
  completedLessons: number;
}

export interface QuestionCategory {
  id: string;
  name: string;
  description: string | null;
  categoryIndex: number;
  questionCount: number;
  completedQuestions: number;
}

export interface CategoryQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  points: number;
  questionType: string;
  imageUrl: string | null;
  sourceTitle: string;
  sourceYear: number | null;
  isCompleted: boolean;
  answers: {
    id: string;
    answerText: string;
    subQuestionGroup: number;
  }[];
}

export interface LessonCard {
  id: string;
  title: string;
  orderIndex: number;
  isCompleted: boolean;
}

export interface PracticeHint {
  id: string;
  stepOrder: number;
  hintText: string;
}

export interface PracticeProblem {
  id: string;
  orderIndex: number;
  questionText: string;
  correctAnswere: string;
  imageUrl: string | null;  
  practiceHints: PracticeHint[];
}

export interface LessonDetails extends LessonCard {
  categoryId: string;
  categoryName: string;
  content: string;
  workedExample: string;
  practiceProblems: PracticeProblem[];
}

export interface CompleteLessonResult {
  isCompleted: boolean;
  alreadyCompleted: boolean;
  xpEarned: number;
  experience: number;
  level: number;
  isLevelUp: boolean;
  streak: number;
}

const get = <T>(path: string, errorMessage: string) =>
  request<T>(path, { errorMessage, useServerMessage: false});


export const categoriesService = {
  getCategories: () => get<Category[]>('/api/categories', 'Nie udało się pobrać listy tematów'),
  getQuestionCategories: () =>
    get<QuestionCategory[]>(`/api/categories/questions`, 'Nie udało się pobrać kategorii zadań'),
  getQuestionsByCategory: (id: string) =>
    get<CategoryQuestion[]>(`/api/questions/category/${encodeURIComponent(id)}`, 'Nie udało się pobrać zadań dla danej kategorii.'),
  getLessonsByCategory: (id: string) =>
    get<LessonCard[]>(`/api/lesson/category/${encodeURIComponent(id)}`, 'Nie udało się pobrać lekcji dla danej kategorii.'), 
  getLessonById: (id: string) =>
    get<LessonDetails>(`/api/lesson/${encodeURIComponent(id)}`, 'Nie udało się pobrać szczegółów lekcji.'), 
  
  async completeLesson(lessonId: string, solvedProblemsIds: string[] = []){
    try{
      return await request<CompleteLessonResult>(
        `/api/lesson/${encodeURIComponent(lessonId)}/complete`,
        { method: 'POST', body: { solvedProblemsIds }, useServerMessage: false,
        errorMessage: 'Nie udało się zapisać ukończenia lekcji'}
      );
    } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)){
      throw new ApiError('Zaloguj się jako uczeń, aby oznaczyć lekcję jako zakończoną', err.status);
    } 
    throw err;
    }
  },
};