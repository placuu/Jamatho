export const getInitials = (name: string | null | undefined): string => {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (words.length === 0) return '??';

  const firstInitial = Array.from(words[0].normalize('NFC'))[0] ?? '';
  const lastInitial =
    words.length > 1
      ? Array.from(words[words.length - 1].normalize('NFC'))[0] ?? ''
      : '';

  return `${firstInitial}${lastInitial}`.toLocaleUpperCase('pl-PL');
};
