import type { FC } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { cardBg } from '../theme/cardColors';

const BADGE_TILTS = ['-rotate-3', 'rotate-4', '-rotate-5', 'rotate-3', '-rotate-4'] as const;

interface LessonsProgressProps {
  done: number;
  total: number;
  percent: number;
}

const LessonsProgress: FC<LessonsProgressProps> = ({
  done,
  total,
  percent,
}) =>
  total > 0 && total <= 12 ? (
    <div className="flex flex-1 flex-wrap items-center gap-2">
      {Array.from({ length: total }, (_, i) => {
        const isDone = i < done;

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

interface ProgressCardProps {
  number: number; // numer w znaczku; kolor to cardBg(number - 1)
  title: string;
  description?: string | null;
  done: number;
  total: number;
  unit: string; // "lekcji" | "zadań"
  isFull: boolean;
  onClick: () => void;
}

export const ProgressCard: FC<ProgressCardProps> = ({
  number,
  title,
  description,
  done,
  total,
  unit,
  isFull,
  onClick,
}) => {
  const index = Math.max(number - 1, 0);
  const percent = total > 0 ? Math.min(Math.round((done / total) * 100), 100) : 0;
  const isCompleted = total > 0 && done >= total;
  const isActive = !isCompleted && done > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border-[3px] border-ink text-left text-ink shadow-pop transition-all hover:-translate-y-1 hover:shadow-pop-lg active:translate-y-0.5 active:shadow-pop-sm ${cardBg(
        index,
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
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border-[2.5px] border-ink bg-white font-display text-2xl font-extrabold leading-none shadow-pop-sm transition-transform group-hover:rotate-0 ${
              BADGE_TILTS[index % BADGE_TILTS.length]
            }`}
          >
            {number}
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
          {title}
        </h3>
        {description && (
          <p
            className={`mt-1.5 text-xs font-bold text-ink/80 ${
              isFull ? 'line-clamp-2' : 'line-clamp-1'
            }`}
          >
            {description}
          </p>
        )}
      </div>

      <div className="relative mt-6">
        <div className="mb-2 flex items-end justify-between gap-3">
          <span className="text-xs font-extrabold">
            {done} z {total} {unit}
          </span>
          <span className="font-display text-2xl font-extrabold leading-none">
            {percent}%
          </span>
        </div>

        <div className="flex items-center gap-3">
          <LessonsProgress done={done} total={total} percent={percent} />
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
};