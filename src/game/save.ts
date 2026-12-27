import { ITEMS, type ItemId } from './items';
import { FIRST_UNIVERSE, isUniverse, type UniverseId } from './universes';

const STORAGE_KEY = 'idle-ship:save';

export interface GameState {
  coins: number;
  totalCoins: number;
  levels: Record<ItemId, number>;
  kills: number;
  colossi: number;
  jumps: number;
  /** Mètres parcourus. */
  distance: number;
  /** Secondes passées en jeu, onglet visible. */
  playTime: number;
  /** Horodatage (ms) jusqu'auquel les revenus passifs ont été versés. */
  paidUntil: number;
  muted: boolean;
  universe: UniverseId;
  /** Univers ouverts par le jeu, celui de départ compris. L'onglet de développement n'en ouvre aucun. */
  unlocked: UniverseId[];
  /** Importuns éconduits depuis l'ouverture du dernier univers. */
  toll: number;
  /** Vrai entre la chute du gardien et l'ouverture de sa boîte dorée. */
  guardianBeaten: boolean;
}

export function newGame(now: number): GameState {
  const levels = Object.fromEntries(ITEMS.map((item) => [item.id, 0])) as Record<ItemId, number>;
  return { coins: 0, totalCoins: 0, levels, kills: 0, colossi: 0, jumps: 0, distance: 0, playTime: 0, paidUntil: now, muted: false, universe: FIRST_UNIVERSE, unlocked: [FIRST_UNIVERSE], toll: 0, guardianBeaten: false };
}

function positive(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

/** Reconstruit un état valide à partir d'une sauvegarde absente, ancienne ou abîmée. */
export function parseSave(raw: string | null, now: number): GameState {
  const state = newGame(now);
  let saved: unknown;
  try {
    saved = JSON.parse(raw ?? 'null');
  } catch {
    return state;
  }
  if (typeof saved !== 'object' || saved === null) return state;

  const data = saved as Record<string, unknown>;
  for (const key of ['coins', 'totalCoins', 'kills', 'colossi', 'jumps', 'distance', 'playTime', 'toll'] as const) {
    state[key] = positive(data[key]);
  }
  state.paidUntil = positive(data.paidUntil, now);
  state.muted = data.muted === true;
  state.guardianBeaten = data.guardianBeaten === true;
  // Les parties d'avant le déblocage gardent écus et objets, mais reprennent le voyage au premier monde
  if (Array.isArray(data.unlocked)) {
    state.unlocked = [...new Set<UniverseId>([FIRST_UNIVERSE, ...data.unlocked.filter(isUniverse)])];
    // On ne reprend que dans un monde gagné : une partie laissée ailleurs revient au dernier ouvert
    state.universe = state.unlocked.find((id) => id === data.universe) ?? state.unlocked.at(-1)!;
  }
  const levels = (data.levels ?? {}) as Record<string, unknown>;
  for (const item of ITEMS) state.levels[item.id] = Math.floor(positive(levels[item.id]));
  return state;
}

// Le stockage peut être refusé par le navigateur (navigation privée, iframe) : on joue alors sans sauvegarde.
export function load(now: number): GameState {
  try {
    return parseSave(localStorage.getItem(STORAGE_KEY), now);
  } catch {
    return newGame(now);
  }
}

export function save(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* sans stockage, la partie continue en mémoire */
  }
}
