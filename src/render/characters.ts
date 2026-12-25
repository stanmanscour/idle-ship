import { disc, fade, GOLD, GOLD_DARK, GOLD_LIGHT, paint, RED, RED_DARK, shape, SNOW, stroke, type Context, type Point } from './paint';
import type { ItemId } from '../game/items';

const COAT = '#1c2e4b';
const COAT_LIGHT = '#2f486e';
const COAT_DARK = '#101c32';
const HAIR = '#4b2c22';
const HAIR_LIGHT = '#7d4d38';
const HAIR_DARK = '#2e1a18';
const SKIN = '#c9aaa0';
const STEEL = '#dbe7fa';
const BEAST = '#0e1829';
const BEAST_LIGHT = '#25375a';

export interface HeroLook {
  /** Avancement dans la foulée, en radians. */
  stride: number;
  airborne: boolean;
  /** Avancement du coup d'épée, de 0 à 1 ; absent hors combat. */
  swing?: number;
  cowShoes: boolean;
}

function boot(ctx: Context, x: number, y: number, tilt: number, cow: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const sole: Point[] = [[-2.6, -6], [1.8, -6], [2.2, -3], [6, -2], [6.4, 0], [-2.8, 0]];
  shape(ctx, cow ? '#f7faff' : COAT_DARK, sole);
  if (cow) {
    shape(ctx, COAT_DARK, [[-2.6, -5.4], [0, -5.6], [0.4, -3.6], [-1.6, -2.8], [-2.7, -3.4]]);
    shape(ctx, COAT_DARK, [[2.2, -2.8], [4.6, -2.3], [4, -0.9], [1.8, -1.2]]);
    shape(ctx, RED, [[-2.8, -0.8], [6.4, -0.8], [6.4, 0.3], [-2.8, 0.3]]);
  }
  ctx.restore();
}

/** Ruban souple entre deux courbes, chacune donnée par un départ, un point de contrôle et une arrivée. */
function ribbon(ctx: Context, color: string, over: readonly [Point, Point, Point], under: readonly [Point, Point, Point]): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...over[0]);
  ctx.quadraticCurveTo(...over[1], ...over[2]);
  ctx.lineTo(...under[0]);
  ctx.quadraticCurveTo(...under[1], ...under[2]);
  ctx.closePath();
  ctx.fill();
}

/** Dessine l'héroïne, les pieds à l'origine, tournée vers la droite : long manteau, col de fourrure, cheveux au vent. */
export function drawHero(ctx: Context, { stride, airborne, swing, cowShoes }: HeroLook): void {
  const foot = (phase: number): Point => [Math.cos(phase) * 8.5 - 1, -Math.max(0, -Math.sin(phase)) * 4];
  const feet: [Point, Point] = airborne ? [[-9, -2], [4, -4]] : [foot(stride + Math.PI), foot(stride)];
  feet.forEach(([x, y], i) => {
    stroke(ctx, COAT_DARK, 3, [[x * 0.4, -14], [x, y - 5]]);
    const push = Math.max(0, -Math.sin(stride + (i ? 0 : Math.PI)));
    boot(ctx, x, y, airborne ? 0.35 : push * 0.6, cowShoes);
  });

  ctx.save();
  ctx.translate(0, airborne ? 0 : -Math.abs(Math.sin(stride)) * 1.2);
  const wave = (n: number, size = 1) => Math.sin(stride + n) * size;
  const lift = airborne ? -6 : 0;
  const front = 5.5 + (airborne ? 0 : Math.max(0, Math.cos(stride * 2)) * 1.6);

  // Manteau long jusqu'aux chevilles, qui s'évase vers l'arrière
  const hem: Point[] = [
    [front, -6], [2, -5 + wave(0, 0.6)], [-3, -6 + lift * 0.2 + wave(1, 0.8)], [-8, -5 + lift * 0.5 + wave(2)],
    [-13, -6.5 + lift * 0.8 + wave(3, 1.2)], [-20, -9 + lift + wave(4, 1.5)],
  ];
  ctx.fillStyle = COAT;
  ctx.beginPath();
  ctx.moveTo(3.6, -35);
  ctx.quadraticCurveTo(5.4, -20, ...hem[0]!);
  for (const point of hem.slice(1)) ctx.lineTo(...point);
  ctx.quadraticCurveTo(-11 + wave(4, 0.6), -22 + lift * 0.4, -6.5, -34);
  ctx.closePath();
  ctx.fill();
  for (const [color, top, at, spread] of [[COAT_DARK, -5, 4, 2.4], [COAT_LIGHT, -3.6, 3, 1.4], [COAT_DARK, -2, 2, 1.8], [COAT_DARK, 1.4, 1, 1.6]] as const) {
    const [x, y] = hem[at]!;
    shape(ctx, color, [[top, -30], [(top + x) / 2 + 0.8, (y - 30) / 2], [x + spread, y], [x - spread, y]]);
  }

  if (swing === undefined) {
    // Bras le long du corps, manche large et gant
    const reach = airborne ? 5 : Math.cos(stride + Math.PI) * 3;
    const hand: Point = [2.6 + reach, -15.5];
    disc(ctx, COAT_DARK, hand[0] + 0.2, hand[1] + 1, 1.7);
    shape(ctx, COAT_DARK, [[-2.4, -33], [4.2, -33], [hand[0] + 2.7, hand[1]], [hand[0] - 2.6, hand[1] + 0.6]]);
    shape(ctx, COAT_LIGHT, [[-1.4, -33], [3.4, -33], [hand[0] + 2.1, hand[1] - 0.4], [hand[0] - 1.8, hand[1]]]);
    shape(ctx, COAT, [[-1.4, -33], [2.2, -33], [hand[0] + 0.8, hand[1] - 0.2], [hand[0] - 1.8, hand[1]]]);
    stroke(ctx, COAT_DARK, 0.5, [[hand[0] - 2, hand[1] - 2.4], [hand[0] + 2, hand[1] - 2.8]]);
  }

  // Visage de profil
  shape(ctx, SKIN, [[0, -44.6], [3.4, -45], [4.7, -43.2], [4.9, -42.2], [5.9, -41], [5, -40.5], [5.1, -39.6], [4.5, -38.6], [2.8, -38], [2.6, -36], [-0.6, -36]]);
  shape(ctx, '#94727a', [[0, -41], [1.6, -40.4], [2.9, -38], [2.6, -36], [-0.6, -36]]);
  stroke(ctx, HAIR_DARK, 0.6, [[3.3, -42.7], [4.6, -42.6]]);
  stroke(ctx, '#a33f45', 0.5, [[4.2, -39.7], [5, -39.8]]);

  // Col de fourrure
  const fur = (color: string, grow: number) => {
    const tufts: Point[] = [];
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2;
      const reach = (i % 2 ? 1 : 0.8) + Math.sin(i * 5) * 0.06 + grow;
      tufts.push([-1.6 + Math.cos(angle) * 7.6 * reach, -33.4 + Math.sin(angle) * 5 * reach + Math.cos(angle) * 0.8]);
    }
    shape(ctx, color, tufts);
  };
  fur(COAT_DARK, 0.06);
  fur(COAT, -0.12);
  for (let i = 0; i < 9; i++) stroke(ctx, COAT_LIGHT, 0.5, [[-6.6 + i * 1.3, -35.6 + Math.sin(i * 3)], [-7.4 + i * 1.3, -33.6 + Math.sin(i * 3)]]);

  // Longs cheveux bruns, emportés par la course
  const rise = airborne ? -4 : 0;
  const tipY = -31 + rise + wave(1.5, 1.8);
  ribbon(ctx, HAIR_DARK, [[1.4, -45], [-9, -45 + rise * 0.5 + wave(0.4)], [-19, tipY + 2]], [[-14, tipY + 3.6], [-6, -34 + wave(1)], [0.4, -38]]);
  ribbon(ctx, HAIR, [[3.2, -45.6], [-7, -48 + rise * 0.4 + wave(0)], [-20, tipY - 2]], [[-15, tipY + 0.4], [-7, -38 + wave(0.8)], [1.2, -40.4]]);
  ribbon(ctx, HAIR_LIGHT, [[2.4, -45.4], [-6, -46.6 + rise * 0.4 + wave(0)], [-16, tipY - 2]], [[-14, tipY - 1.2], [-6, -44.4 + rise * 0.3 + wave(0.3)], [1.6, -44]]);
  shape(ctx, HAIR, [[-1, -44.8], [1.4, -46.4], [3.8, -45.8], [4.8, -43.8], [3.2, -44.2], [2.2, -42.4], [2, -39.6], [2.6, -35.6], [1.2, -32.8], [0.4, -36.4], [-1.4, -40]]);
  stroke(ctx, HAIR_LIGHT, 0.5, [[1.2, -43.6], [1, -40], [1.7, -36]]);
  for (const n of [0, 1, 2]) {
    ctx.strokeStyle = n === 1 ? HAIR_LIGHT : HAIR;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6, -41 + n);
    ctx.quadraticCurveTo(-13, -43 + n * 3 + rise + wave(n), -21 - n, tipY - 4 + n * 4.4 + wave(n + 2, 1.4));
    ctx.stroke();
  }

  if (swing !== undefined) drawStrike(ctx, swing);
  ctx.restore();
}

/** L'épée reste cachée sous le manteau : elle n'apparaît que le temps du coup. */
function drawStrike(ctx: Context, swing: number): void {
  const pivot: Point = [3, -29];
  const angle = -1.5 + Math.min(1, swing * 1.8) * 2;
  const along = (distance: number): Point => [pivot[0] + Math.cos(angle) * distance, pivot[1] + Math.sin(angle) * distance];
  ctx.fillStyle = fade('#ffffff', 0.75 * (1 - swing));
  ctx.beginPath();
  ctx.arc(pivot[0], pivot[1], 34, -1.6, angle);
  ctx.arc(pivot[0] - 4, pivot[1], 30, angle, -1.4, true);
  ctx.fill();
  const hand = along(9);
  stroke(ctx, COAT_DARK, 5, [[1, -31], hand]);
  stroke(ctx, COAT_LIGHT, 3.4, [[1, -31.4], along(8)]);
  stroke(ctx, STEEL, 1.7, [hand, along(33)]);
  const guard = (side: number): Point => [hand[0] - Math.sin(angle) * 3 * side, hand[1] + Math.cos(angle) * 3 * side];
  stroke(ctx, RED_DARK, 1.8, [guard(-1), guard(1)]);
}

/** Loup à collier clouté, tourné vers la gauche, pattes à l'origine. */
export function drawWolf(ctx: Context, time: number): void {
  const stride = time * 9;
  const leg = (x: number, phase: number, color: string) => {
    const swing = Math.sin(stride + phase) * 4.5;
    stroke(ctx, color, 2.3, [[x, -9], [x + swing * 0.3 + 1, -5], [x + swing, -0.8 - Math.max(0, Math.cos(stride + phase)) * 2.4]]);
  };
  leg(-6, 2.4, BEAST_LIGHT);
  leg(9, 0.6, BEAST_LIGHT);
  const tail = Math.sin(stride * 0.5) * 2;
  shape(ctx, BEAST, [[10, -14], [17, -13 + tail], [23, -7 + tail], [16, -9 + tail], [10, -10]]);
  shape(ctx, BEAST, [
    [-21, -13], [-20.6, -15], [-15, -17], [-13.4, -21.5], [-11.4, -18.4], [-9.4, -21], [-8, -17.4],
    [-3, -18.6], [-1, -17], [2, -18], [4, -16.4], [8, -16.6], [12, -14], [12, -8], [5, -7.6], [-3, -6.4], [-8, -8], [-11, -11], [-15, -11.4], [-19.6, -11],
  ]);
  shape(ctx, BEAST_LIGHT, [[-8, -17], [-1, -16.6], [8, -15.6], [2, -14], [-6, -14.4]]);
  shape(ctx, SNOW, [[-19, -11.5], [-18.2, -9.8], [-17.6, -11.5]]);
  leg(-8, 0, BEAST);
  leg(11, 3.4, BEAST);
  disc(ctx, RED, -14.6, -15, 0.95);
  for (const [x, y] of [[-9, -10], [-8.6, -13], [-8, -16]] as const) disc(ctx, '#dbe7fa', x, y, 0.8);
}

/** Gargouille ailée, tournée vers la gauche, griffes à l'origine. */
export function drawGargoyle(ctx: Context, time: number): void {
  const flap = Math.sin(time * 7);
  const wing = (x: number, color: string, size: number) => {
    const tip = -14 - flap * 17 * size;
    shape(ctx, color, [
      [x, -15], [x + 8 * size, tip - 3], [x + 24 * size, tip], [x + 20 * size, tip * 0.5 - 6],
      [x + 15 * size, tip * 0.4 - 8], [x + 12 * size, tip * 0.2 - 7], [x + 6 * size, -8],
    ]);
  };
  wing(-2, BEAST_LIGHT, 0.85);
  shape(ctx, '#1a2842', [[-8, -17], [-1, -19], [6, -15], [11, -8], [17, -4], [22, -5.6], [18, -1.6], [10, -3], [4, -4], [-3, -5.6], [-7, -10]]);
  for (const x of [-1, 5]) stroke(ctx, '#1a2842', 2, [[x, -6], [x - 2, -2.4], [x - 4.4, -0.6]]);
  shape(ctx, '#1a2842', [[-17, -14], [-13, -18.6], [-7, -20], [-3, -17], [-5, -12], [-10, -10.6], [-16.4, -11.6]]);
  shape(ctx, '#1a2842', [[-12, -18], [-15, -26], [-9, -19.4]]);
  shape(ctx, '#1a2842', [[-8, -19], [-6, -27], [-4, -18]]);
  shape(ctx, SNOW, [[-15.6, -12], [-15, -9.8], [-14, -11.8]]);
  shape(ctx, SNOW, [[-12.8, -11.6], [-12.2, -9.6], [-11.2, -11.4]]);
  disc(ctx, RED, -11.6, -15.6, 1.1);
  wing(1, BEAST, 1);
}

/** Écu frappé d'une entaille, centré sur l'origine. `turn` le fait pivoter. */
export function drawCoin(ctx: Context, turn: number): void {
  const squash = Math.max(0.16, Math.abs(Math.cos(turn)));
  ctx.save();
  ctx.scale(squash, 1);
  disc(ctx, GOLD_LIGHT, 0, 0, 5.7);
  disc(ctx, GOLD, 0, 0, 4.9);
  shape(ctx, GOLD_DARK, [[-0.9, -3.2], [0.9, -3.2], [0.6, 3.2], [-0.6, 3.2]]);
  shape(ctx, GOLD_DARK, [[-2.6, -1.5], [2.6, -1.5], [2.4, -0.1], [-2.4, -0.1]]);
  ctx.restore();
}

export function coinIcon(): string {
  return paint(16, 16, 8, (ctx) => {
    ctx.translate(8, 8);
    ctx.scale(1.3, 1.3);
    drawCoin(ctx, 0);
  }).image.toDataURL();
}

const cowShoe = (ctx: Context) => {
  shape(ctx, '#f7faff', [[16, 8], [36, 8], [37, 28], [44, 34], [56, 37], [59, 46], [15, 46]]);
  shape(ctx, '#c3d3ee', [[15, 41], [58, 41], [59, 46], [15, 46]]);
  shape(ctx, '#0b1424', [[16, 14], [24, 12], [28, 19], [24, 26], [16, 25]]);
  shape(ctx, '#0b1424', [[31, 24], [37, 26], [44, 34], [38, 39], [31, 34]]);
  shape(ctx, '#0b1424', [[19, 32], [25, 31], [27, 38], [20, 40]]);
  shape(ctx, '#0b1424', [[49, 36], [56, 37], [57, 41], [50, 41]]);
  shape(ctx, RED, [[14, 46], [60, 46], [60, 51], [14, 51]]);
  for (let x = 17; x < 60; x += 9) shape(ctx, '#dbe7fa', [[x, 51], [x + 4, 51], [x + 2, 57]]);
  shape(ctx, RED_DARK, [[15, 6], [37, 6], [37, 10], [15, 10]]);
  shape(ctx, '#dbe7fa', [[8, 22], [12, 22], [15, 31], [5, 31]]);
  disc(ctx, '#7f9ac8', 10, 32, 2);
  stroke(ctx, '#7f9ac8', 1.4, [[10, 22], [15, 15]]);
};

const ICONS: Record<ItemId, (ctx: Context) => void> = { 'chaussures-vaches': cowShoe };

export function itemIcon(id: ItemId): string {
  return paint(64, 64, 3, ICONS[id]).image.toDataURL();
}
