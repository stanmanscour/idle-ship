import { box, disc, ellipse, fade, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';

const INK = '#1c1a2a';
const WHITE = '#f6f1e4';
const BEER = '#d9862f';

interface Geek {
  skin: string;
  top: string;
  motif: 'metal' | 'plaid' | 'invader' | 'cape' | 'hoodie' | 'heart';
  hair: string;
  cut: 'long' | 'curls' | 'cap' | 'wizard' | 'bald' | 'bun' | 'helmet';
  beard?: boolean;
  glasses?: boolean;
}

/** Les habitués. Ils sont là depuis l'ouverture, un mardi. */
const GEEKS: readonly Geek[] = [
  { skin: '#e8b795', top: '#2b2838', motif: 'metal', hair: '#5b3626', cut: 'long', beard: true },
  { skin: '#8a5a3f', top: '#8c4bd0', motif: 'cape', hair: '#d9d3e8', cut: 'wizard', beard: true, glasses: true },
  { skin: '#f0cbb0', top: '#3f8f5a', motif: 'invader', hair: '#c9643f', cut: 'curls', glasses: true },
  { skin: '#dba07c', top: '#b8413c', motif: 'plaid', hair: INK, cut: 'cap', beard: true },
  { skin: '#a8714f', top: '#4a6fb0', motif: 'hoodie', hair: INK, cut: 'bun', glasses: true },
  { skin: '#f0cbb0', top: '#6f7f93', motif: 'heart', hair: '#3a2a2c', cut: 'helmet' },
  { skin: '#6f4531', top: '#d0713c', motif: 'invader', hair: INK, cut: 'curls' },
  { skin: '#e8b795', top: '#40506a', motif: 'hoodie', hair: '#8a5a34', cut: 'bald', beard: true, glasses: true },
];

export type GeekPose = 'think' | 'roll' | 'win' | 'lose' | 'drink' | 'pad';
const POSES: readonly GeekPose[] = ['think', 'roll', 'win', 'lose', 'drink', 'pad'];
const ARMS: Record<GeekPose, readonly [left: readonly [Point, Point], right: readonly [Point, Point]]> = {
  think: [[[-10, -24], [-6, -18]], [[9.6, -26], [3.4, -36]]],
  roll: [[[-10, -24], [-6, -18]], [[12, -29], [15, -36]]],
  win: [[[-11, -38], [-11, -52]], [[11, -38], [11, -52]]],
  lose: [[[-11, -34], [-5, -45]], [[11, -34], [5, -45]]],
  drink: [[[-10, -24], [-6, -18]], [[12, -31], [6, -38]]],
  pad: [[[-9.6, -25], [-3, -23]], [[9.6, -25], [3, -23]]],
};

function drawMotif(ctx: Context, { motif, top, skin }: Geek): void {
  switch (motif) {
    case 'metal':
      // Logo de groupe, illisible comme il se doit
      for (let i = 0; i < 7; i++) stroke(ctx, WHITE, 0.8, [[-5 + i * 1.7, -30], [-5.6 + i * 1.8, -26 - (i % 2) * 2.4]]);
      stroke(ctx, WHITE, 0.8, [[-6, -28.4], [6, -28.4]]);
      break;
    case 'plaid':
      for (const y of [-33, -28, -23]) box(ctx, fade(INK, 0.4), -7, y, 14, 1.6);
      for (const x of [-4.6, 0, 4.6]) box(ctx, fade(WHITE, 0.35), x - 0.5, -36, 1, 19);
      break;
    case 'invader':
      ['01010', '11111', '10101', '11111', '01010'].forEach((row, y) => [...row].forEach((bit, x) => bit === '1' && box(ctx, WHITE, -4 + x * 1.6, -31 + y * 1.6, 1.6, 1.6)));
      break;
    case 'heart':
      box(ctx, '#e8503f', -3, -30, 2.4, 3);
      box(ctx, '#e8503f', 0.6, -30, 2.4, 3);
      shape(ctx, '#e8503f', [[-3, -28], [3, -28], [0, -24]]);
      break;
    case 'hoodie':
      ellipse(ctx, fade(INK, 0.35), 0, -35.6, 5.4, 2.4);
      for (const x of [-1.6, 1.6]) stroke(ctx, WHITE, 0.7, [[x, -35], [x, -30]]);
      box(ctx, fade(INK, 0.2), -4, -23, 8, 5);
      break;
    case 'cape':
      shape(ctx, skin, [[-1.6, -37], [1.6, -37], [0, -33]]);
      for (const [x, y] of [[-3, -28], [3.4, -24], [-1, -21], [4, -32]] as const) disc(ctx, '#ffd9f4', x, y, 0.9);
      disc(ctx, top, 0, -34, 1.6);
      break;
  }
}

function drawHead(ctx: Context, geek: Geek, pose: GeekPose): void {
  const { skin, hair, cut, beard, glasses } = geek;
  if (cut === 'long') shape(ctx, hair, [[-5.6, -47], [5.6, -47], [7.6, -30], [4, -32], [-4, -32], [-7.6, -30]]);
  box(ctx, skin, -1.8, -39, 3.6, 4);
  ellipse(ctx, skin, 0, -43, 5, 5.8);
  if (cut === 'curls') for (let i = 0; i < 10; i++) disc(ctx, hair, Math.cos(Math.PI * (0.92 + i * 0.13)) * 6, -45.4 + Math.sin(Math.PI * (0.92 + i * 0.13)) * 5, 3.1);
  if (cut === 'long' || cut === 'bun') shape(ctx, hair, [[-5.4, -41], [-5.8, -47], [-2, -50.4], [3, -50.2], [5.8, -47], [5.4, -41], [3.4, -46.4], [-2, -47]]);
  if (cut === 'bun') disc(ctx, hair, 0, -52, 3.4);
  if (cut === 'bald') for (const side of [-1, 1]) ellipse(ctx, hair, side * 4.8, -42.4, 1.5, 3.2);
  if (cut === 'cap') {
    shape(ctx, '#3f5f9f', [[-5.4, -45.4], [-4.8, -49], [-1, -51], [3, -50.4], [5.4, -45.4]]);
    box(ctx, '#2c4576', -9, -46.4, 9, 1.8);
  }
  if (cut === 'wizard') {
    shape(ctx, '#5a2f9a', [[-6, -47], [-2, -56], [3, -65], [4, -57], [6, -47]]);
    ellipse(ctx, '#7440bd', 0, -47, 10, 2.4);
    for (const [x, y] of [[0, -52], [2, -58]] as const) disc(ctx, '#ffd9f4', x, y, 1);
  }
  if (cut === 'helmet') {
    // Casque de viking, sorti du bac à accessoires
    shape(ctx, '#aab3c4', [[-5.6, -45], [-4.8, -49.6], [0, -52], [4.8, -49.6], [5.6, -45]]);
    box(ctx, '#7d879c', -5.8, -46.4, 11.6, 1.8);
    for (const side of [-1, 1]) shape(ctx, WHITE, [[side * 5, -48], [side * 10, -50], [side * 10.6, -56], [side * 7.6, -52], [side * 4.6, -50.4]]);
  }
  for (const side of [-1, 1]) disc(ctx, INK, side * 1.9, -43.4, 0.75);
  if (glasses) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    for (const side of [-1, 1]) ctx.strokeRect(side * 2.1 - 1.6, -45, 3.2, 2.9);
    stroke(ctx, INK, 0.8, [[-0.5, -44], [0.5, -44]]);
  }
  if (beard) shape(ctx, cut === 'wizard' ? '#d9d3e8' : hair, [[-5, -42], [-2, -40.8], [2, -40.8], [5, -42], [3.4, cut === 'wizard' ? -31 : -36.6], [0, cut === 'wizard' ? -26 : -35], [-3.4, cut === 'wizard' ? -31 : -36.6]]);
  if (pose === 'win' || pose === 'lose') ellipse(ctx, '#7c2f33', 0, -39.8, 1.6, pose === 'win' ? 1.7 : 1.2);
  else stroke(ctx, '#7c2f33', 0.8, [[-1.4, -40], [1.4, -40]]);
  // Le front luit
  for (const [x, y] of [[-3.6, -46], [3.8, -44.6]] as const) ellipse(ctx, fade('#c9f0ff', 0.9), x, y, 0.7, 1.2);
}

function drawGeek(ctx: Context, geek: Geek, pose: GeekPose): void {
  const { skin, top, motif } = geek;
  for (const side of [-1, 1]) {
    stroke(ctx, '#3c4867', 5, [[side * 2.8, -18], [side * 3.4, -4]]);
    shape(ctx, WHITE, [[side * 3.6 - 3, -3.6], [side * 3.6 + 3, -3.6], [side * 3.6 + 4, 0], [side * 3.6 - 3.4, 0]]);
  }
  if (motif === 'cape') shape(ctx, '#5a2f9a', [[-6, -36], [6, -36], [12, -6], [-12, -6]]);
  // Un tee-shirt un peu court pour une bedaine bien nourrie
  ellipse(ctx, skin, 0, -20, 7.4, 4.6);
  shape(ctx, top, [[-3.6, -37], [3.6, -37], [8, -33.6], [8, -20.6], [0, -18], [-8, -20.6], [-8, -33.6]]);
  drawMotif(ctx, geek);
  ARMS[pose].forEach(([elbow, hand], i) => {
    const side = i ? 1 : -1;
    const shoulder: Point = [side * 6.6, -32.6];
    stroke(ctx, skin, 3.4, [shoulder, elbow, hand]);
    stroke(ctx, top, 5, [shoulder, [(shoulder[0] + elbow[0]) / 2, (shoulder[1] + elbow[1]) / 2]]);
    // Auréole
    ellipse(ctx, fade(INK, 0.38), side * 6.6, -28.6, 2.4, 3.4);
    disc(ctx, skin, hand[0], hand[1], 2.1);
  });
  drawHead(ctx, geek, pose);
  const [, [x, y]] = ARMS[pose][1];
  if (pose === 'drink') {
    box(ctx, BEER, x - 1, y - 7, 6, 8.4);
    for (const dx of [0, 2.2, 4.2]) disc(ctx, WHITE, x + dx, y - 7.4, 1.9);
  }
  if (pose === 'roll') shape(ctx, '#e8503f', [[x + 1, y - 9], [x + 6, y - 6.4], [x + 5, y - 1.6], [x - 1, y - 2], [x - 2, y - 6]]);
  if (pose === 'pad') {
    box(ctx, INK, -6, -26, 12, 5);
    for (const side of [-1, 1]) disc(ctx, INK, side * 5.6, -22.4, 2.6);
    disc(ctx, '#e8503f', 3.4, -24, 0.9);
  }
}

const SPRITE = { width: 44, height: 72 };

/** Dessine l'habitué numéro `index`, pieds en (x, y). */
export type GeekPainter = (ctx: Context, index: number, x: number, y: number, size: number, pose: GeekPose, facing?: 1 | -1) => void;

/** Peint chaque habitué une fois par pose, voilé par la brume de sa distance. */
export function createGeeks(scale: number, haze: string, distance: number): GeekPainter {
  const sprites = new Map<string, Painting>();
  return (ctx, index, x, y, size, pose, facing = 1) => {
    const who = index % GEEKS.length;
    const key = `${who}${pose}`;
    let sprite = sprites.get(key);
    if (!sprite) {
      sprite = paint(SPRITE.width, SPRITE.height, scale, (target) => {
        target.translate(SPRITE.width / 2, SPRITE.height - 1);
        drawGeek(target, GEEKS[who]!, pose);
        target.globalCompositeOperation = 'source-atop';
        box(target, fade(haze, distance), -SPRITE.width, -SPRITE.height, SPRITE.width * 2, SPRITE.height + 4);
      });
      sprites.set(key, sprite);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size * facing, size);
    ctx.drawImage(sprite.image, -sprite.width / 2, 1 - sprite.height, sprite.width, sprite.height);
    ctx.restore();
  };
}

/** Humeur d'un joueur à un instant donné : beaucoup de réflexion, quelques drames. */
export function moodOf(seed: number, time: number): GeekPose {
  const turn = Math.floor(time / 1.7 + seed * 0.37);
  return POSES[[0, 1, 0, 4, 2, 0, 1, 3, 4, 0, 1, 2][(turn * 5 + seed * 7) % 12]!]!;
}
