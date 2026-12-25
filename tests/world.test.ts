import { describe, expect, it } from 'vitest';
import { World, type WorldEvent } from '../src/game/world';

const FRAME = 1 / 60;

function run(world: World, seconds: number, eachFrame?: (time: number) => void): WorldEvent[] {
  const events: WorldEvent[] = [];
  for (let time = 0; time < seconds; time += FRAME) {
    eachFrame?.(time);
    events.push(...world.update(FRAME, 0));
  }
  return events;
}

/** Hauteur maximale atteinte en sautant, puis en sautant encore au sommet. */
function peak(airJumps: number): number {
  const world = new World();
  world.airJumps = airJumps;
  let highest = 0;
  world.pressJump();
  run(world, 1.2, (time) => {
    if (Math.abs(time - 0.45) < FRAME / 2) world.pressJump();
    highest = Math.max(highest, world.hero.y);
  });
  return highest;
}

describe('course', () => {
  it('rapporte des écus sans toucher à rien', () => {
    const events = run(new World(), 60);
    expect(events.some((e) => e.type === 'coin')).toBe(true);
    expect(events.some((e) => e.type === 'kill')).toBe(true);
  });

  it('n’atteint l’étage du haut qu’avec le double saut', () => {
    expect(peak(0)).toBeGreaterThan(60);
    expect(peak(0)).toBeLessThan(104);
    expect(peak(1)).toBeGreaterThan(110);
  });

  it('saute moins haut si on relâche tôt', () => {
    const world = new World();
    world.pressJump();
    world.releaseJump();
    let highest = 0;
    run(world, 1, () => (highest = Math.max(highest, world.hero.y)));
    expect(highest).toBeGreaterThan(30);
    expect(highest).toBeLessThan(peak(0));
  });

  it('se pose sur une plateforme puis retombe au bout', () => {
    const world = new World();
    world.platforms.push({ x: 0, y: 44, width: 150 });
    world.pressJump();
    run(world, 1.1);
    expect(world.hero).toMatchObject({ y: 44, grounded: true });
    run(world, 1.2);
    expect(world.hero).toMatchObject({ y: 0, grounded: true });
  });
});
