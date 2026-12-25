import { isItem, ITEMS, type ItemId } from './items';
import { isUniverse, type UniverseId } from './universes';

const STORAGE_KEY = 'idle-ship:save';

export interface GameState {
  coins: number;
  totalCoins: number;
  levels: Record<ItemId, number>;
  lastBought?: ItemId;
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
  /** Univers déjà visités, celui de départ compris. */
  discovered: UniverseId[];
}

export function newGame(now: number): GameState {
  const levels = Object.fromEntries(ITEMS.map((item) => [item.id, 0])) as Record<ItemId, number>;
  return { coins: 0, totalCoins: 0, levels, kills: 0, colossi: 0, jumps: 0, distance: 0, playTime: 0, paidUntil: now, muted: false, universe: 'hiver', discovered: ['hiver'] };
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
  for (const key of ['coins', 'totalCoins', 'kills', 'colossi', 'jumps', 'distance', 'playTime'] as const) {
    state[key] = positive(data[key]);
  }
  state.paidUntil = positive(data.paidUntil, now);
  state.muted = data.muted === true;
  if (isUniverse(data.universe)) state.universe = data.universe;
  const discovered = Array.isArray(data.discovered) ? data.discovered.filter(isUniverse) : [];
  state.discovered = [...new Set<UniverseId>(['hiver', ...discovered, state.universe])];
  const levels = (data.levels ?? {}) as Record<string, unknown>;
  for (const item of ITEMS) state.levels[item.id] = Math.floor(positive(levels[item.id]));
  if (isItem(data.lastBought) && state.levels[data.lastBought] > 0) state.lastBought = data.lastBought;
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
