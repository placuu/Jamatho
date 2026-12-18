import { useCallback, useRef, useState } from 'react';
import type { DashboardNavItem } from '../components/Sidebar';
import { categoriesService } from '../services/categoriesService';
import type { Category, LessonCard, LessonDetails } from '../services/categoriesService';
import { getTopicIdFromUrl, setDashboardUrl } from '../utils/dashboardUrl';

export const useTopicLessons = (activeNav: DashboardNavItem) => {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [lessons, setLessons] = useState<LessonCard[]>([]);
  const [isLoadingLessons, setIsLoadingLessons] = useState(false);
  const [lessonsError, setLessonsError] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonDetails | null>(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const lessonsRequest = useRef(0);
  const lessonRequest = useRef(0);

  /** Czyści wszystko i unieważnia trwające żądania */
  const reset = useCallback(() => {
    ++lessonsRequest.current;
    ++lessonRequest.current;
    setSelectedCategory(null);
    setLessons([]);
    setLessonsError(null);
    setIsLoadingLessons(false);
    setSelectedLessonId(null);
    setSelectedLesson(null);
    setLessonError(null);
    setIsLoadingLesson(false);
  }, []);

  const openCategory = useCallback(
    async (category: Category, updateHistory = true) => {
      if (updateHistory) {
        setDashboardUrl(activeNav, null, 'push', null, category.id);
      }

      const requestId = ++lessonsRequest.current;
      ++lessonRequest.current;
      setSelectedCategory(category);
      setSelectedLessonId(null);
      setSelectedLesson(null);
      setLessonError(null);
      setLessons([]);
      setLessonsError(null);
      setIsLoadingLessons(true);

      try {
        const result = await categoriesService.getLessonsByCategory(category.id);
        if (requestId === lessonsRequest.current) setLessons(result);
      } catch (err) {
        if (requestId === lessonsRequest.current) {
          setLessonsError(
            err instanceof Error
              ? err.message
              : 'Nie udało się pobrać lekcji dla wybranego tematu.'
          );
        }
      } finally {
        if (requestId === lessonsRequest.current) setIsLoadingLessons(false);
      }
    },
    [activeNav]
  );

  const backToTopicList = () => {
    if (getTopicIdFromUrl()) {
      window.history.back();
      return;
    }

    ++lessonsRequest.current;
    setSelectedCategory(null);
    setLessons([]);
    setLessonsError(null);
    setIsLoadingLessons(false);
    setDashboardUrl(activeNav, null, 'replace');
  };

  const openLesson = async (lesson: LessonCard) => {
    const requestId = ++lessonRequest.current;
    setSelectedLessonId(lesson.id);
    setSelectedLesson(null);
    setLessonError(null);
    setIsLoadingLesson(true);

    try {
      const details = await categoriesService.getLessonById(lesson.id);
      if (requestId === lessonRequest.current) setSelectedLesson(details);
    } catch (err) {
      if (requestId === lessonRequest.current) {
        setLessonError(
          err instanceof Error ? err.message : 'Nie udało się pobrać szczegółów lekcji.'
        );
      }
    } finally {
      if (requestId === lessonRequest.current) setIsLoadingLesson(false);
    }
  };

  const backToLessons = () => {
    ++lessonRequest.current;
    setSelectedLessonId(null);
    setSelectedLesson(null);
    setLessonError(null);
    setIsLoadingLesson(false);
  };

  const markLessonCompleted = (lessonId: string, isCompleted: boolean) => {
    setSelectedLesson((current) => (current ? { ...current, isCompleted } : current));
    setLessons((current) =>
      current.map((lesson) => (lesson.id === lessonId ? { ...lesson, isCompleted } : lesson))
    );
  };

  return {
    selectedCategory,
    lessons,
    isLoadingLessons,
    lessonsError,
    selectedLessonId,
    selectedLesson,
    isLoadingLesson,
    lessonError,
    openCategory,
    backToTopicList,
    openLesson,
    backToLessons,
    markLessonCompleted,
    reset,
  };
};