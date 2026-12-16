import type { FC } from "react";
import { ArrowBigRight, Check } from "lucide-react";
import { MathView } from "../MathView";

export const NextStepBanner: FC = () => (
              <section className="bg-brand rounded-3xl border-[3px] border-ink shadow-pop-lg p-6 sm:p-7 text-white relative overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Lewa część baneru */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-100">
                      <span className="w-2 h-2 rounded-full bg-sun" />
                      <span>Twój kolejny krok</span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                      Równania z jedną niewiadomą
                    </h2>

                    <p className="text-xs sm:text-sm font-bold text-blue-100">
                      Lekcja 5 z 8 • 15 min • 6 zadań
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        className="bg-white hover:bg-sun text-ink font-display font-extrabold text-sm sm:text-base px-5 py-3 rounded-2xl border-[3px] border-ink shadow-pop-sm hover:-translate-y-0.5 active:translate-y-0.5 transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>Kontynuuj naukę</span>
                        <ArrowBigRight className="w-4 h-4 stroke-3 fill-current" />
                      </button>
                      <span className="text-xs font-extrabold text-blue-100">
                        Zadanie 3 z 6
                      </span>
                    </div>
                  </div>

                  {/* Prawa część baneru: Krok po kroku */}
                  <div className="md:col-span-5">
                    <div className="graph-paper text-ink rounded-2xl border-[3px] border-ink shadow-pop-sm p-4 text-center">
                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-content-muted mb-2">
                        <span>Krok po kroku</span>
                        <span className="bg-sun border border-ink text-ink px-1.5 py-0.5 rounded-md">
                          +15 XP
                        </span>
                      </div>

                      <div className="font-display text-xl font-extrabold text-ink">
                        <MathView math="3x + 6 = 21" />
                      </div>

                      <div className="my-1.5 flex items-center justify-center gap-2">
                        <div className="h-0.5 flex-1 bg-border-light" />
                        <span className="text-[11px] font-extrabold text-brand bg-brand-light px-2 py-0.5 rounded-md border border-ink">
                          −6
                        </span>
                        <div className="h-0.5 flex-1 bg-border-light" />
                      </div>

                      <div className="font-display text-lg font-extrabold text-ink mb-2.5">
                        <MathView math="3x = 15" />
                      </div>

                      <div className="inline-flex items-center justify-center gap-1.5 bg-mint border-2 border-ink rounded-xl px-4 py-1 text-sm font-extrabold text-ink shadow-2xs">
                        <MathView math="x = 5" />
                        <Check className="w-4 h-4 stroke-3" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
);