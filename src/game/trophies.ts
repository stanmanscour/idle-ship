import type { ItemId } from './items';
import type { GameState } from './save';
import type { Dash } from './world';

/** Pouvoir gagné pour de bon en montant assez haut le niveau d'un objet. */
export interface Trophy {
  id: string;
  name: string;
  item: ItemId;
  level: number;
  /** Ce que dit l'héroïne en le gagnant. */
  cheer: string;
}

/** Rien ne les annonce avant qu'ils soient gagnés. */
export const TROPHIES = [
  { id: 'sprint', name: 'Sprint', item: 'chaussures-decathlon', level: 5, cheer: 'Trophée\u00a0! Je peux sprinter\u00a0!' },
  { id: 'bike', name: 'Vélo', item: 'chaussures-decathlon', level: 10, cheer: 'Trophée\u00a0! J’ai un vélo\u00a0!' },
  { id: 'scooter', name: 'Trottinette électrique', item: 'chaussures-decathlon', level: 15, cheer: 'Trophée\u00a0! On m’emmène en trottinette\u00a0!' },
  { id: 'immunity', name: 'Immunité aux cacahuètes', item: 'epipen', level: 5, cheer: 'Trophée\u00a0! Finies, les cacahuètes\u00a0!' },
] as const satisfies readonly Trophy[];

export type TrophyId = (typeof TROPHIES)[number]['id'];

/** Trophées gagnés. Ils se déduisent des niveaux : rien à sauvegarder en plus. */
export function earnedTrophies({ levels }: Pick<GameState, 'levels'>): TrophyId[] {
  return TROPHIES.filter(({ item, level }) => levels[item] >= level).map(({ id }) => id);
}

/** Le meilleur sprint gagné : à pied, puis à vélo, puis en trottinette. */
export function bestDash(earned: readonly TrophyId[]): Dash | undefined {
  if (earned.includes('scooter')) return 'scooter';
  if (earned.includes('bike')) return 'bike';
  return earned.includes('sprint') ? 'run' : undefined;
}
