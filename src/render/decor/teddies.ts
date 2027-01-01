import { disc, ellipse, fade, hash, heart, shape, stroke, type Context } from '../paint';

const INK = '#5a2f55';

export interface Teddy {
  x: number;
  y: number;
  size: number;
  fur: string;
  light: string;
  /** Ce qu'il fait de ses bras. */
  mood: 'wave' | 'hug' | 'offer';
  /** Tourné vers la gauche (-1) ou la droite (1). */
  side?: -1 | 1;
}

/** Peluche au ventre orné d'un cœur, beaucoup trop contente de voir passer quelqu'un. */
export function drawTeddy(ctx: Context, { x, y, size, fur, light, mood, side = 1 }: Teddy, time: number): void {
  const beat = time * 3 + hash(x) * 6;
  const hop = Math.abs(Math.sin(beat)) * (mood === 'hug' ? 0.8 : 3);
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, fade(INK, 0.22), 0, 0, 13 * size, 2.4 * size);
  ctx.scale(side * size, size);
  ctx.translate(0, -hop);
  ctx.rotate(mood === 'hug' ? 0.13 : Math.sin(beat) * 0.06);
  for (const dx of [-6, 6]) {
    ellipse(ctx, fur, dx, -5, 5, 5.4);
    ellipse(ctx, light, dx + 0.6, -3.6, 3, 2.8);
  }
  ellipse(ctx, fur, 0, -16, 11, 12);
  ellipse(ctx, light, 0.6, -15, 7.6, 8.6);
  heart(ctx, '#ff5f93', 0.6, -15, 4.2 + Math.sin(beat * 2) * 0.35);
  const arm = (points: readonly (readonly [number, number])[]) => stroke(ctx, fur, 6, points);
  if (mood === 'wave') {
    const swing = Math.sin(beat * 2) * 4;
    arm([[-9, -21], [-16, -15]]);
    arm([[9, -22], [15, -30], [16 + swing, -38]]);
  } else if (mood === 'hug') {
    arm([[-8, -20], [-12, -14]]);
    arm([[8, -21], [17, -20]]);
  } else {
    arm([[-9, -21], [-15, -16]]);
    arm([[8, -21], [18, -26]]);
    heart(ctx, '#ff3f78', 22, -31 - Math.sin(beat) * 1.4, 7);
    heart(ctx, fade('#ffffff', 0.6), 19.6, -33.6 - Math.sin(beat) * 1.4, 1.7);
  }
  for (const dx of [-8.6, 8.6]) {
    disc(ctx, fur, dx, -41, 4.6);
    disc(ctx, light, dx, -40.6, 2.5);
  }
  ellipse(ctx, fur, 0, -33, 11.6, 10.4);
  ellipse(ctx, light, 1.6, -29.6, 5.4, 4);
  ellipse(ctx, INK, 1.8, -32, 1.9, 1.3);
  // Yeux plissés de bonheur
  for (const dx of [-4.4, 6.4]) stroke(ctx, INK, 1.3, [[dx - 1.9, -34.6], [dx, -36.6], [dx + 1.9, -34.6]]);
  shape(ctx, '#b83a68', [[-0.8, -29.4], [4.4, -29.4], [3, -26.8], [0.6, -26.8]]);
  for (const dx of [-7, 8.6]) ellipse(ctx, fade('#ff6f9d', 0.6), dx, -31, 2.3, 1.5);
  ctx.restore();
}
