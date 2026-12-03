import type { FC } from 'react';
import { MathView } from '../MathView';

interface QuestionTextProps {
  text: string;
  className?: string;
}

/** Tekst z API: zwykłe fragmenty i wzory w $...$ lub $$...$$ renderowane przez KaTeX */
export const QuestionText: FC<QuestionTextProps> = ({ text, className = '' }) => {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <div
      className={`text-sm sm:text-base font-semibold leading-relaxed whitespace-pre-line ${className}`}
    >
      {parts.map((part, index) =>
        part.startsWith('$$') && part.endsWith('$$') ? (
          <MathView key={index} math={part.slice(2, -2)} />
        ) : part.length > 2 && part.startsWith('$') && part.endsWith('$') ? (
          <MathView key={index} math={part.slice(1, -1)} />
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </div>
  );
};