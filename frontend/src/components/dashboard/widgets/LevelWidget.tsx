import type { FC } from "react";

interface LevelWidgetProps{
    level: number;
    xp: number;
    xpInCurrentLevel: number;
    xpPerLevel: number;
    xpToNextLevel: number;
    progressPercent:number;
}

export const LevelWidget: FC<LevelWidgetProps> = ({level,xp,xpInCurrentLevel,xpPerLevel,xpToNextLevel,progressPercent}) =>(
<div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-sun border-2 border-ink flex items-center justify-center font-display font-extrabold text-sm text-ink shadow-2xs">
                      {level}
                    </div>
                    <h2 className="font-display text-lg font-extrabold text-ink">
                      Poziom {level}
                    </h2>
                  </div>

                  <span className="text-[11px] font-extrabold bg-brand-light text-brand border border-ink px-2.5 py-0.5 rounded-full">
                    {xp} XP łącznie
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-1.5">
                  <div>
                    <span className="font-display text-xl font-extrabold text-ink">
                      {xpInCurrentLevel}
                    </span>
                    <span className="text-xs font-bold text-content-secondary">
                      {' '}/ {xpPerLevel} XP
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-content-muted">
                    do poziomu {level + 1}
                  </span>
                </div>

                <div className="w-full h-3 bg-paper rounded-full border-2 border-ink overflow-hidden">
                  <div
                    className="h-full bg-sun rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="mt-3.5 pt-3 border-t-2 border-dashed border-border-light flex items-center justify-between text-xs font-bold text-content-secondary">
                  <span>
                    Brakuje <strong className="font-extrabold text-ink">{xpToNextLevel} XP</strong> do awansu
                  </span>
                  <span className="font-extrabold text-ink">
                    {progressPercent}%
                  </span>
                </div>
              </div>
)