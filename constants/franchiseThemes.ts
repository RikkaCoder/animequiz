export interface FranchiseTheme {
  sfondo: string;
  primario: string;
  secondario: string;
  card: string;
  testoCard: string;
  emoji: string;
}

const FALLBACK: FranchiseTheme = {
  sfondo: '#1A1A2E',
  primario: '#FFCB05',
  secondario: '#CC0000',
  card: '#FFFFFF',
  testoCard: '#333333',
  emoji: '🎮',
};

export const FRANCHISE_THEMES: Record<string, FranchiseTheme> = {
  pokemon: {
    sfondo: '#1A1A2E',
    primario: '#FFCB05',
    secondario: '#CC0000',
    card: '#CC0000',
    testoCard: '#FFFFFF',
    emoji: '⚡',
  },
  // TODO: colori definitivi Naruto
  naruto: {
    sfondo: '#1A0A00',
    primario: '#FF6600',
    secondario: '#FFFFFF',
    card: '#FF6600',
    testoCard: '#FFFFFF',
    emoji: '🍃',
  },
  // TODO: colori definitivi Dragon Ball
  dragonball: {
    sfondo: '#0A0A1A',
    primario: '#FFD700',
    secondario: '#FF8C00',
    card: '#FF8C00',
    testoCard: '#FFFFFF',
    emoji: '⭐',
  },
};

export function getFranchiseTheme(slug: string | null | undefined): FranchiseTheme {
  return (slug != null && FRANCHISE_THEMES[slug]) || FALLBACK;
}
