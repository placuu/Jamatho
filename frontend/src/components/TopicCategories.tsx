import type { FC } from 'react';
import type { Category } from '../services/categoriesService';
import { AsyncBoundary, SkeletonGrid } from './AsyncBoundary'; // dopasuj ścieżkę do pliku z AsyncBoundary
import { ProgressCard } from './ProgressCard';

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
      <div className="mb-5">
        <h2 className="font-display text-2xl font-extrabold text-ink">Twoje tematy</h2>
        <p className="text-xs font-bold text-content-secondary">
          Wszystko, czego potrzebujesz na egzaminie. Krok po kroku.
        </p>
      </div>

      <AsyncBoundary
        isLoading={isLoading}
        error={error}
        isEmpty={categories.length === 0}
        loading={<SkeletonGrid className={gridClass} count={isFull ? 6 : 3} />}
        emptyMessage="Brak tematów do wyświetlenia."
      >
        <div className={gridClass}>
          {categories.map((category, index) => (
            <ProgressCard
              key={category.id}
              number={index + 1}
              title={category.name}
              description={category.description}
              done={category.completedLessons}
              total={category.lessonsCount}
              unit="lekcji"
              isFull={isFull}
              onClick={() => onSelectCategory(category)}
            />
          ))}
        </div>
      </AsyncBoundary>
    </section>
  );
};