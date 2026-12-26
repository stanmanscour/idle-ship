import { expect, it } from 'vitest';
import { payPoison } from '../src/game/economy';
import { newGame } from '../src/game/save';
import { earnedTrophies } from '../src/game/trophies';
import { POISON_TIME, World } from '../src/game/world';

/** Court `seconds` et renvoie le nombre de tas avalés. `dodge` saute à l'approche de chacun. */
function eaten(seconds: number, dodge: boolean, allergic = true): number {
  const world = new World(() => 0.3);
  world.allergic = allergic;
  let count = 0;
  for (let time = 0; time < seconds; time += 1 / 60) {
    if (dodge && world.peanuts.some((x) => x - world.hero.x > 0 && x - world.hero.x < 34)) world.pressJump();
    count += world.update(1 / 60, 400).filter(({ type }) => type === 'peanuts').length;
    world.releaseJump();
  }
  return count;
}

it('les cacahuètes reviennent de temps en temps et un simple saut les évite', () => {
  expect(eaten(120, false)).toBeGreaterThanOrEqual(3);
  expect(eaten(120, false)).toBeLessThanOrEqual(6);
  expect(eaten(120, true)).toBe(0);
});

it('le malaise ralentit, empêche de sprinter, puis passe', () => {
  const world = new World(() => 0.3);
  world.peanuts = [20];
  while (world.poison === 0) world.update(1 / 60, 0);
  world.sprint();
  expect(world.sprinting).toBe(false);
  const from = world.hero.x;
  world.update(1, 0);
  const slow = world.hero.x - from;
  world.update(POISON_TIME, 0);
  expect(world.poison).toBe(0);
  const later = world.hero.x;
  world.update(1, 0);
  expect(world.hero.x - later).toBeGreaterThan(slow * 1.4);
});

it('elles prennent 15 % des écus en poche, sans toucher au total amassé', () => {
  const state = { ...newGame(0), coins: 200, totalCoins: 900 };
  expect(payPoison(state)).toBeCloseTo(30);
  expect(state.coins).toBeCloseTo(170);
  expect(state.totalCoins).toBe(900);
});

it("la seringue EpiPen au niveau 5 les fait disparaître", () => {
  const state = newGame(0);
  state.levels.epipen = 5;
  expect(earnedTrophies(state)).toEqual(['immunity']);
  expect(eaten(120, false, false)).toBe(0);
});
