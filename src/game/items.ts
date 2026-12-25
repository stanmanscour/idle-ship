export interface Item {
  id: string;
  name: string;
  description: string;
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
    description: 'Cuir tacheté, cloche au talon.',
    basePrice: 50,
    incomePerLevel: 1,
  },
  {
    id: 'grains-de-cafe',
    name: 'Grains de café',
    description: 'À croquer, en attendant la tasse.',
    basePrice: 110,
    incomePerLevel: 2,
  },
  {
    id: 'cafe',
    name: 'Café chaud',
    description: 'Le seul truc chaud à des kilomètres.',
    basePrice: 250,
    incomePerLevel: 4,
  },
  {
    id: 'chat',
    name: 'Chat de compagnie',
    description: 'Il te suit partout, sans jamais l’admettre.',
    basePrice: 1_200,
    incomePerLevel: 16,
  },
  {
    id: 'chewing-gum',
    name: 'Chewing-gum anti-ail',
    description: 'Contre l’haleine et les vampires.',
    basePrice: 2_700,
    incomePerLevel: 34,
  },
  {
    id: 'ramen',
    name: 'Ramen (bon)',
    description: 'Pas celui de la gare. Le bon.',
    basePrice: 6_000,
    incomePerLevel: 70,
  },
  {
    id: 'nounours',
    name: 'Nounours sale',
    description: 'Il a tout vu. Ne pas laver.',
    basePrice: 30_000,
    incomePerLevel: 300,
  },
  {
    id: 'cache-oreilles',
    name: 'Cache-oreilles',
    description: 'Tu n’entends plus aucune proposition.',
    basePrice: 67_000,
    incomePerLevel: 620,
  },
  {
    id: 'videoprojecteur',
    name: 'Vidéoprojecteur',
    description: 'Pour regarder autre chose que la neige.',
    basePrice: 150_000,
    incomePerLevel: 1_300,
  },
  {
    id: 'epipen',
    name: 'Seringue EpiPen',
    description: 'Toujours sur soi, au cas où.',
    basePrice: 750_000,
    incomePerLevel: 5_600,
  },
  {
    id: 'appareil-dentaire',
    name: 'Appareil dentaire',
    description: 'Le seul métal qu’on ne forge pas ici.',
    basePrice: 1_700_000,
    incomePerLevel: 11_500,
  },
  {
    id: 'cles-de-voiture',
    name: 'Clés de voiture',
    description: 'La voiture, elle, reste à trouver.',
    basePrice: 4_000_000,
    incomePerLevel: 25_000,
  },
  {
    id: 'podcast',
    name: 'Podcast Spotify',
    description: 'Trois heures sur l’acier trempé.',
    basePrice: 20_000_000,
    incomePerLevel: 110_000,
  },
  {
    id: 'livre-astrologie',
    name: 'Livre d’astrologie',
    description: 'Mercure rétrograde, les prix aussi.',
    basePrice: 100_000_000,
    incomePerLevel: 480_000,
  },
  {
    id: 'livre-adam-smith',
    name: 'Livre d’Adam Smith',
    description: 'La main invisible ramasse pour toi.',
    basePrice: 500_000_000,
    incomePerLevel: 2_100_000,
  },
  {
    id: 'pass-canal-plus',
    name: 'Pass Canal+',
    description: 'En clair jusqu’à la fonte des neiges.',
    basePrice: 2_500_000_000,
    incomePerLevel: 9_000_000,
  },
  {
    id: 'reduction-coiffeur',
    name: 'Réduction pour le coiffeur',
    description: 'Ne servira pas à tout le monde.',
    basePrice: 13_000_000_000,
    incomePerLevel: 40_000_000,
  },
  {
    id: 'seance-de-psy',
    name: 'Séance de psy',
    description: 'On va reparler de cette histoire d’épée.',
    basePrice: 65_000_000_000,
    incomePerLevel: 170_000_000,
  },
  {
    id: 'singe',
    name: 'Singe de compagnie',
    description: 'Il trie les écus. Il en garde.',
    basePrice: 330_000_000_000,
    incomePerLevel: 750_000_000,
  },
  {
    id: 'seance-de-surf',
    name: 'Séance de surf offerte',
    description: 'Eau à 4 degrés, combinaison non fournie.',
    basePrice: 1_700_000_000_000,
    incomePerLevel: 3_300_000_000,
  },
  {
    id: 'ticket-a-gratter',
    name: 'Ticket à gratter',
    description: 'Cette fois, c’est le bon.',
    basePrice: 8_500_000_000_000,
    incomePerLevel: 14_000_000_000,
  },
] as const satisfies readonly Item[];

export type ItemId = (typeof ITEMS)[number]['id'];

export function isItem(id: unknown): id is ItemId {
  return ITEMS.some((item) => item.id === id);
}
