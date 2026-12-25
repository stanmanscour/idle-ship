import { box, disc, ellipse, fade, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';

const INK = '#2a2530';
const SKIN = '#d9a27f';

interface Walker {
  coat: string;
  shade: string;
  scarf: string;
  size: number;
  gear?: 'banner' | 'book' | 'hawk' | 'pack' | 'lute' | 'sail';
}

/** Du traceur, en pointe, aux crocs qui tirent les vivres. */
const WALKERS: readonly Walker[] = [
  { coat: '#4a3038', shade: '#33222b', scarf: '#c8432f', size: 1.22 },
  { coat: '#6b4a3c', shade: '#4d352f', scarf: '#e08a5a', size: 1.1, gear: 'banner' },
  { coat: '#3f5a66', shade: '#2d434f', scarf: '#efe3d2', size: 1, gear: 'book' },
  { coat: '#b8583a', shade: '#7f3b34', scarf: '#5fa39a', size: 0.96, gear: 'lute' },
  { coat: '#5c5a48', shade: '#434236', scarf: '#d9b08c', size: 1.02, gear: 'hawk' },
  { coat: '#7a5566', shade: '#573c4c', scarf: '#efe3d2', size: 0.94 },
  { coat: '#4c6a5c', shade: '#365046', scarf: '#c8432f', size: 1, gear: 'sail' },
  { coat: '#59493f', shade: '#40342f', scarf: '#8fb5b0', size: 1.06, gear: 'pack' },
];

const STEPS = 6;
const SPRITE = { width: 74, height: 84 };

/** Un hordier penché dans le vent, tourné vers l'amont. */
function drawWalker(ctx: Context, { coat, shade, scarf, gear }: Walker, step: number, lead: boolean): void {
  const phase = (step / STEPS) * Math.PI * 2;
  for (const [side, color] of [[Math.PI, shade], [0, INK]] as const) {
    const swing = Math.sin(phase + side);
    const lift = Math.max(0, Math.cos(phase + side)) * 3;
    stroke(ctx, color, 4, [[-2, -19], [2 + swing * 4, -10 - lift * 0.6], [-2 + swing * 7, -1.6 - lift]]);
    box(ctx, INK, -4 + swing * 7, -3 - lift, 7, 3);
  }
  const flap = Math.sin(phase * 2) * 2;
  // Dos chargé
  if (gear === 'pack') {
    ctx.fillStyle = '#8f6848';
    ctx.beginPath();
    ctx.roundRect(-15, -43, 13, 20, 4);
    ctx.fill();
    ellipse(ctx, '#c9a07a', -9, -45, 8, 3.4);
  }
  if (gear === 'sail') {
    stroke(ctx, '#8f6848', 1.6, [[-2, -24], [-14, -58]]);
    shape(ctx, '#e9d5bd', [[-13, -57], [-34, -50 + flap], [-26, -36 + flap], [-5, -34]]);
  }
  // Manteau qui claque vers l'aval
  shape(ctx, shade, [[2, -38], [-8, -30], [-23, -15 + flap], [-18, -11 - flap], [-3, -14]]);
  shape(ctx, coat, [[9, -38], [2, -41], [-5, -31], [-10, -13 + flap * 0.6], [4, -14], [9, -27]]);
  box(ctx, INK, -4, -25, 11, 2);
  // Tête rentrée, capuche, lunettes contre le sable
  ellipse(ctx, coat, 10, -43, 6.4, 6.8, 0.3);
  ellipse(ctx, SKIN, 13, -42.4, 3.6, 4.6, 0.2);
  box(ctx, INK, 11, -45, 6, 2.6);
  shape(ctx, scarf, [[15, -41], [7, -36], [3, -39], [-10, -44 + flap], [-22, -41 - flap], [-20, -37 - flap], [-8, -38 + flap], [6, -33.6], [15, -37]]);
  if (lead) {
    // Le traceur : poings serrés, épaules d'ours
    ellipse(ctx, '#6a4548', 3, -36, 9, 6, -0.4);
    stroke(ctx, coat, 5, [[6, -34], [15, -29], [21, -35]]);
    disc(ctx, SKIN, 21.4, -36, 3);
    return;
  }
  const hand: Point = gear === 'book' ? [15, -29] : gear === 'hawk' ? [19, -36] : gear === 'banner' ? [12, -29] : [13, -24];
  stroke(ctx, coat, 3.4, [[4, -34], [8, -26], hand]);
  if (gear === 'banner') {
    stroke(ctx, '#8f6848', 2, [[14, -17], [7, -76]]);
    shape(ctx, '#c8432f', [[7, -76], [-12, -73 + flap], [-29, -76 - flap], [-24, -68], [-29, -59 - flap], [-12, -58 + flap], [9, -60]]);
    ctx.strokeStyle = '#efe3d2';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let a = 0; a < 11; a += 0.4) ctx.lineTo(-8 + Math.cos(a) * a * 0.5, -67 + Math.sin(a) * a * 0.5);
    ctx.stroke();
  }
  if (gear === 'book') {
    shape(ctx, '#efe3d2', [[11, -32], [21, -34], [21, -25], [11, -23]]);
    stroke(ctx, INK, 0.8, [[13, -29.4], [19, -30.6]]);
    stroke(ctx, INK, 0.8, [[13, -27], [17, -27.8]]);
  }
  if (gear === 'hawk') {
    ellipse(ctx, '#6b4a3c', 19, -42, 3, 5, 0.3);
    disc(ctx, '#efe3d2', 21, -47, 2.2);
    shape(ctx, '#6b4a3c', [[18, -43], [4, -52 + flap * 2], [8, -43], [17, -39]]);
  }
  if (gear === 'lute') {
    ellipse(ctx, '#d98a55', 11, -26, 6, 4.4, -0.5);
    stroke(ctx, '#8f6848', 1.8, [[15, -28], [25, -37]]);
    for (const [x, y, color] of [[-2, -20, '#5fa39a'], [3, -30, '#efe3d2'], [-5, -26, '#7f3b34']] as const) box(ctx, color, x, y, 5, 5);
  }
}

/** Place de chaque hordier dans le fer, pointe vers l'amont. */
const FORMATION: readonly (readonly [walker: number, x: number, row: number])[] = [
  [5, -118, 0], [2, -84, 0], [6, -50, 0], [5, -20, 0],
  [7, -146, 1], [4, -108, 1], [3, -72, 1], [2, -36, 1], [1, 4, 1],
  [7, -128, 2], [6, -92, 2], [5, -56, 2], [4, -16, 2], [0, 40, 2],
];

export const HORDE_REACH = 200;

/** Peint chaque foulée une fois, puis rend la Horde en marche autour de (x, y). */
export function createHorde(scale: number, haze: string): (ctx: Context, x: number, y: number, time: number, gust: number) => void {
  const sprites = WALKERS.map((walker, i) =>
    Array.from({ length: STEPS }, (_, step): Painting =>
      paint(SPRITE.width, SPRITE.height, scale, (ctx) => {
        ctx.translate(40, SPRITE.height - 1);
        drawWalker(ctx, walker, step, i === 0);
        ctx.globalCompositeOperation = 'source-atop';
        box(ctx, fade(haze, 0.06), -40, -SPRITE.height, SPRITE.width, SPRITE.height + 4);
      }),
    ),
  );
  return (ctx, x, y, time, gust) => {
    // Plus le vent forcit, plus on se penche et moins on avance
    const pace = time * 7 - gust * 0.6;
    FORMATION.forEach(([index, dx, row], i) => {
      const { image, width, height } = sprites[index]![(((Math.floor(pace + i * 1.7) % STEPS) + STEPS) % STEPS)]!;
      ctx.save();
      ctx.translate(x + dx - gust * 5, y - 18 + row * 9);
      ctx.rotate(0.06 + gust * 0.2);
      const size = WALKERS[index]!.size * (1 + row * 0.1);
      ctx.scale(size, size);
      ctx.drawImage(image, -40, 1 - height, width, height);
      ctx.restore();
    });
  };
}
