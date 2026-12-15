import type { FC } from 'react';
import type { QuestionResult, QuizQuestion } from '../../services/quizzesService';
import { QuestionText } from './QuestionText';

const normalizeGapValue = (value: string) =>
  value.trim().toLowerCase().replace(',', '.').replace(/\s+/g, '');

interface GapFillQuestionProps {
  question: QuizQuestion;
  index: number;
  responses: Record<string, string>;
  isChecked: boolean;
  result?: QuestionResult;
  onAnswerChange: (key: string, value: string) => void;
}

export const GapFillQuestion: FC<GapFillQuestionProps> = ({
  question,
  index,
  responses,
  isChecked,
  result,
  onAnswerChange,
}) => {
  // Rozdzielamy treść zadania od części po słowie kluczowym "Odpowiedź:"
  const splitMatch = question.questionText.split(/(?:^|\r?\n)\s*Odpowiedź:\s*/i);
  const hasAnswerMarker = splitMatch.length > 1;

  const promptText = hasAnswerMarker ? splitMatch[0].trim() : '';
  const template = hasAnswerMarker
    ? splitMatch.slice(1).join('\n').trim()
    : question.questionText;

  const parts = template.split(/(\{\{\d+\}\})/g);

  // Wyciągamy numery wszystkich luk występujących w tekście (np. [1, 2, 3])
  const gapNumbers = parts
    .map((part) => part.match(/^\{\{(\d+)\}\}$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => Number(m[1]));

  const correctGapAnswers = result?.correctGapAnswers ?? [];
  const distinctGroups = new Set(question.quizAnswers.map((a) => a.subQuestionGroup));
  const isUnordered = distinctGroups.size === 1 && gapNumbers.length > 1;

  // Wyliczamy ocenę i podpowiedź dla każdej luki przed renderowaniem
  const gapEvaluations = new Map<number, { isCorrect: boolean; suggestion: string }>();

  if (isChecked) {
    if (isUnordered) {
      const remainingPool = [...correctGapAnswers];
      const unmatchedGaps: number[] = [];

      // 1. Najpierw zaliczamy wszystkie poprawne odpowiedzi niezależnie od kolejności
      for (const gapNum of gapNumbers) {
        const userVal = normalizeGapValue(responses[`${question.id}-${gapNum}`] ?? '');
        const matchIdx =
          userVal !== ''
            ? remainingPool.findIndex((ans) => normalizeGapValue(ans) === userVal)
            : -1;

        if (matchIdx !== -1) {
          remainingPool.splice(matchIdx, 1);
          gapEvaluations.set(gapNum, { isCorrect: true, suggestion: '' });
        } else {
          unmatchedGaps.push(gapNum);
        }
      }

      // 2. Dla błędnych lub pustych luk podstawiamy brakujące wartości z puli
      unmatchedGaps.forEach((gapNum, idx) => {
        gapEvaluations.set(gapNum, {
          isCorrect: false,
          suggestion: remainingPool[idx] ?? '',
        });
      });
    } else {
      for (const gapNum of gapNumbers) {
        const userVal = normalizeGapValue(responses[`${question.id}-${gapNum}`] ?? '');
        const expectedText = correctGapAnswers[gapNum - 1] ?? '';

        gapEvaluations.set(gapNum, {
          isCorrect: expectedText !== '' && userVal === normalizeGapValue(expectedText),
          suggestion: expectedText,
        });
      }
    }
  }

  return (
    <div>
      {/* Treść zadania przed "Odpowiedź:" renderowana normalnie jak w innych pytaniach */}
      {promptText && <QuestionText text={promptText} />}

      {/* Ramka tylko ze zdaniem do wypełnienia */}
      <div className="mt-5 rounded-2xl border-2 border-border-light bg-paper p-4 sm:p-5">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-content-secondary">
          Odpowiedź
        </p>
        <div className="text-sm sm:text-base font-semibold leading-loose text-ink">
          {parts.map((part, partIndex) => {
            const match = part.match(/^\{\{(\d+)\}\}$/);
            if (!match) {
              return (
                <QuestionText
                  key={partIndex}
                  text={part}
                  className="inline! whitespace-normal!"
                />
              );
            }

            const gapNumber = Number(match[1]);
            const responseKey = `${question.id}-${gapNumber}`;
            const userValue = responses[responseKey] ?? '';
            const evaluation = gapEvaluations.get(gapNumber);
            const isGapCorrect = evaluation?.isCorrect ?? false;
            const suggestion = evaluation?.suggestion ?? '';

            return (
              <span key={partIndex} className="mx-1 inline-flex items-baseline gap-1.5">
                <input
                  type="text"
                  value={userValue}
                  onChange={(event) => onAnswerChange(responseKey, event.target.value)}
                  disabled={isChecked}
                  aria-label={`Zadanie ${index + 1}, luka ${gapNumber}`}
                  placeholder={`(${gapNumber})`}
                  style={{ width: `${Math.max(4, userValue.length + 2)}ch` }}
                  className={`min-w-14 max-w-56 rounded-xl border-2 px-2.5 py-0.5 text-center text-sm font-extrabold transition-colors focus:outline-none ${
                    !isChecked
                      ? 'border-ink bg-white text-ink focus:border-brand'
                      : isGapCorrect
                        ? 'border-emerald-600 bg-mint text-ink'
                        : 'border-red-600 bg-red-100 text-red-900'
                  }`}
                />
                {isChecked && !isGapCorrect && suggestion && (
                  <span className="rounded-xl border-2 border-emerald-600 bg-emerald-50 px-2.5 py-0.5 text-sm font-extrabold text-emerald-800">
                    {suggestion}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};