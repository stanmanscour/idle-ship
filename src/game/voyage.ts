import type { GameState } from './save';
import { RESIDENTS, UNIVERSES, type UniverseId } from './universes';
import type { ColossusKind } from './world';

/** Importuns à éconduire pour faire venir le premier gardien, combien de plus à chaque monde, et au plus. */
const FIRST_TOLL = 10;
const TOLL_STEP = 2;
const HIGHEST_TOLL = 30;

/** Ce qui sépare l'héroïne du monde suivant : des importuns à éconduire, un colosse gardien à battre, puis sa boîte dorée à percuter. */
export type Quest = 'toll' | 'guardian' | 'golden-box';

type Voyage = Pick<GameState, 'unlocked' | 'toll' | 'guardianBeaten'>;

/** Premier monde encore fermé, s'il en reste. */
export function nextLocked({ unlocked }: Pick<Voyage, 'unlocked'>): UniverseId | undefined {
  return UNIVERSES.find(({ id }) => !unlocked.includes(id))?.id;
}

/** Importuns à éconduire avant que le gardien se montre. */
export function tollToPay({ unlocked }: Pick<Voyage, 'unlocked'>): number {
  return Math.min(HIGHEST_TOLL, FIRST_TOLL + (unlocked.length - 1) * TOLL_STEP);
}

/** Étape en cours, ou rien quand tous les mondes sont ouverts. */
export function currentQuest(state: Voyage): Quest | undefined {
  if (!nextLocked(state)) return undefined;
  if (state.guardianBeaten) return 'golden-box';
  return state.toll >= tollToPay(state) ? 'guardian' : 'toll';
}

/** Colosses du monde traversé : son gardien, qui porte la boîte dorée, et ceux qui ne font que passer. */
export function localColossi({ universe, unlocked }: Pick<GameState, 'universe' | 'unlocked'>): { guardian: ColossusKind; roamers: ColossusKind[] } {
  const rank = UNIVERSES.findIndex(({ id }) => id === universe);
  const known = UNIVERSES.slice(0, rank + 1).flatMap(({ id }) => RESIDENTS[id] ?? []);
  const own = RESIDENTS[universe];
  // Un monde sans colosse à lui emprunte celui d'un monde précédent
  const guardian = own ?? known[rank % known.length]!;
  if (!nextLocked({ unlocked })) return { guardian, roamers: known };
  // Emprunté, le gardien se confondrait avec ceux de passage, qui ne donnent rien : personne ne passe
  return { guardian, roamers: own ? known.filter((kind) => kind !== own) : [] };
}

/** Ouvre le monde suivant et remet le compte à zéro. Renvoie le monde ouvert. */
export function unlockNext(state: Voyage): UniverseId | undefined {
  const next = nextLocked(state);
  if (!next) return undefined;
  state.unlocked.push(next);
  state.toll = 0;
  state.guardianBeaten = false;
  return next;
}
