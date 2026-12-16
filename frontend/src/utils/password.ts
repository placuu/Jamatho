export const MIN_PASSWORD_LENGTH = 8;

export const getPasswordRules = (password: string, confirm: string) => {
  const rules = [
    { label: `Minimum ${MIN_PASSWORD_LENGTH} znaków`, met: password.length >= MIN_PASSWORD_LENGTH },
    { label: 'Co najmniej jedna cyfra', met: /\d/.test(password) },
    { label: 'Hasła są identyczne', met: password.length > 0 && password === confirm },
  ];
  return { rules, isValid: rules.every((rule) => rule.met) };
};