export const CATEGORY_ICONS: Record<string, string> = {
  Ruoka: '🍔',
  Asuminen: '🏠',
  Liikenne: '🚗',
  Viihde: '🎮',
  Terveys: '💊',
  Vaatteet: '👕',
  Palkka: '💰',
  Freelance: '💻',
  Sijoitukset: '📈',
  Lahja: '🎁',
  Muu: '📦',
};

export const getCategoryIcon = (category: string): string =>
  CATEGORY_ICONS[category] ?? '💳';
