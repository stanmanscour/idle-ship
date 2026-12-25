import { box, disc, ellipse, fade, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';

const INK = '#22283a';
const WHITE = '#fffaf2';

interface Supporter { skin: string; hair: string; top: string; long: boolean; extra?: 'cap' | 'scarf' | 'paint' }

const SUPPORTERS: readonly Supporter[] = [
  { skin: '#e9bd9c', hair: '#5a3524', top: '#e8503f', long: true, extra: 'scarf' },
  { skin: '#8a5a3f', hair: INK, top: '#2f7fc1', long: false, extra: 'cap' },
  { skin: '#f0cbb0', hair: '#c58b4f', top: '#fffaf2', long: true, extra: 'paint' },
  { skin: '#cf9a74', hair: '#33241f', top: '#2f9e83', long: false, extra: 'scarf' },
  { skin: '#a8714f', hair: INK, top: '#e98a5b', long: true },
  { skin: '#edc4a4', hair: '#8d8b99', top: '#6a5aa8', long: false, extra: 'cap' },
  { skin: '#6f4531', hair: INK, top: '#f2a7a0', long: true, extra: 'paint' },
];
export const SUPPORTER_COUNT = SUPPORTERS.length;

/** Supporter vu jusqu'aux genoux, pieds à l'origine ; bras le long du corps ou en l'air. */
export function drawSupporter(ctx: Context, index: number, cheering: boolean): void {
  const { skin, hair, top, long, extra } = SUPPORTERS[index % SUPPORTER_COUNT]!;
  for (const side of [-1, 1]) stroke(ctx, INK, 4, [[side * 2.6, -18], [side * 2.8, -1]]);
  if (long) shape(ctx, hair, [[-5.6, -46], [5.6, -46], [6.6, -31], [-6.6, -31]]);
  shape(ctx, top, [[-3, -36], [3, -36], [7, -33.4], [6, -16], [-6, -16], [-7, -33.4]]);
  shape(ctx, fade(INK, 0.16), [[3, -35.6], [7, -33.4], [6, -16], [2.6, -16]]);
  for (const side of [-1, 1]) {
    const hand: Point = cheering ? [side * 9.4, -51] : [side * 7.6, -19];
    stroke(ctx, top, 3.4, [[side * 5.6, -32.4], cheering ? [side * 9.6, -40] : [side * 8.6, -26]]);
    stroke(ctx, skin, 2.8, [cheering ? [side * 9.6, -40] : [side * 8.6, -26], hand]);
    disc(ctx, skin, hand[0], hand[1], 1.9);
  }
  box(ctx, skin, -1.6, -39, 3.2, 4);
  ellipse(ctx, skin, 0, -43, 4.8, 5.6);
  shape(ctx, hair, [[-5, -43], [-5.2, -47], [-2, -50], [2.6, -50], [5.3, -47], [5, -43], [3.4, -46], [-3, -46.4]]);
  for (const side of [-1, 1]) disc(ctx, INK, side * 1.8, -43.4, 0.7);
  if (cheering) {
    ellipse(ctx, '#7c2531', 0, -40, 1.9, 1.8);
    box(ctx, WHITE, -1.3, -41.4, 2.6, 0.8);
  } else stroke(ctx, '#7c2531', 0.8, [[-1.6, -40.4], [0, -39.8], [1.6, -40.4]]);
  if (extra === 'cap') {
    shape(ctx, '#e8503f', [[-5.2, -45.6], [-4.4, -50], [0, -51.6], [4.4, -50], [5.2, -45.6]]);
    box(ctx, '#b63a33', -1, -46.4, 9, 1.6);
  }
  if (extra === 'scarf') {
    box(ctx, WHITE, -4.6, -37.4, 9.2, 3.2);
    for (const x of [-3, 1]) box(ctx, '#e8503f', x, -37.4, 2, 3.2);
    box(ctx, WHITE, 2, -35, 3, 10);
    box(ctx, '#e8503f', 2, -31, 3, 2.4);
  }
  if (extra === 'paint') for (const side of [-1, 1]) for (const dy of [0, 1.4]) box(ctx, dy ? WHITE : '#e8503f', side * 3.4 - 1, -42 + dy, 2, 1.1);
}

const SPRITE = { width: 30, height: 58 };

/** Chaque supporter, peint une fois par pose et fondu dans la brume `haze`. */
export function createSupporters(scale: number, haze: string, distance: number): (ctx: Context, index: number, x: number, y: number, size: number, cheering: boolean) => void {
  const sprites = SUPPORTERS.map((_, index) =>
    [false, true].map((cheering): Painting =>
      paint(SPRITE.width, SPRITE.height, scale, (ctx) => {
        ctx.translate(SPRITE.width / 2, SPRITE.height - 2);
        drawSupporter(ctx, index, cheering);
        ctx.globalCompositeOperation = 'source-atop';
        box(ctx, fade(haze, distance), -SPRITE.width, -SPRITE.height, SPRITE.width * 2, SPRITE.height + 4);
      }),
    ),
  );
  return (ctx, index, x, y, size, cheering) => {
    const { image, width, height } = sprites[index % SUPPORTER_COUNT]![cheering ? 1 : 0]!;
    ctx.drawImage(image, x - (width * size) / 2, y - (height - 2) * size, width * size, height * size);
  };
}

/** Coureur de profil, vers la droite, pieds à l'origine. */
export function drawRunner(ctx: Context, x: number, y: number, size: number, time: number, look: { skin: string; hair: string; top: string; tail: boolean; bib: string }): void {
  const stride = time * 9 + x * 0.001;
  const bounce = Math.abs(Math.sin(stride)) * 2;
  ctx.save();
  ctx.translate(x, y - bounce * size);
  ctx.scale(size, size);
  for (const [phase, color] of [[Math.PI, '#ffffff'], [0, look.skin]] as const) {
    const swing = Math.sin(stride + phase);
    const knee: Point = [2 + swing * 7, -11 - Math.max(0, swing) * 3];
    const foot: Point = [swing * 10 - Math.max(0, -swing) * 3, -1 - Math.max(0, Math.cos(stride + phase)) * 9];
    stroke(ctx, phase ? fade(look.skin, 0.75) : color, 3.4, [[0, -20], knee, foot]);
    shape(ctx, '#e8503f', [[foot[0] - 2, foot[1] - 1.6], [foot[0] + 4.6, foot[1] - 0.4], [foot[0] + 4.6, foot[1] + 1.4], [foot[0] - 2.4, foot[1] + 1.4]]);
  }
  const arm = Math.sin(stride);
  stroke(ctx, fade(look.skin, 0.75), 2.6, [[2, -33], [2 + arm * 6, -27], [6 + arm * 8, -30]]);
  shape(ctx, look.top, [[-3, -36], [5, -36], [5, -24], [-3, -23]]);
  shape(ctx, INK, [[-3.6, -24], [5, -24], [6, -17], [-4, -17]]);
  box(ctx, WHITE, -2, -32, 6.6, 5);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '600 4px "Barlow Condensed", sans-serif';
  ctx.fillText(look.bib, 1.3, -28.2, 6);
  stroke(ctx, look.skin, 2.8, [[0, -34], [-arm * 7, -28], [5 - arm * 8, -28]]);
  box(ctx, look.skin, 0, -39, 3, 4);
  ellipse(ctx, look.skin, 2.4, -42, 4, 4.6);
  shape(ctx, look.hair, [[-2, -40], [-2, -46], [2, -48], [6, -46], [5.4, -44], [1.6, -43.6], [0, -39]]);
  if (look.tail) shape(ctx, look.hair, [[-1.4, -46], [-9, -44 + arm * 2], [-12, -39 + arm * 3], [-6, -41 + arm], [-1.6, -42]]);
  ctx.restore();
}
