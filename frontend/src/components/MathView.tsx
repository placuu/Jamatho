import React from 'react';
import katex from 'katex';

export const MathView = ({ math }: { math: string }) => {
  // Jeśli tekst zawiera dolary ($...$ lub $$...$$), parsujemy całe zdanie w dobrej kolejności
  if (math.includes('$')) {
    const parts = math.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

    return (
      <>
        {parts.map((part, idx) => {
          if (part.startsWith('$$') && part.endsWith('$$')) {
            const html = katex.renderToString(part.slice(2, -2), {
              displayMode: true,
              throwOnError: false,
            });
            return <div key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
          }

          if (part.startsWith('$') && part.endsWith('$')) {
            const html = katex.renderToString(part.slice(1, -1), {
              displayMode: false,
              throwOnError: false,
            });
            return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
          }

          // Pogrubienie (**...**) obsługujemy dopiero na zwykłym tekście poza dolarami
          const boldParts = part.split(/(\*\*[^*]+?\*\*)/g);
          return (
            <React.Fragment key={idx}>
              {boldParts.map((bPart, bIdx) =>
                bPart.startsWith('**') && bPart.endsWith('**') ? (
                  <strong key={bIdx}>{bPart.slice(2, -2)}</strong>
                ) : (
                  bPart
                )
              )}
            </React.Fragment>
          );
        })}
      </>
    );
  }

  // Zachowanie dotychczasowe dla czystego wzoru bez znaków $ (np. <MathView math="x^2" />)
  const html = katex.renderToString(math, { throwOnError: false });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};