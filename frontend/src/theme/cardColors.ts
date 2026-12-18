export const CARD_BG = ['bg-sun', 'bg-pink', 'bg-mint', 'bg-lilac', 'bg-sky'] as const;

export const cardBg = (index: number): string => CARD_BG[index % CARD_BG.length];