import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  ArrowBigRight,
  Check,
  CheckCircle2,
  Info,
  Lightbulb,
  Shuffle,
} from 'lucide-react';
import { MathView } from '../components/MathView';
import { LessonText } from '../components/LessonText';
import { QuestionCategoryList } from '../components/QuestionCategoryList';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { QuizDetailsPage } from './QuizDetailsPage';
import { ProfilePage } from './ProfilePage';
import { TopicsPage } from './TopicsPage';
import type { DashboardNavItem } from '../components/Sidebar';
import { categoriesService } from '../services/categoriesService';
import type {
  Category,
  QuestionCategory,
  CompleteLessonResult,
  LessonCard,
  LessonDetails,
} from '../services/categoriesService';
import { quizzesService } from '../services/quizzesService';
import type { QuizCard } from '../services/quizzesService';

interface DashboardPageProps {
  onLogout?: () => void;
}

interface DashboardUser {
  username?: string;
  role?: string;
  streak?: number;
  experience?: number;
  level?: number;
}

const WEEK_DAYS = [
  { label: 'P', done: true },
  { label: 'W', done: true },
  { label: 'Ś', done: true },
  { label: 'C', done: true },
  { label: 'P', done: true },
  { label: 'S', done: false },
  { label: 'N', done: false },
];

const normalizePracticeAnswer = (value: string) =>
  value.trim().replace(/\s+/g, '').toLocaleLowerCase();

const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  'pulpit',
  'tematy',
  'baza',
  'arkusze',
];

const isDashboardNavItem = (
  item: string | null
): item is DashboardNavItem => DASHBOARD_NAV_ITEMS.some((navItem) => navItem === item);

const getQuizIdFromUrl = () =>
  new URLSearchParams(window.location.search).get('quizId') || null;

const getQuestionCategoryIdFromUrl = () =>
  new URLSearchParams(window.location.search).get('categoryId') || null;

const getActiveNavFromUrl = (): DashboardNavItem => {
  const searchParams = new URLSearchParams(window.location.search);
  const section = searchParams.get('section');
  if (searchParams.get('quizId') || searchParams.get('categoryId')) {
    return section === 'baza' ? 'baza' : 'arkusze';
  }
  return isDashboardNavItem(section) ? section : 'pulpit';
};

const getStoredUser = (): DashboardUser | null => {
  const savedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
  return savedUser ? JSON.parse(savedUser) as DashboardUser : null;
};

const setDashboardUrl = (
  section: DashboardNavItem,
  quizId: string | null,
  historyAction: 'push' | 'replace' = 'push',
  categoryId: string | null = null
) => {
  const url = new URL(window.location.href);

  if (section === 'pulpit') {
    url.searchParams.delete('section');
  } else {
    url.searchParams.set('section', section);
  }

  if (quizId) {
    url.searchParams.set('quizId', quizId);
  } else {
    url.searchParams.delete('quizId');
  }

  if (categoryId) {
    url.searchParams.set('categoryId', categoryId);
  } else {
    url.searchParams.delete('categoryId');
  }

  const historyUrl = `${url.pathname}${url.search}${url.hash}`;
  if (historyAction === 'replace') {
    window.history.replaceState(window.history.state, '', historyUrl);
  } else {
    window.history.pushState(window.history.state, '', historyUrl);
  }
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ onLogout }) => {
  const [currentUser, setCurrentUser] = useState<DashboardUser | null>(getStoredUser);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(
    getQuizIdFromUrl
  );
  const [selectedQuestionCategoryId, setSelectedQuestionCategoryId] =
    useState<string | null>(getQuestionCategoryIdFromUrl);
  const [showProfile, setShowProfile] = useState(false);
  const [activeNav, setActiveNav] =
    useState<DashboardNavItem>(getActiveNavFromUrl);
  const previousPage = useRef({
    activeNav,
    selectedQuizId,
    selectedQuestionCategoryId,
  });

  useEffect(() => {
    const handlePopState = () => {
      setSelectedQuizId(getQuizIdFromUrl());
      setSelectedQuestionCategoryId(getQuestionCategoryIdFromUrl());
      setActiveNav(getActiveNavFromUrl());
      setShowProfile(false);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (
      previousPage.current.activeNav === activeNav &&
      previousPage.current.selectedQuizId === selectedQuizId &&
      previousPage.current.selectedQuestionCategoryId ===
        selectedQuestionCategoryId
    ) {
      return;
    }

    previousPage.current = {
      activeNav,
      selectedQuizId,
      selectedQuestionCategoryId,
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeNav, selectedQuestionCategoryId, selectedQuizId]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [questionCategories, setQuestionCategories] = useState<QuestionCategory[]>([]);
  const [isLoadingQuestionCategories, setIsLoadingQuestionCategories] = useState(true);
  const [questionCategoriesError, setQuestionCategoriesError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryLessons, setCategoryLessons] = useState<LessonCard[]>([]);
  const [isLoadingCategoryLessons, setIsLoadingCategoryLessons] = useState(false);
  const [categoryLessonsError, setCategoryLessonsError] = useState<string | null>(null);
  const categoryLessonsRequest = useRef(0);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonDetails | null>(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);
  const [lessonDetailsError, setLessonDetailsError] = useState<string | null>(null);
  const lessonRequest = useRef(0);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});
  const [checkedPractice, setCheckedPractice] = useState<Record<string, boolean>>({});
  const [revealedHintCounts, setRevealedHintCounts] = useState<Record<string, number>>({});
  const [isCompletingLesson, setIsCompletingLesson] = useState(false);
  const [lessonCompletion, setLessonCompletion] = useState<CompleteLessonResult | null>(null);
  const [lessonCompletionError, setLessonCompletionError] = useState<string | null>(null);
  const [quizzes, setQuizzes] = useState<QuizCard[]>([]);
  const [isLoadingQuizzes, setIsLoadingQuizzes] = useState(true);
  const [quizzesError, setQuizzesError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadQuestionCategories = async () => {
      try {
        setIsLoadingQuestionCategories(true);
        const data = await categoriesService.getQuestionCategories();
        if (isMounted) {
          setQuestionCategories(data);
          setQuestionCategoriesError(null);
        }
      } catch (err) {
        if (isMounted) {
          setQuestionCategoriesError(
            err instanceof Error
              ? err.message
              : 'Nie udało się pobrać kategorii zadań.'
          );
        }
      } finally {
        if (isMounted) setIsLoadingQuestionCategories(false);
      }
    };

    loadQuestionCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Załadowanie kategorii z API przy pierwszym renderze komponentu
  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const data = await categoriesService.getCategories();
        if (isMounted) {
          setCategories(data);
          setCategoriesError(null);
        }
      } catch (err) {
        if (isMounted) {
          setCategoriesError(
            err instanceof Error ? err.message : 'Nie udało się pobrać tematów.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingCategories(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);
  // Załadowanie arkuszy z API przy pierwszym renderze komponentu
  useEffect(() => {
    let isMounted = true;

    const loadQuizzes = async () => {
      try {
        setIsLoadingQuizzes(true);
        const data = await quizzesService.getQuizzes();
        if (isMounted) {
          setQuizzes(data);
          setQuizzesError(null);
        }
      } catch (err) {
        if (isMounted) {
          setQuizzesError(
            err instanceof Error ? err.message : 'Nie udało się pobrać arkuszy.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingQuizzes(false);
        }
      }
    };

    loadQuizzes();

    return () => {
      isMounted = false;
    };
  }, []);

  const questionBankQuizzes = quizzes.filter(
    (quiz) => quiz.quizType === 'QUESTION_BANK'
  );
  const visibleCategories = categories.slice(0, 3);
  const activeQuizType =
    activeNav === 'baza' ? 'QUESTION_BANK' : 'FULL_EXAM';
  const quizzesForSection = quizzes.filter(
    (quiz) => quiz.quizType === activeQuizType
  );
  const examQuizzes =
    activeNav === 'arkusze' || activeNav === 'baza'
      ? quizzesForSection
      : quizzesForSection.slice(0, 2);
  const isDashboard = activeNav === 'pulpit';
  const isTopicsPage = activeNav === 'tematy';
  const isExamsPage = activeNav === 'arkusze';
  const selectedQuiz = quizzes.find((quiz) => quiz.id === selectedQuizId);
  const selectedQuestionCategory = questionCategories.find(
    (category) => category.id === selectedQuestionCategoryId
  );
  const roleLabel =
  currentUser?.role === 'Parent' ? 'Konto rodzica' : 'Konto ucznia';
  const displayName = currentUser?.username || 'Uczeń';
  const streak = currentUser?.streak || 0;
  const pageTitle = selectedQuiz?.title ?? {
    pulpit: 'Mój pulpit',
    tematy: 'Tematy',
    baza: 'Baza zadań',
    arkusze: 'Arkusze egzaminacyjne',
    postepy: 'Moje postępy',
  }[activeNav];
  // Pobieramy z currentUser (jeśli backend zwraca te pola) lub ustawiamy domyślne wartości
  const userXp = currentUser?.experience ?? 0;
  const userLevel = currentUser?.level ?? Math.floor(userXp / 500) + 1;

  // Obliczenie postępu w ramach aktualnego poziomu (np. 500 XP na każdy poziom)
  const xpPerLevel = 500;
  const xpInCurrentLevel = userXp % xpPerLevel;
  const xpToNextLevel = xpPerLevel - xpInCurrentLevel;
  const levelProgressPercent = Math.min(
    100,
    Math.round((xpInCurrentLevel / xpPerLevel) * 100)
  );

  // Obliczenia dla kołowego wykresu SVG na podstawie danych z API
  const totalLessons = categories.reduce((sum, c) => sum + c.lessonsCount, 0);
  const totalCompleted = categories.reduce((sum, c) => sum + c.completedLessons, 0);
  const overallPercent =
    totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (overallPercent / 100) * circumference;

  const handleNavigate = (item: DashboardNavItem) => {
    ++categoryLessonsRequest.current;
    ++lessonRequest.current;
    setShowProfile(false);
    setSelectedCategory(null);
    setSelectedQuestionCategoryId(null);
    setSelectedLessonId(null);
    setSelectedLesson(null);
    setDashboardUrl(item, null);
    setSelectedQuizId(null);
    setActiveNav(item);
  };

  const handleOpenProfile = () => {
    setShowProfile(true);
  };

  const handleUsernameChange = (username: string) => {
    setCurrentUser((current) => ({ ...current, username }));
  };

  const updateUserProgress = (
    updates: Pick<DashboardUser, 'experience' | 'level'> &
      Partial<Pick<DashboardUser, 'streak'>>
  ) => {
    setCurrentUser((current) => ({ ...current, ...updates }));

    const userStorage = localStorage.getItem('user') ? localStorage : sessionStorage;
    const savedUser = userStorage.getItem('user');
    if (savedUser) {
      userStorage.setItem(
        'user',
        JSON.stringify({ ...JSON.parse(savedUser), ...updates })
      );
    }
  };

  const handleCloseProfile = () => {
    setShowProfile(false);
  };

  const openQuiz = (quiz: QuizCard) => {
    setSelectedCategory(null);
    setSelectedQuestionCategoryId(null);
    setSelectedLessonId(null);
    setSelectedLesson(null);
    const section = quiz.quizType === 'QUESTION_BANK' ? 'baza' : 'arkusze';
    setDashboardUrl(section, quiz.id);
    setActiveNav(section);
    setSelectedQuizId(quiz.id);
  };

  const handleOpenQuestionCategory = (category: QuestionCategory) => {
    setSelectedCategory(null);
    setSelectedLessonId(null);
    setSelectedLesson(null);
    setDashboardUrl('baza', null, 'push', category.id);
    setSelectedQuestionCategoryId(category.id);
    setActiveNav('baza');
  };

  const closeQuestionCategory = () => {
    setDashboardUrl('baza', null, 'replace');
    setSelectedQuestionCategoryId(null);
  };

  const handleOpenCategory = async (category: Category) => {
    const requestId = ++categoryLessonsRequest.current;
    ++lessonRequest.current;
    setSelectedCategory(category);
    setSelectedLessonId(null);
    setSelectedLesson(null);
    setLessonDetailsError(null);
    setLessonCompletion(null);
    setLessonCompletionError(null);
    setPracticeAnswers({});
    setCheckedPractice({});
    setRevealedHintCounts({});
    setCategoryLessons([]);
    setCategoryLessonsError(null);
    setIsLoadingCategoryLessons(true);

    try {
      const lessons = await categoriesService.getLessonsByCategory(category.id);
      if (requestId === categoryLessonsRequest.current) {
        setCategoryLessons(lessons);
      }
    } catch (err) {
      if (requestId === categoryLessonsRequest.current) {
        setCategoryLessonsError(
          err instanceof Error
            ? err.message
            : 'Nie udało się pobrać lekcji dla wybranego tematu.'
        );
      }
    } finally {
      if (requestId === categoryLessonsRequest.current) {
        setIsLoadingCategoryLessons(false);
      }
    }
  };

  const handleOpenLesson = async (lesson: LessonCard) => {
    const requestId = ++lessonRequest.current;
    setSelectedLessonId(lesson.id);
    setSelectedLesson(null);
    setLessonDetailsError(null);
    setLessonCompletion(null);
    setLessonCompletionError(null);
    setPracticeAnswers({});
    setCheckedPractice({});
    setRevealedHintCounts({});
    setIsLoadingLesson(true);

    try {
      const details = await categoriesService.getLessonById(lesson.id);
      if (requestId === lessonRequest.current) {
        setSelectedLesson(details);
      }
    } catch (err) {
      if (requestId === lessonRequest.current) {
        setLessonDetailsError(
          err instanceof Error ? err.message : 'Nie udało się pobrać szczegółów lekcji.'
        );
      }
    } finally {
      if (requestId === lessonRequest.current) {
        setIsLoadingLesson(false);
      }
    }
  };

  const handleBackToLessons = () => {
    ++lessonRequest.current;
    setSelectedLessonId(null);
    setSelectedLesson(null);
    setLessonDetailsError(null);
    setLessonCompletion(null);
    setLessonCompletionError(null);
    setIsLoadingLesson(false);
  };

  const handleCompleteLesson = async () => {
    if (!selectedLesson || selectedLesson.isCompleted || isCompletingLesson) return;

    try {
      setIsCompletingLesson(true);
      setLessonCompletionError(null);
      const completion = await categoriesService.completeLesson(selectedLesson.id);
      setLessonCompletion(completion);
      updateUserProgress({
        experience: completion.experience,
        level: completion.level,
        streak: completion.streak,
      });
      setSelectedLesson((current) =>
        current ? { ...current, isCompleted: completion.isCompleted } : current
      );
      setCategoryLessons((current) =>
        current.map((lesson) =>
          lesson.id === selectedLesson.id
            ? { ...lesson, isCompleted: completion.isCompleted }
            : lesson
        )
      );
      if (!completion.alreadyCompleted) {
        setCategories((current) =>
          current.map((category) =>
            category.id === selectedLesson.categoryId
              ? {
                  ...category,
                  completedLessons: Math.min(
                    category.completedLessons + 1,
                    category.lessonsCount
                  ),
                }
              : category
          )
        );
      }
    } catch (err) {
      setLessonCompletionError(
        err instanceof Error ? err.message : 'Nie udało się zapisać ukończenia lekcji.'
      );
    } finally {
      setIsCompletingLesson(false);
    }
  };

  const closeQuiz = () => {
    setDashboardUrl(activeNav, null, 'replace');
    setSelectedQuizId(null);
  };

  return (
    <DashboardLayout
      title={
        showProfile
          ? 'Mój profil'
          : selectedLesson?.title ??
            selectedCategory?.name ??
            selectedQuestionCategory?.name ??
            selectedQuiz?.title ??
            pageTitle
      }
      activeNav={activeNav}
      displayName={displayName}
      roleLabel={roleLabel}
      streak={streak}
      onNavigate={handleNavigate}
      onLogout={onLogout}
      onProfileClick={handleOpenProfile}
    >
      {showProfile ? (
        <ProfilePage
          onClose={handleCloseProfile}
          onUsernameChange={handleUsernameChange}
        />
      ) : selectedQuizId ? (
      <QuizDetailsPage
        quizId={selectedQuizId}
        onBack={closeQuiz}
        isQuestionBank={activeNav === 'baza'}
        onProgressUpdate={(experience, level) =>
          updateUserProgress({ experience, level })
        }
      />
      ) : selectedQuestionCategoryId ? (
        <QuizDetailsPage
          quizId={selectedQuestionCategoryId}
          categoryId={selectedQuestionCategoryId}
          categoryTitle={selectedQuestionCategory?.name}
          onBack={closeQuestionCategory}
          isQuestionBank
          onProgressUpdate={(experience, level) =>
            updateUserProgress({ experience, level })
          }
        />
      ) : (
      <div>
          {selectedCategory ? (
            <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-ink bg-brand p-6 text-white shadow-pop-lg sm:flex-row sm:items-center">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-white">
                  {selectedLesson?.title ??
                    (selectedLessonId
                      ? 'Ładowanie lekcji…'
                      : `Lekcje: ${selectedCategory.name}`)}
                </h1>
                {selectedCategory.description && (
                  <p className="mt-2 text-sm font-bold text-blue-100">
                    {selectedCategory.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (selectedLessonId) {
                    handleBackToLessons();
                  } else {
                    ++categoryLessonsRequest.current;
                    setSelectedCategory(null);
                    setCategoryLessons([]);
                    setCategoryLessonsError(null);
                    setIsLoadingCategoryLessons(false);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-extrabold text-ink shadow-pop-sm hover:bg-paper cursor-pointer"
              >
                {selectedLessonId ? 'Wróć do lekcji' : 'Wróć do tematów'}
                <ArrowBigRight className="w-4 h-4 fill-current" />
              </button>
            </div>
          ) : isDashboard ? (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
                  Cześć, {displayName}! Dobrze Cię widzieć.
                </h1>
                <p className="text-sm font-bold text-content-secondary mt-1">
                  Kolejne 15 minut to kolejny krok do Twojego wyniku.
                </p>
              </div>
            </div>
          ) : (
            <section className="mb-8 rounded-3xl border-[3px] border-ink bg-brand p-6 sm:p-8 text-white shadow-pop-lg">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 bg-white/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                  {isTopicsPage ? 'Twój plan nauki' : 'Przygotowanie do egzaminu'}
                </span>
                <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                  {pageTitle}
                </h1>
                <p className="mt-2 text-sm sm:text-base font-bold text-blue-100">
                  {isTopicsPage
                    ? 'Wszystkie tematy do egzaminu ósmoklasisty — ucz się krok po kroku.'
                    : isExamsPage
                      ? 'Wybierz arkusz i sprawdź swoją wiedzę przed egzaminem.'
                      : 'Wybierz sekcję, aby kontynuować naukę.'}
                </p>
              </div>
            </section>
          )}

          {selectedCategory && (
            <section
              aria-live="polite"
              className={
                selectedLessonId
                  ? 'mb-6 rounded-2xl border-[2.5px] border-ink bg-white p-5 shadow-pop-sm'
                  : 'mb-6'
              }
            >
              {isLoadingCategoryLessons ? (
                <p className="text-sm font-bold text-content-secondary">
                  Ładowanie lekcji…
                </p>
              ) : categoryLessonsError ? (
                <p
                  role="alert"
                  className="rounded-xl border-2 border-red-400 bg-red-50 p-3 text-sm font-extrabold text-red-700"
                >
                  {categoryLessonsError}
                </p>
              ) : categoryLessons.length === 0 ? (
                <p className="text-sm font-bold text-content-secondary">
                  Brak lekcji w tym temacie.
                </p>
              ) : selectedLessonId ? (
                isLoadingLesson ? (
                  <p className="text-sm font-bold text-content-secondary">
                    Ładowanie szczegółów lekcji…
                  </p>
                ) : lessonDetailsError ? (
                  <p
                    role="alert"
                    className="rounded-xl border-2 border-red-400 bg-red-50 p-3 text-sm font-extrabold text-red-700"
                  >
                    {lessonDetailsError}
                  </p>
                ) : selectedLesson ? (
                  <div className="space-y-5">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-content-secondary">
                      {selectedLesson.categoryName} · Lekcja {selectedLesson.orderIndex}
                    </p>
                    <div className="rounded-xl bg-paper p-4">
                      <LessonText text={selectedLesson.content} />
                    </div>
                    {selectedLesson.workedExample && (
                      <section className="rounded-xl border-2 border-brand bg-brand-light p-4">
                        <h2 className="mb-3 font-display text-lg font-extrabold text-ink">
                          Przykład krok po kroku
                        </h2>
                        <LessonText text={selectedLesson.workedExample} />
                      </section>
                    )}
                    {selectedLesson.practiceProblems.length > 0 && (
                      <section className="space-y-4">
                        <h2 className="font-display text-lg font-extrabold text-ink">
                          Ćwiczenia
                        </h2>
                        {selectedLesson.practiceProblems.map((problem) => {
                          const answer = practiceAnswers[problem.id] ?? '';
                          const isAnswerChecked = checkedPractice[problem.id] ?? false;
                          const isAnswerCorrect =
                            normalizePracticeAnswer(answer) ===
                            normalizePracticeAnswer(problem.correctAnswere);
                          const revealedHints = revealedHintCounts[problem.id] ?? 0;

                          return (
                            <article
                              key={problem.id}
                              className="space-y-3 rounded-xl border-2 border-ink bg-white p-4"
                            >
                              <p className="text-xs font-extrabold uppercase tracking-wide text-content-secondary">
                                Ćwiczenie {problem.orderIndex}
                              </p>
                              <LessonText text={problem.questionText} />
                              <div className="flex flex-wrap gap-2">
                                <input
                                  type="text"
                                  value={answer}
                                  onChange={(event) => {
                                    setPracticeAnswers((current) => ({
                                      ...current,
                                      [problem.id]: event.target.value,
                                    }));
                                    setCheckedPractice((current) => ({
                                      ...current,
                                      [problem.id]: false,
                                    }));
                                  }}
                                  aria-label={`Odpowiedź do ćwiczenia ${problem.orderIndex}`}
                                  placeholder="Twoja odpowiedź"
                                  className="min-w-0 flex-1 rounded-xl border-2 border-border-light bg-paper px-3 py-2 text-sm font-semibold text-ink focus:border-brand focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCheckedPractice((current) => ({
                                      ...current,
                                      [problem.id]: true,
                                    }))
                                  }
                                  disabled={!answer.trim()}
                                  className="rounded-xl border-2 border-ink bg-sun px-4 py-2 text-sm font-extrabold text-ink disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Sprawdź
                                </button>
                              </div>
                              {isAnswerChecked && (
                                <p
                                  role="status"
                                  className={`text-sm font-extrabold ${
                                    isAnswerCorrect
                                      ? 'text-emerald-700'
                                      : 'text-red-700'
                                  }`}
                                >
                                  {isAnswerCorrect
                                    ? 'Dobra odpowiedź!'
                                    : 'To jeszcze nie ta odpowiedź. Spróbuj ponownie lub skorzystaj z podpowiedzi.'}
                                </p>
                              )}
                              {revealedHints > 0 && (
                                <ol className="space-y-2">
                                  {problem.practiceHints
                                    .slice(0, revealedHints)
                                    .map((hint) => (
                                      <li
                                        key={hint.id}
                                        className="flex gap-2 rounded-lg bg-brand-light p-3 text-sm font-semibold text-ink"
                                      >
                                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                                        <LessonText text={hint.hintText} />
                                      </li>
                                    ))}
                                </ol>
                              )}
                              {revealedHints < problem.practiceHints.length && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedHintCounts((current) => ({
                                      ...current,
                                      [problem.id]: revealedHints + 1,
                                    }))
                                  }
                                  className="inline-flex items-center gap-2 text-sm font-extrabold text-brand hover:underline"
                                >
                                  <Lightbulb className="h-4 w-4" />
                                  Pokaż podpowiedź
                                </button>
                              )}
                            </article>
                          );
                        })}
                      </section>
                    )}
                    {lessonCompletionError && (
                      <p
                        role="alert"
                        className="rounded-xl border-2 border-red-400 bg-red-50 p-3 text-sm font-extrabold text-red-700"
                      >
                        {lessonCompletionError}
                      </p>
                    )}
                    {lessonCompletion && (
                      <p
                        role="status"
                        className="rounded-xl border-2 border-emerald-600 bg-mint p-3 text-sm font-extrabold text-ink"
                      >
                        {lessonCompletion.alreadyCompleted
                          ? 'Ta lekcja była już ukończona.'
                          : `Lekcja ukończona! +${lessonCompletion.xpEarned} XP.`}
                        {lessonCompletion.isLevelUp
                          ? ` Nowy poziom: ${lessonCompletion.level}!`
                          : ''}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleCompleteLesson}
                      disabled={selectedLesson.isCompleted || isCompletingLesson}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-sun px-5 py-3 text-sm font-extrabold text-ink shadow-pop-sm disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-5 w-5" />
                      {selectedLesson.isCompleted
                        ? 'Lekcja ukończona'
                        : isCompletingLesson
                          ? 'Zapisywanie…'
                          : 'Oznacz lekcję jako ukończoną'}
                    </button>
                  </div>
                ) : null
              ) : (
                <ol className="space-y-2">
                  {categoryLessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className={`rounded-2xl border-[2.5px] border-ink shadow-pop-sm ${
                        lesson.isCompleted ? 'bg-mint' : 'bg-paper'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenLesson(lesson)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left ${
                          lesson.isCompleted
                            ? 'hover:bg-accent-mint'
                            : 'hover:bg-brand-light'
                        } focus-visible:outline focus-visible:outline-brand`}
                      >
                        <span className="text-sm font-bold text-ink">
                          {lesson.orderIndex}. {lesson.title}
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span
                            className={`text-xs font-extrabold ${
                              lesson.isCompleted
                                ? 'text-emerald-700'
                                : 'text-content-secondary'
                            }`}
                          >
                            {lesson.isCompleted ? 'Ukończono' : 'Do zrobienia'}
                          </span>
                          {lesson.isCompleted ? null : <ArrowBigRight className="h-4 w-4 'text-emerald-700' fill-current" />}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}

          {/* SIATKA DWUKOLUMNOWA (Lewa główna + Prawa boczna) */}
          <div
            className={`${selectedCategory ? 'hidden' : ''} ${
              isDashboard
                ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start'
                : 'space-y-6'
            }`}
          >
            
            {/* LEWA KOLUMNA (8/12) */}
            <div className={isDashboard ? 'xl:col-span-8 space-y-8' : 'space-y-8'}>
              
              {/* HERO BANNER: Twój kolejny krok */}
              {activeNav === 'pulpit' && (
              <section className="bg-brand rounded-3xl border-[3px] border-ink shadow-pop-lg p-6 sm:p-7 text-white relative overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Lewa część baneru */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-100">
                      <span className="w-2 h-2 rounded-full bg-sun" />
                      <span>Twój kolejny krok</span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                      Równania z jedną niewiadomą
                    </h2>

                    <p className="text-xs sm:text-sm font-bold text-blue-100">
                      Lekcja 5 z 8 • 15 min • 6 zadań
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        className="bg-white hover:bg-sun text-ink font-display font-extrabold text-sm sm:text-base px-5 py-3 rounded-2xl border-[3px] border-ink shadow-pop-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>Kontynuuj naukę</span>
                        <ArrowBigRight className="w-4 h-4 stroke-3 fill-current" />
                      </button>
                      <span className="text-xs font-extrabold text-blue-100">
                        Zadanie 3 z 6
                      </span>
                    </div>
                  </div>

                  {/* Prawa część baneru: Krok po kroku */}
                  <div className="md:col-span-5">
                    <div className="graph-paper text-ink rounded-2xl border-[3px] border-ink shadow-pop-sm p-4 text-center">
                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-content-muted mb-2">
                        <span>Krok po kroku</span>
                        <span className="bg-sun border border-ink text-ink px-1.5 py-0.5 rounded-md">
                          +15 XP
                        </span>
                      </div>

                      <div className="font-display text-xl font-extrabold text-ink">
                        <MathView math="3x + 6 = 21" />
                      </div>

                      <div className="my-1.5 flex items-center justify-center gap-2">
                        <div className="h-0.5 flex-1 bg-border-light" />
                        <span className="text-[11px] font-extrabold text-brand bg-brand-light px-2 py-0.5 rounded-md border border-ink">
                          −6
                        </span>
                        <div className="h-0.5 flex-1 bg-border-light" />
                      </div>

                      <div className="font-display text-lg font-extrabold text-ink mb-2.5">
                        <MathView math="3x = 15" />
                      </div>

                      <div className="inline-flex items-center justify-center gap-1.5 bg-mint border-2 border-ink rounded-xl px-4 py-1 text-sm font-extrabold text-ink shadow-2xs">
                        <MathView math="x = 5" />
                        <Check className="w-4 h-4 stroke-3" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>)}

              {/* SEKCJA: Twoje tematy (pobrane z categoriesService) */}
              {isTopicsPage ? (
                <TopicsPage
                  categories={categories}
                  isLoading={isLoadingCategories}
                  error={categoriesError}
                  onSelectCategory={handleOpenCategory}
                />
              ) : isDashboard ? (
              <section>
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">
                      Twoje tematy
                    </h2>
                    <p className="text-xs font-bold text-content-secondary">
                      Wszystko, czego potrzebujesz na egzaminie. Krok po kroku.
                    </p>
                  </div>
                  
                </div>

                {isLoadingCategories ? (
                  <div
                    className={
                      isTopicsPage
                        ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                    }
                  >
                    {Array.from({ length: 3 }, (_, index) => index + 1).map((n) => (
                      <div
                        key={n}
                        className="h-36 bg-white/70 rounded-2xl border-[2.5px] border-ink/20 animate-pulse"
                      />
                    ))}
                  </div>
                ) : categoriesError ? (
                  <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-400 text-xs font-extrabold text-red-700">
                    {categoriesError}
                  </div>
                ) : categories.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
                    Brak tematów do wyświetlenia.
                  </div>
                ) : (
                  <div
                    className={
                      isTopicsPage
                        ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                    }
                  >
                    {visibleCategories.map((category, index) => {
                      const percent =
                        category.lessonsCount > 0
                          ? Math.round(
                              (category.completedLessons / category.lessonsCount) * 100
                            )
                          : 0;

                      const isCompleted =
                        category.lessonsCount > 0 &&
                        category.completedLessons >= category.lessonsCount;
                      const isActive =
                        !isCompleted && category.completedLessons > 0;

                      return (
                        <div
                          key={category.id}
                          className={`bg-white rounded-2xl border-[2.5px] p-4 flex flex-col justify-between transition-all hover:-translate-y-1 cursor-pointer ${
                            isActive
                              ? 'border-brand shadow-[4px_4px_0_0_#3157D5]'
                              : 'border-ink shadow-pop-sm'
                          }`}
                          onClick={() => handleOpenCategory(category)}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`w-8 h-8 rounded-xl border-2 border-ink flex items-center justify-center font-display font-extrabold text-sm ${
                                  isCompleted
                                    ? 'bg-mint text-ink'
                                    : isActive
                                    ? 'bg-brand text-white'
                                    : 'bg-paper text-ink'
                                }`}
                              >
                                {index + 1}
                              </span>

                              {isCompleted ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-mint/40 text-ink border border-ink px-2 py-0.5 rounded-full">
                                  <Check className="w-3 h-3 stroke-3" />
                                  Ukończono
                                </span>
                              ) : isActive ? (
                                <span className="text-[11px] font-extrabold bg-brand-light text-brand border border-brand px-2.5 py-0.5 rounded-full">
                                  W trakcie
                                </span>
                              ) : (
                                <span className="text-[11px] font-extrabold bg-paper text-content-secondary border border-border-light px-2.5 py-0.5 rounded-full">
                                 Rozpocznij
                                </span>
                              )}
                            </div>

                            <h3
                              className="font-display font-extrabold text-ink mt-3.5 leading-snug text-base"
                            >
                              {category.name}
                            </h3>
                            {category.description && (
                              <p className="text-xs font-semibold text-content-secondary mt-1 line-clamp-1">
                                {category.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-5">
                            <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
                              <span className="text-content-secondary">
                                {category.completedLessons} z {category.lessonsCount} lekcji
                              </span>
                              <span className={isCompleted ? 'text-emerald-700' : 'text-ink'}>
                                {percent}%
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-paper rounded-full border border-ink overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isCompleted ? 'bg-mint' : 'bg-brand'
                                }`}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
              ) : null}
{isDashboard && (
                <section>
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <h2 className="font-display text-xl font-extrabold text-ink">
                        Baza zadań
                      </h2>
                      <p className="text-xs font-bold text-content-secondary">
                        Wybierz zestaw zadań i ćwicz przed egzaminem.
                      </p>
                    </div>
                  </div>

                  {isLoadingQuizzes ? (
                    <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
                      Ładowanie bazy zadań…
                    </div>
                  ) : quizzesError ? (
                    <div
                      role="alert"
                      className="p-4 rounded-2xl bg-red-50 border-2 border-red-400 text-xs font-extrabold text-red-700"
                    >
                      {quizzesError}
                    </div>
                  ) : questionBankQuizzes.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
                      Brak zadań w bazie do wyświetlenia.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {questionBankQuizzes.slice(0, 2).map((quiz) => (
                        <button
                          key={quiz.id}
                          type="button"
                          onClick={() => openQuiz(quiz)}
                          className="bg-white rounded-2xl border-[2.5px] border-ink shadow-pop-sm hover:-translate-y-1 p-5 flex flex-col justify-between text-left transition-transform cursor-pointer"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl border-2 border-ink bg-brand-light flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5 text-brand" />
                            </div>
                            <div>
                              <h3 className="font-display font-extrabold text-base text-ink">
                                {quiz.title}
                              </h3>
                              <p className="text-xs font-bold text-content-secondary mt-0.5">
                                {quiz.year ?? 'Zestaw zadań'}
                              </p>
                            </div>
                          </div>
                          <span className="mt-5 pt-3.5 border-t-2 border-dashed border-border-light inline-flex items-center gap-1 text-xs font-extrabold text-brand">
                            Rozwiąż zadania
                            <ArrowBigRight className="w-3.5 h-3.5 fill-current" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}
              {activeNav === 'baza' && (
                <QuestionCategoryList
                  categories={questionCategories}
                  isLoading={isLoadingQuestionCategories}
                  error={questionCategoriesError}
                  onSelectCategory={handleOpenQuestionCategory}
                />
              )}
              {/* SEKCJA: Sprawdź się na arkuszu */}
              {activeNav !== 'tematy' && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-extrabold text-ink">
                    {activeNav === 'baza'
                      ? 'Zadania z bazy'
                      : 'Sprawdź się na arkuszu'}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      handleNavigate(activeNav === 'arkusze' ? 'pulpit' : 'arkusze')
                    }
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-brand hover:underline cursor-pointer"
                  >
                  </button>
                </div>

                {isLoadingQuizzes ? (
                  <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
                    Ładowanie arkuszy…
                  </div>
                ) : quizzesError ? (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl bg-red-50 border-2 border-red-400 text-xs font-extrabold text-red-700"
                  >
                    {quizzesError}
                  </div>
                ) : examQuizzes.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
                    {activeNav === 'baza'
                      ? 'Brak zadań w bazie do wyświetlenia.'
                      : 'Brak arkuszy egzaminacyjnych do wyświetlenia.'}
                  </div>
                ) : (
                  <div
                    className={
                      isExamsPage
                        ? 'grid grid-cols-1 lg:grid-cols-2 gap-6'
                        : 'grid grid-cols-1 md:grid-cols-2 gap-4'
                    }
                  >
                    {examQuizzes.map((quiz, index) => (
                      <div
                        key={quiz.id}
                        className={`bg-white rounded-2xl border-[2.5px] border-ink shadow-pop-sm hover:-translate-y-1 cursor-pointer ${
                          isExamsPage ? 'p-7 min-h-55' : 'p-5'
                        } flex flex-col justify-between`}
                        onClick={() => openQuiz(quiz)}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`rounded-xl border-2 border-ink flex items-center justify-center shrink-0 ${
                              isExamsPage ? 'w-12 h-12' : 'w-10 h-10'
                            } ${index === 0 ? 'bg-brand-light' : 'bg-paper'
                            }`}
                          >
                            <FileText
                              className={isExamsPage ? 'w-6 h-6 text-brand' : 'w-5 h-5 text-brand'}
                            />
                          </div>
                          <div>
                            <h3 className="font-display font-extrabold text-base text-ink">
                              {quiz.title}
                            </h3>
                            <p className="text-xs font-bold text-content-secondary mt-0.5">
                              {quiz.year ?? 'Rok nieznany'}
                              {quiz.timeLimitMinutes != null &&
                                ` • ${quiz.timeLimitMinutes} min`}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 pt-3.5 border-t-2 border-dashed border-border-light flex items-center justify-between">
                          <span className="text-xs font-bold text-content-muted">
                            Próg zaliczenia: {quiz.passingScore}
                          </span>
                          
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              )}

              
            </div>

            {/* PRAWA KOLUMNA WIDŻETÓW (4/12) */}
            {isDashboard && (
            <aside className="xl:col-span-4 space-y-6">
              {/* WIDŻET: Twój poziom i XP */}
              <div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-sun border-2 border-ink flex items-center justify-center font-display font-extrabold text-sm text-ink shadow-2xs">
                      {userLevel}
                    </div>
                    <h2 className="font-display text-lg font-extrabold text-ink">
                      Poziom {userLevel}
                    </h2>
                  </div>

                  <span className="text-[11px] font-extrabold bg-brand-light text-brand border border-ink px-2.5 py-0.5 rounded-full">
                    {userXp} XP łącznie
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-1.5">
                  <div>
                    <span className="font-display text-xl font-extrabold text-ink">
                      {xpInCurrentLevel}
                    </span>
                    <span className="text-xs font-bold text-content-secondary">
                      {' '}/ {xpPerLevel} XP
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-content-muted">
                    do poziomu {userLevel + 1}
                  </span>
                </div>

                <div className="w-full h-3 bg-paper rounded-full border-2 border-ink overflow-hidden">
                  <div
                    className="h-full bg-sun rounded-full transition-all duration-300"
                    style={{ width: `${levelProgressPercent}%` }}
                  />
                </div>

                <div className="mt-3.5 pt-3 border-t-2 border-dashed border-border-light flex items-center justify-between text-xs font-bold text-content-secondary">
                  <span>
                    Brakuje <strong className="font-extrabold text-ink">{xpToNextLevel} XP</strong> do awansu
                  </span>
                  <span className="font-extrabold text-ink">
                    {levelProgressPercent}%
                  </span>
                </div>
              </div>
              {/* WIDŻET 2: Twój postęp */}
              <div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    Twój postęp
                  </h2>
                  <Info className="w-4 h-4 text-content-muted" />
                </div>

                <div className="flex items-center gap-5">
                  {/* Donut Chart SVG */}
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                      <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        fill="none"
                        stroke="#E6ECFF"
                        strokeWidth="10"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        fill="none"
                        stroke="#3157D5"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-display text-xl font-extrabold text-ink leading-none">
                        {overallPercent}%
                      </span>
                      <span className="text-[10px] font-bold text-content-muted mt-0.5">
                        planu nauki
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="font-display text-xl font-extrabold text-ink">
                      {totalCompleted} z {totalLessons}
                    </div>
                    <div className="text-xs font-bold text-content-secondary">
                      lekcji ukończonych
                    </div>
                    <span className="inline-block mt-2 bg-mint/45 text-ink border border-ink text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg">
                      Dobry rytm, tak trzymaj!
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t-2 border-dashed border-border-light flex items-center justify-between text-xs font-extrabold text-content-secondary">
                  <span>
                    Jeszcze {Math.max(0, totalLessons - totalCompleted)} lekcji do końca planu
                  </span>
                  <ArrowBigRight className="w-4 h-4 text-brand fill-current" />
                </div>
              </div>

              {/* WIDŻET 3: Twój tydzień (85 / 100 min) */}
              <div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    Twój tydzień
                  </h2>
                  <span className="text-xs font-bold text-content-muted">
                    8–14 marca
                  </span>
                </div>

                {/* Dni tygodnia P W Ś C P S N */}
                <div className="grid grid-cols-7 gap-1.5 text-center mb-5">
                  {WEEK_DAYS.map((day, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-extrabold text-content-muted">
                        {day.label}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center text-xs font-extrabold ${
                          day.done
                            ? 'bg-brand text-white shadow-2xs'
                            : 'bg-paper text-content-muted'
                        }`}
                      >
                        {day.done ? <Check className="w-4 h-4 stroke-3" /> : '–'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-baseline justify-between mb-1.5">
                  <div>
                    <span className="font-display text-xl font-extrabold text-ink">85</span>
                    <span className="text-xs font-bold text-content-secondary"> / 100 min</span>
                  </div>
                  <span className="text-[11px] font-bold text-content-muted">
                    cel tygodniowy
                  </span>
                </div>

                <div className="w-full h-3 bg-paper rounded-full border-2 border-ink overflow-hidden">
                  <div className="h-full bg-brand rounded-full" style={{ width: '85%' }} />
                </div>

                <p className="text-xs font-bold text-content-secondary mt-2.5">
                  Jeszcze 15 minut i cel osiągnięty!
                </p>
              </div>

              {/* WIDŻET 4: Szybki trening */}
              <div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-lilac border-2 border-ink flex items-center justify-center text-ink font-extrabold">
                    ⚡
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    Szybki trening
                  </h2>
                </div>

                <p className="text-xs sm:text-sm font-bold text-content-secondary leading-relaxed mb-4">
                  10 zadań z różnych tematów. Sprawdź, co już umiesz.
                </p>

                <button
                  type="button"
                  className="w-full h-12 rounded-2xl text-white font-display font-extrabold text-base flex items-center justify-center gap-2 jamatho-btn cursor-pointer"
                >
                  <span>Losuj zadania</span>
                  <Shuffle className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </aside>
            )}

          </div>
      </div>
      )}
    </DashboardLayout>
  );
};