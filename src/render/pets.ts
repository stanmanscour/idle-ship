import { disc, RED, shape, stroke, type Context, type Point } from './paint';

const INK = '#0c1522';

/** Chat roux au trot, tourné vers la droite, pattes à l'origine. */
export function drawCat(ctx: Context, stride: number, time: number): void {
  const fur = '#d08a55';
  const dark = '#a8623a';
  const paw = (x: number, phase: number, color: string) => {
    const swing = Math.cos(stride + phase) * 3.4;
    stroke(ctx, color, 1.9, [[x, -6], [x + swing, -0.9 - Math.max(0, -Math.sin(stride + phase)) * 1.8]]);
  };
  paw(-5, 2.6, dark);
  paw(5, 0.8, dark);
  const sway = Math.sin(time * 4) * 2;
  ctx.strokeStyle = fur;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6.5, -8.6);
  ctx.bezierCurveTo(-12, -9, -10, -16, -13 + sway, -18.6);
  ctx.stroke();
  shape(ctx, fur, [[-8, -9.4], [-5, -11.2], [3, -10.6], [7, -12], [8, -7.4], [5, -4.8], [-5, -4.8], [-8, -6.4]]);
  for (const x of [-4, -1, 2]) stroke(ctx, dark, 0.9, [[x, -10.8], [x + 0.6, -8]]);
  paw(-6, 0, fur);
  paw(6, 3.4, fur);
  shape(ctx, fur, [[5, -14], [5.4, -18.6], [8, -16], [10, -16], [12.2, -18.2], [12.4, -13.6], [13.4, -12], [11.6, -10], [7, -10]]);
  stroke(ctx, RED, 1.3, [[6, -10.6], [8.6, -9.4]]);
  disc(ctx, INK, 10.6, -13.6, 0.7);
  disc(ctx, '#f0dcc6', 12, -11.6, 1);
}

/** Le même chat assis sur une épaule, agrippé, la queue au vent. L'origine est sous ses pattes. */
export function drawPerchedCat(ctx: Context, time: number): void {
  const fur = '#d08a55';
  const dark = '#a8623a';
  const flutter = Math.sin(time * 11) * 1.4;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, -1.4);
  ctx.bezierCurveTo(-8, 0, -11, -6 + flutter * 0.5, -17, -4 + flutter);
  ctx.stroke();
  shape(ctx, fur, [[-4.6, -0.4], [-5, -4], [-2.6, -8.4], [2.6, -9.4], [4, -5], [4.4, 0.4], [-2, 0.8]]);
  for (const y of [-6.6, -4.2, -1.8]) stroke(ctx, dark, 0.8, [[-4.2 - y * 0.12, y], [-1.6, y + 0.5]]);
  stroke(ctx, dark, 1.7, [[1, -4.6], [2.2, 1.6]]);
  stroke(ctx, fur, 1.8, [[3, -5], [4.6, 1.8]]);
  // Oreilles couchées par la vitesse
  shape(ctx, fur, [[-1.6, -10], [-3.2, -15.2], [1, -13.8], [3, -14], [3.4, -16.4], [5.4, -12.8], [6.6, -10.8], [5, -8.4], [0.4, -7.8]]);
  stroke(ctx, RED, 1.3, [[-0.8, -8], [3.4, -7.6]]);
  disc(ctx, INK, 3.6, -11.6, 0.7);
  disc(ctx, '#f0dcc6', 5.2, -9.9, 1);
}

/** Singe qui galope sur ses mains, tourné vers la droite, une écharpe rouge au cou. */
export function drawMonkey(ctx: Context, stride: number, time: number): void {
  const fur = '#7a513b';
  const dark = '#563727';
  const face = '#d9ab8a';
  const limb = (from: Point, x: number, phase: number, color: string) => {
    const swing = Math.cos(stride + phase) * 4;
    const y = -1 - Math.max(0, -Math.sin(stride + phase)) * 2.4;
    stroke(ctx, color, 2.4, [from, [(from[0] + x + swing) / 2 + 1.4, (from[1] + y) / 2], [x + swing, y]]);
  };
  limb([-4, -9], -5, 2.4, dark);
  limb([4, -14], 6, 0.9, dark);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.bezierCurveTo(-15, -8, -16, -19, -10 + Math.sin(time * 3), -21);
  ctx.stroke();
  shape(ctx, fur, [[-7.4, -9], [-5, -13.6], [2, -17.6], [7, -17], [7, -12], [1, -7.6], [-5, -6]]);
  limb([-5, -9], -6, 0, fur);
  limb([5, -14], 7, 3.5, fur);
  stroke(ctx, RED, 2, [[3.6, -17.6], [8, -15.6]]);
  disc(ctx, face, 4.4, -21.4, 1.9);
  disc(ctx, fur, 8, -21, 4.7);
  shape(ctx, face, [[8.4, -24], [11.8, -23.4], [14, -19.6], [12.4, -17.4], [8.8, -17.6], [7.8, -20.6]]);
  disc(ctx, INK, 10.8, -21.8, 0.75);
  stroke(ctx, dark, 0.6, [[10.6, -18.8], [13, -19]]);
  shape(ctx, fur, [[6, -25], [7.4, -28.4], [8.6, -25.8], [10.6, -27.4], [10.4, -24.6]]);
}
