import type { FC } from 'react';
import { InlineText } from '../InlineText';

interface QuestionTextProps {
  text: string;
  className?: string;
}

/** Tekst z API: zwykłe fragmenty + wzory w $...$ renderowane przez KaTeX */
export const QuestionText: FC<QuestionTextProps> = ({ text, className = '' }) => (
  <div
    className={`block text-sm sm:text-base font-semibold leading-relaxed whitespace-pre-line ${className}`}
  >
    <InlineText text={text} />
  </div>
);
