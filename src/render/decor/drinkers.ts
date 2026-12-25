import { box, disc, ellipse, fade, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';

const INK = '#2b1d24';
const WHITE = '#fff8f0';
const BEER = '#e08a45';

interface Drinker {
  skin: string;
  suit: string;
  stripe: string;
  hat: string;
  hair: string;
  beard?: boolean;
  goggles?: boolean;
}

/** Des skieurs qui ne remonteront pas aujourd'hui. */
const DRINKERS: readonly Drinker[] = [
  { skin: '#d98f72', suit: '#d8433b', stripe: WHITE, hat: '#2f6f9f', hair: '#4a2c24', goggles: true },
  { skin: '#e2a184', suit: '#2f8f8a', stripe: '#ff9f7a', hat: '#d8433b', hair: '#c9774a' },
  { skin: '#8f5d45', suit: '#7a57b0', stripe: '#8fe0d0', hat: '#ff8fae', hair: INK, goggles: true },
  { skin: '#d98f72', suit: '#2f5f9f', stripe: '#ff7a6a', hat: '#3c4a5c', hair: '#8f8a90', beard: true },
  { skin: '#c98263', suit: '#e8729a', stripe: '#3f4f8f', hat: WHITE, hair: '#5a3428' },
  { skin: '#a8714f', suit: '#3f8f5a', stripe: WHITE, hat: '#e0733f', hair: INK, beard: true, goggles: true },
];
const DRINKER_COUNT = DRINKERS.length;

export type DrinkerPose = 'chat' | 'drink' | 'cheers' | 'shocked';
const POSES: readonly DrinkerPose[] = ['chat', 'drink', 'cheers', 'shocked'];
const ARMS: Record<DrinkerPose, readonly [left: readonly [Point, Point], right: readonly [Point, Point]]> = {
  chat: [[[-9, -25], [-5, -19]], [[9.6, -25], [12, -30]]],
  drink: [[[-9, -25], [-5, -19]], [[11, -32], [6, -39]]],
  cheers: [[[-9, -25], [-5, -19]], [[11, -38], [12, -50]]],
  shocked: [[[-10, -33], [-3, -43]], [[10, -33], [3, -43]]],
};

function mug(ctx: Context, x: number, y: number): void {
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 5, y - 6, 3, 5);
  box(ctx, BEER, x - 1, y - 8, 6.6, 9);
  for (const dx of [0, 2.4, 4.6]) disc(ctx, WHITE, x + dx, y - 8.4, 2);
}

function drawDrinker(ctx: Context, { skin, suit, stripe, hat, hair, beard, goggles }: Drinker, pose: DrinkerPose): void {
  for (const side of [-1, 1]) {
    stroke(ctx, suit, 5, [[side * 2.8, -18], [side * 3.4, -5]]);
    // Chaussures de ski, jamais délacées
    shape(ctx, INK, [[side * 3.6 - 3, -8], [side * 3.6 + 3, -8], [side * 3.6 + 4, 0], [side * 3.6 - 3.4, 0]]);
    box(ctx, stripe, side * 3.6 - 2.8, -5.4, 5.8, 1.2);
  }
  shape(ctx, suit, [[-4, -36], [4, -36], [7.6, -33], [6.4, -16], [-6.4, -16], [-7.6, -33]]);
  shape(ctx, stripe, [[-7, -30], [0, -26], [7, -30], [7, -27], [0, -23], [-7, -27]]);
  stroke(ctx, fade(INK, 0.5), 0.8, [[0, -36], [0, -17]]);
  box(ctx, skin, -1.8, -39, 3.6, 4);
  box(ctx, suit, -3.4, -37.4, 6.8, 2.6);
  if (hair !== INK || !beard) for (const side of [-1, 1]) ellipse(ctx, hair, side * 4.4, -42, 1.8, 4.4);
  ellipse(ctx, skin, 0, -43, 5, 5.7);
  // Le bronzage du skieur s'arrête aux lunettes
  ellipse(ctx, '#f7d3bd', 0, -44, 4.4, 1.9);
  for (const side of [-1, 1]) disc(ctx, INK, side * 1.9, -43.8, 0.8);
  for (const side of [-1, 1]) disc(ctx, fade('#d8433b', 0.5), side * 3, -41.2, 1.2);
  if (beard) shape(ctx, hair, [[-4.8, -42.4], [-2, -40.6], [2, -40.6], [4.8, -42.4], [3.2, -37.6], [0, -36.2], [-3.2, -37.6]]);
  if (pose === 'shocked') ellipse(ctx, INK, 0, -39.6, 1.1, 1.6);
  else stroke(ctx, '#8f3f3a', 0.9, [[-1.6, -40.2], [0, -39.4], [1.6, -40.2]]);
  shape(ctx, hat, [[-5.4, -45.6], [-4.8, -49.4], [-1.6, -52], [1.6, -52], [4.8, -49.4], [5.4, -45.6]]);
  box(ctx, fade(WHITE, 0.75), -5.6, -47, 11.2, 2);
  disc(ctx, WHITE, 0, -53, 2.2);
  if (goggles) {
    box(ctx, INK, -5.4, -51, 10.8, 1.2);
    ellipse(ctx, INK, 0, -50.4, 4.4, 2.2);
    ellipse(ctx, '#8fd0e8', 0, -50.4, 3.6, 1.5);
  }
  ARMS[pose].forEach(([elbow, hand], i) => {
    const side = i ? 1 : -1;
    stroke(ctx, fade(INK, 0.25), 5, [[side * 6.4, -32.4], elbow, hand]);
    stroke(ctx, suit, 4, [[side * 6.4, -32.4], elbow, hand]);
    disc(ctx, skin, hand[0], hand[1], 2);
  });
  const [, [x, y]] = ARMS[pose][1];
  if (pose !== 'shocked') mug(ctx, x, y);
}

/**
 * L'exhibitionniste en peignoir. Il ouvre d'un grand geste, et dessous,
 * c'est une combinaison de ski fluo des années 80 fermée jusqu'au cou.
 */
function drawFlasher(ctx: Context, open: boolean): void {
  const robe = '#fbe9ec';
  const fold = '#e2b8c4';
  const skin = '#d98f72';
  if (open) {
    shape(ctx, fold, [[-5, -36], [-24, -39], [-29, -8], [-10, -5], [10, -5], [29, -8], [24, -39], [5, -36]]);
    for (const side of [-1, 1]) stroke(ctx, '#e8489a', 5.6, [[side * 3, -19], [side * 3.6, -4]]);
    shape(ctx, '#e8489a', [[-4, -37], [4, -37], [7, -34], [6.4, -16], [-6.4, -16], [-7, -34]]);
    shape(ctx, '#38d0c0', [[-7, -34], [0, -26], [7, -34], [6.8, -28], [0, -20], [-6.8, -28]]);
    shape(ctx, '#7a4fd0', [[-6.6, -24], [0, -18], [6.6, -24], [6.4, -20], [0, -14.6], [-6.4, -20]]);
    stroke(ctx, WHITE, 1, [[0, -37], [0, -17]]);
    box(ctx, '#38d0c0', -3.6, -39, 7.2, 3);
    for (const side of [-1, 1]) {
      stroke(ctx, robe, 5, [[side * 6, -34], [side * 15, -37], [side * 23, -38]]);
      shape(ctx, robe, [[side * 5, -36], [side * 24, -39], [side * 29, -8], [side * 25, -8], [side * 19, -32], [side * 8, -30]]);
      disc(ctx, skin, side * 24, -38, 2.2);
    }
  } else {
    for (const side of [-1, 1]) stroke(ctx, '#e8489a', 5, [[side * 3, -12], [side * 3.4, -4]]);
    shape(ctx, robe, [[-4, -37], [4, -37], [8, -33.6], [9, -8], [-9, -8], [-8, -33.6]]);
    shape(ctx, fold, [[-4, -37], [0, -28], [4, -37], [2, -37], [0, -32], [-2, -37]]);
    stroke(ctx, fold, 1.2, [[0, -28], [2, -8]]);
    box(ctx, fold, -8.2, -24, 16.6, 3);
    stroke(ctx, fold, 1.8, [[2, -22], [5, -14]]);
    for (const side of [-1, 1]) {
      stroke(ctx, fold, 5.6, [[side * 7, -32], [side * 9, -26], [side * 2.4, -25]]);
      stroke(ctx, robe, 4.6, [[side * 7, -32], [side * 9, -26], [side * 2.4, -25]]);
      disc(ctx, skin, side * 2, -25, 2);
    }
  }
  // Après-ski à poils
  for (const side of [-1, 1]) {
    ellipse(ctx, '#c9b0a0', side * 4, -4, 4.4, 4.4);
    box(ctx, INK, side * 4 - 4, -1.6, 8, 1.6);
  }
  ellipse(ctx, skin, 0, -43.6, 5, 5.8);
  shape(ctx, '#6b3f2c', [[-5.4, -42], [-5.6, -48], [-1, -51], [4, -50], [5.6, -47], [5.4, -42], [4.4, -46], [-3, -47]]);
  box(ctx, INK, -4.8, -45.6, 9.6, 1);
  for (const side of [-1, 1]) ellipse(ctx, '#7a4fd0', side * 2.4, -44.4, 2.1, 1.6);
  stroke(ctx, '#6b3f2c', 1.8, [[-3, -40.6], [0, -41.4], [3, -40.6]]);
  if (open) ellipse(ctx, WHITE, 0, -39, 2, 1);
}

const SPRITE = { width: 70, height: 66 };

export interface Bar {
  drinker(ctx: Context, index: number, x: number, y: number, size: number, pose: DrinkerPose, tilt?: number): void;
  flasher(ctx: Context, x: number, y: number, size: number, open: boolean): void;
}

/** Peint chaque client une fois par pose. */
export function createBar(scale: number, haze: string, distance: number): Bar {
  const sprite = (draw: (ctx: Context) => void): Painting =>
    paint(SPRITE.width, SPRITE.height, scale, (ctx) => {
      ctx.translate(SPRITE.width / 2, SPRITE.height - 1);
      draw(ctx);
      ctx.globalCompositeOperation = 'source-atop';
      box(ctx, fade(haze, distance), -SPRITE.width, -SPRITE.height, SPRITE.width * 2, SPRITE.height + 4);
    });
  const stamp = (ctx: Context, { image, width, height }: Painting, x: number, y: number, size: number, tilt: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(size, size);
    ctx.drawImage(image, -width / 2, 1 - height, width, height);
    ctx.restore();
  };
  const drinkers = DRINKERS.map((drinker) => POSES.map((pose) => sprite((ctx) => drawDrinker(ctx, drinker, pose))));
  const flashers = [false, true].map((open) => sprite((ctx) => drawFlasher(ctx, open)));
  return {
    drinker: (ctx, index, x, y, size, pose, tilt = 0) => stamp(ctx, drinkers[index % DRINKER_COUNT]![POSES.indexOf(pose)]!, x, y, size, tilt),
    flasher: (ctx, x, y, size, open) => stamp(ctx, flashers[open ? 1 : 0]!, x, y, size, 0),
  };
}
