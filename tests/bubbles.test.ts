import { expect, it } from 'vitest';
import { wrap } from '../src/format';
import { TROPHIES } from '../src/game/trophies';
import { UNIVERSES } from '../src/game/universes';
import { ALLERGY, DISMISSALS, LINES, TRIUMPHS } from '../src/render/lines';
import { hasLetter, letterPixels } from '../src/render/pixel-font';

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

it('sait dessiner chaque lettre des répliques et des annonces', () => {
  const spoken = [...Object.values(LINES), ...DISMISSALS, ...TRIUMPHS, ...ALLERGY].flat();
  const news = ['Oh, une boîte dorée\u00a0!', 'Vive le capitalisme, mes objets ont rapporté 1,5\u00a0K écus\u00a0!', ...UNIVERSES.map(({ welcome }) => welcome), ...TROPHIES.map(({ cheer }) => cheer)].flatMap(wrap);
  const missing = [...spoken, ...news].flatMap((line) => [...line]).filter((letter) => letter !== '🤤' && !hasLetter(letter));
  expect(missing).toEqual([]);
});

it('dessine les lettres entières', () => {
  const rows = Array.from({ length: 8 }, () => [...'........']);
  for (const [x, y] of letterPixels('é')) rows[y]![x] = '#';
  expect(rows.map((row) => row.join(''))).toMatchInlineSnapshot(`
    [
      "....#...",
      "...#....",
      ".#####..",
      "##...##.",
      "#######.",
      "##......",
      ".#####..",
      "........",
    ]
  `);
});
