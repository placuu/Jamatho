import type { FC } from 'react';
import { FileText } from 'lucide-react';
import type { QuizCard } from '../../services/quizzesService';

interface ExamQuizSectionProps {
  quizzes: QuizCard[];
  isLoading: boolean;
  error: string | null;
  variant: 'compact' | 'full';
  onOpenQuiz: (quiz: QuizCard) => void;
}

export const ExamQuizSection: FC<ExamQuizSectionProps> = ({
  quizzes,
  isLoading,
  error,
  variant,
  onOpenQuiz,
}) => {
  const isFull = variant === 'full';

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-extrabold text-ink">
          Sprawdź się na arkuszu
        </h2>
      </div>

      {isLoading ? (
        <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
          Ładowanie arkuszy…
        </div>
      ) : error ? (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-50 border-2 border-red-400 text-xs font-extrabold text-red-700"
        >
          {error}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="p-6 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm text-center text-xs font-bold text-content-secondary">
          Brak arkuszy egzaminacyjnych do wyświetlenia.
        </div>
      ) : (
        <div
          className={
            isFull
              ? 'grid grid-cols-1 lg:grid-cols-2 gap-6'
              : 'grid grid-cols-1 md:grid-cols-2 gap-4'
          }
        >
          {quizzes.map((quiz, index) => (
            <div
              key={quiz.id}
              className={`bg-white rounded-2xl border-[2.5px] border-ink shadow-pop-sm hover:-translate-y-1 cursor-pointer ${
                isFull ? 'p-7 min-h-55' : 'p-5'
              } flex flex-col justify-between`}
              onClick={() => onOpenQuiz(quiz)}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`rounded-xl border-2 border-ink flex items-center justify-center shrink-0 ${
                    isFull ? 'w-12 h-12' : 'w-10 h-10'
                  } ${index === 0 ? 'bg-brand-light' : 'bg-paper'}`}
                >
                  <FileText className={isFull ? 'w-6 h-6 text-brand' : 'w-5 h-5 text-brand'} />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base text-ink">
                    {quiz.title}
                  </h3>
                  <p className="text-xs font-bold text-content-secondary mt-0.5">
                    {quiz.year ?? 'Rok nieznany'}
                    {quiz.timeLimitMinutes != null && ` • ${quiz.timeLimitMinutes} min`}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t-2 border-dashed border-border-light">
                <span className="text-xs font-bold text-content-muted">
                  Próg zaliczenia: {quiz.passingScore}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};