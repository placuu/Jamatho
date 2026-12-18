import type { FC } from "react";
import { Info, ArrowBigRight } from "lucide-react";

interface ProgressWidgetProps{
    totalLessons: number;
    totalCompleted: number;
}


export const ProgressWidget: FC<ProgressWidgetProps> = ({
    totalLessons,
    totalCompleted
    }) =>{
        const overallPercent =
        totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;
        const radius = 38;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference - (overallPercent / 100) * circumference;
        return(
        <div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    Twój postęp
                  </h2>
                  <Info className="w-4 h-4 text-content-muted" />
                </div>

                <div className="flex items-center gap-5">
                  {/* Donut Chart SVG */}
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                      <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        fill="none"
                        stroke="#E6ECFF"
                        strokeWidth="10"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        fill="none"
                        stroke="#3157D5"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-display text-xl font-extrabold text-ink leading-none">
                        {overallPercent}%
                      </span>
                      <span className="text-[10px] font-bold text-content-muted mt-0.5">
                        planu nauki
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="font-display text-xl font-extrabold text-ink">
                      {totalCompleted} z {totalLessons}
                    </div>
                    <div className="text-xs font-bold text-content-secondary">
                      lekcji ukończonych
                    </div>
                    <span className="inline-block mt-2 bg-mint/45 text-ink border border-ink text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg">
                      Dobry rytm, tak trzymaj!
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t-2 border-dashed border-border-light flex items-center justify-between text-xs font-extrabold text-content-secondary">
                  <span>
                    Jeszcze {Math.max(0, totalLessons - totalCompleted)} lekcji do końca planu
                  </span>
                  <ArrowBigRight className="w-4 h-4 text-brand fill-current" />
                </div>
              </div>)
}