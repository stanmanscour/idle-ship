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

/** Hauteur maximale atteinte en martelant la touche de saut. */
function peak(): number {
  const world = new World();
  let highest = 0;
  world.pressJump();
  run(world, 0.8, () => {
    if (world.hero.y > 0) world.pressJump();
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

  it('ne saute qu’une fois, même en appuyant encore en l’air', () => {
    expect(peak()).toBeGreaterThan(60);
    expect(peak()).toBeLessThan(80);
  });

  it('atteint l’étage du haut en sautant depuis celui du bas', () => {
    const reaches = (jumpAt: number) => {
      const world = new World();
      world.platforms.push({ x: 0, y: 44, width: 64 }, { x: 88, y: 112, width: 112 });
      Object.assign(world.hero, { x: 0, y: 44 });
      let landed = false;
      run(world, 1.6, () => {
        if (world.hero.x >= jumpAt && world.hero.x < jumpAt + 1.6) world.pressJump();
        landed ||= world.hero.grounded && world.hero.y === 112;
      });
      return landed;
    };
    expect([45, 50, 55, 60].map(reaches)).toEqual([true, true, true, true]);
  });

  it('saute moins haut si on relâche tôt', () => {
    const world = new World();
    world.pressJump();
    world.releaseJump();
    let highest = 0;
    run(world, 1, () => (highest = Math.max(highest, world.hero.y)));
    expect(highest).toBeGreaterThan(30);
    expect(highest).toBeLessThan(peak());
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
