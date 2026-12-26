import { describe, expect, it } from 'vitest';
import { buy, incomePerSecond, payIncome, playBonus, price, quote, revealedCount } from '../src/game/economy';
import { ITEMS } from '../src/game/items';
import { newGame, parseSave } from '../src/game/save';
import { nextUniverse, UNIVERSES } from '../src/game/universes';
import { formatAmount } from '../src/format';

const shoes = ITEMS[0];

describe('objets dévoilés', () => {
  it('commence par le premier, puis suit les écus amassés', () => {
    const state = newGame(0);
    expect(revealedCount(state)).toBe(1);
    state.totalCoins = ITEMS[1].basePrice / 2 - 1;
    expect(revealedCount(state)).toBe(1);
    state.totalCoins += 1;
    expect(revealedCount(state)).toBe(2);
  });

  it('ne recache rien après une dépense', () => {
    const state = { ...newGame(0), coins: 60, totalCoins: 60 };
    buy(state, shoes.id, 1);
    expect(revealedCount(state)).toBe(2);
  });

  it('garde visible tout objet déjà acheté', () => {
    const state = newGame(0);
    state.levels[ITEMS[5].id] = 1;
    expect(revealedCount(state)).toBe(6);
  });

  it('suit un catalogue rangé par prix', () => {
    const prices = ITEMS.map(({ basePrice }) => basePrice);
    expect(prices).toEqual(prices.toSorted((a, b) => a - b));
  });
});

describe('achat', () => {
  it('refuse sans assez d’écus et ne débite rien', () => {
    const state = { ...newGame(0), coins: shoes.basePrice - 1 };
    expect(buy(state, shoes.id, 1)).toBe(false);
    expect(state.coins).toBe(shoes.basePrice - 1);
    expect(incomePerSecond(state)).toBe(0);
  });

  it('débite, monte le niveau et augmente les revenus', () => {
    const state = { ...newGame(0), coins: 60 };
    expect(buy(state, shoes.id, 1)).toBe(true);
    expect(state.coins).toBe(10);
    expect(incomePerSecond(state)).toBe(1);
  });

  it('« max » dépense autant que possible sans dépasser', () => {
    const { count, cost } = quote(shoes, 0, 'max', 1000);
    expect(cost).toBeLessThanOrEqual(1000);
    expect(cost + price(shoes, count)).toBeGreaterThan(1000);
    expect(quote(shoes, 0, 'max', 0)).toEqual({ count: 1, cost: 50 });
  });
});

it('chaque objet du catalogue coûte plus, rapporte plus et se rentabilise moins vite que le précédent', () => {
  ITEMS.slice(1).forEach((item, i) => {
    const previous = ITEMS[i]!;
    expect(item.basePrice).toBeGreaterThan(previous.basePrice);
    expect(item.incomePerLevel).toBeGreaterThan(previous.incomePerLevel);
    expect(item.basePrice / item.incomePerLevel).toBeGreaterThan(previous.basePrice / previous.incomePerLevel);
  });
});

it('les écus ramassés suivent les revenus', () => {
  const state = newGame(0);
  expect(playBonus(state)).toBe(1);
  state.levels[shoes.id] = 20;
  expect(playBonus(state)).toBe(3);
});

it('une sauvegarde d’avant les nouveaux objets reste lisible', () => {
  const state = parseSave('{"coins":10,"levels":{"chaussures-vaches":3}}', 0);
  expect(state.levels).toMatchObject({ 'chaussures-vaches': 3, chat: 0, 'ticket-a-gratter': 0 });
});

it('l’univers courant est sauvegardé, et un univers inconnu ramène au départ', () => {
  expect(parseSave('{"universe":"cochonat"}', 0)).toMatchObject({ universe: 'cochonat', discovered: ['hiver', 'cochonat'] });
  // Univers retiré du jeu : la partie reprend dans l'hiver, écus compris
  expect(parseSave('{"coins":70,"universe":"terrasse","discovered":["terrasse","lyon"]}', 0)).toMatchObject({ coins: 70, universe: 'hiver', discovered: ['hiver', 'lyon'] });
  expect(parseSave('{"universe":"atlantide","discovered":["x"]}', 0)).toMatchObject({ universe: 'hiver', discovered: ['hiver'] });
});

it('les boîtes magiques font le tour de tous les univers', () => {
  const visited = [UNIVERSES[0].id as (typeof UNIVERSES)[number]['id']];
  for (let i = 0; i < UNIVERSES.length; i++) visited.push(nextUniverse(visited.at(-1)!));
  expect(new Set(visited).size).toBe(UNIVERSES.length);
  expect(visited.at(-1)).toBe(visited[0]);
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
