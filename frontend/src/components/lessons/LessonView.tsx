import { useState, type FC } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { LessonText } from './LessonText';
import { PracticeProblemCard } from './PracticeProblemCard';
import {
  categoriesService,
  type CompleteLessonResult,
  type LessonDetails,
} from '../../services/categoriesService';

interface LessonViewProps {
  lesson: LessonDetails;
  onCompleted: (completion: CompleteLessonResult) => void;
}

const normalizeForSubmit = (value: string) => value.trim().replace(',', '.').toLowerCase();

export const LessonView: FC<LessonViewProps> = ({ lesson, onCompleted }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hintCounts, setHintCounts] = useState<Record<string, number>>({});
  const [isCompleting, setIsCompleting] = useState(false);
  const [completion, setCompletion] = useState<CompleteLessonResult | null>(null);
  const [completionError, setCompletionError] = useState<string | null>(null);

  const handleComplete = async () => {
    if (lesson.isCompleted || isCompleting) return;

    const solvedProblemIds = lesson.practiceProblems
      .filter((problem) => {
        if (!checked[problem.id]) return false;
        const userAnswer = normalizeForSubmit(answers[problem.id] ?? '');
        return userAnswer !== '' && userAnswer === normalizeForSubmit(problem.correctAnswere);
      })
      .map((problem) => problem.id);

    try {
      setIsCompleting(true);
      setCompletionError(null);
      const result = await categoriesService.completeLesson(lesson.id, solvedProblemIds);
      setCompletion(result);
      onCompleted(result);
    } catch (err) {
      setCompletionError(
        err instanceof Error ? err.message : 'Nie udało się zapisać ukończenia lekcji.'
      );
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-extrabold uppercase tracking-wide text-content-secondary">
        {lesson.categoryName} · Lekcja {lesson.orderIndex}
      </p>

      <div className="rounded-xl bg-paper p-4">
        <LessonText text={lesson.content} />
      </div>

      {lesson.workedExample && (
        <section className="rounded-xl border-2 border-brand bg-brand-light p-4">
          <h2 className="mb-3 font-display text-lg font-extrabold text-ink">
            Przykład krok po kroku
          </h2>
          <LessonText text={lesson.workedExample} />
        </section>
      )}

      {lesson.practiceProblems.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-lg font-extrabold text-ink">Ćwiczenia</h2>
          {lesson.practiceProblems.map((problem) => (
            <PracticeProblemCard
              key={problem.id}
              problem={problem}
              answer={answers[problem.id] ?? ''}
              isChecked={checked[problem.id] ?? false}
              revealedHints={hintCounts[problem.id] ?? 0}
              onAnswerChange={(value) => {
                setAnswers((c) => ({ ...c, [problem.id]: value }));
                setChecked((c) => ({ ...c, [problem.id]: false }));
              }}
              onCheck={() => setChecked((c) => ({ ...c, [problem.id]: true }))}
              onRevealHint={() =>
                setHintCounts((c) => ({ ...c, [problem.id]: (c[problem.id] ?? 0) + 1 }))
              }
            />
          ))}
        </section>
      )}

      {completionError && (
        <p
          role="alert"
          className="rounded-xl border-2 border-red-400 bg-red-50 p-3 text-sm font-extrabold text-red-700"
        >
          {completionError}
        </p>
      )}

      {completion && (
        <p
          role="status"
          className="rounded-xl border-2 border-emerald-600 bg-mint p-3 text-sm font-extrabold text-ink"
        >
          {completion.alreadyCompleted
            ? 'Ta lekcja była już ukończona.'
            : `Lekcja ukończona! +${completion.xpEarned} XP.`}
          {completion.isLevelUp ? ` Nowy poziom: ${completion.level}!` : ''}
        </p>
      )}

      <button
        type="button"
        onClick={handleComplete}
        disabled={lesson.isCompleted || isCompleting}
        className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-sun px-5 py-3 text-sm font-extrabold text-ink shadow-pop-sm disabled:cursor-not-allowed disabled:opacity-60"
      >
        <CheckCircle2 className="h-5 w-5" />
        {lesson.isCompleted
          ? 'Lekcja ukończona'
          : isCompleting
            ? 'Zapisywanie…'
            : 'Oznacz lekcję jako ukończoną'}
      </button>
    </div>
  );
};