import { disc, ellipse, shape, stroke, type Context, type Point } from '../paint';

export const INK = '#0c1522';
export const STEEL = '#c9d2e6';
export const HORN = '#e6d8c2';
export const PAPER = '#f4f8ff';

export type Curve = readonly [Point, Point, Point, Point];

export function along([a, b, c, d]: Curve, t: number): [number, number] {
  const u = 1 - t;
  const mix = (axis: 0 | 1) => u ** 3 * a[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t ** 3 * d[axis];
  return [mix(0), mix(1)];
}

/** Membre charnu qui suit une courbe en s'affinant. `shift` décale le trait, pour les ombres et reflets. */
export function limb(ctx: Context, color: string, curve: Curve, from: number, to: number, shift: Point = [0, 0]): void {
  for (let i = 0; i <= 40; i++) {
    const [x, y] = along(curve, i / 40);
    disc(ctx, color, x + shift[0], y + shift[1], from + ((to - from) * i) / 40);
  }
}

export interface Features {
  skin: string;
  light: string;
  shade: string;
  brow: string;
  iris: string;
  lips: string;
  /** Hauteur du sourcil tourné vers l'héroïne : positive quand il se lève. */
  arch?: number;
  /** Ouverture de la bouche, de 0 à 1. */
  open?: number;
}

/** Grand visage de trois quarts, tourné vers la gauche, haut de 32 et centré entre les yeux. Les cheveux restent à faire. */
export function visage(ctx: Context, { skin, light, shade, brow, iris, lips, arch = 0, open = 0 }: Features): void {
  ellipse(ctx, shade, 10.5, 1, 2.6, 4, 0.1);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-10.5, -6);
  ctx.bezierCurveTo(-10, -17, 10, -18, 10.6, -5);
  ctx.bezierCurveTo(11, 4, 6, 12, 0, 15.4);
  ctx.quadraticCurveTo(-4.6, 17, -7, 13.4);
  ctx.quadraticCurveTo(-10.6, 7, -10.5, -6);
  ctx.fill();
  shape(ctx, shade, [[10.6, -6], [10.4, 0], [6.6, 9], [0, 15.4], [-3, 16], [3.4, 9.6], [6.4, 2], [7, -7]]);
  shape(ctx, light, [[-9.6, -7], [-6, -12], [1, -12], [-1, -8], [-8.6, -4]]);
  // Yeux
  for (const [x, w] of [[-6.6, 2.4], [2, 2.9]] as const) {
    ellipse(ctx, PAPER, x, 0, w, 1.75);
    disc(ctx, iris, x - 0.7, 0, 1.45);
    disc(ctx, INK, x - 0.8, 0, 0.75);
    stroke(ctx, INK, 0.8, [[x - w, -0.6], [x - w * 0.2, -1.9], [x + w, -0.4]]);
  }
  stroke(ctx, brow, 1.5, [[-9.4, -4.4 - arch], [-7, -5.8 - arch], [-4.2, -4.8 - arch * 0.6]]);
  stroke(ctx, brow, 1.5, [[-0.6, -4.8], [2.4, -5.8], [5.4, -4.4]]);
  // Nez et bouche
  shape(ctx, light, [[-3.6, -1], [-6.4, 5.4], [-3.4, 5.8]]);
  stroke(ctx, shade, 0.9, [[-6.4, 5.4], [-4.6, 6.4], [-2.6, 5.6]]);
  if (open > 0.05) ellipse(ctx, '#5c2028', -3.6, 10, 3, 0.8 + open * 1.9);
  stroke(ctx, lips, 1.3, [[-7, 9.6], [-4.4, 9 - open], [-0.4, 9.2]]);
}
