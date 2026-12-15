import type { FC } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Category } from '../services/categoriesService';
import { cardBg } from '../theme/cardColors';

interface TopicCategoriesProps {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  variant: 'compact' | 'full';
  onSelectCategory: (category: Category) => void;
}

/** Pasek postępu: segmenty (1 segment = 1 lekcja), a przy dużej liczbie lekcji ciągły */
const LessonsProgress: FC<{ done: number; total: number; percent: number }> = ({
  done,
  total,
  percent,
}) =>
  total > 0 && total <= 12 ? (
    <div className="flex flex-1 flex-wrap items-center gap-2">
      {Array.from({ length: total }, (_, i) => {
        const isDone = i < done;
        const isCurrent = i === done;

        if (isDone) {
          return (
            <span
              key={i}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-emerald-400 text-ink shadow-pop-sm"
            >
              <Check className="h-3 w-3 stroke-[3.5]" />
            </span>
          );
        }

          return (
            <span
              key={i}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white shadow-pop-sm"
            />
          ); 
      })}
    </div>
  ) : (
    <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white">
      <div
        className="h-full rounded-full bg-ink transition-all duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );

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
      <div className="mb-5">
        <h2 className="font-display text-2xl font-extrabold text-ink">Twoje tematy</h2>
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
                className="h-48 animate-pulse rounded-3xl border-[2.5px] border-ink/20 bg-white/70"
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
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border-[3px] border-ink text-left text-ink shadow-pop transition-all hover:-translate-y-1 hover:shadow-pop-lg active:translate-y-0.5 active:shadow-pop-sm ${cardBg(
                  index
                )} ${isFull ? 'min-h-56 p-6' : 'min-h-48 p-5'}`}
              >
                {/* dekoracyjne kółka */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/40"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-14 -left-10 h-32 w-32 rounded-full bg-white/25"
                />

                <div className="relative">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border-[2.5px] border-ink bg-white font-display text-2xl font-extrabold leading-none shadow-pop-sm transition-transform group-hover:rotate-0
                        ${['-rotate-3', 'rotate-4', '-rotate-5', 'rotate-3', '-rotate-4'][index % 5]}`
                        }>
                      {index + 1}
                    </span>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-ink px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
                        <Check className="h-3.5 w-3.5 stroke-3" />
                        Ukończono
                      </span>
                    ) : isActive ? (
                      <span className="rounded-full border-2 border-ink bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
                        W trakcie
                      </span>
                    ) : (
                      <span className="rounded-full border-2 border-dashed border-ink bg-white/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
                        Rozpocznij
                      </span>
                    )}
                  </div>

                  <h3
                    className={`mt-4 font-display font-extrabold leading-tight ${
                      isFull ? 'text-2xl' : 'text-xl'
                    }`}
                  >
                    {category.name}
                  </h3>
                  {category.description && (
                    <p
                      className={`mt-1.5 text-xs font-bold text-ink/80 ${
                        isFull ? 'line-clamp-2' : 'line-clamp-1'
                      }`}
                    >
                      {category.description}
                    </p>
                  )}
                </div>

                <div className="relative mt-6">
                  <div className="mb-2 flex items-end justify-between gap-3">
                    <span className="text-xs font-extrabold">
                      {category.completedLessons} z {category.lessonsCount} lekcji
                    </span>
                    <span className="font-display text-2xl font-extrabold leading-none">
                      {percent}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <LessonsProgress
                      done={category.completedLessons}
                      total={category.lessonsCount}
                      percent={percent}
                    />
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white transition-transform group-hover:translate-x-0.5"
                    >
                      <ArrowRight className="h-4 w-4 stroke-3" />
                    </span>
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