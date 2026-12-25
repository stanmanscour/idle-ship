import { describe, expect, it } from 'vitest';
import { airJumps, buy, incomePerSecond, payIncome, price, quote } from '../src/game/economy';
import { ITEMS } from '../src/game/items';
import { newGame, parseSave } from '../src/game/save';
import { formatAmount } from '../src/format';

const shoes = ITEMS[0];

describe('achat', () => {
  it('refuse sans assez d’écus et ne débite rien', () => {
    const state = { ...newGame(0), coins: shoes.basePrice - 1 };
    expect(buy(state, shoes.id, 1)).toBe(false);
    expect(state.coins).toBe(shoes.basePrice - 1);
    expect(airJumps(state)).toBe(0);
  });

  it('débite, monte le niveau et débloque revenus et double saut', () => {
    const state = { ...newGame(0), coins: 60 };
    expect(buy(state, shoes.id, 1)).toBe(true);
    expect(state.coins).toBe(10);
    expect(incomePerSecond(state)).toBe(1);
    expect(airJumps(state)).toBe(1);
  });

  it('« max » dépense autant que possible sans dépasser', () => {
    const { count, cost } = quote(shoes, 0, 'max', 1000);
    expect(cost).toBeLessThanOrEqual(1000);
    expect(cost + price(shoes, count)).toBeGreaterThan(1000);
    expect(quote(shoes, 0, 'max', 0)).toEqual({ count: 1, cost: 50 });
  });
});

describe('revenus passifs', () => {
  it('verse le temps passé jeu fermé, une seule fois', () => {
    const state = newGame(0);
    state.levels[shoes.id] = 3;
    expect(payIncome(state, 10_000)).toBe(30);
    expect(payIncome(state, 10_000)).toBe(0);
  });

  it('ne retire rien si l’horloge recule', () => {
    const state = newGame(10_000);
    state.levels[shoes.id] = 3;
    expect(payIncome(state, 0)).toBe(0);
  });
});

describe('sauvegarde', () => {
  it('se relit à l’identique', () => {
    const state = { ...newGame(5), coins: 12.5, kills: 4, muted: true };
    state.levels[shoes.id] = 2;
    expect(parseSave(JSON.stringify(state), 99)).toEqual(state);
  });

  it.each([null, '{cassé', '42', '{"coins":-3,"levels":null,"kills":"x"}'])('tolère %s', (raw) => {
    expect(parseSave(raw, 7)).toEqual(newGame(7));
  });
});

it('formate les montants vers le bas', () => {
  expect(formatAmount(49.9)).toBe('49');
  expect(formatAmount(12_399)).toBe('12,3 K');
  expect(formatAmount(999_999)).toBe('999 K');
  expect(formatAmount(2_500_000)).toBe('2,5 M');
});
