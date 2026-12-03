import type { FC } from 'react';
import { ArrowBigRight, Check } from 'lucide-react';
import type { Category } from '../services/categoriesService';

interface TopicCategoriesProps {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  variant: 'compact' | 'full';
  onSelectCategory: (category: Category) => void;
}

export const TopicCategories: FC<TopicCategoriesProps> = ({
  categories,
  isLoading,
  error,
  variant,
  onSelectCategory,
}) => {
  const isFull = variant === 'full';
  const gridClass = isFull
    ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3'
    : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section>
      <div className="mb-4">
        <h2 className="font-display text-xl font-extrabold text-ink">Twoje tematy</h2>
        <p className="text-xs font-bold text-content-secondary">
          Wszystko, czego potrzebujesz na egzaminie. Krok po kroku.
        </p>
      </div>

      {isLoading ? (
        <div className={gridClass}>
          {Array.from({ length: isFull ? 6 : 3 }, (_, index) => index + 1).map(
            (number) => (
              <div
                key={number}
                className="h-36 animate-pulse rounded-2xl border-[2.5px] border-ink/20 bg-white/70"
              />
            )
          )}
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
          Brak tematów do wyświetlenia.
        </div>
      ) : (
        <div className={gridClass}>
          {categories.map((category, index) => {
            const percent =
              category.lessonsCount > 0
                ? Math.round(
                    (category.completedLessons / category.lessonsCount) * 100
                  )
                : 0;
            const isCompleted =
              category.lessonsCount > 0 &&
              category.completedLessons >= category.lessonsCount;
            const isActive = !isCompleted && category.completedLessons > 0;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`flex flex-col justify-between rounded-2xl border-[2.5px] bg-white text-left transition-all hover:-translate-y-1 ${
                  isFull ? 'p-6' : 'p-4'
                } ${
                  isActive
                    ? 'border-brand shadow-[4px_4px_0_0_#3157D5]'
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
                      {index + 1}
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
                      isFull ? 'text-lg' : 'text-base'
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
                      {category.completedLessons} z {category.lessonsCount} lekcji
                    </span>
                    <span className={isCompleted ? 'text-emerald-700' : 'text-ink'}>
                      {percent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-ink bg-paper">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-mint' : 'bg-brand'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-brand">
                    Otwórz temat <ArrowBigRight className="h-3.5 w-3.5 fill-current" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
