import { disc, ellipse, fade, hash, shape, stroke, type Context, type Point } from '../paint';

const PLUMAGE = '#17161f';
const SHEEN = '#34344a';
const BILL = '#ff9a4d';

/** Secondes passées sur chaque perchoir, vol compris. */
const STAY = 4.2;
const FLIGHT = 0.95;
/** Distance à laquelle l'héroïne les fait sursauter. */
const STARTLE = 34;

/** Merle vu de profil, tourné vers la droite, pattes à l'origine. */
export function drawBlackbird(ctx: Context, x: number, y: number, size: number, pose: { flap?: number; tilt?: number; head?: number; singing?: boolean; left?: boolean }): void {
  const { flap, tilt = 0, head = 0, singing = false, left = false } = pose;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(left ? -size : size, size);
  ctx.rotate(tilt);
  if (flap === undefined) {
    for (const dx of [-0.6, 1.4]) stroke(ctx, BILL, 0.7, [[dx, -2.4], [dx + 0.3, 0]]);
  } else ctx.translate(0, 4);
  shape(ctx, PLUMAGE, [[-3, -6], [-11, -4.6 - (flap === undefined ? 2 : 0)], [-10.6, -2.6 - (flap === undefined ? 1.6 : 0)], [-3, -3]]);
  ellipse(ctx, PLUMAGE, 0, -5, 5, 3.3, -0.25);
  ctx.save();
  ctx.translate(3.6, -8.4 + head * 2.4);
  ctx.rotate(head * 0.9);
  disc(ctx, PLUMAGE, 0, 0, 2.7);
  if (singing) {
    shape(ctx, BILL, [[1.8, -1], [6.2, -2.8], [2.2, 0.1]]);
    shape(ctx, BILL, [[2, 0.3], [5.4, 1.5], [1.8, 1.2]]);
  } else shape(ctx, BILL, [[2, -0.9], [6.4, 0.3], [2, 1]]);
  disc(ctx, BILL, 0.8, -0.6, 0.85);
  disc(ctx, '#ffffff', 0.9, -0.7, 0.35);
  ctx.restore();
  if (flap === undefined) ellipse(ctx, SHEEN, -1.4, -5.2, 3.8, 1.9, -0.1);
  else {
    shape(ctx, SHEEN, [[2, -5.6], [-1.6, -6 - flap * 11], [-6, -5 - flap * 8], [-3, -4.4]]);
    shape(ctx, PLUMAGE, [[1, -5], [-4, -5 - flap * 9], [-7, -4.4 - flap * 6], [-3.4, -4]]);
  }
  ctx.restore();
}

export interface Bird {
  /** Perchoirs visités à tour de rôle. */
  perches: readonly Point[];
  size: number;
  seed: number;
}

/** Fait vivre un merle : il se pose, picore, chante, fait le cochon pendu, puis file vers la branche suivante. */
export function animateBird(ctx: Context, { perches, size, seed }: Bird, time: number, isVisible: (x: number) => boolean, heroX: number): void {
  const clock = time / STAY + hash(seed) * 9;
  const turn = Math.floor(clock);
  const spent = (clock - turn) * STAY;
  const from = perches[turn % perches.length]!;
  const to = perches[(turn + 1) % perches.length]!;
  if (!isVisible(from[0]) && !isVisible(to[0])) return;
  const leaving = spent - (STAY - FLIGHT);
  if (leaving > 0 && perches.length > 1) {
    const t = leaving / FLIGHT;
    const ease = t * t * (3 - 2 * t);
    const x = from[0] + (to[0] - from[0]) * ease;
    const y = from[1] + (to[1] - from[1]) * ease - Math.sin(t * Math.PI) * 24;
    // Une boucle de temps en temps, pour le plaisir
    const loop = hash(turn + seed * 3) > 0.7 ? t * Math.PI * -2 : 0;
    drawBlackbird(ctx, x, y, size, { flap: Math.sin(time * 34 + seed), tilt: loop + (to[1] - from[1]) * 0.004, left: to[0] < from[0] });
    return;
  }
  const mood = hash(turn * 7 + seed);
  const left = hash(turn + seed * 5) > 0.5;
  const scare = Math.max(0, 1 - Math.abs(heroX - from[0]) / STARTLE);
  if (scare > 0) {
    drawBlackbird(ctx, from[0], from[1] - scare * 13, size, { flap: Math.sin(time * 38), left: heroX > from[0] });
  } else if (mood < 0.3) {
    // Sautille de côté
    const beat = spent * 2.6;
    const hop = Math.abs(Math.sin(beat * Math.PI));
    drawBlackbird(ctx, from[0] + Math.sin(beat) * 7, from[1] - hop * 5, size, { left: Math.cos(beat) < 0 });
  } else if (mood < 0.55) {
    drawBlackbird(ctx, from[0], from[1], size, { singing: Math.sin(time * 11) > -0.2, head: -0.25, left });
    for (let i = 0; i < 2; i++) {
      const age = (spent * 0.7 + i / 2) % 1;
      const nx = from[0] + (left ? -1 : 1) * (11 + age * 9) + Math.sin(age * 9) * 2;
      const ny = from[1] - 11 * size - age * 17;
      disc(ctx, fade('#ffffff', 1 - age), nx, ny, 1.5);
      stroke(ctx, fade('#ffffff', 1 - age), 0.8, [[nx + 1.2, ny], [nx + 1.2, ny - 6], [nx + 3.6, ny - 4.6]]);
    }
  } else if (mood < 0.68) {
    // Cochon pendu
    drawBlackbird(ctx, from[0], from[1] + 1.5, size, { tilt: Math.PI + Math.sin(time * 3.2) * 0.45, left });
  } else drawBlackbird(ctx, from[0], from[1], size, { head: Math.max(0, Math.sin(time * 5 + seed)) ** 6, left });
}

/** Ribambelle qui se poursuit en boucles dans le ciel. */
export function drawChase(ctx: Context, x: number, y: number, count: number, size: number, time: number): void {
  for (let i = 0; i < count; i++) {
    const t = time * 1.15 - i * 0.24;
    const px = x + Math.sin(t) * 74;
    const py = y + Math.sin(t * 2) * 24;
    drawBlackbird(ctx, px, py, size, { flap: Math.sin(time * 30 + i * 1.7), tilt: Math.cos(t * 2) * 0.4, left: Math.cos(t) < 0 });
  }
}
