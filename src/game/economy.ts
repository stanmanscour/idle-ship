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
  state.lastBought = id;
  return true;
}

/** Objet que l'on vise : le moins cher de ceux qu'on n'a pas encore, ou à défaut le niveau le moins cher. */
export function nextGoal(state: GameState): { item: (typeof ITEMS)[number]; cost: number } {
  const missing = ITEMS.filter((item) => state.levels[item.id] === 0);
  const choices = (missing.length > 0 ? missing : ITEMS).map((item) => ({ item, cost: price(item, state.levels[item.id]) }));
  return choices.reduce((best, choice) => (choice.cost < best.cost ? choice : best));
}

export function earn(state: GameState, amount: number): void {
  state.coins += amount;
  state.totalCoins += amount;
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
