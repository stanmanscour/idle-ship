import { expect, it } from 'vitest';
import { newGame } from '../src/game/save';
import { bestDash, earnedTrophies } from '../src/game/trophies';

it('le sprint se gagne au niveau 5 des chaussures Décathlon', () => {
  const state = newGame(0);
  state.levels['chaussures-decathlon'] = 4;
  expect(earnedTrophies(state)).toEqual([]);
  state.levels['chaussures-decathlon'] = 5;
  expect(earnedTrophies(state)).toEqual(['sprint']);
  state.levels['chaussures-decathlon'] = 10;
  expect(earnedTrophies(state)).toEqual(['sprint', 'bike']);
  expect(bestDash(earnedTrophies(state))).toBe('bike');
  state.levels['chaussures-decathlon'] = 15;
  expect(bestDash(earnedTrophies(state))).toBe('scooter');
});
