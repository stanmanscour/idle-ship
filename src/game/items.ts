export interface Item {
  id: string;
  name: string;
  /** Prix du premier niveau, en écus. */
  basePrice: number;
  /** Écus par seconde rapportés par chaque niveau. */
  incomePerLevel: number;
}

/** Multiplicateur de prix d'un niveau au suivant. */
export const PRICE_GROWTH = 1.15;

/**
 * Catalogue de l'échoppe, du moins cher au plus cher.
 * Ajouter un objet ici suffit à le vendre et à le sauvegarder ; TypeScript réclame alors son icône dans render/icons.ts.
 * Un `id` ne change jamais : les parties sauvegardées s'y réfèrent.
 */
export const ITEMS = [
  {
    id: 'chaussures-vaches',
    name: 'Chaussures vaches',
    basePrice: 50,
    incomePerLevel: 1,
  },
  {
    id: 'grains-de-cafe',
    name: 'Grains de café',
    basePrice: 110,
    incomePerLevel: 2,
  },
  {
    id: 'cafe',
    name: 'Café chaud',
    basePrice: 250,
    incomePerLevel: 4,
  },
  {
    id: 'chaussures-decathlon',
    name: 'Chaussures Décathlon',
    basePrice: 560,
    incomePerLevel: 8,
  },
  {
    id: 'chat',
    name: 'Chat de compagnie',
    basePrice: 1_200,
    incomePerLevel: 16,
  },
  {
    id: 'chewing-gum',
    name: 'Chewing-gum anti-ail',
    basePrice: 2_700,
    incomePerLevel: 34,
  },
  {
    id: 'ramen',
    name: 'Ramen (bon)',
    basePrice: 6_000,
    incomePerLevel: 70,
  },
  {
    id: 'nounours',
    name: 'Nounours sale',
    basePrice: 30_000,
    incomePerLevel: 300,
  },
  {
    id: 'cache-oreilles',
    name: 'Cache-oreilles',
    basePrice: 67_000,
    incomePerLevel: 620,
  },
  {
    id: 'videoprojecteur',
    name: 'Vidéoprojecteur',
    basePrice: 150_000,
    incomePerLevel: 1_300,
  },
  {
    id: 'epipen',
    name: 'Seringue EpiPen',
    basePrice: 750_000,
    incomePerLevel: 5_600,
  },
  {
    id: 'appareil-dentaire',
    name: 'Appareil dentaire',
    basePrice: 1_700_000,
    incomePerLevel: 11_500,
  },
  {
    id: 'cles-de-voiture',
    name: 'Clés de voiture',
    basePrice: 4_000_000,
    incomePerLevel: 25_000,
  },
  {
    id: 'podcast',
    name: 'Podcast Spotify',
    basePrice: 20_000_000,
    incomePerLevel: 110_000,
  },
  {
    id: 'livre-astrologie',
    name: 'Livre d’astrologie',
    basePrice: 100_000_000,
    incomePerLevel: 480_000,
  },
  {
    id: 'livre-adam-smith',
    name: 'Livre d’Adam Smith',
    basePrice: 500_000_000,
    incomePerLevel: 2_100_000,
  },
  {
    id: 'pass-canal-plus',
    name: 'Pass Canal+',
    basePrice: 2_500_000_000,
    incomePerLevel: 9_000_000,
  },
  {
    id: 'reduction-coiffeur',
    name: 'Réduction pour le coiffeur',
    basePrice: 13_000_000_000,
    incomePerLevel: 40_000_000,
  },
  {
    id: 'seance-de-psy',
    name: 'Séance de psy',
    basePrice: 65_000_000_000,
    incomePerLevel: 170_000_000,
  },
  {
    id: 'singe',
    name: 'Singe de compagnie',
    basePrice: 330_000_000_000,
    incomePerLevel: 750_000_000,
  },
  {
    id: 'seance-de-surf',
    name: 'Séance de surf offerte',
    basePrice: 1_700_000_000_000,
    incomePerLevel: 3_300_000_000,
  },
  {
    id: 'ticket-a-gratter',
    name: 'Ticket à gratter',
    basePrice: 8_500_000_000_000,
    incomePerLevel: 14_000_000_000,
  },
] as const satisfies readonly Item[];

export type ItemId = (typeof ITEMS)[number]['id'];
