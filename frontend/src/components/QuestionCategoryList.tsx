import type { FC } from 'react';
import { Check } from 'lucide-react';
import type { QuestionCategory } from '../services/categoriesService';

interface QuestionCategoryListProps {
  categories: QuestionCategory[];
  isLoading: boolean;
  error: string | null;
  onSelectCategory: (category: QuestionCategory) => void;
  variant?: 'compact' | 'full';
  limit?: number;
  showHeader?: boolean;
}

export const QuestionCategoryList: FC<QuestionCategoryListProps> = ({
  categories,
  isLoading,
  error,
  onSelectCategory,
  variant = 'full',
  limit,
  showHeader = true,
}) => {
  const isCompact = variant === 'compact';
  const gridClass = isCompact
    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3';
  const visibleCategories = [...categories]
    .sort((a, b) => a.categoryIndex - b.categoryIndex)
    .slice(0, limit);

  return (
    <section className="space-y-4">
      {showHeader && (
        <div>
          <h2 className="font-display text-xl font-extrabold text-ink">
            Zadania według kategorii
          </h2>
          <p className="text-xs font-bold text-content-secondary">
            Wybierz kategorię, aby rozwiązać przypisane do niej zadania.
          </p>
        </div>
      )}

      {isLoading ? (
        <div className={gridClass}>
          {Array.from(
            { length: isCompact ? 3 : 6 },
            (_, index) => index + 1
          ).map((number) => (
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
      ) : visibleCategories.length === 0 ? (
        <div className="rounded-2xl border-[2.5px] border-ink bg-white p-6 text-center text-xs font-bold text-content-secondary shadow-pop-sm">
          Brak kategorii zadań do wyświetlenia.
        </div>
      ) : (
        <div className={gridClass}>
          {visibleCategories.map((category) => {
            const completedPercent =
              category.questionCount > 0
                ? Math.min(
                    100,
                    Math.round(
                      (category.completedQuestions / category.questionCount) * 100
                    )
                  )
                : 0;
            const isCompleted =
              category.questionCount > 0 &&
              category.completedQuestions >= category.questionCount;
            const isActive = !isCompleted && category.completedQuestions > 0;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`flex flex-col justify-between rounded-2xl border-[2.5px] bg-white text-left transition-all hover:-translate-y-1 ${
                  isCompact ? 'p-4' : 'p-6'
                } ${
                  isCompleted
                    ? 'bg-mint border-accent-mint shadow-[4px_4px_0_0_var(--color-accent-mint)]'
                    : isActive
                    ? 'bg-brand-light border-brand shadow-[4px_4px_0_0_var(--color-brand)]'
                    : 'border-ink shadow-pop-sm'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 border-ink font-display text-sm font-extrabold ${
                        isCompleted
                          ? 'bg-mint text-ink'
                          : isActive
                            ? 'bg-brand text-white'
                            : 'bg-paper text-ink'
                      }`}
                    >
                      {category.categoryIndex}
                    </span>
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-mint/40 px-2 py-0.5 text-[11px] font-extrabold text-ink">
                        <Check className="h-3 w-3 stroke-3" />
                        Ukończono
                      </span>
                    ) : isActive ? (
                      <span className="rounded-full border border-brand bg-brand-light px-2.5 py-0.5 text-[11px] font-extrabold text-brand">
                        W trakcie
                      </span>
                    ) : (
                      <span className="rounded-full border border-border-light bg-paper px-2.5 py-0.5 text-[11px] font-extrabold text-content-secondary">
                        Rozpocznij
                      </span>
                    )}
                  </div>
                  <h3
                    className={`mt-3.5 font-display font-extrabold leading-snug text-ink ${
                      isCompact ? 'text-base' : 'text-lg'
                    }`}
                  >
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="mt-1 line-clamp-1 text-xs font-semibold text-content-secondary">
                      {category.description}
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
                    <span className="text-content-secondary">
                      {category.completedQuestions} z {category.questionCount} zadań
                    </span>
                    <span className={'text-ink'}>
                      {completedPercent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-ink bg-paper">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-mint' : 'bg-brand'
                      }`}
                      style={{ width: `${completedPercent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
