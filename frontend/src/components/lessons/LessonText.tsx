import React from 'react';
import { InlineText } from '../InlineText';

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
            <InlineText text={heading[2]} />
          </h3>
        );
      }
      if (subBullet) {
        return (
          <p key={index} className="pl-8">
            ◦ <InlineText text={subBullet[1]} />
          </p>
        );
      }
      if (bullet) {
        return (
          <p key={index} className="pl-4">
            • <InlineText text={bullet[1]} />
          </p>
        );
      }
      if (numbered) {
        return (
          <p key={index} className="pl-4">
            <InlineText text={line} />
          </p>
        );
      }
      return <p key={index}><InlineText text={line} /></p>;
    })}
  </div>
);
