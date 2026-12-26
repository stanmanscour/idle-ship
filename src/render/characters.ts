import type { Ride } from '../game/world';
import { BARS, drawBike, pedal, SADDLE } from './bike';
import { drawBlade, drawTrail, isBehind, type Pose } from './fencing';
import { DECK_RISE, drawDrivenScooter, PASSENGER, SHOULDER } from './scooter';
import { disc, GOLD, GOLD_DARK, GOLD_LIGHT, paint, RED, shape, stroke, type Context, type Point } from './paint';

const COAT = '#1c2e4b';
const COAT_LIGHT = '#2f486e';
const COAT_DARK = '#101c32';
const HAIR = '#4b2c22';
const HAIR_LIGHT = '#7d4d38';
const HAIR_DARK = '#2e1a18';
const SKIN = '#c9aaa0';

/** Hauteur de la taille, autour de laquelle elle pirouette. */
const WAIST = -23;
/** Hauteur de ses hanches, qu'elle pose sur la selle. */
const HIPS = -14;
const SEAT_RISE = HIPS - SADDLE[1];
/** De combien chaque engin la surélève. */
export const RIDE_RISE: Record<Ride, number> = { bike: SEAT_RISE, scooter: DECK_RISE + 4 };
/** Développement du vélo : tours de roue pour un tour de pédalier. */
const GEAR = 3.4;
const CROUCH = 0.16;
/** Où vont ses mains : le guidon, dans le repère de son buste penché, ou l'épaule du conducteur. */
const BARS_HOLD: Point = (() => {
  const [x, y] = [BARS[0] - SADDLE[0], BARS[1] + SEAT_RISE - HIPS];
  return [x * Math.cos(CROUCH) + y * Math.sin(CROUCH), y * Math.cos(CROUCH) - x * Math.sin(CROUCH) + HIPS];
})();
const HOLD: Record<Ride, Point> = { bike: BARS_HOLD, scooter: [SHOULDER[0] - PASSENGER, SHOULDER[1] + DECK_RISE] };
/** Son épaule arrière sur chaque engin, où le chat s'installe. */
export const PERCH: Record<Ride, Point> = { bike: [-7, -47], scooter: [PASSENGER - 5, -DECK_RISE - 35.5] };
/** Largeur minimale de sa silhouette quand elle tourne sur elle-même. */
const THINNEST = 0.25;

export const GESTURES = ['collar', 'eyes'] as const;
/** Remettre son col, ou lever les yeux au ciel. */
export type Gesture = (typeof GESTURES)[number];

export interface HeroLook {
  /** Avancement dans la foulée, en radians. */
  stride: number;
  /** Phase du vent dans les cheveux et le manteau, en radians. */
  wind: number;
  airborne: boolean;
  /** Retard des cheveux et du manteau sur le mouvement vertical : 1 quand ils flottent vers le haut, -1 quand ils traînent vers le bas. */
  rise: number;
  /** Même retard à l'horizontale : 1 en pleine course, 0 à l'arrêt. */
  drag: number;
  /** Étirement vertical : 1 au repos, moins quand elle se tasse. */
  stretch: number;
  /** Petit geste après une réplique, avec son avancement de 0 à 1. */
  gesture?: { kind: Gesture; progress: number };
  /** Posture de combat ; absente hors combat, l'épée restant alors cachée sous le manteau. */
  pose?: Pose;
  shoes?: Shoes;
  /** L'engin qui la porte, et la distance parcourue, qui fait tourner les roues. */
  ride?: { kind: Ride; roll: number };
}

export type Shoes = 'cow' | 'running';
const LEATHER: Record<Shoes, string> = { cow: '#f7faff', running: '#2f6fe0' };

function boot(ctx: Context, x: number, y: number, tilt: number, shoes: Shoes | undefined): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const sole: Point[] = [[-2.6, -6], [1.8, -6], [2.2, -3], [6, -2], [6.4, 0], [-2.8, 0]];
  shape(ctx, shoes ? LEATHER[shoes] : COAT_DARK, sole);
  if (shoes === 'running') {
    shape(ctx, '#f7faff', [[0.2, -0.8], [1.6, -3.6], [2.9, -3], [2, -0.8]]);
    shape(ctx, '#f7faff', [[-2.8, -1.1], [6.4, -1.1], [6.4, 0.3], [-2.8, 0.3]]);
  }
  if (shoes === 'cow') {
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

/** Rapproche un pied de sa place en fente. */
function apart([x, y]: Point, target: number, split: number): Point {
  return [x + (target - x) * split, y * (1 - split)];
}

/** Dessine l'héroïne, les pieds à l'origine, tournée vers la droite : long manteau, col de fourrure, cheveux au vent. */
export function drawHero(ctx: Context, { stride, wind, airborne, rise, drag, stretch, gesture, pose: move, shoes, ride }: HeroLook): void {
  ctx.save();
  ctx.scale(1 / Math.sqrt(stretch), stretch);
  // Sur un engin, seuls le bras et la lame suivent le coup : ni bond, ni pirouette
  const pose = move && ride ? { ...move, lunge: 0, hop: 0, tumble: 0, turn: 1, split: 0, lean: move.lean * 0.5 } : move;
  if (ride?.kind === 'scooter') {
    drawDrivenScooter(ctx, ride.roll);
    ctx.translate(PASSENGER, -DECK_RISE);
  } else if (ride) {
    const turn = ride.roll / (10 * GEAR);
    drawBike(ctx, ride.roll, turn, wind);
    for (const side of [Math.PI, 0]) {
      const [x, y] = pedal(turn + side);
      const knee: Point = [(SADDLE[0] + x) / 2 + 5, (SADDLE[1] + y) / 2 - 2.5];
      stroke(ctx, COAT_DARK, 3, [[SADDLE[0] + 1, SADDLE[1] - 1], knee, [x, y - 4]]);
      boot(ctx, x, y, 0.12, shoes);
    }
    ctx.translate(SADDLE[0], -SEAT_RISE);
    ctx.translate(0, HIPS);
    ctx.rotate(CROUCH);
    ctx.translate(0, -HIPS);
  }
  if (pose) {
    ctx.translate(pose.lunge, -pose.hop);
    ctx.rotate(pose.lean);
    ctx.translate(0, WAIST);
    ctx.rotate(pose.tumble);
    ctx.translate(0, -WAIST);
    drawTrail(ctx, pose);
    if (isBehind(pose)) drawBlade(ctx, pose);
    ctx.save();
    ctx.scale(Math.sign(pose.turn || 1) * Math.max(THINNEST, Math.abs(pose.turn)), 1);
  }
  const foot = (phase: number): Point => [Math.cos(phase) * 8.5 - 1, -Math.max(0, -Math.sin(phase)) * 4];
  const leaping = airborne || (pose?.hop ?? 0) > 3;
  const feet: [Point, Point] = leaping ? [[-9, -2], [4, -4]] : [foot(stride + Math.PI), foot(stride)];
  if (ride) feet.splice(0, 2, [-5, 0], [4, 0]);
  if (pose && !leaping && !ride) {
    feet[0] = apart(feet[0], -13, pose.split);
    feet[1] = apart(feet[1], 14, pose.split);
  }
  if (ride?.kind !== 'bike') feet.forEach(([x, y], i) => {
    stroke(ctx, COAT_DARK, 3, [[x * 0.4, -14], [x, y - 5]]);
    const push = Math.max(0, -Math.sin(stride + (i ? 0 : Math.PI)));
    boot(ctx, x, y, ride ? 0 : leaping ? 0.35 : push * 0.6 * (1 - (pose?.split ?? 0)), shoes);
  });

  ctx.save();
  ctx.translate(0, airborne || ride ? 0 : -Math.abs(Math.sin(stride)) * 1.2);
  const wave = (n: number, size = 1) => Math.sin(wind + n) * size;
  const lift = rise * -9;
  /** Recul du bas du manteau et des pointes de cheveux. */
  const trail = (reach: number) => reach * (0.45 + 0.55 * drag);
  const poise = gesture ? Math.sin(gesture.progress * Math.PI) : 0;
  const tug = gesture?.kind === 'collar' ? poise : 0;
  const roll = gesture?.kind === 'eyes' ? poise : 0;
  const front = 5.5 + (airborne ? 0 : Math.max(0, Math.cos(stride * 2)) * 1.6);

  // Manteau long jusqu'aux chevilles, qui s'évase vers l'arrière
  const hem: Point[] = [
    [front, -6], [2, -5 + wave(0, 0.6)], [trail(-3), -6 + lift * 0.2 + wave(1, 0.8)], [trail(-8), -5 + lift * 0.5 + wave(2)],
    [trail(-13), -5.5 - drag + lift * 0.8 + wave(3, 1.2)], [trail(-20), -5 - drag * 4 + lift + wave(4, 1.5)],
  ];
  ctx.fillStyle = COAT;
  ctx.beginPath();
  ctx.moveTo(3.6, -35);
  ctx.quadraticCurveTo(5.4, -20, ...hem[0]!);
  for (const point of hem.slice(1)) ctx.lineTo(...point);
  ctx.quadraticCurveTo(trail(-11) + wave(4, 0.6), -22 + lift * 0.4, -6.5, -34);
  ctx.closePath();
  ctx.fill();
  for (const [color, top, at, spread] of [[COAT_DARK, -5, 4, 2.4], [COAT_LIGHT, -3.6, 3, 1.4], [COAT_DARK, -2, 2, 1.8], [COAT_DARK, 1.4, 1, 1.6]] as const) {
    const [x, y] = hem[at]!;
    shape(ctx, color, [[top, -30], [(top + x) / 2 + 0.8, (y - 30) / 2], [x + spread, y], [x - spread, y]]);
  }

  if (!pose) {
    // Bras le long du corps, manche large et gant
    const reach = airborne ? 5 : Math.cos(stride + Math.PI) * 3;
    const hand: Point = ride ? HOLD[ride.kind] : [2.6 + reach * (1 - tug) + tug * 1.6, -15.5 - tug * 15];
    disc(ctx, COAT_DARK, hand[0] + 0.2, hand[1] + 1, 1.7);
    shape(ctx, COAT_DARK, [[-2.4, -33], [4.2, -33], [hand[0] + 2.7, hand[1]], [hand[0] - 2.6, hand[1] + 0.6]]);
    shape(ctx, COAT_LIGHT, [[-1.4, -33], [3.4, -33], [hand[0] + 2.1, hand[1] - 0.4], [hand[0] - 1.8, hand[1]]]);
    shape(ctx, COAT, [[-1.4, -33], [2.2, -33], [hand[0] + 0.8, hand[1] - 0.2], [hand[0] - 1.8, hand[1]]]);
    stroke(ctx, COAT_DARK, 0.5, [[hand[0] - 2, hand[1] - 2.4], [hand[0] + 2, hand[1] - 2.8]]);
  }

  // Visage de profil, renversé en arrière quand elle lève les yeux
  ctx.save();
  tilt(ctx, roll);
  shape(ctx, SKIN, [[0, -44.6], [3.4, -45], [4.7, -43.2], [4.9, -42.2], [5.9, -41], [5, -40.5], [5.1, -39.6], [4.5, -38.6], [2.8, -38], [2.6, -36], [-0.6, -36]]);
  shape(ctx, '#94727a', [[0, -41], [1.6, -40.4], [2.9, -38], [2.6, -36], [-0.6, -36]]);
  if (roll > 0.2) {
    const turn = Math.PI * (1.1 - gesture!.progress * 1.2);
    disc(ctx, '#ffffff', 3.7, -42.7, 1.15);
    disc(ctx, HAIR_DARK, 3.7 + Math.cos(turn) * 0.6, -42.8 - Math.abs(Math.sin(turn)) * 0.6, 0.55);
    stroke(ctx, HAIR_DARK, 0.5, [[2.4, -44], [4.6, -44.3]]);
  } else stroke(ctx, HAIR_DARK, 0.6, [[3.3, -42.7], [4.6, -42.6]]);
  stroke(ctx, '#a33f45', 0.5, [[4.2, -39.7], [5, -39.8]]);
  ctx.restore();

  // Col de fourrure
  const fur = (color: string, grow: number) => {
    const tufts: Point[] = [];
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2;
      const reach = (i % 2 ? 1 : 0.8) + Math.sin(i * 5) * 0.06 + grow + tug * 0.14;
      tufts.push([-1.6 + Math.cos(angle) * 7.6 * reach, -33.4 - tug * 1.6 + Math.sin(angle) * 5 * reach + Math.cos(angle) * 0.8]);
    }
    shape(ctx, color, tufts);
  };
  fur(COAT_DARK, 0.06);
  fur(COAT, -0.12);
  for (let i = 0; i < 9; i++) stroke(ctx, COAT_LIGHT, 0.5, [[-6.6 + i * 1.3, -35.6 + Math.sin(i * 3)], [-7.4 + i * 1.3, -33.6 + Math.sin(i * 3)]]);

  // Longs cheveux bruns, emportés par la course
  ctx.save();
  tilt(ctx, roll);
  const float = rise * -7;
  const tipY = -31 + float + (1 - drag) * 9 + wave(1.5, 1.8);
  ribbon(ctx, HAIR_DARK, [[1.4, -45], [-9, -45 + float * 0.5 + wave(0.4)], [trail(-19), tipY + 2]], [[trail(-14), tipY + 3.6], [-6, -34 + wave(1)], [0.4, -38]]);
  ribbon(ctx, HAIR, [[3.2, -45.6], [-7, -48 + float * 0.4 + wave(0)], [trail(-20), tipY - 2]], [[trail(-15), tipY + 0.4], [-7, -38 + wave(0.8)], [1.2, -40.4]]);
  ribbon(ctx, HAIR_LIGHT, [[2.4, -45.4], [-6, -46.6 + float * 0.4 + wave(0)], [trail(-16), tipY - 2]], [[trail(-14), tipY - 1.2], [-6, -44.4 + float * 0.3 + wave(0.3)], [1.6, -44]]);
  shape(ctx, HAIR, [[-1, -44.8], [1.4, -46.4], [3.8, -45.8], [4.8, -43.8], [3.2, -44.2], [2.2, -42.4], [2, -39.6], [2.6, -35.6], [1.2, -32.8], [0.4, -36.4], [-1.4, -40]]);
  stroke(ctx, HAIR_LIGHT, 0.5, [[1.2, -43.6], [1, -40], [1.7, -36]]);
  for (const n of [0, 1, 2]) {
    ctx.strokeStyle = n === 1 ? HAIR_LIGHT : HAIR;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6, -41 + n);
    ctx.quadraticCurveTo(trail(-13), -43 + n * 3 + float + wave(n), trail(-21 - n), tipY - 4 + n * 4.4 + wave(n + 2, 1.4));
    ctx.stroke();
  }

  ctx.restore();

  ctx.restore();
  if (pose) {
    ctx.restore();
    if (!isBehind(pose)) drawBlade(ctx, pose);
  }
  ctx.restore();
}

/** Renverse la tête autour de la nuque. */
function tilt(ctx: Context, amount: number): void {
  ctx.translate(-0.5, -36);
  ctx.rotate(-0.22 * amount);
  ctx.translate(0.5, 36);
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
