import { box, disc, ellipse, fade, paint, shape, stroke, type Context, type Point } from './paint';

const HAIR = '#4b2c22';
const HAIR_LIGHT = '#7d4d38';
const HAIR_DARK = '#2e1a18';
const SKIN = '#e2bfae';
const SKIN_SHADE = '#bf958e';
const LIPS = '#b0474c';
const COAT = '#1c2e4b';
const COAT_LIGHT = '#3d5a87';
const COAT_DARK = '#101c32';

/** Blasée en pleine course, furieuse face à un colosse, fière une fois qu'il est tombé, nauséeuse après des cacahuètes. */
export const MOODS = ['bored', 'angry', 'proud', 'sick'] as const;
export type Mood = (typeof MOODS)[number];

const SIZE = 96;
const EYES = [39.5, 56.5] as const;
const EYE_Y = 47;

function curve(ctx: Context, color: string, width: number, from: Point, bend: Point, to: Point): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.quadraticCurveTo(...bend, ...to);
  ctx.stroke();
}

/** Forme aux bords ronds : chaque segment est un point de contrôle suivi d'une arrivée. */
function blob(ctx: Context, color: string, start: Point, segments: readonly (readonly [bend: Point, to: Point])[]): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...start);
  for (const [bend, to] of segments) ctx.quadraticCurveTo(...bend, ...to);
  ctx.closePath();
  ctx.fill();
}

/** Part de l'œil couverte par la paupière. */
const LIDS: Record<Mood, number> = { bored: 0.5, angry: 0.28, proud: 0.34, sick: 0.62 };
/** Direction du regard. */
const GAZE: Record<Mood, Point> = { bored: [1.5, 0.3], angry: [0.6, 0.2], proud: [-1.2, 0], sick: [0, 1] };

function drawEye(ctx: Context, x: number, mood: Mood, blinking: boolean): void {
  if (blinking) {
    curve(ctx, HAIR_DARK, 1.5, [x - 5, EYE_Y], [x, EYE_Y + 3.6], [x + 5, EYE_Y]);
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 5.4, EYE_Y + 0.4);
  ctx.quadraticCurveTo(x, EYE_Y - 7, x + 5.4, EYE_Y + 0.4);
  ctx.quadraticCurveTo(x, EYE_Y + 5.4, x - 5.4, EYE_Y + 0.4);
  ctx.clip();
  box(ctx, '#fdf8f4', x - 6, EYE_Y - 5, 12, 10);
  const [dx, dy] = GAZE[mood];
  disc(ctx, '#6d4630', x + dx, EYE_Y - 0.2 + dy, 2.9);
  disc(ctx, HAIR_DARK, x + dx, EYE_Y - 0.2 + dy, 1.5);
  disc(ctx, '#ffffff', x + dx + 1, EYE_Y - 1.2 + dy, 0.8);
  const lid = EYE_Y - 3.6 + LIDS[mood] * 6.4;
  box(ctx, SKIN_SHADE, x - 6, EYE_Y - 6, 12, lid - EYE_Y + 6);
  box(ctx, HAIR_DARK, x - 6, lid - 0.5, 12, 1.4);
  ctx.restore();
  // Cils, vers l'extérieur
  const side = x < 48 ? -1 : 1;
  stroke(ctx, HAIR_DARK, 1.2, [[x + side * 4.4, EYE_Y - 0.6], [x + side * 7, EYE_Y - 2.4]]);
}

const BROWS: Record<Mood, readonly [Point, Point, Point][]> = {
  bored: [[[33.5, 41], [39, 39.4], [45, 41]], [[51.5, 39], [57, 35.4], [63, 38.6]]],
  angry: [[[33, 37.6], [39, 38.6], [45.6, 42.8]], [[50.6, 42.8], [57, 38.6], [63.4, 37.6]]],
  sick: [[[33.4, 40.6], [39, 37], [45, 36.6]], [[51.4, 36.6], [57.4, 37], [63.4, 40.6]]],
  proud: [[[33.4, 40], [39, 36.6], [45, 39.4]], [[51.4, 37.4], [57.4, 33.4], [63.4, 37.4]]],
};

function drawMouth(ctx: Context, mood: Mood): void {
  if (mood === 'bored') {
    blob(ctx, LIPS, [43.4, 61.6], [[[48, 59.6], [52.8, 61]], [[48.4, 65.2], [43.4, 61.6]]]);
    curve(ctx, HAIR_DARK, 0.8, [42.8, 61.8], [48, 61.6], [53.4, 60.8]);
  } else if (mood === 'angry') {
    blob(ctx, LIPS, [41.4, 63.6], [[[48, 56.4], [54.8, 63.6]], [[48, 66.4], [41.4, 63.6]]]);
    blob(ctx, '#ffffff', [43, 62.8], [[[48, 58.6], [53.2, 62.8]], [[48, 64.4], [43, 62.8]]]);
    for (const x of [46, 48.2, 50.4]) stroke(ctx, fade(HAIR_DARK, 0.35), 0.5, [[x, 60.8], [x, 63.4]]);
  } else if (mood === 'sick') {
    curve(ctx, LIPS, 2.4, [41.6, 62.6], [44.6, 59], [48, 62]);
    curve(ctx, LIPS, 2.4, [48, 62], [51, 65], [54.4, 61]);
  } else {
    blob(ctx, LIPS, [41.6, 60.2], [[[47, 61], [55.4, 57.6]], [[50, 67], [41.6, 60.2]]]);
    blob(ctx, '#ffffff', [44, 60.9], [[[49, 61.2], [53.8, 59.2]], [[50, 63.6], [44, 60.9]]]);
    curve(ctx, SKIN_SHADE, 0.9, [56.4, 56], [57.6, 57.6], [56.8, 59.4]);
  }
}

function drawPortrait(ctx: Context, mood: Mood, blinking: boolean): void {
  ctx.beginPath();
  ctx.arc(48, 48, 48, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, { bored: '#7f9cc9', angry: '#b8343a', proud: '#e58a72', sick: '#4f7d5a' }[mood], 0, 0, SIZE, SIZE);
  disc(ctx, fade('#ffffff', 0.2), 60, 40, 38);
  if (mood === 'angry') {
    // Lignes de rage
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      shape(ctx, fade('#5c1420', 0.6), [[48 + Math.cos(angle - 0.09) * 60, 46 + Math.sin(angle - 0.09) * 60], [48 + Math.cos(angle) * 34, 46 + Math.sin(angle) * 34], [48 + Math.cos(angle + 0.09) * 60, 46 + Math.sin(angle + 0.09) * 60]]);
    }
  }
  ctx.save();
  ctx.translate(48, 78);
  ctx.rotate({ bored: 0.05, angry: 0, proud: -0.07, sick: 0.1 }[mood]);
  ctx.translate(-48, -78);

  // Chevelure arrière, emportée vers la gauche
  blob(ctx, HAIR_DARK, [48, 13], [[[76, 14], [73, 46]], [[73, 68], [80, 92]], [[50, 104], [14, 98]], [[-2, 84], [4, 66]], [[22, 62], [21, 40]], [[22, 14], [48, 13]]]);
  for (const [color, width, a, b, c] of [[HAIR, 3, [24, 40], [22, 66], [5, 78]], [HAIR_LIGHT, 1.2, [25.6, 44], [24, 70], [9, 86]], [HAIR, 3, [71, 44], [70, 66], [77, 88]], [HAIR_LIGHT, 1.1, [70, 50], [69, 70], [73.6, 88]]] as const) curve(ctx, color, width, [...a], [...b], [...c]);

  // Manteau et cou
  shape(ctx, COAT, [[8, 98], [18, 84], [34, 78], [62, 78], [78, 84], [90, 98]]);
  blob(ctx, SKIN_SHADE, [41, 60], [[[42, 74], [38, 82]], [[48, 90], [58, 82]], [[54, 74], [55, 60]]]);

  // Visage
  blob(ctx, SKIN, [31, 42], [[[31, 57], [40, 66]], [[48, 73.6], [56, 66]], [[65, 57], [65, 42]], [[64, 22], [48, 22]], [[32, 22], [31, 42]]]);
  blob(ctx, fade(SKIN_SHADE, 0.45), [65, 42], [[[65, 57], [56, 66]], [[52, 70], [48, 70]], [[59, 60], [60, 44]]]);
  for (const x of [36.6, 59.6]) ellipse(ctx, fade('#e0706c', mood === 'angry' ? 0.5 : 0.28), x, 54.6, 4.4, 2.6);
  if (mood === 'sick') {
    // Joues gonflées, teint verdâtre
    blob(ctx, fade('#86b56a', 0.55), [31, 42], [[[31, 57], [40, 66]], [[48, 73.6], [56, 66]], [[65, 57], [65, 42]], [[48, 56], [31, 42]]]);
  }
  for (const x of EYES) drawEye(ctx, x, mood, blinking);
  for (const [from, bend, to] of BROWS[mood]) curve(ctx, HAIR_DARK, 1.9, from, bend, to);
  curve(ctx, SKIN_SHADE, 1.1, [48.8, 47], [50.4, 53], [49.6, 54.6]);
  curve(ctx, SKIN_SHADE, 1.1, [46, 55.4], [48, 56.8], [50.2, 55.2]);
  drawMouth(ctx, mood);

  // Mèches du devant, de part et d'autre de la raie
  blob(ctx, HAIR, [52, 18], [[[34, 22], [33, 42]], [[33, 60], [26, 76]], [[20, 58], [22, 38]], [[24, 13], [48, 11]], [[52, 12], [52, 18]]]);
  blob(ctx, HAIR, [50, 17], [[[62, 24], [64, 40]], [[64, 58], [71, 74]], [[76, 54], [73.6, 36]], [[70, 12], [48, 11]], [[48, 14], [50, 17]]]);
  curve(ctx, HAIR_LIGHT, 1.4, [47, 15.6], [28, 20], [27.6, 44]);
  curve(ctx, HAIR_LIGHT, 0.9, [44, 20], [31, 26], [30, 46]);
  curve(ctx, HAIR_LIGHT, 1.2, [54, 16], [68, 22], [69.6, 42]);
  // Une mèche rebelle
  curve(ctx, HAIR, 1.3, [50, 18], [44, 27], [45.6, 35]);

  // Col de fourrure
  for (const [color, grow] of [[COAT_DARK, 1.1], [COAT, 0.86]] as const) {
    const tufts: Point[] = [];
    for (let i = 0; i <= 46; i++) {
      const angle = (i / 46) * Math.PI * 2;
      const reach = grow * (i % 2 ? 1 : 0.84) + Math.sin(i * 5) * 0.04;
      tufts.push([48 + Math.cos(angle) * 38 * reach, 88 + Math.sin(angle) * 12.5 * reach]);
    }
    shape(ctx, color, tufts);
  }
  for (let i = 0; i < 17; i++) stroke(ctx, COAT_LIGHT, 1.1, [[17 + i * 3.8, 83 + Math.sin(i * 3) * 2.4], [15.4 + i * 3.8, 88 + Math.sin(i * 3) * 2.4]]);
  ctx.restore();
  if (mood === 'proud') {
    for (const [x, y, size] of [[79, 24, 6], [86, 38, 3.4], [15, 30, 4.4]] as const) shape(ctx, '#ffffff', [[x, y - size], [x + size * 0.22, y - size * 0.22], [x + size, y], [x + size * 0.22, y + size * 0.22], [x, y + size], [x - size * 0.22, y + size * 0.22], [x - size, y], [x - size * 0.22, y - size * 0.22]]);
  }
}

/** Médaillon de l'héroïne, yeux ouverts ou fermés. */
export function portraitIcon(mood: Mood, blinking: boolean): string {
  return paint(SIZE, SIZE, 3, (ctx) => drawPortrait(ctx, mood, blinking)).image.toDataURL();
}
