import type { FC } from 'react';
import type { Category } from '../services/categoriesService';
import { TopicCategories } from '../components/TopicCategories';

interface TopicsPageProps {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  onSelectCategory: (category: Category) => void;
}

export const TopicsPage: FC<TopicsPageProps> = ({
  categories,
  isLoading,
  error,
  onSelectCategory,
}) => (
  <TopicCategories
    categories={categories}
    isLoading={isLoading}
    error={error}
    variant="full"
    onSelectCategory={onSelectCategory}
  />
);
