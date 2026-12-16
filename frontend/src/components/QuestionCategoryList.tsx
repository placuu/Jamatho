import type { FC } from 'react';
import type { QuestionCategory } from '../services/categoriesService';
import { AsyncBoundary, SkeletonGrid } from './AsyncBoundary';
import { ProgressCard } from './ProgressCard';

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

      <AsyncBoundary
        isLoading={isLoading}
        error={error}
        isEmpty={visibleCategories.length === 0}
        loading={<SkeletonGrid className={gridClass} count={isCompact ? 3 : 6} />}
        emptyMessage="Brak kategorii zadań do wyświetlenia."
      >
        <div className={gridClass}>
          {visibleCategories.map((category) => (
            <ProgressCard
              key={category.id}
              number={category.categoryIndex}
              title={category.name}
              description={category.description}
              done={category.completedQuestions}
              total={category.questionCount}
              unit="zadań"
              isFull={!isCompact}
              onClick={() => onSelectCategory(category)}
            />
          ))}
        </div>
      </AsyncBoundary>
    </section>
  );
};