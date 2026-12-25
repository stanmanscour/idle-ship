import { box, disc, ellipse, fade, hash, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';

const INK = '#1d1428';
const WHITE = '#fff6ee';

interface Guest {
  skin: string;
  hair: string;
  cut: 'mullet' | 'buzz' | 'bob' | 'curls' | 'wig' | 'undercut' | 'bun';
  top: string;
  outfit: 'overalls' | 'crop' | 'harness' | 'sequins' | 'shirt' | 'blazer' | 'mesh';
  legs: string;
  face?: 'moustache' | 'beard' | 'glasses';
}

/** Les invités : personne ne s'est concerté, tout le monde est superbe. */
const GUESTS: readonly Guest[] = [
  { skin: '#f0cbb0', hair: '#ff6fa8', cut: 'mullet', top: '#fff6ee', outfit: 'overalls', legs: '#3f6fb0' },
  { skin: '#8a5a3f', hair: INK, cut: 'buzz', top: '#ff8b5e', outfit: 'crop', legs: '#2f2640', face: 'moustache' },
  { skin: '#e3b08e', hair: '#ff7a4a', cut: 'wig', top: '#d94fc0', outfit: 'sequins', legs: '#e3b08e', face: 'beard' },
  { skin: '#cf9a74', hair: '#2a1d2c', cut: 'undercut', top: '#241b33', outfit: 'harness', legs: '#241b33' },
  { skin: '#6f4531', hair: '#3a2030', cut: 'curls', top: '#7a5fe0', outfit: 'blazer', legs: '#7a5fe0', face: 'glasses' },
  { skin: '#edc4a4', hair: '#4fb8c9', cut: 'bob', top: '#2a2140', outfit: 'mesh', legs: '#b83f5d' },
  { skin: '#a8714f', hair: INK, cut: 'bun', top: '#35b39a', outfit: 'shirt', legs: '#f0dcc6', face: 'moustache' },
  { skin: '#e9bd9c', hair: '#8f7be8', cut: 'undercut', top: '#ff9fb8', outfit: 'shirt', legs: '#3a3050', face: 'glasses' },
  { skin: '#f0cbb0', hair: '#5a3524', cut: 'curls', top: '#e8503f', outfit: 'overalls', legs: '#7a4a86' },
];
export const GUEST_COUNT = GUESTS.length;

/** Un verre à la main, bras gauche ou droit en l'air, ou main devant la bouche pour chuchoter. */
export type Pose = 'chat' | 'left' | 'right' | 'whisper';
const POSES: readonly Pose[] = ['chat', 'left', 'right', 'whisper'];
const ARMS: Record<Pose, readonly [left: readonly [Point, Point], right: readonly [Point, Point]]> = {
  chat: [[[-8.4, -26], [-6.4, -19]], [[9, -27], [12, -33]]],
  left: [[[-10, -39], [-8, -51]], [[9.6, -27], [13, -23]]],
  right: [[[-9.6, -27], [-13, -23]], [[10, -39], [8, -51]]],
  whisper: [[[-8.4, -26], [-6.4, -19]], [[9.6, -33], [6, -40]]],
};

function drawHair(ctx: Context, { hair, cut, skin }: Guest): void {
  if (cut === 'buzz') {
    shape(ctx, hair, [[-4.9, -44], [-4.6, -47.6], [-2, -49.4], [2, -49.4], [4.6, -47.6], [4.9, -44], [3.4, -46.4], [-3.4, -46.4]]);
    return;
  }
  if (cut === 'curls') for (let i = 0; i < 11; i++) disc(ctx, hair, Math.cos(Math.PI * (0.95 + i * 0.11)) * 6, -45 + Math.sin(Math.PI * (0.95 + i * 0.11)) * 5, 3);
  if (cut === 'wig') {
    for (const [x, y, r] of [[-5, -47, 5.4], [5, -47, 5.4], [0, -54, 6.4], [-4, -59, 4.4], [4, -59, 4.4], [-7.4, -39, 4], [7.4, -39, 4]] as const) disc(ctx, hair, x, y, r);
    ellipse(ctx, skin, 0, -42.6, 4.6, 5.2);
  }
  shape(ctx, hair, [[-5.2, -42.6], [-5.6, -47], [-2, -50.4], [3, -50.2], [5.6, -47], [5.2, -42.6], [3.8, -45.6], [cut === 'undercut' ? -4.4 : -2, cut === 'undercut' ? -43 : -46.6]]);
  if (cut === 'undercut') shape(ctx, hair, [[-1, -50], [6, -49], [8.4, -43], [5.4, -44.6], [2, -47]]);
  if (cut === 'bun') disc(ctx, hair, 0, -52, 3.2);
}

function drawGuest(ctx: Context, guest: Guest, pose: Pose): void {
  const { skin, hair, cut, top, outfit, legs, face } = guest;
  const dress = outfit === 'sequins';
  for (const side of [-1, 1]) {
    const knee: Point = pose === 'left' || pose === 'right' ? [side * 5.4, -10] : [side * 2.8, -10];
    stroke(ctx, legs, 4.2, [[side * 2.6, -19], knee, [side * 3.2, -2.6]]);
    box(ctx, dress ? '#d94fc0' : INK, side * 3.4 - 2.4, -3, 5.2, 3);
    if (!dress) box(ctx, WHITE, side * 3.4 - 2.4, -0.8, 5.2, 0.8);
  }
  if (cut === 'mullet') shape(ctx, hair, [[-5, -46], [5, -46], [6, -33], [3, -35], [0, -32], [-3, -35], [-6, -33]]);
  if (cut === 'bob') shape(ctx, hair, [[-5.4, -47], [5.4, -47], [6.8, -38], [-6.8, -38]]);
  const waist = outfit === 'crop' ? -25 : dress ? -11 : -17;
  if (outfit === 'crop') box(ctx, skin, -5, -26, 10, 7);
  shape(ctx, outfit === 'mesh' ? fade(top, 0.75) : outfit === 'harness' ? skin : top, [[-3, -36], [3, -36], [7, -33.4], [dress ? 8 : 5.6, waist], [dress ? -8 : -5.6, waist], [-7, -33.4]]);
  if (outfit === 'overalls') {
    box(ctx, legs, -4.6, -28, 9.2, 11);
    for (const x of [-4, 2.4]) box(ctx, legs, x, -36, 1.8, 9);
    for (const x of [-3.2, 3.2]) disc(ctx, WHITE, x, -27, 0.8);
  }
  if (outfit === 'harness') {
    for (const side of [-1, 1]) stroke(ctx, INK, 1.7, [[side * 5, -35], [0, -28.6], [side * 5, -20]]);
    disc(ctx, '#cfcbe0', 0, -28.6, 1.8);
    box(ctx, INK, -5.6, -19, 11.2, 2.4);
  }
  if (dress) for (let i = 0; i < 26; i++) disc(ctx, i % 2 ? '#ffb5ec' : '#ffffff', (hash(i) - 0.5) * 12, -34 + hash(i + 40) * 22, 0.6);
  if (outfit === 'shirt') {
    shape(ctx, skin, [[-2, -36], [2, -36], [0, -26]]);
    for (let i = 0; i < 9; i++) disc(ctx, i % 2 ? '#ffe3ec' : '#f4714f', (hash(i + 3) - 0.5) * 10, -31 + hash(i + 60) * 13, 1.2);
  }
  if (outfit === 'blazer') {
    shape(ctx, WHITE, [[-2.4, -36], [2.4, -36], [0, -25]]);
    // Badge arc-en-ciel
    ['#f0383c', '#ff9a4d', '#5fc27a', '#4f8fe8', '#a266e0'].forEach((color, i) => box(ctx, color, 2.6, -30 + i * 0.7, 3, 0.7));
  }
  if (outfit === 'mesh') for (let i = 0; i < 5; i++) stroke(ctx, fade(skin, 0.6), 0.5, [[-5, -34 + i * 4], [5, -31 + i * 4]]);
  const sleeve = outfit === 'overalls' || outfit === 'blazer' || outfit === 'shirt' || outfit === 'mesh' ? top : skin;
  ARMS[pose].forEach(([elbow, hand], i) => {
    const side = i ? 1 : -1;
    stroke(ctx, sleeve, 3.2, [[side * 5.8, -32.4], elbow]);
    stroke(ctx, outfit === 'blazer' || outfit === 'mesh' ? sleeve : skin, 2.6, [elbow, hand]);
    disc(ctx, skin, hand[0], hand[1], 1.8);
  });
  if (pose === 'chat') {
    shape(ctx, '#ff8ba0', [[10, -38], [15, -38], [13.6, -31.6], [11.2, -31.6]]);
    stroke(ctx, WHITE, 0.7, [[13, -38], [15, -42]]);
  }
  box(ctx, skin, -1.6, -39, 3.2, 4);
  ellipse(ctx, skin, 0, -43, 4.7, 5.5);
  drawHair(ctx, guest);
  for (const side of [-1, 1]) {
    disc(ctx, INK, side * 1.8 + (pose === 'whisper' ? -0.6 : 0), -43, 0.7);
    if (dress) stroke(ctx, '#7a5fe0', 1.1, [[side * 0.9, -44.6], [side * 3, -45]]);
  }
  if (face === 'glasses') for (const side of [-1, 1]) {
    ctx.strokeStyle = '#ff9a4d';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(side * 1.9, -43, 1.6, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (face === 'beard') shape(ctx, '#5a3524', [[-4.4, -41.6], [0, -40.4], [4.4, -41.6], [2.8, -37.4], [0, -36.4], [-2.8, -37.4]]);
  if (face === 'moustache') stroke(ctx, hair === INK ? INK : '#5a3524', 1.3, [[-2.4, -40.4], [0, -41], [2.4, -40.4]]);
  stroke(ctx, '#a33f45', 0.8, [[-1.4, -39.6], [0, -39], [1.4, -39.6]]);
  disc(ctx, '#ffffff', -4.8, -41, 0.7);
}

const SPRITE = { width: 36, height: 68 };

/** Peint chaque invité une fois par pose, un peu fondu dans la pénombre `haze`. */
export function createGuests(scale: number, haze: string, distance: number): (ctx: Context, index: number, x: number, y: number, size: number, pose: Pose, tilt?: number) => void {
  const sprites = GUESTS.map((guest) =>
    POSES.map((pose): Painting =>
      paint(SPRITE.width, SPRITE.height, scale, (ctx) => {
        ctx.translate(SPRITE.width / 2, SPRITE.height - 1);
        drawGuest(ctx, guest, pose);
        ctx.globalCompositeOperation = 'source-atop';
        box(ctx, fade(haze, distance), -SPRITE.width, -SPRITE.height, SPRITE.width * 2, SPRITE.height + 4);
      }),
    ),
  );
  return (ctx, index, x, y, size, pose, tilt = 0) => {
    const { image, width, height } = sprites[index % GUEST_COUNT]![POSES.indexOf(pose)]!;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(size, size);
    ctx.drawImage(image, -width / 2, 1 - height, width, height);
    ctx.restore();
  };
}
