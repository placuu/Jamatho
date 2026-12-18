import { useEffect, useRef, useState, type FC } from 'react';
import { QuestionCategoryList } from '../components/QuestionCategoryList';
import { TopicCategories } from '../components/TopicCategories';
import { ExamQuizSection } from '../components/dashboard/ExamQuizSection';
import { NextStepBanner } from '../components/dashboard/NextStepBanner';
import { SectionHero } from '../components/dashboard/SectionHero';
import { TopicLessonsHeader } from '../components/dashboard/TopicLessonsHeader';
import { LevelWidget } from '../components/dashboard/widgets/LevelWidget';
import { ProgressWidget } from '../components/dashboard/widgets/ProgressWidget';
import { QuickTrainingWidget } from '../components/dashboard/widgets/QuickTrainingWidget';
import { LessonList } from '../components/lessons/LessonList';
import { LessonView } from '../components/lessons/LessonView';
import type { DashboardNavItem } from '../components/Sidebar';
import { useAsyncList } from '../hooks/useAsyncList';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useTopicLessons } from '../hooks/useTopicLessons';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  categoriesService,
  type CompleteLessonResult,
  type QuestionCategory,
} from '../services/categoriesService';
import { quizzesService, type QuizCard } from '../services/quizzesService';
import {
  getActiveNavFromUrl,
  getQuestionCategoryIdFromUrl,
  getQuizIdFromUrl,
  getTopicIdFromUrl,
  isProfileFromUrl,
  setDashboardUrl,
  setProfileUrl,
} from '../utils/dashboardUrl';
import { ProfilePage } from './ProfilePage';
import { QuizDetailsPage } from './QuizDetailsPage';
import { TopicsPage } from './TopicsPage';
import { WzoryDefinicjePage } from './WzoryDefinicjePage';

interface DashboardPageProps {
  onLogout?: () => void;
}

export const DashboardPage: FC<DashboardPageProps> = ({ onLogout }) => {
  const user = useCurrentUser();
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(getQuizIdFromUrl);
  const [selectedQuestionCategoryId, setSelectedQuestionCategoryId] = useState<string | null>(
    getQuestionCategoryIdFromUrl
  );
  const [showProfile, setShowProfile] = useState(isProfileFromUrl);
  const [activeNav, setActiveNav] = useState<DashboardNavItem>(getActiveNavFromUrl);

  const topics = useTopicLessons(activeNav);
  const { openCategory, reset: resetTopics } = topics;

  const {
    data: categories,
    setData: setCategories,
    isLoading: isLoadingCategories,
    error: categoriesError,
  } = useAsyncList(() => categoriesService.getCategories(), 'Nie udało się pobrać tematów.');
  const {
    data: questionCategories,
    setData: setQuestionCategories,
    isLoading: isLoadingQuestionCategories,
    error: questionCategoriesError,
  } = useAsyncList(
    () => categoriesService.getQuestionCategories(),
    'Nie udało się pobrać kategorii zadań.'
  );
  const {
    data: quizzes,
    isLoading: isLoadingQuizzes,
    error: quizzesError,
  } = useAsyncList(() => quizzesService.getQuizzes(), 'Nie udało się pobrać arkuszy.');

  // Przewijanie do góry przy zmianie strony
  const previousPage = useRef({ activeNav, selectedQuizId, selectedQuestionCategoryId });
  useEffect(() => {
    const previous = previousPage.current;
    if (
      previous.activeNav === activeNav &&
      previous.selectedQuizId === selectedQuizId &&
      previous.selectedQuestionCategoryId === selectedQuestionCategoryId
    ) {
      return;
    }
    previousPage.current = { activeNav, selectedQuizId, selectedQuestionCategoryId };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeNav, selectedQuestionCategoryId, selectedQuizId]);

  // Przycisk "wstecz" w przeglądarce
  useEffect(() => {
    const handlePopState = () => {
      setSelectedQuizId(getQuizIdFromUrl());
      setSelectedQuestionCategoryId(getQuestionCategoryIdFromUrl());
      setActiveNav(getActiveNavFromUrl());
      setShowProfile(isProfileFromUrl());

      const category = categories.find((item) => item.id === getTopicIdFromUrl());
      if (category) {
        void openCategory(category, false);
      } else {
        resetTopics();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [categories, openCategory, resetTopics]);

  // Dane pochodne
  const isDashboard = activeNav === 'pulpit';
  const isTopicsPage = activeNav === 'tematy';
  const isExamsPage = activeNav === 'arkusze';
  const quizType = activeNav === 'baza' ? 'QUESTION_BANK' : 'FULL_EXAM';
  const quizzesForSection = quizzes.filter((quiz) => quiz.quizType === quizType);
  const examQuizzes =
    isExamsPage || activeNav === 'baza' ? quizzesForSection : quizzesForSection.slice(0, 2);
  const selectedQuiz = quizzes.find((quiz) => quiz.id === selectedQuizId);
  const selectedQuestionCategory = questionCategories.find(
    (category) => category.id === selectedQuestionCategoryId
  );
  const totalLessons = categories.reduce((sum, c) => sum + c.lessonsCount, 0);
  const totalCompleted = categories.reduce((sum, c) => sum + c.completedLessons, 0);

  const pageTitle =
    selectedQuiz?.title ??
    {
      pulpit: 'Mój pulpit',
      tematy: 'Tematy',
      baza: 'Baza zadań',
      arkusze: 'Arkusze egzaminacyjne',
      wzory: 'Wzory i definicje',
      postepy: 'Moje postępy',
    }[activeNav];

  // Nawigacja
  const handleNavigate = (item: DashboardNavItem) => {
    resetTopics();
    setShowProfile(false);
    setSelectedQuestionCategoryId(null);
    setDashboardUrl(item, null);
    setSelectedQuizId(null);
    setActiveNav(item);
  };

  const handleOpenProfile = () => {
    resetTopics();
    setSelectedQuizId(null);
    setSelectedQuestionCategoryId(null);
    setProfileUrl();
    setShowProfile(true);
  };

  const handleCloseProfile = () => {
    setDashboardUrl('pulpit', null);
    setShowProfile(false);
  };

  const handleBackToDashboard = () => {
    resetTopics();
    setDashboardUrl('pulpit', null);
    setActiveNav('pulpit');
    setShowProfile(false);
    setSelectedQuestionCategoryId(null);
    setSelectedQuizId(null);
  };

  const openQuiz = (quiz: QuizCard) => {
    resetTopics();
    setSelectedQuestionCategoryId(null);
    const section = quiz.quizType === 'QUESTION_BANK' ? 'baza' : 'arkusze';
    setDashboardUrl(section, quiz.id);
    setActiveNav(section);
    setSelectedQuizId(quiz.id);
  };

  const closeQuiz = () => {
    setDashboardUrl(activeNav, null, 'replace');
    setSelectedQuizId(null);
  };

  const openQuestionCategory = (category: QuestionCategory) => {
    resetTopics();
    setDashboardUrl('baza', null, 'push', category.id);
    setSelectedQuestionCategoryId(category.id);
    setActiveNav('baza');
  };

  const closeQuestionCategory = () => {
    setDashboardUrl('baza', null, 'replace');
    setSelectedQuestionCategoryId(null);
  };

  const handleLessonCompleted = (completion: CompleteLessonResult) => {
    const lesson = topics.selectedLesson;
    user.updateProgress({
      experience: completion.experience,
      level: completion.level,
      streak: completion.streak,
    });
    if (!lesson) return;

    topics.markLessonCompleted(lesson.id, completion.isCompleted);

    if (!completion.alreadyCompleted) {
      setCategories((current) =>
        current.map((category) =>
          category.id === lesson.categoryId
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
  };

  const handleProgressUpdate = (experience: number, level: number) =>
    user.updateProgress({ experience, level });

  const handleQuestionCompleted = (completedCategoryId: string) => {
    setQuestionCategories((current) =>
      current.map((category) =>
        category.id === completedCategoryId
          ? {
              ...category,
              completedQuestions: Math.min(
                category.completedQuestions + 1,
                category.questionCount
              ),
            }
          : category
      )
    );
  };

  const displayName = user.currentUser?.username || 'Uczeń';
  const roleLabel = user.currentUser?.role === 'Parent' ? 'Konto rodzica' : 'Konto ucznia';

  return (
    <DashboardLayout
      title={
        showProfile
          ? 'Mój profil'
          : topics.selectedLesson?.title ??
            topics.selectedCategory?.name ??
            selectedQuestionCategory?.name ??
            selectedQuiz?.title ??
            pageTitle
      }
      activeNav={activeNav}
      displayName={displayName}
      roleLabel={roleLabel}
      showStreak={user.currentUser?.role !== 'Parent'}
      streak={user.currentUser?.streak || 0}
      onNavigate={handleNavigate}
      onLogout={onLogout}
      onProfileClick={handleOpenProfile}
    >
      {activeNav === 'wzory' ? (
        <WzoryDefinicjePage onBackToDashboard={handleBackToDashboard} />
      ) : showProfile ? (
        <ProfilePage onClose={handleCloseProfile} onUsernameChange={user.setUsername} />
      ) : selectedQuizId ? (
        <QuizDetailsPage
          quizId={selectedQuizId}
          onBack={closeQuiz}
          isQuestionBank={activeNav === 'baza'}
          onProgressUpdate={handleProgressUpdate}
        />
      ) : selectedQuestionCategoryId ? (
        <QuizDetailsPage
          quizId={selectedQuestionCategoryId}
          categoryId={selectedQuestionCategoryId}
          categoryTitle={selectedQuestionCategory?.name}
          onBack={closeQuestionCategory}
          isQuestionBank
          onProgressUpdate={handleProgressUpdate}
          onQuestionCompleted={handleQuestionCompleted}
        />
      ) : (
        <div>
          {topics.selectedCategory ? (
            <TopicLessonsHeader
              title={
                topics.selectedLesson?.title ??
                (topics.selectedLessonId
                  ? 'Ładowanie lekcji…'
                  : `Lekcje: ${topics.selectedCategory.name}`)
              }
              description={topics.selectedCategory.description}
              backLabel={topics.selectedLessonId ? 'Wróć do lekcji' : 'Wróć do tematów'}
              onBack={topics.selectedLessonId ? topics.backToLessons : topics.backToTopicList}
            />
          ) : isDashboard ? (
            <div className="mb-6">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
                Cześć, {displayName}! Dobrze Cię widzieć.
              </h1>
              <p className="mt-1 text-sm font-bold text-content-secondary">
                Kolejne 15 minut to kolejny krok do Twojego wyniku.
              </p>
            </div>
          ) : (
            <SectionHero
              badge={isTopicsPage ? 'Twój plan nauki' : 'Przygotowanie do egzaminu'}
              title={pageTitle}
              description={
                isTopicsPage
                  ? 'Wszystkie tematy do egzaminu ósmoklasisty — ucz się krok po kroku.'
                  : isExamsPage
                    ? 'Wybierz arkusz i sprawdź swoją wiedzę przed egzaminem.'
                    : 'Wybierz sekcję, aby kontynuować naukę.'
              }
            />
          )}

          {topics.selectedCategory && (
            <section
              aria-live="polite"
              className={
                topics.selectedLessonId
                  ? 'mb-6 rounded-2xl border-[2.5px] border-ink bg-white p-5 shadow-pop-sm'
                  : 'mb-6'
              }
            >
              {topics.isLoadingLessons ? (
                <p className="text-sm font-bold text-content-secondary">Ładowanie lekcji…</p>
              ) : topics.lessonsError ? (
                <p
                  role="alert"
                  className="rounded-xl border-2 border-red-400 bg-red-50 p-3 text-sm font-extrabold text-red-700"
                >
                  {topics.lessonsError}
                </p>
              ) : topics.lessons.length === 0 ? (
                <p className="text-sm font-bold text-content-secondary">
                  Brak lekcji w tym temacie.
                </p>
              ) : !topics.selectedLessonId ? (
                <LessonList lessons={topics.lessons} onOpenLesson={topics.openLesson} />
              ) : topics.isLoadingLesson ? (
                <p className="text-sm font-bold text-content-secondary">
                  Ładowanie szczegółów lekcji…
                </p>
              ) : topics.lessonError ? (
                <p
                  role="alert"
                  className="rounded-xl border-2 border-red-400 bg-red-50 p-3 text-sm font-extrabold text-red-700"
                >
                  {topics.lessonError}
                </p>
              ) : topics.selectedLesson ? (
                <LessonView
                  key={topics.selectedLesson.id}
                  lesson={topics.selectedLesson}
                  onCompleted={handleLessonCompleted}
                />
              ) : null}
            </section>
          )}

          <div
            className={`${topics.selectedCategory ? 'hidden' : ''} ${
              isDashboard
                ? 'grid grid-cols-1 items-start gap-6 xl:grid-cols-12'
                : 'space-y-6'
            }`}
          >
            <div className={isDashboard ? 'space-y-8 xl:col-span-8' : 'space-y-8'}>
              {isDashboard && <NextStepBanner />}

              {isTopicsPage ? (
                <TopicsPage
                  categories={categories}
                  isLoading={isLoadingCategories}
                  error={categoriesError}
                  onSelectCategory={openCategory}
                />
              ) : isDashboard ? (
                <TopicCategories
                  categories={categories.slice(0, 3)}
                  isLoading={isLoadingCategories}
                  error={categoriesError}
                  variant="compact"
                  onSelectCategory={openCategory}
                />
              ) : null}

              {isDashboard && (
                <section>
                  <div className="mb-4">
                    <h2 className="font-display text-xl font-extrabold text-ink">Baza zadań</h2>
                    <p className="text-xs font-bold text-content-secondary">
                      Wybierz kategorię zadań i ćwicz przed egzaminem.
                    </p>
                  </div>
                  <QuestionCategoryList
                    categories={questionCategories}
                    isLoading={isLoadingQuestionCategories}
                    error={questionCategoriesError}
                    onSelectCategory={openQuestionCategory}
                    variant="compact"
                    limit={3}
                    showHeader={false}
                  />
                </section>
              )}

              {activeNav === 'baza' && (
                <QuestionCategoryList
                  categories={questionCategories}
                  isLoading={isLoadingQuestionCategories}
                  error={questionCategoriesError}
                  onSelectCategory={openQuestionCategory}
                />
              )}

              {activeNav !== 'tematy' && activeNav !== 'baza' && (
                <ExamQuizSection
                  quizzes={examQuizzes}
                  isLoading={isLoadingQuizzes}
                  error={quizzesError}
                  variant={isExamsPage ? 'full' : 'compact'}
                  onOpenQuiz={openQuiz}
                />
              )}
            </div>

            {isDashboard && (
              <aside className="space-y-6 xl:col-span-4">
                <LevelWidget
                  level={user.level}
                  xp={user.xp}
                  xpInCurrentLevel={user.xpInCurrentLevel}
                  xpPerLevel={user.xpPerLevel}
                  xpToNextLevel={user.xpToNextLevel}
                  progressPercent={user.levelProgressPercent}
                />
                <ProgressWidget totalLessons={totalLessons} totalCompleted={totalCompleted} />
                <QuickTrainingWidget />
              </aside>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};