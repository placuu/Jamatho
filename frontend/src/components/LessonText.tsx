import React from 'react';
import { MathView } from './MathView';

function renderLessonInlineText(text: string): React.ReactNode {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  let isBold = false;

  return parts.map((part, idx) => {
    if (part.startsWith('$$') && part.endsWith('$$')) {
      return <MathView key={idx} math={part.slice(2, -2)} />;
    }

    if (part.startsWith('$') && part.endsWith('$')) {
      const mathEl = <MathView key={idx} math={part.slice(1, -1)} />;
      return isBold ? (
        <strong key={idx} className="font-extrabold">
          {mathEl}
        </strong>
      ) : (
        mathEl
      );
    }

    const subParts = part.split('**');
    return (
      <React.Fragment key={idx}>
        {subParts.map((sub, sIdx) => {
          const currentBold = isBold;
          if (sIdx < subParts.length - 1) {
            isBold = !isBold;
          }
          if (!sub) return null;
          return currentBold ? (
            <strong key={sIdx} className="font-extrabold">
              {sub}
            </strong>
          ) : (
            sub
          );
        })}
      </React.Fragment>
    );
  });
}

export const LessonText: React.FC<{ text: string }> = ({ text }) => (
  <div className="space-y-2 text-sm font-semibold leading-relaxed text-ink">
    {text.split(/\r?\n/).map((line, index) => {
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      const subBullet = line.match(/^\s{2,}[-*]\s+(.+)$/);
      const bullet = line.match(/^[-*]\s+(.+)$/);
      const numbered = line.match(/^\d+\.\s+(.+)$/);

      if (!line.trim()) return <div key={index} className="h-1" />;
      if (line.trim() === '---') {
        return <hr key={index} className="my-3 border-t-2 border-dashed border-border-light" />;
      }
      if (heading) {
        return (
          <h3 key={index} className="pt-2 font-display text-base font-extrabold">
            {renderLessonInlineText(heading[2])}
          </h3>
        );
      }
      if (subBullet) {
        return (
          <p key={index} className="pl-8">
            ◦ {renderLessonInlineText(subBullet[1])}
          </p>
        );
      }
      if (bullet) {
        return (
          <p key={index} className="pl-4">
            • {renderLessonInlineText(bullet[1])}
          </p>
        );
      }
      if (numbered) {
        return (
          <p key={index} className="pl-4">
            {renderLessonInlineText(line)}
          </p>
        );
      }
      return <p key={index}>{renderLessonInlineText(line)}</p>;
    })}
  </div>
);
