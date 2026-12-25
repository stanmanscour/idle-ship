import type { UniverseId } from '../game/universes';
import { MAGIC_BOX } from '../game/world';
import { box, disc, hash, halo, shape, stroke, type Context } from './paint';

/** Ce qui est gravé sur la boîte annonce l'univers où elle mène. */
const SYMBOLS: Record<UniverseId, (ctx: Context) => void> = {
  hiver(ctx) {
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      stroke(ctx, '#ffffff', 1.5, [[-x * 7, -y * 7], [x * 7, y * 7]]);
      for (const side of [-1, 1]) {
        for (const turn of [-0.7, 0.7]) {
          stroke(ctx, '#ffffff', 1.1, [[x * 4 * side, y * 4 * side], [x * 4 * side + Math.cos(angle + turn) * 2.6 * side, y * 4 * side + Math.sin(angle + turn) * 2.6 * side]]);
        }
      }
    }
  },
  cochonat(ctx) {
    ctx.fillStyle = '#ffb3c1';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const x of [-2.9, 2.9]) {
      ctx.fillStyle = '#a8455f';
      ctx.beginPath();
      ctx.ellipse(x, 0, 1.5, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'pays-du-cafe'(ctx) {
    ctx.save();
    ctx.rotate(0.5);
    ctx.fillStyle = '#b87350';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38298a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0.5, -7.6);
    ctx.bezierCurveTo(3.6, -2.6, -3, 2.6, 0.2, 7.6);
    ctx.stroke();
    ctx.restore();
  },
};

/** Boîte magique flottante, centrée sur l'origine. */
export function drawMagicBox(ctx: Context, destination: UniverseId, time: number): void {
  const half = MAGIC_BOX.size / 2;
  ctx.translate(0, Math.sin(time * 2.4) * 2);
  halo(ctx, '#b9a8ff', 0, 0, 44 + Math.sin(time * 4) * 5, 0.6);
  for (let i = 0; i < 7; i++) {
    const age = (time * 0.5 + hash(i)) % 1;
    disc(ctx, '#ffffff', (hash(i + 9) - 0.5) * 38, 16 - age * 42, 1.3 * (1 - age));
  }
  box(ctx, '#17113a', -half, -half, half * 2, half * 2);
  box(ctx, '#4b3aa8', -half + 1.6, -half + 1.6, half * 2 - 3.2, half * 2 - 3.2);
  shape(ctx, '#6d5bd0', [[-half + 1.6, -half + 1.6], [half - 1.6, -half + 1.6], [half - 5, -half + 5], [-half + 5, -half + 5], [-half + 5, half - 5], [-half + 1.6, half - 1.6]]);
  box(ctx, '#38298a', -half + 5, -half + 5, half * 2 - 10, half * 2 - 10);
  for (const x of [-1, 1]) for (const y of [-1, 1]) disc(ctx, '#d9d0ff', x * (half - 3.3), y * (half - 3.3), 1.1);
  SYMBOLS[destination](ctx);
}
