import { box, disc, ellipse, fade, halo, hash, shape, stroke, type Context, type Point } from '../paint';
import { drawBlackbird } from './blackbirds';

const SKIN = '#f2c2a2';
const CHEEK = '#ef8f8f';
const INK = '#2a2636';
const BEARD = '#fbf6ee';
const WOOD = '#8b6f6a';
const GLOW = '#ffb27a';
const HEART = '#e8607c';

/** Bonnet et tunique. */
const OUTFITS = [['#d9485f', '#3f8f88'], ['#7a5fc0', '#c96f8a'], ['#2f7f78', '#a4577f'], ['#e07a5a', '#5b6fb0'], ['#b34d86', '#4f8a5f']] as const;

interface Pose {
  /** Angle de chaque bras depuis l'épaule : 0 pend, 1 est à l'horizontale, 2 pointe vers le ciel. */
  arms?: readonly [back: number, front: number];
  /** Écart des pieds, pour danser. */
  step?: number;
  /** Assis, jambes ballantes. */
  sitting?: boolean;
  swing?: number;
  tilt?: number;
  left?: boolean;
  laughing?: boolean;
}

/** Lutin de profil, tourné vers la droite ; pieds à l'origine, ou séant s'il est assis. */
function drawLutin(ctx: Context, x: number, y: number, size: number, seed: number, pose: Pose = {}): void {
  const { arms = [0.3, 0.3], step = 0, sitting = false, swing = 0, tilt = 0, left = false, laughing = false } = pose;
  const [hat, tunic] = OUTFITS[seed % OUTFITS.length]!;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(left ? -size : size, size);
  ctx.rotate(tilt);
  for (const side of [-1, 1]) {
    const foot: Point = sitting ? [5.6 + side * 0.8 + swing * side * 1.6, 5] : [side * (1.6 + step), 0];
    if (sitting) stroke(ctx, INK, 1.7, [[side * 0.8, -1], [4.4 + side * 0.6, -0.6], foot]);
    else stroke(ctx, INK, 1.7, [[side * 1.2, -5], foot]);
    // Soulier à bout relevé
    shape(ctx, WOOD, [[foot[0] - 1.2, foot[1] - 1.6], [foot[0] + 1.6, foot[1] - 1], [foot[0] + 3.8, foot[1] - 2.6], [foot[0] + 2.8, foot[1] + 0.4], [foot[0] - 1.2, foot[1] + 0.4]]);
  }
  if (!sitting) ctx.translate(0, -4);
  const arm = (reach: number, dx: number) => {
    const angle = Math.PI / 2 - reach * (Math.PI / 2);
    const hand: Point = [dx + Math.cos(angle) * 5.6, -7 + Math.sin(angle) * 5.6];
    stroke(ctx, tunic, 2, [[dx, -7], hand]);
    disc(ctx, SKIN, hand[0], hand[1], 1.2);
  };
  arm(arms[0], -1);
  shape(ctx, tunic, [[-2, -8.6], [2.2, -8.6], [4, 0.6], [-3.8, 0.6]]);
  box(ctx, WOOD, -3, -3.6, 6.3, 1.2);
  disc(ctx, SKIN, 0.4, -11.4, 3.5);
  shape(ctx, SKIN, [[-1.6, -12.4], [-5.8, -14.4], [-2.2, -10.4]]);
  disc(ctx, CHEEK, 1.8, -10.4, 0.8);
  if (seed % 2) shape(ctx, BEARD, [[-1.4, -10], [3.8, -10.2], [2.6, -6.6], [0.8, -4.6], [-0.8, -7]]);
  disc(ctx, SKIN, 4.1, -11.2, 1.1);
  disc(ctx, INK, 2.3, -12, 0.55);
  if (laughing) ellipse(ctx, '#8a3346', 2.4, -9.2, 1.1, 0.8);
  // Bonnet pointu qui retombe
  shape(ctx, hat, [[-3.8, -12.8], [4.2, -13.4], [1.6, -18], [-3.4, -21.6], [-7, -20.4], [-4.2, -18.2]]);
  disc(ctx, BEARD, -7, -20, 1.4);
  arm(arms[1], 1);
  ctx.restore();
}

function heart(ctx: Context, x: number, y: number, size: number, alpha: number): void {
  const color = fade(HEART, alpha);
  for (const side of [-1, 1]) disc(ctx, color, x + side * size * 0.45, y, size * 0.55);
  shape(ctx, color, [[x - size * 0.96, y + size * 0.2], [x + size * 0.96, y + size * 0.2], [x, y + size * 1.3]]);
}

/** Petits cœurs qui montent un à un. */
function hearts(ctx: Context, x: number, y: number, time: number): void {
  for (let i = 0; i < 2; i++) {
    const age = (time * 0.45 + i / 2) % 1;
    heart(ctx, x + Math.sin(age * 7 + i) * 3, y - age * 20, 2.4, 1 - age);
  }
}

/** Un lutin et un merle assis côte à côte sur une branche, à se raconter des choses. */
export function drawPals(ctx: Context, x: number, y: number, size: number, seed: number, time: number): void {
  const rhythm = time + hash(seed) * 20;
  const closeness = Math.max(0, Math.sin(rhythm * 0.8));
  drawLutin(ctx, x, y, size, seed, { sitting: true, swing: Math.sin(rhythm * 3), tilt: closeness * 0.12, arms: [0.4, 0.7 + closeness * 0.5], laughing: closeness > 0.3 });
  drawBlackbird(ctx, x + 13 * size, y, size, { left: true, tilt: closeness * 0.16, singing: closeness < 0.1 && Math.sin(time * 11) > 0 });
  if (closeness > 0.5) hearts(ctx, x + 7 * size, y - 24 * size, rhythm);
}

/** Lutin à dos de merle, bras en l'air. */
export function drawRider(ctx: Context, x: number, y: number, size: number, seed: number, time: number): void {
  const flap = Math.sin(time * 17 + seed);
  const tilt = Math.cos(time * 1.7 + seed) * 0.16;
  const lift = flap * -1.2;
  drawBlackbird(ctx, x, y + lift, size * 1.75, { flap, tilt });
  drawLutin(ctx, x - 1, y - 5 * size + lift, size * 0.8, seed, { sitting: true, tilt, arms: [1.8 + flap * 0.12, 1.2], laughing: true });
}

export type Pastime = 'dance' | 'choir' | 'feast' | 'swing' | 'cuddle' | 'house';

export interface Gathering {
  x: number;
  /** Sol sous leurs pieds, ou branche où pend la balançoire. */
  y: number;
  pastime: Pastime;
}

/** Ce qui ne bouge pas : souches, table et maisons-champignons. */
export function paintGathering(ctx: Context, { x, y, pastime }: Gathering): void {
  if (pastime === 'house') {
    shape(ctx, '#fff3e6', [[x - 14, y + 3], [x - 11, y - 32], [x + 11, y - 32], [x + 15, y + 3]]);
    ctx.fillStyle = '#e87c8f';
    ctx.beginPath();
    ctx.ellipse(x, y - 28, 29, 27, 0, Math.PI, 0);
    ctx.fill();
    for (const [dx, dy, r] of [[-17, 36, 3.4], [-3, 47, 4], [13, 39, 3.6]] as const) disc(ctx, '#ffffff', x + dx, y - dy, r);
    ellipse(ctx, WOOD, x + 3, y - 6, 5, 9);
    halo(ctx, GLOW, x - 6, y - 21, 14, 0.7);
    disc(ctx, GLOW, x - 6, y - 21, 3.4);
    stroke(ctx, WOOD, 0.9, [[x - 9.4, y - 21], [x - 2.6, y - 21]]);
    stroke(ctx, WOOD, 0.9, [[x - 6, y - 24.4], [x - 6, y - 17.6]]);
    return;
  }
  if (pastime === 'swing') return;
  const half = { dance: 42, choir: 40, feast: 34, cuddle: 20 }[pastime];
  // Butte qui descend se fondre dans l'herbe
  shape(ctx, '#6fb9a0', [[x - half, y + 2], [x + half, y + 2], [x + half + 16, y + 26], [x - half - 16, y + 26]]);
  ellipse(ctx, '#8fd6b8', x, y + 1, half - 2, 4);
  if (pastime === 'choir') {
    // Branche où s'aligne la chorale
    for (const dx of [2, 34]) stroke(ctx, WOOD, 2.4, [[x + dx, y + 2], [x + dx, y - 12]]);
    stroke(ctx, WOOD, 3.4, [[x - 4, y - 11], [x + 40, y - 12]]);
  }
  if (pastime === 'feast') {
    // Champignon en guise de table
    box(ctx, '#fff3e6', x - 2.6, y - 8, 5.2, 9);
    ellipse(ctx, '#e87c8f', x, y - 8.6, 13, 3.6);
    ellipse(ctx, '#f4a3b0', x, y - 9.6, 12, 2.6);
    for (const [dx, color] of [[-6, '#5b3f7a'], [-3.4, '#5b3f7a'], [5, '#fff3e6']] as const) disc(ctx, color, x + dx, y - 11.4, 1.7);
  }
}

export function animateGathering(ctx: Context, { x, y, pastime }: Gathering, time: number): void {
  if (pastime === 'dance') {
    // Ronde : ceux du fond d'abord
    const dancers = Array.from({ length: 6 }, (_, i) => ({ i, angle: time * 0.9 + (i * Math.PI) / 3 })).sort((a, b) => Math.sin(a.angle) - Math.sin(b.angle));
    for (const { i, angle } of dancers) {
      const hop = Math.abs(Math.sin(time * 5 + i * 1.3));
      const px = x + Math.cos(angle) * 31;
      const py = y + Math.sin(angle) * 4 - hop * 4;
      const left = Math.sin(angle) > 0;
      if (i % 2) drawBlackbird(ctx, px, py, 1.15, { flap: Math.sin(time * 12 + i) * 0.6, left });
      else drawLutin(ctx, px, py, 1.15, i / 2 + 1, { arms: [1.3, 1.3], step: hop * 1.6, tilt: Math.sin(time * 5) * 0.1, laughing: true, left });
    }
  } else if (pastime === 'choir') {
    const beat = Math.sin(time * 4.4);
    drawLutin(ctx, x - 20, y, 1.25, 1, { arms: [1.3 - beat * 0.5, 1.3 + beat * 0.5], tilt: beat * 0.05 });
    for (let i = 0; i < 4; i++) {
      const singing = Math.sin(time * 4.4 + i * 0.5) > -0.1;
      drawBlackbird(ctx, x + 1 + i * 11.5, y - 13 - (singing ? 0.8 : 0), 1, { singing, head: singing ? -0.25 : 0, left: true });
      const age = (time * 0.5 + i / 4) % 1;
      const nx = x - 6 + i * 11 - age * 8;
      const ny = y - 28 - age * 20;
      disc(ctx, fade(INK, (1 - age) * 0.8), nx, ny, 1.5);
      stroke(ctx, fade(INK, (1 - age) * 0.8), 0.8, [[nx + 1.2, ny], [nx + 1.2, ny - 6], [nx + 3.6, ny - 4.6]]);
    }
  } else if (pastime === 'feast') {
    // Il tend une mûre, le merle se penche pour la prendre
    const offer = Math.max(0, Math.sin(time * 1.5));
    drawLutin(ctx, x - 21, y, 1.25, 3, { arms: [0.4, 0.8 + offer * 0.5], tilt: offer * 0.1, laughing: offer > 0.6 });
    if (offer > 0.1) disc(ctx, '#5b3f7a', x - 12, y - 14 - offer * 4, 1.6);
    drawBlackbird(ctx, x + 3, y - 11, 1.1, { left: true, head: offer * 0.5, tilt: offer * 0.12 });
    drawLutin(ctx, x + 22, y, 1.15, 4, { arms: [0.5, 1.2 + Math.sin(time * 2.2) * 0.4], left: true, laughing: true });
    drawBlackbird(ctx, x + 23, y - 30, 0.8, { left: true, singing: Math.sin(time * 9) > 0 });
  } else if (pastime === 'swing') {
    const angle = Math.sin(time * 1.9) * 0.42;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    for (const dx of [-13, 13]) stroke(ctx, WOOD, 0.9, [[dx * 0.9, 0], [dx, 60]]);
    box(ctx, WOOD, -15, 60, 30, 2.6);
    drawLutin(ctx, -6, 60, 1.2, 0, { sitting: true, swing: -angle * 2, arms: [1.5, 0.8], laughing: true });
    drawBlackbird(ctx, 7, 60, 1.1, { tilt: -angle * 0.4 });
    ctx.restore();
    // Un copain pousse à chaque retour
    drawBlackbird(ctx, x - 44 + Math.min(0, angle) * 12, y + 50 + Math.sin(time * 3) * 2, 1.15, { flap: Math.sin(time * 26) });
  } else if (pastime === 'cuddle') {
    const squeeze = Math.sin(time * 1.6) * 0.5 + 0.5;
    drawBlackbird(ctx, x + 7 - squeeze, y, 1.7, { left: true, tilt: squeeze * 0.12 });
    drawLutin(ctx, x - 6 + squeeze, y, 1.3, 2, { arms: [1, 1.1], tilt: 0.06 + squeeze * 0.1 });
    hearts(ctx, x + 1, y - 31, time);
  } else {
    // Le locataire et son merle se saluent par-dessus le toit
    const wave = Math.sin(time * 6) * 0.3;
    drawLutin(ctx, x + 23, y, 1.15, 1, { arms: [0.3, 1.7 + wave], left: true });
    drawBlackbird(ctx, x, y - 54, 1.1, { head: Math.max(0, Math.sin(time * 3)) ** 4 });
  }
}
