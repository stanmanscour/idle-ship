import { ellipse, fade, shape, stroke, type Context } from './paint';

const OUTLINE = '#4a2a1c';
const SHELL = '#c08457';
const SHELL_LIGHT = '#e0ad80';
/** Couleur du malaise, des cacahuètes à l'héroïne. */
export const POISON = '#7fd06a';

function peanut(ctx: Context, x: number, y: number, angle: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  for (const [color, grow] of [[OUTLINE, 1.2], [SHELL, 0]] as const) {
    ellipse(ctx, color, -4, 0, 5 + grow, 4.4 + grow);
    ellipse(ctx, color, 4.4, 0, 4.6 + grow, 4 + grow);
    shape(ctx, color, [[-3, -3.2 - grow], [4, -3 - grow], [4, 3 + grow], [-3, 3.2 + grow]]);
  }
  ellipse(ctx, SHELL_LIGHT, -4.6, -1.6, 2.8, 1.4);
  ellipse(ctx, SHELL_LIGHT, 4, -1.6, 2.4, 1.2);
  for (const dx of [-6, -2.4, 2.6, 6.2]) stroke(ctx, fade(OUTLINE, 0.55), 0.7, [[dx, -1], [dx + 0.5, 2.4]]);
  ctx.restore();
}

/** Petit tas de cacahuètes qui tressaute au milieu du chemin, l'air de rien. */
export function drawPeanuts(ctx: Context, time: number): void {
  const hop = Math.max(0, Math.sin(time * 5)) * 1.6;
  for (let i = 0; i < 3; i++) {
    const rise = (time * 0.5 + i / 3) % 1;
    const x = (i - 1) * 7;
    stroke(ctx, fade(POISON, 0.75 * Math.sin(rise * Math.PI)), 1.5, [0, 1, 2, 3].map((k) => [x + Math.sin(k * 1.7 + time * 3 + i) * 2, -15 - rise * 11 - k * 3] as const));
  }
  peanut(ctx, -7, -4.6, 0.12, 0.9);
  peanut(ctx, 8, -4.4, -0.22, 0.86);
  peanut(ctx, 0.5, -11 - hop, -0.35 + hop * 0.08, 0.92);
}
