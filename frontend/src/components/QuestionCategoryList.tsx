import type { FC } from 'react';
import { ArrowBigRight } from 'lucide-react';
import type { QuestionCategory } from '../services/categoriesService';

interface QuestionCategoryListProps {
  categories: QuestionCategory[];
  isLoading: boolean;
  error: string | null;
  onSelectCategory: (category: QuestionCategory) => void;
}

export const QuestionCategoryList: FC<QuestionCategoryListProps> = ({
  categories,
  isLoading,
  error,
  onSelectCategory,
}) => (
  <section className="space-y-4">
    <div>
      <h2 className="font-display text-xl font-extrabold text-ink">
        Zadania według kategorii
      </h2>
      <p className="text-xs font-bold text-content-secondary">
        Wybierz kategorię, aby rozwiązać przypisane do niej zadania.
      </p>
    </div>

    {isLoading ? (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => index + 1).map((number) => (
          <div
            key={number}
            className="h-36 animate-pulse rounded-2xl border-[2.5px] border-ink/20 bg-white/70"
          />
        ))}
      </div>
    ) : error ? (
      <div
        role="alert"
        className="rounded-2xl border-2 border-red-400 bg-red-50 p-4 text-xs font-extrabold text-red-700"
      >
        {error}
      </div>
    ) : categories.length === 0 ? (
      <div className="rounded-2xl border-[2.5px] border-ink bg-white p-6 text-center text-xs font-bold text-content-secondary shadow-pop-sm">
        Brak kategorii zadań do wyświetlenia.
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[...categories]
          .sort((a, b) => a.categoryIndex - b.categoryIndex)
          .map((category) => {
            const completedPercent =
              category.questionCount > 0
                ? Math.min(
                    100,
                    Math.round(
                      (category.completedQuestions / category.questionCount) * 100
                    )
                  )
                : 0;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="flex min-h-40 flex-col justify-between rounded-2xl border-[2.5px] border-ink bg-white p-5 text-left shadow-pop-sm transition-transform hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-ink bg-brand-light font-display text-sm font-extrabold text-brand">
                      {category.categoryIndex}
                    </span>
                    <span className="rounded-full border border-ink bg-paper px-2.5 py-0.5 text-[11px] font-extrabold text-content-secondary">
                      {category.completedQuestions}/{category.questionCount} ukończonych
                    </span>
                  </div>
                  <h3 className="mt-3 font-display font-extrabold leading-snug text-ink">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-content-secondary">
                      {category.description}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
                    <span className="text-content-secondary">
                      {category.questionCount} {category.questionCount === 1 ? 'zadanie' : 'zadań'}
                    </span>
                    <span className="text-brand">{completedPercent}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-ink bg-paper">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-300"
                      style={{ width: `${completedPercent}%` }}
                    />
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-brand">
                    Rozwiąż zadania
                    <ArrowBigRight className="h-3.5 w-3.5 fill-current" />
                  </span>
                </div>
              </button>
            );
          })}
      </div>
    )}
  </section>
);
