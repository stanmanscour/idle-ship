import type { PasserbyKind } from '../game/world';
import { box, disc, shape, stroke, type Context, type Point } from './paint';

const INK = '#0c1522';
const PAPER = '#f4f8ff';

function legs(ctx: Context, stride: number, back: string, front: string, shoe: string, width = 3.8): void {
  [Math.PI, 0].forEach((phase, i) => {
    const x = -Math.cos(stride + phase) * 5.5;
    const y = -Math.max(0, -Math.sin(stride + phase)) * 3;
    stroke(ctx, i ? front : back, width, [[0.4, -19], [x * 0.5 - 1, (y - 19) / 2], [x, y - 3]]);
    shape(ctx, shoe, [[x + 2, y - 3.4], [x - 1.8, y - 3.4], [x - 5, y - 1.4], [x - 5, y], [x + 2.2, y]]);
  });
}

function head(ctx: Context, skin: string, shade: string): void {
  shape(ctx, shade, [[-1.6, -38], [2, -39], [2.4, -33], [-1.8, -33]]);
  shape(ctx, skin, [[2.6, -46], [-1.6, -46.8], [-3.9, -45], [-4.2, -43.4], [-5.2, -42], [-4.3, -41.4], [-4.3, -39.6], [-3, -38], [0.4, -38], [3, -40.4], [3.4, -43.6]]);
  shape(ctx, shade, [[1.2, -42.8], [2.6, -43], [2.4, -40.8], [1.4, -40.8]]);
  disc(ctx, INK, -2.9, -43, 0.5);
}

function arm(ctx: Context, sleeve: string, skin: string, elbow: Point, hand: Point): void {
  stroke(ctx, sleeve, 3.4, [[0.6, -31.6], elbow, hand]);
  disc(ctx, skin, hand[0], hand[1], 1.6);
}

/** Jeune homme métis et chauve, barbe courte et veste noire, un cornet à la main. Le même à chaque apparition. */
function drawDate(ctx: Context, stride: number): void {
  const skin = '#cf9a78';
  const light = '#e2b392';
  const shade = '#a8755a';
  const beard = '#6b4a3e';
  const hair = '#1d1719';
  legs(ctx, stride, '#1b2840', '#27385a', PAPER);
  shape(ctx, '#171d2b', [[-4.8, -34], [4.2, -34.4], [5.6, -30], [5.2, -17.6], [-5, -17.6], [-5.6, -28]]);
  shape(ctx, '#0d111b', [[1.6, -34], [4.2, -34.4], [5.6, -30], [5.2, -17.6], [1.8, -17.6]]);
  stroke(ctx, '#3b4863', 0.7, [[-3.4, -33.4], [-3.8, -18]]);
  // Cou, puis crâne nu, large et rond
  shape(ctx, shade, [[-2.2, -39], [2.6, -40], [2.8, -33], [-2.4, -33]]);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-4.6, -43.6);
  ctx.bezierCurveTo(-5, -48.6, -1.6, -50, 0.6, -49.8);
  ctx.bezierCurveTo(3.6, -49.6, 5, -47, 4.4, -43.6);
  ctx.lineTo(3.2, -40);
  ctx.lineTo(0.4, -37.4);
  ctx.lineTo(-3.4, -37.2);
  ctx.lineTo(-4.6, -38.6);
  ctx.lineTo(-4.5, -40.6);
  ctx.lineTo(-6, -41.4);
  ctx.closePath();
  ctx.fill();
  shape(ctx, light, [[-3.4, -47.4], [-1.4, -49], [1, -48.8], [-1, -47.4], [-3, -46]]);
  // Barbe courte, de la patte au menton
  shape(ctx, beard, [[2.6, -42.4], [3.4, -41], [3.2, -39.8], [0.4, -37.2], [-3.4, -37], [-4.8, -38.4], [-4.2, -39.2], [-2.6, -38.8], [-0.4, -39.2], [1.4, -40.6]]);
  stroke(ctx, beard, 0.7, [[-4.5, -40.4], [-2.6, -40.2]]);
  stroke(ctx, '#a35f52', 0.6, [[-4.5, -39.5], [-3, -39.4]]);
  // Oreille, œil et sourcil épais
  shape(ctx, light, [[1.2, -44.4], [2.8, -44.8], [3, -42.6], [1.8, -41.4]]);
  shape(ctx, shade, [[1.7, -43.8], [2.5, -44], [2.4, -42.6], [1.9, -42.2]]);
  disc(ctx, PAPER, -3.2, -43.2, 0.8);
  disc(ctx, hair, -3.5, -43.2, 0.6);
  stroke(ctx, hair, 1.1, [[-4.7, -44.6], [-3.2, -45.2], [-1.2, -44.5]]);
  // Col montant de la veste
  shape(ctx, '#171d2b', [[-3.8, -33], [-3.4, -35.8], [0, -34.8], [3.6, -37.6], [4.6, -33]]);
  stroke(ctx, '#3b4863', 0.7, [[-3.4, -35.8], [0, -34.8], [3.6, -37.6]]);
  shape(ctx, '#d9a064', [[-11.8, -31], [-8.4, -31], [-10, -24.6]]);
  disc(ctx, '#f7c9d4', -10.1, -32.2, 2.3);
  disc(ctx, PAPER, -10, -34.8, 1.8);
  arm(ctx, '#2a3449', skin, [-3.6, -25.4], [-9, -27.4]);
}

/** Conseiller emploi : costume, badge, lunettes et dossier sous le bras. */
function drawAdviser(ctx: Context, stride: number): void {
  const skin = '#d8b09c';
  legs(ctx, stride, '#36425c', '#46546f', INK);
  shape(ctx, '#5c6b88', [[-4.6, -34], [4.2, -34.4], [5.2, -30], [5.2, -16], [-4.6, -16], [-5.2, -28]]);
  shape(ctx, '#46546f', [[1.8, -34], [4.2, -34.4], [5.2, -30], [5.2, -16], [2.2, -16]]);
  shape(ctx, PAPER, [[-4.6, -34.4], [-0.6, -34.6], [-3.8, -26.4], [-5, -28.4]]);
  shape(ctx, '#2b5c8f', [[-3.8, -34], [-2.4, -34], [-3, -27.4], [-4.2, -28.6]]);
  head(ctx, skin, '#b08573');
  shape(ctx, '#7b7f8c', [[-3, -46.4], [-0.6, -48.2], [3, -47], [4, -43.4], [2.6, -40.6], [1.8, -43.4], [0, -45], [-2.4, -45.2]]);
  stroke(ctx, INK, 0.55, [[1.6, -43.4], [-1.6, -43.4], [-1.8, -42], [-3.8, -42], [-4, -43.6], [-1.6, -43.6]]);
  stroke(ctx, '#8fb0de', 0.5, [[-1.4, -34], [-0.8, -26]]);
  box(ctx, PAPER, -2.6, -26, 3.6, 4.6);
  box(ctx, '#2b5c8f', -2.6, -26, 3.6, 1.3);
  // Dossier bien rempli
  shape(ctx, PAPER, [[-9.8, -28.6], [-1.6, -30], [-0.6, -21.6], [-8.8, -20.4]]);
  shape(ctx, '#8a6f56', [[-9.4, -27.4], [-1, -28.6], [0, -20.4], [-8.4, -19.2]]);
  arm(ctx, '#6b7b99', skin, [1.4, -23.4], [-5.4, -22.6]);
}

/** Danseuse de pole dance en brassière et short de sport, sa barre à la main. */
function drawDancer(ctx: Context, stride: number): void {
  const skin = '#dcae96';
  const shade = '#b98873';
  const outfit = '#7a4a8c';
  stroke(ctx, '#7d90b3', 1.9, [[-9.6, 0], [-9.6, -56]]);
  stroke(ctx, '#e6eefb', 0.7, [[-10, 0], [-10, -56]]);
  legs(ctx, stride, shade, skin, PAPER, 3.6);
  [Math.PI, 0].forEach((phase, i) => {
    const x = -Math.cos(stride + phase) * 5.5;
    const y = -Math.max(0, -Math.sin(stride + phase)) * 3;
    stroke(ctx, i ? '#9a66ad' : '#5c3569', 4.4, [[x * 0.72 - 0.4, y - 8.6], [x, y - 4.4]]);
  });
  shape(ctx, skin, [[-3.8, -34], [3.2, -34.2], [3.4, -27], [3, -20], [-3.2, -20], [-3.2, -27]]);
  shape(ctx, shade, [[1.4, -28], [3.4, -28], [3, -20], [1.2, -20]]);
  shape(ctx, outfit, [[-3, -34], [-1.6, -34], [-1, -32.6], [1.8, -34.2], [3.2, -34.2], [3.6, -27], [-4, -27], [-4.2, -31]]);
  shape(ctx, outfit, [[-3.4, -22], [3.4, -22], [3.8, -15], [-3.8, -15]]);
  box(ctx, '#c79ad6', -3.5, -22.2, 7, 1.1);
  head(ctx, skin, shade);
  shape(ctx, '#a5522f', [[-3.4, -45.6], [-1.4, -48], [2.4, -47.6], [4, -44], [3, -40.8], [1.8, -43.4], [-0.6, -45]]);
  disc(ctx, '#a5522f', 3.4, -48.4, 2.5);
  stroke(ctx, '#c97a4e', 0.6, [[-1.6, -46.8], [1.6, -46.4], [3.2, -44]]);
  stroke(ctx, skin, 2.6, [[0.4, -32], [-4.6, -29], [-9.4, -33.4]]);
  disc(ctx, skin, -9.4, -33.6, 1.6);
}

/** Kiné en tunique blanche et baskets de course, rouleau de massage sous le bras. */
function drawPhysio(ctx: Context, stride: number): void {
  const skin = '#c99a80';
  legs(ctx, stride, '#8ba3c9', '#a9bfe0', '#1f8a8c');
  shape(ctx, PAPER, [[-4.6, -34], [4, -34.4], [5, -30], [5.2, -15], [-5, -15], [-5.2, -28]]);
  shape(ctx, '#bccde8', [[1.8, -34], [4, -34.4], [5, -30], [5.2, -15], [2, -15]]);
  stroke(ctx, '#1f8a8c', 1, [[-3.4, -34], [-2.2, -30], [-2.4, -15.6]]);
  box(ctx, '#1f8a8c', -4.4, -29, 1.4, 0.7);
  head(ctx, skin, '#a37760');
  shape(ctx, '#3a2a28', [[-4.4, -40.8], [-4.2, -38.6], [-2.6, -37.2], [0.6, -37.6], [2.2, -41], [1, -42], [-0.6, -40], [-3, -40.6]]);
  shape(ctx, '#3a2a28', [[-3.6, -45.4], [-2, -48], [2.6, -47.4], [4, -44], [2.4, -41.4], [1.6, -43.6], [-0.4, -45.2]]);
  ctx.save();
  ctx.translate(-5, -23);
  ctx.rotate(-0.25);
  box(ctx, '#1f8a8c', -7, -2.8, 14, 5.6);
  for (const x of [-5, -2, 1, 4]) box(ctx, '#166a6e', x, -2.8, 1.2, 5.6);
  disc(ctx, '#0f4d52', -7, 0, 2.8);
  ctx.restore();
  arm(ctx, '#dbe6f8', skin, [1.6, -24.6], [-4, -20.6]);
}

/** Rappeur en clin d'œil : tresses, lunettes noires et cactus dans le dos. */
function drawRapper(ctx: Context, stride: number): void {
  const skin = '#6f4836';
  const shade = '#53342a';
  legs(ctx, stride, '#2a2630', '#3a3440', '#8a5d3f', 4.6);
  shape(ctx, '#7a5a44', [[-5.4, -34], [4.6, -34.6], [6.4, -29], [6, -17], [-5.6, -17], [-6.2, -28]]);
  shape(ctx, '#5c4233', [[2, -34], [4.6, -34.6], [6.4, -29], [6, -17], [2.4, -17]]);
  shape(ctx, '#1a1d26', [[-5, -34], [-1, -34.4], [-1.8, -17], [-5.4, -17]]);
  stroke(ctx, '#d5deec', 0.8, [[-4.6, -33], [-3.4, -27.4], [-1.4, -33]]);
  stroke(ctx, '#5f9a5b', 1.7, [[3.8, -21], [3.8, -29]]);
  stroke(ctx, '#5f9a5b', 1.1, [[3.8, -24], [2.2, -24.6], [2.2, -27]]);
  stroke(ctx, '#5f9a5b', 1.1, [[3.8, -23], [5.4, -23.6], [5.4, -26]]);
  const nod = Math.sin(stride * 1.6) * 0.09;
  ctx.save();
  ctx.translate(0, -36);
  ctx.rotate(nod);
  ctx.translate(0, 36);
  head(ctx, skin, shade);
  shape(ctx, '#17131a', [[-3.6, -45.2], [-2, -48.2], [2.4, -48], [4.2, -45], [3.8, -41], [1.8, -43.6], [-0.4, -45]]);
  for (const [x, length] of [[-2.6, 5], [-0.6, 4], [1.8, 9], [3.2, 10], [4.4, 8]] as const) {
    stroke(ctx, '#17131a', 1.3, [[x, -46], [x + 0.7, -46 + length * 0.6], [x + 0.3, -46 + length]]);
    disc(ctx, '#d5deec', x + 0.3, -46 + length, 0.5);
  }
  shape(ctx, INK, [[-5, -44.2], [1.4, -44.2], [1.2, -43.2], [-1.2, -43.2], [-1.8, -41.8], [-4.4, -41.8]]);
  ctx.restore();
  stroke(ctx, '#8d99b3', 1.3, [[-9.4, -33], [-7, -29.6]]);
  disc(ctx, INK, -9.8, -33.8, 1.6);
  arm(ctx, '#8c6a51', skin, [-2.6, -25.6], [-7.2, -30]);
}

export type PersonKind = PasserbyKind | 'rapper';

/** Dessins des personnages, tournés vers la gauche, pieds à l'origine. */
export const PEOPLE: Record<PersonKind, (ctx: Context, stride: number) => void> = {
  date: drawDate,
  adviser: drawAdviser,
  dancer: drawDancer,
  physio: drawPhysio,
  rapper: drawRapper,
};
