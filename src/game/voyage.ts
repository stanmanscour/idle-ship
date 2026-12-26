import type { GameState } from './save';
import { UNIVERSES, type UniverseId } from './universes';

/** Importuns à éconduire pour faire venir le premier gardien, puis combien de plus à chaque monde. */
const FIRST_TOLL = 10;
const TOLL_STEP = 5;

/** Ce qui sépare l'héroïne du monde suivant : un colosse gardien à battre, puis sa boîte dorée à percuter. */
export type Quest = 'guardian' | 'golden-box';

type Voyage = Pick<GameState, 'unlocked' | 'toll' | 'guardianBeaten'>;

/** Premier monde encore fermé, s'il en reste. */
export function nextLocked({ unlocked }: Pick<Voyage, 'unlocked'>): UniverseId | undefined {
  return UNIVERSES.find(({ id }) => !unlocked.includes(id))?.id;
}

/** Importuns à éconduire avant que le gardien se montre. */
export function tollToPay({ unlocked }: Pick<Voyage, 'unlocked'>): number {
  return FIRST_TOLL + (unlocked.length - 1) * TOLL_STEP;
}

export function currentQuest(state: Voyage): Quest | undefined {
  if (!nextLocked(state)) return undefined;
  if (state.guardianBeaten) return 'golden-box';
  return state.toll >= tollToPay(state) ? 'guardian' : undefined;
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

/** Où mène une boîte magique ordinaire : au monde ouvert qui suit, en boucle. Aucun s'il n'y en a pas d'autre. */
export function boxDestination({ unlocked }: Pick<Voyage, 'unlocked'>, current: UniverseId): UniverseId | undefined {
  const start = UNIVERSES.findIndex(({ id }) => id === current);
  for (let step = 1; step < UNIVERSES.length; step++) {
    const { id } = UNIVERSES[(start + step) % UNIVERSES.length]!;
    if (unlocked.includes(id)) return id;
  }
  return undefined;
}
