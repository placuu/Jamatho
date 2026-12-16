import type { FC } from 'react';
import { ArrowBigRight } from 'lucide-react';
import type { LessonCard } from '../../services/categoriesService';

interface LessonListProps {
  lessons: LessonCard[];
  onOpenLesson: (lesson: LessonCard) => void;
}

export const LessonList: FC<LessonListProps> = ({ lessons, onOpenLesson }) => (
  <ol className="space-y-2">
    {lessons.map((lesson) => (
      <li
        key={lesson.id}
        className={`rounded-2xl border-[2.5px] border-ink shadow-pop-sm ${
          lesson.isCompleted ? 'bg-mint' : 'bg-paper'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenLesson(lesson)}
          className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left ${
            lesson.isCompleted ? 'hover:bg-accent-mint' : 'hover:bg-brand-light'
          } focus-visible:outline focus-visible:outline-brand`}
        >
          <span className="text-sm font-bold text-ink">
            {lesson.orderIndex}. {lesson.title}
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span
              className={`text-xs font-extrabold ${
                lesson.isCompleted ? 'text-emerald-700' : 'text-content-secondary'
              }`}
            >
              {lesson.isCompleted ? 'Ukończono' : 'Do zrobienia'}
            </span>
            {!lesson.isCompleted && <ArrowBigRight className="h-4 w-4 fill-current" />}
          </span>
        </button>
      </li>
    ))}
  </ol>
);