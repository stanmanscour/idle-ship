export interface Item {
  id: string;
  name: string;
  description: string;
  /** Prix du premier niveau, en écus. */
  basePrice: number;
  /** Multiplicateur de prix d'un niveau au suivant. */
  priceGrowth: number;
  /** Écus par seconde rapportés par chaque niveau. */
  incomePerLevel: number;
}

/** Ajouter un objet ici suffit à le vendre et à le sauvegarder ; TypeScript réclame alors son icône dans render/characters.ts. */
export const ITEMS = [
  {
    id: 'chaussures-vaches',
    name: 'Chaussures vaches',
    description: 'Cuir tacheté, cloche au talon.',
    basePrice: 50,
    priceGrowth: 1.15,
    incomePerLevel: 1,
  },
] as const satisfies readonly Item[];

export type ItemId = (typeof ITEMS)[number]['id'];
