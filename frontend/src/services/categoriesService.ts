export interface Category {
  id: string;
  name: string;
  description: string | null;
  lessonsCount: number;
  completedLessons: number;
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

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const LESSONS_API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/$/, '');

export const categoriesService = {
  async getCategories(): Promise<Category[]> {
const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const response = await fetch(`${API_URL}/api/categories`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Token jest kluczowy, żeby GetCurrentUserId() w kontrolerze zwróciło CompletedLessons dla ucznia
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      throw new Error('Nie udało się pobrać listy tematów.');
    }

    return response.json();
  },

  async getLessonsByCategory(categoryId: string): Promise<LessonCard[]> {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const response = await fetch(
      `${LESSONS_API_URL}/api/lesson/category/${encodeURIComponent(categoryId)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (!response.ok) {
      throw new Error('Nie udało się pobrać lekcji dla wybranego tematu.');
    }

    return response.json();
  },

  async getLessonById(lessonId: string): Promise<LessonDetails> {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const response = await fetch(
      `${LESSONS_API_URL}/api/lesson/${encodeURIComponent(lessonId)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (!response.ok) {
      throw new Error('Nie udało się pobrać szczegółów lekcji.');
    }

    return response.json();
  },

  async completeLesson(lessonId: string): Promise<CompleteLessonResult> {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const response = await fetch(
      `${LESSONS_API_URL}/api/lesson/${encodeURIComponent(lessonId)}/complete`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        response.status === 401 || response.status === 403
          ? 'Zaloguj się jako uczeń, aby oznaczyć lekcję jako ukończoną.'
          : 'Nie udało się zapisać ukończenia lekcji.'
      );
    }

    return response.json();
  },
};