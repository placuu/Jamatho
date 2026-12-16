import { useState, type FC } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: 'current-password' | 'new-password';
  required?: boolean;
  disabled?: boolean;
  variant?: 'pop' | 'plain'; // pop = Login/Reset, plain = Profil
}

export const PasswordField: FC<PasswordFieldProps> = ({
  id, label, value, onChange, placeholder, autoComplete, required, disabled, variant = 'pop',
}) => {
  const [visible, setVisible] = useState(false);
  const isPop = variant === 'pop';
  const iconClass = isPop ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <div className={isPop ? '' : 'space-y-2'}>
      <label
        htmlFor={id}
        className={
          isPop
            ? 'mb-1.5 block text-sm font-extrabold text-ink'
            : 'text-xs font-extrabold uppercase tracking-wider text-content-muted'
        }
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className={
            isPop
              ? 'input-pop w-full h-12 pl-4 pr-12 text-ink text-sm font-bold placeholder:text-content-muted/60'
              : 'w-full h-12 pl-4 pr-12 rounded-xl border-2 border-ink bg-white text-ink font-bold focus:ring-0'
          }
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ukryj hasło' : 'Pokaż hasło'}
          className={
            isPop
              ? 'absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-content-secondary hover:bg-brand-light cursor-pointer'
              : 'absolute right-3 top-1/2 -translate-y-1/2 text-content-muted hover:text-ink'
          }
        >
          {visible ? <EyeOff className={iconClass} /> : <Eye className={iconClass} />}
        </button>
      </div>
    </div>
  );
};

export const PasswordRules: FC<{
  rules: { label: string; met: boolean }[];
  className?: string;
}> = ({ rules, className = '' }) => (
  <div className={`grid gap-2.5 text-xs ${className}`}>
    {rules.map((rule) => (
      <div
        key={rule.label}
        className={`flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2 text-ink transition-colors ${
          rule.met ? 'bg-mint' : 'bg-red-300'
        }`}
      >
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white">
          {rule.met ? (
            <Check className="h-3.5 w-3.5 stroke-[3.5] text-emerald-600" />
          ) : (
            <X className="h-3.5 w-3.5 stroke-[3.5] text-red-600" />
          )}
        </span>
        <span className="font-extrabold">{rule.label}</span>
      </div>
    ))}
  </div>
);