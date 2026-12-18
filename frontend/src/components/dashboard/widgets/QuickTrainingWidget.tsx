import type { FC } from "react";
import { Shuffle } from "lucide-react";

export const QuickTrainingWidget: FC = () => (
    <div className="bg-white rounded-3xl border-[2.5px] border-ink shadow-pop p-5">
            <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-8 h-8 rounded-xl bg-lilac border-2 border-ink flex items-center justify-center text-ink font-extrabold">
                        ⚡
                      </div>
                      <h2 className="font-display text-lg font-extrabold text-ink">
                        Szybki trening
                      </h2>
                    </div>
    
                    <p className="text-xs sm:text-sm font-bold text-content-secondary leading-relaxed mb-4">
                      10 zadań z różnych tematów. Sprawdź, co już umiesz.
                    </p>
    
                    <button
                      type="button"
                      className="w-full h-12 rounded-2xl text-white font-display font-extrabold text-base flex items-center justify-center gap-2 jamatho-btn cursor-pointer"
                    >
                      <span>Losuj zadania</span>
                      <Shuffle className="w-4 h-4 stroke-[2.5]" />
    </button>
</div>
)