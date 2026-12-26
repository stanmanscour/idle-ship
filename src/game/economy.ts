import { ITEMS, PRICE_GROWTH, type Item, type ItemId } from './items';
import type { GameState } from './save';

export type Quantity = 1 | 10 | 'max';

export function price(item: Item, level: number): number {
  return Math.ceil(item.basePrice * PRICE_GROWTH ** level);
}

/** Niveaux et coût d'un achat. « max » vise au moins un niveau, pour toujours afficher un prix. */
export function quote(item: Item, level: number, quantity: Quantity, coins: number): { count: number; cost: number } {
  if (quantity !== 'max') {
    let cost = 0;
    for (let i = 0; i < quantity; i++) cost += price(item, level + i);
    return { count: quantity, cost };
  }
  let count = 1;
  let cost = price(item, level);
  for (;;) {
    const next = price(item, level + count);
    if (cost + next > coins) return { count, cost };
    cost += next;
    count++;
  }
}

export function buy(state: GameState, id: ItemId, quantity: Quantity): boolean {
  const item = ITEMS.find((candidate) => candidate.id === id)!;
  const { count, cost } = quote(item, state.levels[id], quantity, state.coins);
  if (cost > state.coins) return false;
  state.coins -= cost;
  state.levels[id] += count;
  return true;
}

/** Niveau d'un objet qui dévoile le suivant. */
export const REVEAL_LEVEL = 5;

/** Nombre d'objets dévoilés, dans l'ordre du catalogue. Un objet déjà possédé l'est toujours, avec tous ceux qui le précèdent. */
export function revealedCount({ levels }: GameState): number {
  return ITEMS.findLastIndex((item, i) => i === 0 || levels[item.id] > 0 || levels[ITEMS[i - 1]!.id] >= REVEAL_LEVEL) + 1;
}

export function earn(state: GameState, amount: number): void {
  state.coins += amount;
  state.totalCoins += amount;
}

/** Part des écus en poche que coûtent les cacahuètes. */
const POISON_COST = 0.15;

/** Prélève le prix du malaise et renvoie les écus perdus. Le total amassé ne change pas. */
export function payPoison(state: GameState): number {
  const lost = state.coins * POISON_COST;
  state.coins -= lost;
  return lost;
}

export function incomePerSecond(state: GameState): number {
  return ITEMS.reduce((sum, item) => sum + item.incomePerLevel * state.levels[item.id], 0);
}

/**
 * Multiplicateur des écus ramassés et des combats. Il suit les revenus passifs,
 * pour que jouer reste utile quand l'échoppe tourne toute seule.
 */
export function playBonus(state: GameState): number {
  return 1 + incomePerSecond(state) * 0.1;
}

/** Verse les revenus passifs dus jusqu'à `now`, y compris le temps passé jeu fermé. */
export function payIncome(state: GameState, now: number): number {
  const seconds = Math.max(0, now - state.paidUntil) / 1000;
  const gain = incomePerSecond(state) * seconds;
  state.paidUntil = now;
  earn(state, gain);
  return gain;
}
