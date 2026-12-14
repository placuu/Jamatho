import React, { useMemo, useState } from 'react';
import {
  ArrowBigRight,
  Check,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';

interface ResetPasswordPageProps {
  onBackToLogin?: () => void;
}

/** Maskotka – identyczna jak na LoginPage. */
const Mascot: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 96 88"
    className={className}
    aria-hidden="true"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path
      d="M12 70c-4-24 6-52 36-52s40 28 36 52c-1 6-6 9-12 9H24c-6 0-11-3-12-9Z"
      fill="#FFD43B"
      stroke="#1E1B4B"
      strokeWidth="4"
    />
    <path d="M40 18c-2-7 0-12 6-14M56 18c1-6 5-9 11-9" stroke="#1E1B4B" strokeWidth="4" />
    <ellipse className="blink" cx="35" cy="48" rx="5" ry="6.5" fill="#1E1B4B" />
    <ellipse className="blink" cx="61" cy="48" rx="5" ry="6.5" fill="#1E1B4B" />
    <circle cx="33.5" cy="45.5" r="1.8" fill="#fff" />
    <circle cx="59.5" cy="45.5" r="1.8" fill="#fff" />
    <circle cx="23" cy="60" r="5" fill="#FF8AC0" opacity="0.85" />
    <circle cx="73" cy="60" r="5" fill="#FF8AC0" opacity="0.85" />
    <path d="M41 62c4 6 10 6 14 0" stroke="#1E1B4B" strokeWidth="4" />
  </svg>
);

const API_URL = import.meta.env.VITE_API_URL;

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onBackToLogin }) => {
  const token = useMemo(
    () => new URLSearchParams(window.location.search).get('token')?.trim() ?? '',
    [],
  );

  const [passwordValues, setPasswordValues] = useState({
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    new: false,
    confirm: false,
  })
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const hasMinLenght = passwordValues.newPassword.length >=8;
  const hasDigit = /\d/.test(passwordValues.newPassword);
  const passwordsMatch=
    passwordValues.newPassword.length > 0  &&
    passwordValues.newPassword === passwordValues.confirmPassword;
  const isPasswordValid = hasMinLenght && hasDigit && passwordsMatch;

  const hasAnyPasswordInput =
    passwordValues.newPassword.length > 0 ||
    passwordValues.confirmPassword.length > 0;

  const handleGoToLogin = () => {
    if (onBackToLogin) {
      onBackToLogin();
      return;
    }
    window.location.href = '/';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Brak tokenu resetującego w linku. Otwórz ponownie link z wiadomości e-mail.');
      return;
    }

    if (!isPasswordValid) {
      setError('Nowe hasło nie spełnia wszystkich wymagań.');
      return;
    }

    if (passwordValues.newPassword !== passwordValues.confirmPassword) {
      setError('Hasła nie są takie same.');
      return;
    }

    if (!API_URL) {
      setError('Brak konfiguracji adresu API. Ustaw VITE_API_URL.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL.replace(/\/$/, '')}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          newPassword: passwordValues.newPassword,
        }),
      });

      if (!response.ok) {
        const responseText = await response.text();
        let errorMessage = responseText || 'Nie udało się zmienić hasła. Link mógł wygasnąć.';

        try {
          const errorBody: unknown = JSON.parse(responseText);
          if (typeof errorBody === 'string') {
            errorMessage = errorBody;
          } else if (
            errorBody &&
            typeof errorBody === 'object' &&
            'title' in errorBody &&
            typeof errorBody.title === 'string'
          ) {
            errorMessage = errorBody.title;
          }
        } catch {
          // Odpowiedź tekstowa z backendu
        }

        throw new Error(errorMessage);
      }
      setPasswordValues({ newPassword:'',confirmPassword:'' });
      setShowPasswords({ new: false, confirm: false });
      setIsSuccess(true);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Nie udało się połączyć z API. Sprawdź adres, CORS i certyfikat HTTPS.'
          : err instanceof Error
            ? err.message
            : 'Wystąpił nieoczekiwany błąd.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between p-4 sm:p-6 md:p-8 lg:p-10 font-sans">
      {/* Górny pasek */}
      <header className="w-full max-w-340 mx-auto flex items-center justify-between gap-3 pb-6">
        <button
          type="button"
          onClick={handleGoToLogin}
          className="flex items-center gap-3 cursor-pointer text-left"
        >
          <div className="w-11 h-11 rounded-2xl bg-brand border-[3px] border-ink shadow-pop-sm flex items-center justify-center text-white font-display font-extrabold text-2xl -rotate-6">
            J
          </div>
          <span className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Jamatho
          </span>
          <span className="hidden sm:inline-block chip text-xs font-bold text-ink bg-mint px-3 py-1 rounded-full rotate-2">
            Egzamin ósmoklasisty 2027
          </span>
        </button>
      </header>

      {/* Wyśrodkowana karta zmiany hasła */}
      <main className="w-full max-w-300 mx-auto flex-1 flex items-center justify-center py-8">
        <div className="relative w-full max-w-115 jamatho-card p-6 sm:p-8">
          <Mascot className="absolute -top-14 right-6 w-24 h-22 hover:scale-130 transition-transform bob" />

          {isSuccess ? (
            <div className="space-y-5">
              <div className="pr-16">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-brand">
                  Gotowe!
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold text-ink leading-tight">
                  Hasło zostało zmienione
                </h1>
                <p className="text-sm text-content-secondary font-semibold mt-2">
                  Możesz teraz zalogować się na swoje konto przy użyciu nowego hasła.
                </p>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-mint px-4 py-3 text-sm font-extrabold text-ink">
                <Check className="h-5 w-5 shrink-0 stroke-3" />
                <span>Nowe hasło jest już aktywne.</span>
              </div>

              <button
                type="button"
                onClick={handleGoToLogin}
                className="w-full h-14 text-white font-display font-extrabold text-lg rounded-2xl flex items-center justify-center gap-2 jamatho-btn cursor-pointer"
              >
                <span>Przejdź do logowania</span>
                <ArrowBigRight className="w-5 h-5 stroke-3 fill-current" />
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 pr-16">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-brand">
                  Reset hasła
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold text-ink leading-tight">
                  Ustaw nowe hasło
                </h1>
                <p className="text-sm text-content-secondary font-semibold mt-1">
                  Wpisz nowe hasło do swojego konta w Jamatho.
                </p>
              </div>

              {!token ? (
                <div className="space-y-4">
                  <p
                    role="alert"
                    className="rounded-2xl border-2 border-red-600 bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
                  >
                    Nieprawidłowy lub niekompletny link resetujący (brak parametru{' '}
                    <code className="font-mono">token</code>).
                  </p>
                  <button
                    type="button"
                    onClick={handleGoToLogin}
                    className="w-full h-14 text-white font-display font-extrabold text-lg rounded-2xl flex items-center justify-center gap-2 jamatho-btn cursor-pointer"
                  >
                    <span>Wróć do logowania</span>
                    <ArrowBigRight className="w-5 h-5 stroke-3 fill-current" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-sm font-extrabold text-ink mb-1.5"
                    >
                      Nowe hasło
                    </label>
                    <div className="relative">
                      <input
                        id="new-password"
                        type={showPasswords.new ? 'text' : 'password'}
                        value={passwordValues.newPassword}
                        onChange={(e) =>
                        setPasswordValues((prev) => ({ ...prev, newPassword: e.target.value }))
                        }
                        placeholder="Utwórz nowe hasło"
                        autoComplete="new-password"
                        required
                        className="input-pop w-full h-12 pl-4 pr-12 text-ink text-sm font-bold placeholder:text-content-muted/60"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                        aria-label={showPasswords ? 'Ukryj hasło' : 'Pokaż hasło'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-content-secondary hover:bg-brand-light cursor-pointer"
                      >
                        {showPasswords.new ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="block text-sm font-extrabold text-ink mb-1.5"
                    >
                      Powtórz nowe hasło
                    </label>
                    <div className="relative">
                      <input
                        id="confirm-new-password"
                        type={showPasswords.confirm ? 'text' : 'password'}
                        value={passwordValues.confirmPassword}
                        onChange={(e) =>
                        setPasswordValues((prev) => ({ ...prev, confirmPassword: e.target.value }))
                        }
                        placeholder="Powtórz nowe hasło"
                        autoComplete="new-password"
                        required
                        className="input-pop w-full h-12 pl-4 pr-12 text-ink text-sm font-bold placeholder:text-content-muted/60"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                        aria-label={
                          showPasswords.confirm
                            ? 'Ukryj powtórzone hasło'
                            : 'Pokaż powtórzone hasło'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-content-secondary hover:bg-brand-light cursor-pointer"
                      >
                        {showPasswords.confirm ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                    {/* Wymagania hasła */}
                    {hasAnyPasswordInput && (
                        <div className="grid grid-cols-1 gap-2.5 text-xs">
                            {[
                            { label: 'Minimum 8 znaków', met: hasMinLenght },
                            { label: 'Co najmniej jedna cyfra', met: hasDigit },
                            { label: 'Hasła są identyczne', met: passwordsMatch },
                            ].map((rule) => (
                            <div
                                key={rule.label}
                                className={`flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2 transition-colors ${
                                rule.met
                                    ? 'bg-mint text-ink'
                                    : 'bg-red-300 text-ink'
                                }`}
                            >
                                {rule.met ? (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white">
                                    <Check className="h-3.5 w-3.5 stroke-[3.5] text-emerald-600" />
                                </span>
                                ) : (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white">
                                    <X className="h-3.5 w-3.5 stroke-[3.5] text-red-600" />
                                </span>
                                )}
                                <span className="font-extrabold">{rule.label}</span>
                            </div>
                            ))}
                        </div>
                        )}

                  {error && (
                    <p role="alert" className="text-sm font-bold text-red-600">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-14 text-white font-display font-extrabold text-lg rounded-2xl flex items-center justify-center gap-2 jamatho-btn cursor-pointer mt-3 disabled:opacity-60 disabled:cursor-wait"
                  >
                    <span>{isSubmitting ? 'Zapisywanie…' : 'Zmień hasło'}</span>
                    <ArrowBigRight className="w-5 h-5 stroke-3 fill-current" />
                  </button>
                </form>
              )}
              <div className="mt-7 pt-5 border-t-[3px] border-dashed border-border-light text-center text-sm font-semibold text-content-secondary">
                Pamiętasz już hasło?{' '}
                <button
                    type="button"
                    onClick={handleGoToLogin}
                    className="text-brand font-extrabold hover:underline cursor-pointer"
                >
                    Wróć do logowania
                </button>
               </div>
            </>
          )}
        </div>
      </main>

      {/* Stopka */}
      <footer className="w-full max-w-340 mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-content-secondary gap-4">
        <div className="flex flex-wrap items-center justify-center gap-2 font-extrabold text-ink">
          <span className="chip bg-sun px-3 py-1 rounded-full">Lekcje</span>
          <span className="chip bg-pink px-3 py-1 rounded-full">Zadania z wyjaśnieniami</span>
          <span className="chip bg-mint px-3 py-1 rounded-full">Arkusze</span>
        </div>
        <div className="flex items-center gap-4 font-bold">
          <span>© 2027 Jamatho</span>
          <a href="#rules" className="hover:text-ink hover:underline transition-colors">
            Regulamin
          </a>
          <a href="#privacy" className="hover:text-ink hover:underline transition-colors">
            Polityka prywatności
          </a>
        </div>
      </footer>
    </div>
  );
};