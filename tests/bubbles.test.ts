import { expect, it } from 'vitest';
import { wrap } from '../src/format';
import { TROPHIES } from '../src/game/trophies';
import { UNIVERSES } from '../src/game/universes';

it('coupe les phrases en lignes courtes, sans isoler la ponctuation', () => {
  expect(wrap('Oh, une boîte dorée\u00a0!')).toEqual(['Oh, une boîte', 'dorée !']);
  expect(wrap('Y’a moins')).toEqual(["Y'a moins"]);
});

it('fait tenir toutes les annonces dans une bulle', () => {
  for (const text of [...UNIVERSES.map(({ welcome }) => welcome), ...TROPHIES.map(({ cheer }) => cheer)]) {
    const lines = wrap(text);
    expect(lines.length, text).toBeLessThanOrEqual(5);
    for (const line of lines) expect(line.length, text).toBeLessThanOrEqual(14);
  }
});
