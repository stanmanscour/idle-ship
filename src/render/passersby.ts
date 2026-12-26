import { STILTS, type PasserbyKind } from '../game/world';
import { box, disc, ellipse, fade, RED, RED_DARK, shape, stroke, type Context, type Point } from './paint';

const INK = '#0c1522';
const PAPER = '#f4f8ff';

function at(ctx: Context, x: number, y: number, draw: (ctx: Context) => void): void {
  ctx.save();
  ctx.translate(x, y);
  draw(ctx);
  ctx.restore();
}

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

const DATE_SKIN = '#cf9a78';

/** Sa tête et son cou, à la place qu'ils ont quand il est debout : les yeux à 43 du sol, tournés vers la gauche. */
export function baldHead(ctx: Context, talking = false): void {
  const skin = DATE_SKIN;
  const light = '#e2b392';
  const shade = '#a8755a';
  const beard = '#6b4a3e';
  const hair = '#1d1719';
  // Cou, puis crâne nu et mâchoire dessinée
  shape(ctx, shade, [[-1.8, -39], [2.6, -40.4], [2.9, -33], [-2.2, -33]]);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.bezierCurveTo(-4.5, -47.8, -2, -49.7, 0.4, -49.6);
  ctx.bezierCurveTo(3.4, -49.4, 4.5, -46.8, 3.9, -43.8);
  ctx.lineTo(3, -40.6);
  ctx.lineTo(0.6, -38.2);
  ctx.lineTo(-3, -37.4);
  ctx.quadraticCurveTo(-4.4, -37.5, -4.3, -38.8);
  ctx.lineTo(-4.1, -39.4);
  ctx.lineTo(-4.6, -40);
  ctx.lineTo(-4.1, -40.7);
  ctx.lineTo(-5.4, -41.4);
  ctx.lineTo(-4.3, -43.2);
  ctx.closePath();
  ctx.fill();
  shape(ctx, light, [[-3.2, -47], [-1.4, -48.7], [0.8, -48.6], [-1, -47.3], [-2.8, -45.9]]);
  shape(ctx, light, [[-2.6, -42], [-0.6, -42.4], [0.2, -41.4], [-1.8, -40.8]]);
  // Barbe de trois jours : une ombre fine le long de la mâchoire
  shape(ctx, fade(beard, 0.5), [[2.7, -41.8], [3, -40.6], [0.6, -38.2], [-3, -37.4], [-4.1, -37.8], [-3.2, -38.3], [0.2, -39.1], [2, -40.8]]);
  // Sourire en coin
  if (talking) ellipse(ctx, '#5c2a28', -3.4, -39.8, 1.1, 1);
  else stroke(ctx, '#a35f52', 0.5, [[-4.2, -39.9], [-3.1, -39.7], [-2.4, -40.1]]);
  // Oreille, œil et sourcil
  shape(ctx, light, [[1.2, -44.2], [2.5, -44.5], [2.7, -42.6], [1.7, -41.6]]);
  shape(ctx, shade, [[1.6, -43.7], [2.2, -43.8], [2.1, -42.7], [1.8, -42.4]]);
  shape(ctx, PAPER, [[-3.8, -43.2], [-3, -43.7], [-2, -43.2], [-2.9, -42.8]]);
  disc(ctx, hair, -3.1, -43.2, 0.45);
  stroke(ctx, hair, 0.35, [[-3.9, -43.3], [-3, -43.8], [-1.9, -43.2]]);
  stroke(ctx, hair, 0.6, [[-4, -44.6], [-3, -45], [-1.4, -44.6]]);
}

/** Jeune homme métis et chauve, barbe courte et veste noire. Le même à chaque apparition. Sans `stride`, les jambes restent à dessiner. */
export function baldMan(ctx: Context, stride?: number, talking = false): void {
  if (stride !== undefined) legs(ctx, stride, '#1b2840', '#27385a', PAPER);
  shape(ctx, '#171d2b', [[-4.8, -34], [4.2, -34.4], [5.6, -30], [5.2, -17.6], [-5, -17.6], [-5.6, -28]]);
  shape(ctx, '#0d111b', [[1.6, -34], [4.2, -34.4], [5.6, -30], [5.2, -17.6], [1.8, -17.6]]);
  stroke(ctx, '#3b4863', 0.7, [[-3.4, -33.4], [-3.8, -18]]);
  baldHead(ctx, talking);
  // Col montant de la veste
  shape(ctx, '#171d2b', [[-3.8, -33], [-3.4, -35.8], [0, -34.8], [3.6, -37.6], [4.6, -33]]);
  stroke(ctx, '#3b4863', 0.7, [[-3.4, -35.8], [0, -34.8], [3.6, -37.6]]);
}

/** Son bras avant, dans la manche de sa veste. */
export function baldArm(ctx: Context, elbow: Point, hand: Point): void {
  arm(ctx, '#2a3449', DATE_SKIN, elbow, hand);
}

/** Une échasse, centrée sur l'origine. */
export function drawPole(ctx: Context): void {
  stroke(ctx, '#c98a5c', 2.8, [[0, -STILTS / 2], [0, STILTS / 2]]);
  stroke(ctx, INK, 3.4, [[0, STILTS / 2 - 2], [0, STILTS / 2]]);
}

/** Perché sur des échasses, dans un pantalon un peu trop long. */
function drawDateOnStilts(ctx: Context, stride: number, bare = false): void {
  if (bare) {
    drawDate(ctx, stride, true);
    return;
  }
  [Math.PI, 0].forEach((phase, i) => {
    const swing = -Math.cos(stride + phase);
    const lift = Math.max(0, -Math.sin(stride + phase)) * 5;
    const foot: Point = [swing * 11, -lift];
    const hip: Point = [0.4, -STILTS - 19];
    const at = (t: number): Point => [hip[0] + (foot[0] - hip[0]) * t, hip[1] + (foot[1] - hip[1]) * t];
    stroke(ctx, i ? '#c98a5c' : '#8a5a3a', 2.8, [at(0.4), foot]);
    stroke(ctx, INK, 3.4, [at(0.97), foot]);
    const [kneeX, kneeY] = at(0.52);
    shape(ctx, i ? '#27385a' : '#1b2840', [[hip[0] - 2.6, hip[1]], [hip[0] + 2.6, hip[1]], [kneeX + 4, kneeY], [kneeX - 4, kneeY]]);
    stroke(ctx, i ? '#3b4f78' : '#27385a', 1.4, [[kneeX - 3.8, kneeY], [kneeX + 3.8, kneeY]]);
  });
  ctx.translate(Math.sin(stride) * 1.2, -STILTS);
  baldMan(ctx);
  iceCream(ctx, false);
}

function drawDate(ctx: Context, stride: number, bare = false): void {
  baldMan(ctx, stride);
  iceCream(ctx, bare);
}

/** Cornet deux boules, centré sur l'origine. */
export function drawCone(ctx: Context): void {
  shape(ctx, '#d9a064', [[-1.8, 0], [1.6, 0], [0, 6.4]]);
  disc(ctx, '#f7c9d4', -0.1, -1.2, 2.3);
  disc(ctx, PAPER, 0, -3.8, 1.8);
}

function iceCream(ctx: Context, bare: boolean): void {
  if (!bare) at(ctx, -10, -31, drawCone);
  arm(ctx, '#2a3449', DATE_SKIN, [-3.6, -25.4], [-9, -27.4]);
}

/** Bâton de marche, centré sur l'origine. */
export function drawHikingPole(ctx: Context): void {
  stroke(ctx, '#c3cde0', 1.1, [[0, -13], [0, 14]]);
  stroke(ctx, INK, 2.2, [[0, -14], [0, -9.6]]);
  stroke(ctx, RED, 1.2, [[0, -8], [0, -5]]);
  stroke(ctx, INK, 1, [[-1.8, 11.4], [1.8, 11.4]]);
}

/** Gourde, centrée sur l'origine. */
export function drawFlask(ctx: Context): void {
  box(ctx, '#37b6a6', -1.8, -3, 3.6, 7);
  box(ctx, '#8fe0d6', -1.2, -2.4, 0.9, 5.6);
  box(ctx, INK, -1.1, -4.6, 2.2, 1.8);
}

/** Basket, centrée sur l'origine, la pointe vers la gauche. */
export function drawSneaker(ctx: Context): void {
  shape(ctx, '#37b6a6', [[2.4, -2.2], [0.2, -2], [-3.6, 0], [-3.8, 1.2], [2.8, 1.2]]);
  box(ctx, PAPER, -3.9, 1, 6.9, 1.1);
}

/** Le même jeune homme, équipé pour la marche : bandeau, sac à dos, bâtons et baskets neuves. */
function drawWalker(ctx: Context, stride: number, bare = false): void {
  const swing = Math.cos(stride) * 2.4;
  const pole = (x: number, y: number, angle: number): void => {
    if (bare) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    drawHikingPole(ctx);
    ctx.restore();
  };
  // Bras arrière et son bâton
  pole(-9 - swing, -14, 0.22);
  arm(ctx, '#0d111b', DATE_SKIN, [-1, -24.6], [-8.6 - swing, -26.6]);
  // Sac à dos, tapis roulé et gourde
  shape(ctx, '#8c2f35', [[4, -35], [9.4, -34], [11, -29], [10.4, -18.4], [4.4, -18]]);
  shape(ctx, RED, [[4, -35], [9.4, -34], [10.4, -29.6], [4.4, -29]]);
  box(ctx, '#5b6f96', 4.4, -38.2, 6.4, 3.4);
  disc(ctx, '#8fa3c9', 10.6, -36.5, 1.7);
  if (!bare) at(ctx, 11.6, -22.6, drawFlask);
  legs(ctx, stride, '#1b2840', '#27385a', bare ? PAPER : '#37b6a6');
  baldMan(ctx);
  // Bretelle et bandeau de sport
  stroke(ctx, RED, 1.5, [[2.6, -34.2], [0.6, -28], [3.6, -21.6]]);
  shape(ctx, PAPER, [[-4.5, -45.4], [4.1, -46.4], [4.3, -44.8], [-4.4, -43.9]]);
  stroke(ctx, RED, 0.5, [[-4.4, -44.9], [4.2, -45.7]]);
  // Bras avant, montre qui compte les pas
  pole(-10.4 + swing, -13.6, 0.3);
  arm(ctx, '#2a3449', DATE_SKIN, [-3.6, -25.4], [-9.8 + swing, -26.8]);
  box(ctx, INK, -9.2 + swing, -28.4, 1.6, 2.8);
  box(ctx, '#8fe0d6', -9 + swing, -27.8, 1.2, 1.5);
}

/** Téléphone ouvert sur une liste de lecture vide, centré sur l'origine. */
export function drawPhone(ctx: Context): void {
  box(ctx, INK, -2.9, -5.2, 5.8, 10.4);
  box(ctx, '#22405e', -2.2, -4.4, 4.4, 8.8);
  box(ctx, '#8fe0d6', -1.5, -3.7, 3, 2.7);
  for (let line = 0; line < 3; line++) box(ctx, '#7f9cc0', -1.5, 0.1 + line * 1.4, line === 1 ? 2 : 3, 0.7);
}

/** Enceinte portative, centrée sur l'origine. */
export function drawSpeaker(ctx: Context): void {
  stroke(ctx, INK, 1, [[-4, -4], [-3, -6.8], [3, -6.8], [4, -4]]);
  box(ctx, '#5b6f96', -6, -4.4, 12, 8.8);
  box(ctx, '#8fa3c9', -6, -4.4, 12, 1);
  for (const x of [-2.9, 2.9]) {
    disc(ctx, INK, x, 0.4, 2.5);
    disc(ctx, '#8fa3c9', x, 0.4, 0.9);
  }
}

/** Casque audio à plat, centré sur l'origine. */
export function drawHeadphones(ctx: Context): void {
  stroke(ctx, RED, 1.5, [[-4.4, 2], [-4, -2.6], [0, -4.8], [4, -2.6], [4.4, 2]]);
  for (const x of [-4.4, 4.4]) ellipse(ctx, INK, x, 2.4, 1.7, 2.5);
}

/** Croche, centrée sur l'origine. */
export function drawNote(ctx: Context, color = PAPER): void {
  ellipse(ctx, color, -1, 2.4, 1.7, 1.2);
  stroke(ctx, color, 0.8, [[0.5, 2.2], [0.5, -3.4], [2.8, -1.6]]);
}

/** Le même jeune homme, casque sur les oreilles, qui tend son téléphone. */
function drawListener(ctx: Context, stride: number, bare = false): void {
  arm(ctx, '#0d111b', DATE_SKIN, [5.8, -26], [8.4, -20.4]);
  if (!bare) at(ctx, 9.4, -13.2 + Math.sin(stride) * 0.5, drawSpeaker);
  baldMan(ctx, stride);
  if (!bare) {
    stroke(ctx, RED, 1.6, [[2, -44.6], [2, -48.8], [0.8, -50.4]]);
    ellipse(ctx, RED, 2, -43, 2, 2.9);
    ellipse(ctx, INK, 2.2, -43, 1.2, 2);
    // Ce qu'il écoute déborde du casque
    for (let i = 0; i < 2; i++) {
      const rise = (stride / 9 + i / 2) % 1;
      at(ctx, 8 + i * 3 + Math.sin(rise * 7) * 1.5, -44 - rise * 14, (target) => drawNote(target, fade(PAPER, Math.sin(rise * Math.PI) * 0.9)));
    }
  }
  arm(ctx, '#2a3449', DATE_SKIN, [-5.4, -26.4], [-11, -31]);
  if (!bare) at(ctx, -12.6, -34, drawPhone);
}

/** Plume d'oie, centrée sur l'origine, la pointe en bas. */
export function drawQuill(ctx: Context): void {
  shape(ctx, PAPER, [[-0.4, 5], [-3.4, -1], [-2.4, -8], [2.6, -12.6], [2.8, -5], [1.2, 1.4]]);
  shape(ctx, '#c9d5ea', [[-0.2, 5], [1.2, 1.4], [2.8, -5], [2.6, -12.6], [0.6, -5]]);
  stroke(ctx, '#7f8fae', 0.6, [[2.2, -11.4], [0.2, -3], [-1.2, 9]]);
}

/** Carnet relié, ouvert, centré sur l'origine. */
export function drawNotebook(ctx: Context): void {
  shape(ctx, '#6d4a86', [[-6.4, -2.8], [0, -1.4], [6.4, -2.8], [6.4, 2.6], [0, 4], [-6.4, 2.6]]);
  shape(ctx, PAPER, [[-5.8, -3.8], [0, -2.2], [5.8, -3.8], [5.8, 1.4], [0, 3], [-5.8, 1.4]]);
  stroke(ctx, '#a9b7d1', 0.6, [[0, -2.2], [0, 3]]);
  for (let line = 0; line < 3; line++) stroke(ctx, '#7f8fae', 0.5, [[-4.8, -2.2 + line * 1.2], [-1.2, -1.2 + line * 1.2]]);
}

/** Brune au carré court et à frange, béret et lunettes rondes : on ne la confond pas avec l'héroïne. */
function drawWriter(ctx: Context, stride: number, bare = false): void {
  const skin = '#ecc3a8';
  const shade = '#c39279';
  const hair = '#5a3423';
  const cardigan = '#3f7a63';
  const cardiganDark = '#2b5747';
  const skirt = '#8a6a9e';
  const sway = Math.sin(stride) * 1.2;
  stroke(ctx, cardiganDark, 3.4, [[2.4, -31.6], [4.6, -26], [-3, -24]]);
  legs(ctx, stride, '#2b2438', '#3a3049', '#6b3f2c', 3);
  shape(ctx, skirt, [[-3.8, -21], [3.6, -21], [6.4 + sway, -8.4], [-6.6 + sway, -8.4]]);
  for (const x of [-1.8, 1.6]) stroke(ctx, '#6b4f80', 0.7, [[x * 0.6, -20], [x * 1.7 + sway, -8.6]]);
  shape(ctx, PAPER, [[-3.6, -34], [1, -34.2], [0.6, -20.6], [-3.8, -20.6]]);
  shape(ctx, cardigan, [[-1.6, -34.2], [3.6, -34.2], [4.8, -30], [4.6, -18.4], [-1, -18.4], [-1.8, -27]]);
  for (const y of [-27, -23.6, -20.4]) disc(ctx, PAPER, -0.5, y, 0.45);
  // Le carré, sous la mâchoire et dans la nuque
  shape(ctx, '#3d2218', [[0, -47], [4, -46], [5.4, -41], [4.8, -36.4], [0.6, -36.8]]);
  head(ctx, skin, shade);
  shape(ctx, hair, [[-4.2, -44.4], [-4, -47.4], [-0.6, -49], [3.4, -47.6], [5.4, -42.6], [5, -36.4], [1, -36.8], [1.4, -40.6], [0.4, -44.2]]);
  stroke(ctx, '#8a5638', 0.7, [[2, -46.6], [3.8, -42.4], [3.4, -38]]);
  shape(ctx, '#6d4a86', [[-5.2, -46.6], [-3.6, -50.2], [1.4, -52], [6, -49.8], [5.8, -46.8], [1, -47.6]]);
  stroke(ctx, '#6d4a86', 0.9, [[1.2, -51.6], [1.6, -53.2]]);
  ctx.strokeStyle = '#1b2030';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.arc(-2.9, -42.9, 1.6, 0, Math.PI * 2);
  ctx.stroke();
  stroke(ctx, '#1b2030', 0.5, [[-1.3, -43.1], [1, -43.4]]);
  stroke(ctx, '#b2524c', 0.7, [[-4.2, -40], [-3, -39.6], [-2, -40.3]]);
  // Le carnet ouvert, et la plume qui n'attend que toi
  if (!bare) at(ctx, -8.6, -25, drawNotebook);
  disc(ctx, skin, -4, -23.6, 1.5);
  stroke(ctx, cardigan, 3.4, [[-0.6, -31.8], [-4.4, -28.4], [-9.4, -32.4]]);
  disc(ctx, skin, -10.2, -33, 1.6);
  if (!bare) at(ctx, -9.6 + Math.sin(stride * 2) * 0.8, -39, drawQuill);
}

/** Molaire, centrée sur l'origine. */
export function drawTooth(ctx: Context): void {
  shape(ctx, PAPER, [[-4.4, -3.4], [-2.6, -5.2], [0, -4], [2.6, -5.2], [4.4, -3.4], [4, 1], [2.8, 5.4], [1.2, 1.6], [-1.2, 1.6], [-2.8, 5.4], [-4, 1]]);
  shape(ctx, '#c9d5ea', [[2.6, -5.2], [4.4, -3.4], [4, 1], [2.8, 5.4], [1.8, 2.8], [2.8, -1]]);
}

/** Davier : une pince de dentiste, centrée sur l'origine, les mors en haut. */
export function drawPliers(ctx: Context): void {
  stroke(ctx, '#7d90b3', 1.7, [[-3, 10], [-2.4, 2], [1.2, -3], [2.6, -9]]);
  stroke(ctx, '#c3cde0', 1.7, [[3, 10], [2.4, 2], [-1.2, -3], [-2.6, -9]]);
  disc(ctx, INK, 0, -1, 1);
}

/** Lime géante, centrée sur l'origine. */
export function drawFile(ctx: Context): void {
  box(ctx, '#c3cde0', -1.6, -13, 3.2, 17);
  for (let y = -12; y < 3; y += 2) stroke(ctx, '#7d90b3', 0.6, [[-1.6, y + 1.2], [1.6, y]]);
  box(ctx, RED, -1.8, 4, 3.6, 8);
}

/** Dentiste : blouse, calot, masque baissé et loupe frontale, la pince déjà sortie. */
function drawDentist(ctx: Context, stride: number, bare = false): void {
  const skin = '#8a5a42';
  const shade = '#6b4332';
  const coat = '#dff3f2';
  const coatDark = '#a9d3d3';
  const teal = '#2f9c98';
  // Bras arrière et lime sur l'épaule
  if (!bare) at(ctx, 8.6, -34, (target) => {
    target.rotate(0.35);
    drawFile(target);
  });
  stroke(ctx, coatDark, 3.4, [[2.6, -31.8], [7, -26.4], [6, -24]]);
  disc(ctx, skin, 5.8, -24, 1.6);
  legs(ctx, stride, '#1f7472', teal, PAPER);
  shape(ctx, coat, [[-4.8, -34], [4.2, -34.4], [5.6, -30], [6, -13], [-6, -13], [-5.6, -29]]);
  shape(ctx, coatDark, [[1.8, -34], [4.2, -34.4], [5.6, -30], [6, -13], [2.4, -13]]);
  shape(ctx, teal, [[-4.4, -34], [-1, -34.4], [-3.4, -28.4]]);
  stroke(ctx, coatDark, 0.7, [[-3.4, -28.4], [-3.6, -13.4]]);
  at(ctx, -0.6, -27.4, (target) => {
    target.scale(0.42, 0.42);
    drawTooth(target);
  });
  head(ctx, skin, shade);
  // Masque baissé sous un sourire trop parfait
  shape(ctx, '#8fd6d3', [[-4.8, -38.6], [-0.8, -38.2], [0.4, -35.4], [-3.4, -34.8], [-5, -36.4]]);
  stroke(ctx, '#8fd6d3', 0.6, [[-0.8, -38.2], [2, -42]]);
  shape(ctx, PAPER, [[-5, -40.8], [-1.6, -41.2], [-2.2, -39.2], [-4.4, -39]]);
  stroke(ctx, INK, 0.6, [[-4.2, -44.6], [-2, -45]]);
  // Calot et miroir frontal
  shape(ctx, teal, [[-4.6, -45.6], [-4, -49], [0, -50.6], [3.6, -49.4], [4.8, -45.6], [4, -43.6], [3, -45]]);
  shape(ctx, '#1f7472', [[-4.8, -46.6], [4.7, -46.4], [4.4, -45], [-4.6, -45.2]]);
  disc(ctx, '#c3cde0', -4.6, -47.4, 2.3);
  disc(ctx, PAPER, -5, -47.8, 1.2);
  // La pince tient une dent bien trop grande
  stroke(ctx, coat, 3.4, [[-2.6, -31.8], [-7, -26.4], [-11.6, -28]]);
  if (!bare) {
    const snip = Math.sin(stride) * 0.12;
    ctx.save();
    ctx.translate(-13, -34);
    ctx.rotate(-0.2 + snip);
    drawPliers(ctx);
    ctx.translate(0, -11);
    drawTooth(ctx);
    ctx.restore();
  }
  disc(ctx, skin, -12.2, -28.2, 1.8);
}

export const TALKER_PROPS = ['none', 'book', 'laptop', 'ball', 'scarf'] as const;
export type TalkerProp = (typeof TALKER_PROPS)[number];

/** Le même jeune homme, lancé dans une explication. */
export function drawTalker(ctx: Context, prop: TalkerProp, talking: boolean, raised: boolean): void {
  baldMan(ctx, Math.PI / 2, talking);
  if (prop === 'scarf') {
    // Écharpe de supporter
    for (let i = 0; i < 4; i++) box(ctx, [RED, PAPER, '#2456a8', PAPER][i]!, -4.2 + i * 2.1, -36, 2.1, 3.4);
    for (let i = 0; i < 4; i++) box(ctx, [RED, PAPER, '#2456a8', PAPER][i]!, 0.6, -32.6 + i * 2.8, 3.2, 2.8);
  }
  if (prop === 'laptop') {
    shape(ctx, '#c3ccd8', [[-12, -26], [-3, -25], [-3, -23.8], [-12, -24.8]]);
    shape(ctx, '#9aa6b8', [[-12, -25], [-14.6, -33], [-13.6, -33.2], [-11, -25]]);
  }
  if (prop === 'book') {
    shape(ctx, '#7c2531', [[-12.6, -30], [-8, -28], [-3.4, -30], [-3.4, -24], [-8, -22], [-12.6, -24]]);
    stroke(ctx, PAPER, 0.8, [[-8, -28], [-8, -22.4]]);
  }
  if (prop === 'ball') {
    disc(ctx, PAPER, -11, -29, 4.6);
    disc(ctx, '#1b1f2a', -11, -29, 1.6);
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
      disc(ctx, '#1b1f2a', -11 + Math.cos(angle) * 3.7, -29 + Math.sin(angle) * 3.7, 0.9);
    }
  }
  arm(ctx, '#2a3449', DATE_SKIN, raised ? [-5, -29] : [-3.6, -25.4], raised ? [-9.6, -37] : [-9.4, -25.6]);
}

/** Conseiller emploi : costume, badge, lunettes et dossier sous le bras. */
function drawAdviser(ctx: Context, stride: number, bare = false): void {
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
  if (!bare) shape(ctx, PAPER, [[-9.8, -28.6], [-1.6, -30], [-0.6, -21.6], [-8.8, -20.4]]);
  if (!bare) shape(ctx, '#8a6f56', [[-9.4, -27.4], [-1, -28.6], [0, -20.4], [-8.4, -19.2]]);
  arm(ctx, '#6b7b99', skin, [1.4, -23.4], [-5.4, -22.6]);
}

/** Danseuse de pole dance en brassière et short de sport, sa barre à la main. */
function drawDancer(ctx: Context, stride: number, bare = false): void {
  const skin = '#dcae96';
  const shade = '#b98873';
  const outfit = '#7a4a8c';
  if (!bare) {
    stroke(ctx, '#7d90b3', 1.9, [[-9.6, 0], [-9.6, -56]]);
    stroke(ctx, '#e6eefb', 0.7, [[-10, 0], [-10, -56]]);
  }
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
function drawPhysio(ctx: Context, stride: number, bare = false): void {
  const skin = '#c99a80';
  legs(ctx, stride, '#8ba3c9', '#a9bfe0', '#1f8a8c');
  shape(ctx, PAPER, [[-4.6, -34], [4, -34.4], [5, -30], [5.2, -15], [-5, -15], [-5.2, -28]]);
  shape(ctx, '#bccde8', [[1.8, -34], [4, -34.4], [5, -30], [5.2, -15], [2, -15]]);
  stroke(ctx, '#1f8a8c', 1, [[-3.4, -34], [-2.2, -30], [-2.4, -15.6]]);
  box(ctx, '#1f8a8c', -4.4, -29, 1.4, 0.7);
  head(ctx, skin, '#a37760');
  shape(ctx, '#3a2a28', [[-4.4, -40.8], [-4.2, -38.6], [-2.6, -37.2], [0.6, -37.6], [2.2, -41], [1, -42], [-0.6, -40], [-3, -40.6]]);
  shape(ctx, '#3a2a28', [[-3.6, -45.4], [-2, -48], [2.6, -47.4], [4, -44], [2.4, -41.4], [1.6, -43.6], [-0.4, -45.2]]);
  if (!bare) at(ctx, -5, -23, drawRoller);
  arm(ctx, '#dbe6f8', skin, [1.6, -24.6], [-4, -20.6]);
}

/** Vendeur de meubles en polo jaune et pantalon bleu : lampe à la main, carton plat dans le dos. */
function drawSeller(ctx: Context, stride: number, bare = false): void {
  const skin = '#e0b59d';
  const yellow = '#f5c62f';
  const blue = '#1f55a0';
  if (!bare) at(ctx, 6, -29, drawCarton);
  legs(ctx, stride, '#173f78', blue, PAPER);
  shape(ctx, yellow, [[-4.6, -34], [4, -34.4], [5, -30], [5, -17], [-4.8, -17], [-5.2, -28]]);
  shape(ctx, '#d39f1c', [[1.8, -34], [4, -34.4], [5, -30], [5, -17], [2, -17]]);
  box(ctx, blue, -4.9, -19, 9.9, 2.2);
  shape(ctx, blue, [[-4.4, -34.6], [0, -33.4], [3.8, -35], [3.6, -33], [0, -31.6], [-4.6, -33]]);
  box(ctx, PAPER, -4, -29.6, 3, 1.8);
  head(ctx, skin, '#b98a74');
  shape(ctx, '#c98a45', [[-3.8, -45.2], [-3.2, -48.4], [-0.6, -49.4], [2.8, -48], [4.2, -44.4], [2.8, -41], [1.8, -43.6], [-0.4, -45.4]]);
  stroke(ctx, '#a35f52', 0.6, [[-4.1, -40], [-3, -39.4], [-1.8, -40.2]]);
  // Lampe de chevet, déjà allumée
  if (!bare) at(ctx, -10.4, -31, drawLamp);
  arm(ctx, yellow, skin, [-3.6, -25.4], [-10, -27]);
}

/** Planche centrée sur (x, y), nez vers le haut quand `angle` vaut 0. */
function surfboard(ctx: Context, x: number, y: number, angle: number, color: string, stripe: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ellipse(ctx, color, 0, 0, 5.4, 27);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.4, 27, 0, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, stripe, -6, -13, 12, 4);
  box(ctx, stripe, -6, -7, 12, 1.6);
  box(ctx, fade(INK, 0.14), 2, -28, 5, 56);
  ctx.restore();
  stroke(ctx, fade(INK, 0.35), 0.6, [[0, -26], [0, 26]]);
  shape(ctx, INK, [[3.6, 18], [8, 23], [3, 23]]);
  ctx.restore();
}

/** Planche seule, centrée sur l'origine. */
export function drawBoard(ctx: Context, color: string, stripe: string): void {
  surfboard(ctx, 0, 0, 0, color, stripe);
}

/** Combinaison ouverte ou fermée, commune aux trois surfeurs. */
function wetsuit(ctx: Context, stride: number, suit: string, shade: string, trim: string, skin: string): void {
  legs(ctx, stride, shade, suit, skin, 4.2);
  shape(ctx, suit, [[-4.6, -34], [4, -34.4], [5, -30], [4.2, -17], [-4.2, -17], [-5.2, -28]]);
  shape(ctx, shade, [[1.8, -34], [4, -34.4], [5, -30], [4.2, -17], [1.8, -17]]);
  stroke(ctx, trim, 1.1, [[-4.4, -30.4], [-1, -27.6], [-1.4, -18]]);
}

/** Surfeur aux longs cheveux blondis par le sel, planche debout sous le bras. */
function drawLongHairSurfer(ctx: Context, stride: number, bare = false): void {
  const skin = '#d6a07c';
  if (!bare) surfboard(ctx, 5.4, -29, 0.07, '#fff6e6', '#f0383c');
  wetsuit(ctx, stride, '#25324a', '#192338', '#5cc4c0', skin);
  head(ctx, skin, '#ab7759');
  shape(ctx, '#d8b27a', [[-3.8, -45], [-2.4, -48.4], [2, -48.6], [4.6, -45], [5.6, -37], [6.4, -31], [3, -32.4], [2, -40], [1.2, -43.6], [-0.8, -45.4]]);
  stroke(ctx, '#b88c58', 0.7, [[1.8, -46.6], [3.8, -41], [4.4, -34]]);
  stroke(ctx, '#a35f52', 0.6, [[-4.1, -40], [-3, -39.4], [-1.8, -40.2]]);
  arm(ctx, '#25324a', skin, [4.4, -27], [6.4, -21.4]);
}

/** Surfeuse au chignon, planche à l'horizontale contre la hanche. */
function drawBunSurfer(ctx: Context, stride: number, bare = false): void {
  const skin = '#8f5d43';
  wetsuit(ctx, stride, '#1f8f94', '#176d74', '#ffd9c8', skin);
  head(ctx, skin, '#6f4533');
  shape(ctx, '#241a1f', [[-3.6, -45.4], [-1.6, -48.2], [2.4, -47.8], [4, -44], [2.8, -41], [1.6, -43.6], [-0.6, -45.4]]);
  disc(ctx, '#241a1f', 2.6, -50, 3);
  stroke(ctx, '#ff9d6b', 1, [[0.6, -48.4], [4, -48]]);
  stroke(ctx, '#5a2f2a', 0.6, [[-4.1, -40], [-3, -39.4], [-1.8, -40.2]]);
  if (!bare) surfboard(ctx, 1, -23, 1.5, '#ff9d6b', PAPER);
  arm(ctx, '#1f8f94', skin, [2.4, -26], [-1, -20.4]);
}

/** Surfeur barbu à casquette, planche portée sur la tête. */
function drawCapSurfer(ctx: Context, stride: number, bare = false): void {
  const skin = '#e0b094';
  wetsuit(ctx, stride, '#5a3560', '#432749', '#f7c7c0', skin);
  head(ctx, skin, '#b98a74');
  shape(ctx, '#8a4b2f', [[-4.4, -40.8], [-4.4, -38], [-2.6, -36], [0.8, -36.6], [2.6, -41], [1.2, -42.2], [-0.6, -40], [-3, -40.6]]);
  shape(ctx, RED, [[-3.8, -45], [-3, -48], [2.4, -48.2], [4, -44.6]]);
  shape(ctx, RED_DARK, [[-3.4, -45.6], [-8, -44.4], [-7.6, -43.6], [-2, -44.6]]);
  const sway = Math.sin(stride) * 0.04;
  if (!bare) surfboard(ctx, 0, -52, Math.PI / 2 + sway, '#8fe0d6', '#2b57b8');
  for (const [elbow, hand] of [[[-6, -37], [-5, -48.4]], [[6.4, -37], [5.4, -48.4]]] as const) {
    stroke(ctx, '#5a3560', 3.2, [[0.6, -31.6], elbow, hand]);
    disc(ctx, skin, hand[0], hand[1], 1.6);
  }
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

/** Rouleau de massage, centré sur l'origine, comme les accessoires qui suivent. */
export function drawRoller(ctx: Context): void {
  ctx.rotate(-0.25);
  box(ctx, '#1f8a8c', -7, -2.8, 14, 5.6);
  for (const x of [-5, -2, 1, 4]) box(ctx, '#166a6e', x, -2.8, 1.2, 5.6);
  disc(ctx, '#0f4d52', -7, 0, 2.8);
}

export function drawCarton(ctx: Context): void {
  shape(ctx, '#a57f58', [[-2, -16], [4.6, -14.4], [2.4, 16], [-4.2, 14.6]]);
  shape(ctx, '#c79f72', [[-2, -16], [3, -14.8], [0.8, 15.6], [-4.2, 14.6]]);
  stroke(ctx, '#7d5d3f', 0.8, [[-2.6, -7], [3.8, -5.6]]);
}

export function drawLamp(ctx: Context): void {
  disc(ctx, fade('#ffe9a8', 0.35), 0, -2, 7.5);
  stroke(ctx, '#7d90b3', 1, [[0, -2], [0, 8]]);
  box(ctx, '#7d90b3', -2.4, 7.4, 4.8, 1.3);
  shape(ctx, PAPER, [[-1.8, -7], [1.8, -7], [3.8, -1], [-3.8, -1]]);
}

export function drawChair(ctx: Context): void {
  for (const line of [[[-3.6, -10], [3.4, 13]], [[2.4, -10], [-2.6, 13]]] as const) stroke(ctx, '#8d95a6', 1.5, line);
  shape(ctx, '#5d6474', [[-4.6, -13], [3, -13], [3.8, -6], [-3.6, -6]]);
  shape(ctx, '#5d6474', [[-3.6, 1.6], [4.4, 0.4], [4.4, 2.6], [-3.6, 3.8]]);
}

/** Prof de batterie : crâne luisant, t-shirt noir moulant, poing qui coupe l'orchestre et chaise prête à voler. */
function drawConductor(ctx: Context, stride: number, bare = false): void {
  const skin = '#e6b596';
  const shade = '#c08a70';
  const black = '#15171f';
  // Chaise pliante, tenue derrière lui
  if (!bare) at(ctx, 10.6, -21, drawChair);
  legs(ctx, stride, '#1b1d27', '#272a37', '#0b0c11');
  shape(ctx, black, [[-5.4, -34.4], [4.6, -34.8], [6.4, -30.6], [4.4, -18], [-4, -18], [-6.4, -29]]);
  shape(ctx, '#2c303e', [[-5, -33], [-1.6, -33.4], [-2, -28], [-5.8, -28.6]]);
  box(ctx, '#3b3f4d', -4.2, -19.4, 8.8, 1.8);
  // Bras arrière, crispé sur la chaise
  stroke(ctx, black, 4.2, [[4, -32], [6.8, -28.6]]);
  stroke(ctx, shade, 3, [[6.8, -28.6], [9.4, -23.4]]);
  // Cou et mâchoire serrée
  shape(ctx, shade, [[-2, -39], [2.8, -40.6], [3.2, -33.6], [-2.4, -33.6]]);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.bezierCurveTo(-4.6, -48.2, -2, -50, 0.6, -49.9);
  ctx.bezierCurveTo(3.8, -49.6, 4.7, -46.8, 4, -43.6);
  ctx.lineTo(3.2, -40);
  ctx.lineTo(0.8, -37.8);
  ctx.lineTo(-3.4, -37.2);
  ctx.lineTo(-4.5, -38.4);
  ctx.lineTo(-4.2, -40.6);
  ctx.lineTo(-5.6, -41.2);
  ctx.lineTo(-4.4, -43.2);
  ctx.closePath();
  ctx.fill();
  shape(ctx, '#f7d3ba', [[-2.8, -47.4], [-1, -49], [1.2, -48.8], [-0.8, -47.5]]);
  // Couronne de cheveux gris, rides, sourcils froncés
  shape(ctx, '#8f8a90', [[1.8, -45.6], [4.2, -46], [4, -42], [2.8, -41.2]]);
  shape(ctx, shade, [[0.8, -44], [2.2, -44.2], [2.2, -42], [1.2, -41.6]]);
  for (const y of [-46.4, -45.6]) stroke(ctx, shade, 0.4, [[-3.8, y], [-1.6, y - 0.2]]);
  stroke(ctx, shade, 0.5, [[-1.8, -41.2], [-1.4, -38.8]]);
  shape(ctx, PAPER, [[-3.9, -43.4], [-2.2, -43.6], [-2.2, -42.8], [-3.6, -42.6]]);
  disc(ctx, INK, -3.3, -43.1, 0.5);
  stroke(ctx, '#5c5558', 0.8, [[-4.5, -43.6], [-1.6, -45]]);
  shape(ctx, '#6e2f2c', [[-4.4, -39.8], [-2, -40], [-2.2, -38.8], [-4.3, -38.7]]);
  box(ctx, PAPER, -4.2, -39.8, 1.9, 0.5);
  // Le poing levé : stop
  const beat = Math.sin(stride * 2) * 1.6;
  stroke(ctx, black, 4.4, [[-3.6, -32], [-7.4, -30]]);
  stroke(ctx, skin, 3.2, [[-7.4, -30], [-10.4, -40 + beat]]);
  shape(ctx, skin, [[-13, -41.6 + beat], [-12.4, -45 + beat], [-8.8, -45.2 + beat], [-8, -41.6 + beat], [-9.6, -39.6 + beat]]);
  for (const x of [-11.6, -10.4, -9.2]) stroke(ctx, shade, 0.5, [[x, -44.8 + beat], [x, -42.6 + beat]]);
}

export function drawTray(ctx: Context): void {
  ellipse(ctx, '#7d90b3', 0, 0.7, 9.4, 1.5);
  ellipse(ctx, '#e6eefb', 0, 0, 9.4, 1.3);
}

/** Tasse et soucoupe, posées sur l'origine. */
export function drawCup(ctx: Context): void {
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(2.6, -2.9, 1.3, 0, Math.PI * 2);
  ctx.stroke();
  shape(ctx, PAPER, [[-2.6, -5], [2.6, -5], [1.7, -0.7], [-1.7, -0.7]]);
  box(ctx, '#6b3f2c', -2.2, -5, 4.4, 1);
  ellipse(ctx, '#a9bddf', 0, -0.4, 3.8, 0.7);
}

/** Serveur de café : gilet, long tablier, plateau en équilibre, une main sur le cœur et le regard humide. */
export function drawBriefcase(ctx: Context): void {
  ctx.strokeStyle = '#3a1f1a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-2, -1.6, 4, 2.6);
  box(ctx, '#6b3a2a', -6.4, 1, 12.8, 9);
  box(ctx, '#87503a', -6.4, 1, 12.8, 1.4);
  box(ctx, '#3a1f1a', -6.4, 4.6, 12.8, 0.8);
  for (const x of [-3.4, 2.2]) box(ctx, '#c3cde0', x, 3.8, 1.4, 2.2);
}

export function drawBanknote(ctx: Context): void {
  box(ctx, '#7fc49a', -3.6, -1.9, 7.2, 3.8);
  box(ctx, '#4f9470', -2.8, -1.2, 5.6, 2.4);
  disc(ctx, '#c9ecd6', 0, 0, 1);
}

/** Avis de prélèvement, long de cinq comptes. */
export function drawTaxNotice(ctx: Context): void {
  box(ctx, PAPER, -4.4, -6.4, 8.8, 12.8);
  box(ctx, RED, -3.2, -5, 6.4, 1.8);
  for (let i = 0; i < 5; i++) {
    box(ctx, '#7d8ba3', -3.2, -1.8 + i * 1.5, 3.4, 0.6);
    box(ctx, RED, 1.4, -1.8 + i * 1.5, 1.8, 0.6);
  }
}

/** Banquier : costume rayé, raie impeccable, et le sourire de celui qui prélève. */
function drawBanker(ctx: Context, stride: number, bare = false): void {
  const skin = '#efc3a6';
  const shade = '#c99478';
  const suit = '#34405f';
  const suitDark = '#252e48';
  const hair = '#8d93a3';
  // Bras arrière et mallette d'où dépassent des billets
  stroke(ctx, suitDark, 3.6, [[2.6, -32], [7, -26], [8.4, -20]]);
  disc(ctx, skin, 8.6, -18.8, 1.6);
  if (!bare) at(ctx, 9, -17 + Math.sin(stride) * 0.6, (target) => {
    for (const [x, angle] of [[-3, -0.5], [2.6, 0.4]] as const) {
      target.save();
      target.translate(x, 0.6);
      target.rotate(angle);
      drawBanknote(target);
      target.restore();
    }
    drawBriefcase(target);
  });
  legs(ctx, stride, suitDark, suit, '#0b0c11');
  shape(ctx, suit, [[-5, -34.4], [4.4, -34.6], [6, -30], [5.6, -16], [-6, -16], [-6.4, -28]]);
  for (const x of [-1, 1.4, 3.8]) stroke(ctx, fade('#c3cde0', 0.4), 0.4, [[x, -33], [x + 0.4, -17]]);
  shape(ctx, PAPER, [[-4.8, -34.4], [-0.4, -34.8], [-3.6, -25.4], [-5.8, -29]]);
  shape(ctx, RED, [[-3.6, -34], [-2, -34], [-2.8, -31.6], [-2.4, -26.6], [-3.9, -25], [-4.8, -27.4]]);
  shape(ctx, suitDark, [[-0.4, -34.8], [1.8, -34.4], [-2.6, -23], [-3.6, -25.4]]);
  disc(ctx, '#c3cde0', -2.6, -20.4, 0.6);
  shape(ctx, PAPER, [[1.8, -30.6], [4, -31.4], [4.2, -29.4], [2, -29]]);
  head(ctx, skin, shade);
  // Cheveux plaqués, raie tirée à la règle, fines lunettes
  shape(ctx, hair, [[-4.4, -45], [-4.2, -48.2], [-0.8, -49.8], [3, -48.8], [4.8, -45.4], [4.2, -40], [2.6, -40.6], [2.4, -44.4], [0, -46.4]]);
  stroke(ctx, '#c9cfdc', 0.6, [[-3.4, -47.8], [0.4, -48.4], [3.6, -45.8]]);
  ctx.strokeStyle = '#1b2030';
  ctx.lineWidth = 0.6;
  ctx.strokeRect(-4.4, -44.2, 2.8, 2.2);
  stroke(ctx, '#1b2030', 0.6, [[-1.6, -43.4], [2.4, -43.8]]);
  stroke(ctx, '#8f3f3a', 0.8, [[-4.4, -39.8], [-2.8, -39.2], [-1.6, -40]]);
  // Il tend l'avis
  stroke(ctx, suitDark, 4, [[-2.4, -32], [-8, -26], [-12.6, -29]]);
  stroke(ctx, suit, 3.2, [[-2.4, -32], [-8, -26], [-12.6, -29]]);
  disc(ctx, skin, -13.4, -29.6, 1.7);
  if (!bare) at(ctx, -17, -32 + Math.sin(stride) * 0.5, drawTaxNotice);
}

function drawWaiter(ctx: Context, stride: number, bare = false): void {
  const skin = '#e2ab8a';
  const shade = '#b97f66';
  const hair = '#3a2620';
  const vest = '#1b2030';
  // Bras arrière, manche blanche
  stroke(ctx, '#c9d5ea', 3.4, [[2.6, -32], [6.6, -28], [4.4, -23.6]]);
  legs(ctx, stride, '#151925', '#202637', '#0b0c11');
  shape(ctx, vest, [[-4.8, -34], [4.2, -34.4], [5.4, -30], [4.6, -18], [-4.6, -18], [-5.6, -29]]);
  shape(ctx, PAPER, [[-4.6, -34], [-0.6, -34.4], [-3.4, -25.6], [-5.4, -29]]);
  for (const y of [-24.4, -22]) disc(ctx, '#c9a28c', -3.4, y, 0.5);
  // Tablier jusqu'aux mollets
  const sway = Math.sin(stride) * 1.2;
  shape(ctx, PAPER, [[-5, -21], [3.6, -21], [4.4 + sway, -6.4], [-6.4 + sway, -6.4]]);
  shape(ctx, '#c9d5ea', [[1, -21], [3.6, -21], [4.4 + sway, -6.4], [1.4 + sway, -6.4]]);
  box(ctx, vest, -5, -21.6, 8.8, 1.3);
  // Carnet de commandes, resté vide
  box(ctx, RED, -4.2, -17.4, 3.2, 4.4);
  head(ctx, skin, shade);
  shape(ctx, RED, [[-4.4, -35.4], [-2, -34.2], [0.2, -35.6], [0.2, -32.6], [-2, -33.8], [-4.4, -32.8]]);
  // Cheveux gominés, moustache tombante, sourcil implorant et une larme
  shape(ctx, hair, [[-4.2, -44.6], [-4.4, -47.6], [-1.4, -49.2], [2.4, -48.4], [4.4, -45.4], [3.8, -40], [2.4, -41], [2.2, -44], [-1, -46]]);
  stroke(ctx, '#7a5548', 0.6, [[-3.4, -47.4], [0.6, -47.6], [3, -45.4]]);
  stroke(ctx, hair, 1.2, [[-4.6, -40.6], [-2.8, -40.9], [-1.8, -39.4]]);
  stroke(ctx, hair, 0.7, [[-4.2, -44], [-2, -45.2]]);
  disc(ctx, '#8fd0f0', -3.2, -41.9, 0.6);
  // Main sur le cœur
  stroke(ctx, PAPER, 3.4, [[1.4, -31.6], [3.2, -26.6], [-1.6, -28.6]]);
  disc(ctx, skin, -2.4, -28.8, 1.7);
  // Plateau à bout de bras
  stroke(ctx, '#c9d5ea', 3.2, [[-3.4, -32], [-9.4, -26.6], [-14.6, -30.6]]);
  disc(ctx, skin, -15.4, -31.6, 1.7);
  if (bare) return;
  const tilt = Math.sin(stride) * 0.5;
  at(ctx, -16, -34 + tilt, drawTray);
  for (const x of [-20.4, -12.2]) {
    at(ctx, x, -34 + tilt, drawCup);
    stroke(ctx, fade(PAPER, 0.7), 0.7, [[x, -41], [x + Math.sin(stride + x) * 1.2, -43.4], [x, -46]]);
  }
}

export type PersonKind = PasserbyKind | 'rapper';

/** Dessins des personnages, tournés vers la gauche, pieds à l'origine. `bare` : les mains vides. */
export const PEOPLE: Record<PersonKind, (ctx: Context, stride: number, bare?: boolean) => void> = {
  date: drawDate,
  'date-on-stilts': drawDateOnStilts,
  adviser: drawAdviser,
  dancer: drawDancer,
  physio: drawPhysio,
  seller: drawSeller,
  conductor: drawConductor,
  banker: drawBanker,
  walker: drawWalker,
  dentist: drawDentist,
  listener: drawListener,
  writer: drawWriter,
  waiter: drawWaiter,
  'surfer-long-hair': drawLongHairSurfer,
  'surfer-bun': drawBunSurfer,
  'surfer-cap': drawCapSurfer,
  rapper: drawRapper,
};
