import type { FC } from 'react';

interface SectionHeroProps {
  badge: string;
  title: string;
  description: string;
}

export const SectionHero: FC<SectionHeroProps> = ({ badge, title, description }) => (
  <section className="mb-8 rounded-3xl border-[3px] border-ink bg-brand p-6 sm:p-8 text-white shadow-pop-lg">
    <div className="max-w-3xl">
      <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 bg-white/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
        {badge}
      </span>
      <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
        {title}
      </h1>
      <p className="mt-2 text-sm sm:text-base font-bold text-blue-100">{description}</p>
    </div>
  </section>
);