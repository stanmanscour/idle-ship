import { disc, fade, hash, shape, stroke, type Context } from '../paint';

export interface Animal {
  x: number;
  y: number;
  size: number;
  /** Fixe la robe et le rythme de cet animal. */
  seed: number;
}

const INK = '#2a1c1a';
const HORN = '#efe6d3';
const COATS = [
  { base: '#7c3b26', shade: '#5b281b', light: '#9a5236' },
  { base: '#8f5a37', shade: '#6b4028', light: '#b07a4e' },
  { base: '#4a2c26', shade: '#331d1b', light: '#69443a' },
] as const;

function ellipse(ctx: Context, color: string, x: number, y: number, rx: number, ry: number, angle = 0): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

/** Inyambo, la vache rwandaise aux cornes immenses. */
export function drawLongHornCow(ctx: Context, { x, y, size, seed }: Animal, time: number): void {
  const coat = COATS[Math.floor(hash(seed) * COATS.length)]!;
  const grazing = Math.max(0, Math.sin(time * 0.35 + seed)) ** 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(hash(seed + 3) > 0.5 ? size : -size, size);
  ellipse(ctx, fade(INK, 0.2), 0, 0, 25, 2.4);
  for (const [lx, color] of [[-11, coat.shade], [15, coat.shade], [-15, coat.base], [11, coat.base]] as const) {
    shape(ctx, color, [[lx - 2.6, -18], [lx + 2.8, -18], [lx + 1.5, -8], [lx + 1.7, 0], [lx - 1.7, 0], [lx - 1.3, -8]]);
    shape(ctx, INK, [[lx - 1.8, -2], [lx + 1.8, -2], [lx + 2, 0], [lx - 2, 0]]);
  }
  stroke(ctx, coat.shade, 1.5, [[20, -30], [23, -22], [22 + Math.sin(time * 3 + seed) * 2, -11]]);
  disc(ctx, INK, 22 + Math.sin(time * 3 + seed) * 2, -9.6, 1.8);
  shape(ctx, coat.base, [[-19, -31], [-13, -35], [-6, -31.6], [12, -32], [20, -31], [21, -23], [17, -15.6], [2, -13.6], [-13, -15], [-20, -22]]);
  shape(ctx, coat.shade, [[-13, -15], [-6, -18], [10, -18], [18, -20], [17, -15.6], [2, -13.6]]);
  shape(ctx, coat.light, [[-13, -34], [-6, -31.4], [12, -31.8], [19, -30.6], [8, -28.6], [-10, -30]]);

  ctx.translate(-17, -28);
  ctx.rotate(-grazing * 0.95);
  shape(ctx, coat.base, [[3, -5], [-9, -10], [-13, -4], [-4, 6], [3, 8]]);
  shape(ctx, coat.shade, [[-4, 6], [-6, 1], [3, 3], [3, 8]]);
  ctx.translate(-10, -7);
  ctx.rotate(grazing * 0.3);
  for (const [side, width] of [[1, 2.4], [-1, 2.8]] as const) {
    ctx.strokeStyle = side > 0 ? '#cbbfa6' : HORN;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(1, -4);
    ctx.bezierCurveTo(1 + side * 11, -8, 2 + side * 13, -21, 1 + side * 6, -31);
    ctx.stroke();
  }
  shape(ctx, coat.shade, [[2, -3], [7, -4.6], [6, -1]]);
  shape(ctx, coat.base, [[3, -5], [-2, -5], [-8, 3.6], [-7, 6.6], [-3, 6], [3, 1]]);
  shape(ctx, coat.light, [[-1, -4.4], [-3, -3.6], [-8, 3.6], [-6, 4]]);
  shape(ctx, INK, [[-8, 3.6], [-7, 6.6], [-4.4, 6.2], [-5.4, 3.2]]);
  disc(ctx, INK, -1.6, -1.4, 0.8);
  ctx.restore();
}

/** Grue couronnée, qui déploie parfois ses ailes pour danser. */
export function drawCrownedCrane(ctx: Context, { x, y, size, seed }: Animal, time: number): void {
  const dance = Math.max(0, Math.sin(time * 0.6 + seed * 2)) ** 3;
  const bob = Math.abs(Math.sin(time * 5 + seed)) * dance * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(hash(seed) > 0.5 ? size : -size, size);
  ellipse(ctx, fade(INK, 0.2), 0, 0, 9, 1.6);
  ctx.translate(0, -bob);
  stroke(ctx, '#3b3a44', 1.2, [[-1, -15], [-2, -8], [-1, bob]]);
  stroke(ctx, '#3b3a44', 1.2, [[2.4, -15], [3 + dance * 3, -9], [2 + dance * 2, bob]]);
  shape(ctx, '#7b4436', [[4, -22], [16, -16], [12, -12], [3, -14]]);
  ellipse(ctx, '#8d95a3', 2, -19, 9, 5.4, 0.3);
  if (dance > 0.15) {
    const lift = dance * 17;
    shape(ctx, '#f4efe4', [[-3, -22], [2, -26 - lift], [15, -24 - lift], [11, -17]]);
    shape(ctx, '#7b4436', [[8, -25 - lift], [17, -23 - lift], [11, -17], [6, -18]]);
  } else {
    shape(ctx, '#f4efe4', [[-3, -22], [6, -22.6], [12, -16], [3, -15]]);
  }
  ctx.strokeStyle = '#a3abb8';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-5, -20);
  ctx.bezierCurveTo(-10, -26, -4, -31, -7, -37);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI / 2 + 0.25 + (i - 3) * 0.24;
    stroke(ctx, '#dfa95c', 0.7, [[-6, -39], [-6 + Math.cos(angle) * 7, -39 + Math.sin(angle) * 7]]);
  }
  disc(ctx, INK, -7, -38, 2.7);
  ellipse(ctx, '#f4efe4', -6.2, -37.6, 1.5, 1.2);
  disc(ctx, '#d8413c', -6.6, -34.9, 1.2);
  shape(ctx, '#4d4a52', [[-9, -39], [-14, -37.2], [-9, -36.8]]);
  ctx.restore();
}
