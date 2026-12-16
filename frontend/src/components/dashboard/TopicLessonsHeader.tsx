import type { FC } from 'react';
import { ArrowBigLeft } from 'lucide-react';

interface TopicLessonsHeaderProps {
  title: string;
  description?: string | null;
  backLabel: string;
  onBack: () => void;
}

export const TopicLessonsHeader: FC<TopicLessonsHeaderProps> = ({
  title,
  description,
  backLabel,
  onBack,
}) => (
  <div className="mb-6 space-y-4">
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-4 py-2.5 text-sm font-extrabold text-ink shadow-pop-sm transition-colors hover:bg-paper"
    >
      <ArrowBigLeft className="h-4 w-4 fill-current" />
      {backLabel}
    </button>
    <div className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-ink bg-brand p-6 text-white shadow-pop-lg sm:flex-row sm:items-center">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-white">{title}</h1>
        {description && (
          <p className="mt-2 text-sm font-bold text-blue-100">{description}</p>
        )}
      </div>
    </div>
  </div>
);