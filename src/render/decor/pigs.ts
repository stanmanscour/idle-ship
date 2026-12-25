import { disc, ellipse, fade, hash, shape, stroke, type Context } from '../paint';

export interface Coat {
  base: string;
  shade: string;
  light: string;
  /** Couleur des yeux et des narines. */
  ink: string;
}

export interface Pig {
  x: number;
  y: number;
  size: number;
  /** Fixe l'allure et le rythme de ce cochon. */
  seed: number;
}

/** Un cochon sursaute dès que l'héroïne le dépasse, le temps de cette distance. */
const SCARE = 34;

/** Dessine un cochon qui flâne, broute ou bondit de joie autour de sa place. `heroX` : où passe l'héroïne. */
export function drawPig(ctx: Context, { x, y, size, seed }: Pig, coat: Coat, time: number, heroX: number): void {
  const passed = (heroX - x + 14) / SCARE;
  const scare = passed > 0 && passed < 1 ? Math.sin(passed * Math.PI) : 0;
  const mood = hash(seed);
  const pace = 0.25 + hash(seed + 1) * 0.3;
  const stroll = Math.sin(time * pace + seed);
  const facesLeft = scare > 0 || Math.cos(time * pace + seed) < 0;
  const hopping = mood > 0.7 && Math.sin(time * 0.7 + seed * 3) > 0.45;
  const hop = scare > 0 ? scare * 15 : hopping ? Math.abs(Math.sin(time * 6 + seed)) * 9 : 0;
  const grazing = !scare && !hopping && mood < 0.4 ? 0.5 + Math.sin(time * 0.9 + seed) * 0.5 : 0;
  const stride = time * 5 * pace * 4 + seed;

  ctx.save();
  ctx.translate(x + stroll * 14 * size, y);
  ctx.scale(facesLeft ? size : -size, size);
  ellipse(ctx, fade(coat.ink, 0.18), 0, 0, 19, 2);
  ctx.translate(0, -hop);
  if (scare > 0) {
    // Étiré par la surprise, trois traits au-dessus de la tête
    ctx.scale(1 - scare * 0.12, 1 + scare * 0.16);
    for (const dx of [-7, 0, 7]) stroke(ctx, coat.ink, 1.4, [[-15 + dx, -36], [-15 + dx * 1.5, -42]]);
  }
  for (const [lx, phase, color] of [[-9, 2, coat.shade], [11, 0.6, coat.shade], [-6, 0, coat.base], [14, 3.4, coat.base]] as const) {
    const swing = Math.sin(stride + phase) * 2;
    shape(ctx, color, [[lx - 3, -10], [lx + 3, -10], [lx + 2 + swing, 0], [lx - 2 + swing, 0]]);
    shape(ctx, coat.ink, [[lx - 1.9 + swing, -2], [lx + 1.9 + swing, -2], [lx + 2 + swing, 0], [lx - 2 + swing, 0]]);
  }
  // Queue en tire-bouchon
  ctx.strokeStyle = coat.shade;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(19, -19);
  ctx.bezierCurveTo(25, -26, 28, -15, 23, -17);
  ctx.bezierCurveTo(19, -20, 27, -26, 28 + Math.sin(time * 8 + seed), -22);
  ctx.stroke();
  ellipse(ctx, coat.base, 3, -17, 19, 12);
  ellipse(ctx, coat.shade, 5, -11.5, 15, 6);
  ellipse(ctx, coat.base, 3, -15, 17.6, 9);
  ellipse(ctx, coat.light, 0, -23, 12, 4.4);
  if (hash(seed + 5) > 0.72) for (const [sx, sy, r] of [[8, -20, 4], [14, -14, 2.6], [1, -13, 2.4]] as const) ellipse(ctx, fade(coat.ink, 0.45), sx, sy, r, r * 0.8);

  ctx.translate(-14, -19 + grazing * 9);
  ctx.rotate(-grazing * 0.5);
  shape(ctx, coat.shade, [[2, -8], [8, -14], [9, -5]]);
  ellipse(ctx, coat.base, -1, 0, 9.6, 9);
  ellipse(ctx, coat.light, -3, -4.6, 5, 2.6, -0.3);
  shape(ctx, coat.shade, [[-3, -7], [-1, -14.6], [4.4, -7.4], [0, -4]]);
  ellipse(ctx, coat.shade, -9, 2, 3.6, 4.4);
  ellipse(ctx, coat.light, -10, 2, 2.8, 3.8);
  for (const ny of [0.4, 3.4]) ellipse(ctx, coat.ink, -10.8, ny, 0.8, 0.9);
  disc(ctx, coat.ink, -4.6, -1.6, 1.1);
  stroke(ctx, coat.ink, 0.7, [[-7, 6.4], [-4.4, 7], [-2.6, 5.8]]);
  // Quelques punks dans le troupeau
  if (hash(seed + 8) > 0.74) {
    for (let i = 0; i < 5; i++) shape(ctx, '#f0383c', [[-5 + i * 2.6, -7.6], [-2.6 + i * 3, -16 + Math.abs(i - 2) * 1.4], [-2.6 + i * 2.6, -7.6]]);
    ctx.strokeStyle = '#eef4ff';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(-11.4, 4.6, 1.7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Troupeau réparti au hasard sur une bande de décor, du plus loin au plus proche. */
export function herd(count: number, width: number, seed: number, size: number, ground: (x: number) => number, spread: number): Pig[] {
  return Array.from({ length: count }, (_, i): Pig => {
    const x = 40 + ((i + hash(seed + i) * 0.8) / count) * (width - 80);
    const near = hash(seed + i + 70);
    return { x, y: ground(x) + near * spread, size: size * (0.8 + near * 0.4), seed: seed + i * 13 };
  }).sort((a, b) => a.y - b.y);
}
