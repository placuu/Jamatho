import React, { useState } from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { MathView } from '../components/MathView';

interface WzoryDefinicjePageProps {
  onBackToDashboard: () => void;
}

export const WzoryDefinicjePage: React.FC<WzoryDefinicjePageProps> = ({
  onBackToDashboard,
}) => {
  const [activeSection, setActiveSection] = useState<string>('liczby');

  const sections = [
    { id: 'liczby', label: 'Liczby i działania' },
    { id: 'algebra', label: 'Algebra' },
    { id: 'funkcje', label: 'Funkcje' },
    { id: 'geometria', label: 'Geometria (planimetria)' },
    { id: 'stereometria', label: 'Geometria (stereometria)' },
    { id: 'statystyka', label: 'Statystyka i prawdopodobieństwo' },
  ];

  const renderWzory = (sectionId: string) => {
    switch (sectionId) {
      case 'liczby':
        return (
          <>
            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Wzory skróconego mnożenia
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(1)</span>
                  <MathView math="$(a+b)^2 = a^2 + 2ab + b^2$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(2)</span>
                  <MathView math="$(a-b)^2 = a^2 - 2ab + b^2$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(3)</span>
                  <MathView math="$a^2 - b^2 = (a-b)(a+b)$" />
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Potęgi
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(4)</span>
                  <MathView math="$a^n \cdot a^m = a^{n+m}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(5)</span>
                  <MathView math="$\frac{a^n}{a^m} = a^{n-m}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(6)</span>
                  <MathView math="$(a^n)^m = a^{n \cdot m}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(7)</span>
                  <MathView math="$a^{-n} = \frac{1}{a^n}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(8)</span>
                  <MathView math="$a^0 = 1 \quad (a \neq 0)$" />
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Pierwiastki
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(9)</span>
                  <MathView math="$\sqrt{a \cdot b} = \sqrt{a} \cdot \sqrt{b}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(10)</span>
                  <MathView math="$\sqrt{\frac{a}{b}} = \frac{\sqrt{a}}{\sqrt{b}}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(11)</span>
                  <MathView math="$\sqrt[n]{a^m} = a^{\frac{m}{n}}$" />
                </div>
              </div>
            </section>
          </>
        );

      case 'algebra':
        return (
          <>
            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Równanie liniowe
              </h2>
              <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                <span className="shrink-0 text-sm font-extrabold text-brand">(12)</span>
                <MathView math="$ax + b = 0 \Rightarrow x = -\frac{b}{a} \quad (a \neq 0)$" />
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Równanie kwadratowe
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(13)</span>
                  <MathView math="$ax^2 + bx + c = 0 \quad (a \neq 0)$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(14)</span>
                  <MathView math="$\Delta = b^2 - 4ac$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(15)</span>
                  <MathView math="$x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$" />
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Wzory Vieta
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(16)</span>
                  <MathView math="$x_1 + x_2 = -\frac{b}{a}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(17)</span>
                  <MathView math="$x_1 \cdot x_2 = \frac{c}{a}$" />
                </div>
              </div>
            </section>
          </>
        );

      case 'funkcje':
        return (
          <>
            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Funkcja liniowa
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(18)</span>
                  <MathView math="$y = ax + b \quad (a \neq 0)$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(19)</span>
                  <MathView math="$a = \frac{y_2 - y_1}{x_2 - x_1}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(20)</span>
                  <MathView math="$b = y - ax$" />
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Funkcja kwadratowa
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(21)</span>
                  <MathView math="$y = ax^2 + bx + c \quad (a \neq 0)$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(22)</span>
                  <MathView math="$\Delta = b^2 - 4ac$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(23)</span>
                  <MathView math="$x_w = -\frac{b}{2a}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(24)</span>
                  <MathView math="$y_w = \frac{-\Delta}{4a}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(25)</span>
                  <MathView math="$x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$" />
                </div>
              </div>
            </section>
          </>
        );

      case 'geometria':
        return (
          <>
            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Obwody i pola figur płaskich
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(26)</span>
                  <div>
                    <MathView math="$\text{Kwadrat: } Ob = 4a,\; P = a^2$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(27)</span>
                  <div>
                    <MathView math="$\text{Prostokąt: } Ob = 2a + 2b,\; P = a \cdot b$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(28)</span>
                  <div>
                    <MathView math="$\text{Trójkąt: } Ob = a + b + c,\; P = \frac{a \cdot h_a}{2}$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(29)</span>
                  <div>
                    <MathView math="$\text{Równoległobok: } Ob = 2a + 2b,\; P = a \cdot h$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(30)</span>
                  <div>
                    <MathView math="$\text{Romb: } Ob = 4a,\; P = \frac{d_1 \cdot d_2}{2}$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(31)</span>
                  <div>
                    <MathView math="$\text{Trapez: } Ob = a + b + c + d,\; P = \frac{(a+c) \cdot h}{2}$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(32)</span>
                  <div>
                    <MathView math="$\text{Koło: } Ob = 2\pi r,\; P = \pi r^2$" />
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Twierdzenie Pitagorasa i trygonometria
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(33)</span>
                  <MathView math="$a^2 + b^2 = c^2$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(34)</span>
                  <MathView math="$\sin \alpha = \frac{a}{c}, \quad \cos \alpha = \frac{b}{c}, \quad \tg \alpha = \frac{a}{b}$" />
                </div>
              </div>
            </section>
          </>
        );

      case 'stereometria':
        return (
          <>
            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Bryły
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(35)</span>
                  <div>
                    <MathView math="$\text{Prostopadłościan: } P_p = 2(ab+ac+bc),\; V = abc$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(36)</span>
                  <div>
                    <MathView math="$d = \sqrt{a^2 + b^2 + c^2}$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(37)</span>
                  <div>
                    <MathView math="$\text{Graniastówka prawidłowa: } V = P_p \cdot H$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(38)</span>
                  <div>
                    <MathView math="$\text{Walec: } P_p = 2\pi r^2 + 2\pi rH,\; V = \pi r^2 H$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(39)</span>
                  <div>
                    <MathView math="$\text{Stożek: } P_p = \pi r^2 + \pi r s,\; V = \frac{1}{3}\pi r^2 H$" />
                  </div>
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(40)</span>
                  <div>
                    <MathView math="$\text{Kula: } P_p = 4\pi r^2,\; V = \frac{4}{3}\pi r^3$" />
                  </div>
                </div>
              </div>
            </section>
          </>
        );

      case 'statystyka':
        return (
          <>
            <section className="mb-8">
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Statystyka
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(41)</span>
                  <MathView math="$\bar{x} = \frac{x_1 + x_2 + \dots + x_n}{n}$" />
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-xl font-extrabold text-ink mb-4">
                Prawdopodobieństwo
              </h2>
              <div className="space-y-3">
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="shrink-0 text-sm font-extrabold text-brand">(42)</span>
                  <MathView math="$P(A) = \frac{m}{n}$" />
                </div>
                <div className="rounded-xl border-[2.5px] border-ink bg-white p-4 flex items-start gap-3 shadow-pop-sm">
                  <span className="text-[10px] font-bold text-content-secondary shrink-0">
                    uwaga
                  </span>
                  <div className="text-sm font-bold text-content-secondary">
                    gdzie m — liczba wyników sprzyjających, n — liczba wszystkich wyników możliwych
                  </div>
                </div>
              </div>
            </section>
          </>
        );

      default:
        return null;
    }
  };

  return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              Wzory i definicje
            </h1>
            <p className="mt-1 text-sm font-bold text-content-secondary">
              Przydatne do nauki do egzaminu ósmoklasisty
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-xl border-[2.5px] border-ink bg-white px-4 py-2.5 text-sm font-extrabold text-ink shadow-pop-sm hover:bg-paper transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 fill-current" />
            <span>Wróć do pulpitu</span>
          </button>
        </div>

        <div className="rounded-xl border-[2.5px] border-ink bg-white shadow-pop-sm">
          <div className="flex border-b-[2.5px] border-ink overflow-x-auto">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`whitespace-nowrap px-6 py-4 text-sm font-extrabold transition-colors border-b-4 ${
                  activeSection === section.id
                    ? 'border-brand text-brand bg-brand-light/50'
                    : 'border-transparent text-content-secondary hover:text-ink hover:bg-paper/50'
                }`}
              >
                {section.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8 overflow-y-auto max-h-[70vh]">
            <Info className="mr-2 w-4 h-4 text-brand shrink-0" />
            <span className="text-sm font-bold text-content-secondary">
              Wzory są zgodne z arkuszem „Wybrane wzory matematyczne EE SP 2024". Użyj ich podczas powtórki przed egzaminem.
            </span>

            <div className="mt-8 space-y-8">{renderWzory(activeSection)}</div>
          </div>
        </div>
      </div>
  );
};
