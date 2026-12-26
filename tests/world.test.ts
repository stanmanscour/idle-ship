import { describe, expect, it } from 'vitest';
import { World, type Dash, type WorldEvent } from '../src/game/world';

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

/** Secondes nécessaires pour abattre le premier colosse, une fois face à lui. */
function duelTime(tapsPerSecond: number): number {
  const world = new World(() => 0);
  world.roamers = ['wall'];
  let start = 0;
  let end = 0;
  let nextTap = 0;
  run(world, 90, (time) => {
    if (world.dueling && start === 0) start = time;
    if (!world.dueling && start > 0 && end === 0) end = time;
    if (world.dueling && tapsPerSecond > 0 && time >= nextTap) {
      world.pressJump();
      nextTap = time + 1 / tapsPerSecond;
    }
  });
  return end - start;
}

describe('colosses', () => {
  it('tombent tout seuls, mais plus vite si on tape', () => {
    expect(duelTime(0)).toBeGreaterThan(6);
    expect(duelTime(0)).toBeLessThan(10);
    expect(duelTime(5)).toBeLessThan(duelTime(0) * 0.6);
  });

  it('ne gardent rien quand ils ne font que passer', () => {
    const world = new World();
    world.quest = 'toll';
    world.guardian = 'book';
    world.roamers = ['wall'];
    const fallen = run(world, 300).filter((e) => e.type === 'fell');
    expect(fallen.length).toBeGreaterThan(1);
    expect(fallen.every((e) => e.kind === 'wall' && !e.guardian)).toBe(true);
    world.quest = 'guardian';
    expect(run(world, 60).find((e) => e.type === 'fell' && e.guardian)).toMatchObject({ kind: 'book' });
  });

  it('se présentent tous, bien plus rarement que les importuns', () => {
    // Tirage reproductible : au hasard, l'un des trois peut manquer une demi-heure entière
    let seed = 7;
    const world = new World(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
    world.roamers = ['wall', 'cyclops', 'dragon'];
    const events = run(world, 1800);
    const fallen = events.filter((e) => e.type === 'fell').map((e) => e.kind);
    expect(new Set(fallen)).toEqual(new Set(['wall', 'cyclops', 'dragon']));
    expect(events.filter((e) => e.type === 'kill').length).toBeGreaterThan(fallen.length * 5);
  });
});

describe('sprint', () => {
  it('avance plus vite, puis demande du repos', () => {
    const rested = new World(() => 0.5);
    run(rested, 2);
    const walked = rested.hero.x;
    const world = new World(() => 0.5);
    world.sprint();
    const events = run(world, 2);
    expect(events.filter((e) => e.type === 'sprint')).toHaveLength(1);
    expect(world.hero.x).toBeGreaterThan(walked * 1.8);
    world.sprint();
    expect(world.sprinting).toBe(false);
    run(world, 13);
    world.sprint();
    expect(world.sprinting).toBe(true);
  });

  it('va de plus en plus vite et longtemps, à pied, à vélo puis en trottinette', () => {
    const travel = (dash: Dash) => {
      const world = new World(() => 0.5);
      world.sprint(dash);
      run(world, 1);
      const pace = world.hero.x;
      let time = 1;
      for (; world.sprinting; time += 0.1) run(world, 0.1);
      return { pace, time };
    };
    const [onFoot, byBike, byScooter] = [travel('run'), travel('bike'), travel('scooter')];
    expect(byBike.pace).toBeGreaterThan(onFoot.pace);
    expect(byBike.time).toBeGreaterThan(onFoot.time);
    expect(byScooter.pace).toBeGreaterThan(byBike.pace);
    expect(byScooter.time).toBeGreaterThan(byBike.time);
  });

  it.each(['bike', 'scooter'] as const)('éconduit toujours les importuns : %s', (ride) => {
    const world = new World();
    let struck = 0;
    for (let i = 0; i < 400; i++) {
      const before = world.ride;
      if (run(world, 0.5).some(({ type }) => type === 'kill') && before && world.ride) struck++;
      world.sprint(ride);
    }
    expect(struck).toBeGreaterThan(0);
  });

  it('s’arrête devant un colosse', () => {
    const world = new World(() => 0);
    world.roamers = ['wall'];
    run(world, 60, () => {
      if (world.dueling) expect(world.sprinting).toBe(false);
      world.sprint();
    });
  });
});

describe('course', () => {
  it('rapporte des écus sans toucher à rien', () => {
    const events = run(new World(), 200);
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

describe('boîte dorée', () => {
  const travels = (jumping: boolean) => {
    const world = new World();
    world.quest = 'golden-box';
    const events = run(world, 25, () => {
      const distance = (world.magicBox ?? Infinity) - world.hero.x;
      if (jumping && distance > 0 && distance < 25) world.pressJump();
    });
    return { seen: events.some((e) => e.type === 'box'), opened: events.some((e) => e.type === 'travel') };
  };

  it('s’ouvre quand on saute dedans', () => {
    expect(travels(true)).toEqual({ seen: true, opened: true });
  });

  it('laisse passer l’héroïne si on ne fait rien', () => {
    expect(travels(false)).toEqual({ seen: true, opened: false });
  });
});

it('les surfeurs arrivent par trois, dans la même bande', () => {
  const world = new World();
  const bands = new Map<number, Set<string>>();
  run(world, 200, () => {
    for (const { kind, company } of world.enemies) {
      if (kind.startsWith('surfer')) bands.set(company, (bands.get(company) ?? new Set()).add(kind));
    }
  });
  expect(bands.size).toBeGreaterThan(0);
  for (const band of bands.values()) expect(band.size).toBe(3);
});

it('voit parfois le jeune homme arriver sur des échasses, mais pas toujours', () => {
  const world = new World();
  const kinds = new Set<string>();
  for (let i = 0; i < 300; i++) world.addPasserby(1000);
  for (const { kind } of world.enemies) kinds.add(kind);
  expect(kinds).toContain('date');
  expect(kinds).toContain('date-on-stilts');
});

it('laisse la route libre entre deux rencontres', () => {
  const world = new World();
  const starts = new Map<number, number>();
  // Les importuns marchent : on note leur place dès leur arrivée
  run(world, 200, () => {
    for (const { company, x } of world.enemies) if (!starts.has(company)) starts.set(company, x);
  });
  const places = [...starts.values()];
  places.slice(1).forEach((x, i) => expect(x - places[i]!).toBeGreaterThan(330));
});
