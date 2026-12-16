import type { FC, ReactNode } from 'react';

export const ErrorMessage: FC<{ children: ReactNode }> = ({ children }) => (
  <div
    role="alert"
    className="rounded-2xl border-2 border-red-400 bg-red-50 p-4 text-xs font-extrabold text-red-700"
  >
    {children}
  </div>
);

export const SkeletonGrid: FC<{ className: string; count: number }> = ({ className, count }) => (
  <div className={className}>
    {Array.from({ length: count }, (_, i) => (
      <div
        key={i}
        className="h-48 animate-pulse rounded-3xl border-[2.5px] border-ink/20 bg-white/70"
      />
    ))}
  </div>
);

interface AsyncBoundaryProps {
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  loading: ReactNode;
  emptyMessage: string;
  children: ReactNode;
}

export const AsyncBoundary: FC<AsyncBoundaryProps> = ({
  isLoading, error, isEmpty, loading, emptyMessage, children,
}) => {
  if (isLoading) return <>{loading}</>;
  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (isEmpty) {
    return (
      <div className="rounded-2xl border-[2.5px] border-ink bg-white p-6 text-center text-xs font-bold text-content-secondary shadow-pop-sm">
        {emptyMessage}
      </div>
    );
  }
  return <>{children}</>;
};