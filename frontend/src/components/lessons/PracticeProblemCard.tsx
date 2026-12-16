import type { FC } from 'react';
import { Lightbulb } from 'lucide-react';
import { LessonText } from './LessonText';
import type { LessonDetails } from '../../services/categoriesService';
import { isAnswerCorrect } from '../../utils/quiz';

type PracticeProblem = LessonDetails['practiceProblems'][number];

interface PracticeProblemCardProps {
  problem: PracticeProblem;
  answer: string;
  isChecked: boolean;
  revealedHints: number;
  onAnswerChange: (value: string) => void;
  onCheck: () => void;
  onRevealHint: () => void;
}

export const PracticeProblemCard: FC<PracticeProblemCardProps> = ({
  problem,
  answer,
  isChecked,
  revealedHints,
  onAnswerChange,
  onCheck,
  onRevealHint,
}) => {
  const isCorrect = isAnswerCorrect(answer, problem.correctAnswere);

  return (
    <article className="space-y-3 rounded-xl border-2 border-ink bg-white p-4">
      <p className="text-xs font-extrabold uppercase tracking-wide text-content-secondary">
        Ćwiczenie {problem.orderIndex}
      </p>
      <LessonText text={problem.questionText} />

     <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!answer.trim()) return;
          onCheck();
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          type="text"
          value={answer}
          onChange={(event) => onAnswerChange(event.target.value)}
          aria-label={`Odpowiedź do ćwiczenia ${problem.orderIndex}`}
          placeholder="Twoja odpowiedź"
          className="min-w-0 flex-1 rounded-xl border-2 border-border-light bg-paper px-3 py-2 text-sm font-semibold text-ink focus:border-brand focus:outline-none"
        />
        <button
          type="submit"
          disabled={!answer.trim()}
          className="rounded-xl border-2 border-ink bg-sun px-4 py-2 text-sm font-extrabold text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          Sprawdź
        </button>
      </form>

      {isChecked && (
        <p
          role="status"
          className={`text-sm font-extrabold ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}
        >
          {isCorrect
            ? 'Dobra odpowiedź!'
            : 'To jeszcze nie ta odpowiedź. Spróbuj ponownie lub skorzystaj z podpowiedzi.'}
        </p>
      )}

      {revealedHints > 0 && (
        <ol className="space-y-2">
          {problem.practiceHints.slice(0, revealedHints).map((hint) => (
            <li
              key={hint.id}
              className="flex gap-2 rounded-lg bg-brand-light p-3 text-sm font-semibold text-ink"
            >
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <LessonText text={hint.hintText} />
            </li>
          ))}
        </ol>
      )}

      {revealedHints < problem.practiceHints.length && (
        <button
          type="button"
          onClick={onRevealHint}
          className="inline-flex items-center gap-2 text-sm font-extrabold text-brand hover:underline"
        >
          <Lightbulb className="h-4 w-4" />
          Pokaż podpowiedź
        </button>
      )}
    </article>
  );
};