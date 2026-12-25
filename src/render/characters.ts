import { disc, fade, GOLD, GOLD_DARK, GOLD_LIGHT, paint, RED, RED_DARK, shape, stroke, type Context, type Point } from './paint';

const COAT = '#1c2e4b';
const COAT_LIGHT = '#2f486e';
const COAT_DARK = '#101c32';
const HAIR = '#4b2c22';
const HAIR_LIGHT = '#7d4d38';
const HAIR_DARK = '#2e1a18';
const SKIN = '#c9aaa0';
const STEEL = '#dbe7fa';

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
export function drawHero(ctx: Context, { stride, wind, airborne, rise, drag, stretch, gesture, swing, cowShoes }: HeroLook): void {
  ctx.save();
  ctx.scale(1 / Math.sqrt(stretch), stretch);
  const foot = (phase: number): Point => [Math.cos(phase) * 8.5 - 1, -Math.max(0, -Math.sin(phase)) * 4];
  const feet: [Point, Point] = airborne ? [[-9, -2], [4, -4]] : [foot(stride + Math.PI), foot(stride)];
  feet.forEach(([x, y], i) => {
    stroke(ctx, COAT_DARK, 3, [[x * 0.4, -14], [x, y - 5]]);
    const push = Math.max(0, -Math.sin(stride + (i ? 0 : Math.PI)));
    boot(ctx, x, y, airborne ? 0.35 : push * 0.6, cowShoes);
  });

  ctx.save();
  ctx.translate(0, airborne ? 0 : -Math.abs(Math.sin(stride)) * 1.2);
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

  if (swing === undefined) {
    // Bras le long du corps, manche large et gant
    const reach = airborne ? 5 : Math.cos(stride + Math.PI) * 3;
    const hand: Point = [2.6 + reach * (1 - tug) + tug * 1.6, -15.5 - tug * 15];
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

  if (swing !== undefined) drawStrike(ctx, swing);
  ctx.restore();
  ctx.restore();
}

/** Renverse la tête autour de la nuque. */
function tilt(ctx: Context, amount: number): void {
  ctx.translate(-0.5, -36);
  ctx.rotate(-0.22 * amount);
  ctx.translate(0.5, 36);
}

/** L'épée reste cachée sous le manteau : elle n'apparaît que le temps du coup. */
function drawStrike(ctx: Context, swing: number): void {
  const pivot: Point = [3, -29];
  const angle = -1.5 + Math.min(1, swing * 1.8) * 2;
  const along = (distance: number): Point => [pivot[0] + Math.cos(angle) * distance, pivot[1] + Math.sin(angle) * distance];
  // Traînée : un croissant blanc bordé de rouge, qui se vide depuis le début du geste
  const tail = -1.6 + Math.max(0, swing - 0.35) * 2.6;
  if (tail < angle) {
    for (const [color, outer, inner, alpha] of [[RED, 38, 31, 0.5], ['#ffffff', 35, 27, 0.85]] as const) {
      ctx.fillStyle = fade(color, alpha * (1 - swing));
      ctx.beginPath();
      ctx.arc(pivot[0], pivot[1], outer, tail, angle);
      ctx.arc(pivot[0] - 5, pivot[1], inner, angle, tail, true);
      ctx.fill();
    }
    for (let ghost = 1; ghost < 4; ghost++) {
      const past = angle - ghost * 0.2;
      if (past > tail) stroke(ctx, fade('#ffffff', 0.4 / ghost), 1.4, [[pivot[0] + Math.cos(past) * 12, pivot[1] + Math.sin(past) * 12], [pivot[0] + Math.cos(past) * 34, pivot[1] + Math.sin(past) * 34]]);
    }
  }
  const hand = along(9);
  stroke(ctx, COAT_DARK, 5, [[1, -31], hand]);
  stroke(ctx, COAT_LIGHT, 3.4, [[1, -31.4], along(8)]);
  stroke(ctx, STEEL, 1.7, [hand, along(33)]);
  const guard = (side: number): Point => [hand[0] - Math.sin(angle) * 3 * side, hand[1] + Math.cos(angle) * 3 * side];
  stroke(ctx, RED_DARK, 1.8, [guard(-1), guard(1)]);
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
