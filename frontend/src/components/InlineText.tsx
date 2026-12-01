import React, { type FC } from 'react';
import { MathView } from './MathView';

interface InlineTextProps {
  text: string;
}

const renderText = (text: string): React.ReactNode => {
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
};

export const InlineText: FC<InlineTextProps> = ({ text }) => <>{renderText(text)}</>;
