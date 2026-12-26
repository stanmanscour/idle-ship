import { box, disc, ellipse, fade, RED, RED_DARK, shape, stroke, type Context, type Point } from '../paint';
import { INK, limb, PAPER, STEEL, visage } from './anatomy';

const HAIR = '#4b2c22';
const HAIR_LIGHT = '#7d4d38';
const HAIR_DARK = '#2e1a18';

/** La grande sœur : l'allure de l'héroïne en plus grand, bras croisés, le pied qui s'impatiente. */
export function drawSister(ctx: Context, time: number): void {
  const coat = '#5a2340';
  const dark = '#3b162c';
  const light = '#83385b';
  const fur = '#d8cbd3';
  const skin = { skin: '#c9aaa0', light: '#e3c8bd', shade: '#a68479' };
  const breath = Math.sin(time * 1.7) * 0.8;
  const tap = Math.max(0, Math.sin(time * 7)) * 0.3;
  const wave = (n: number, size: number) => Math.sin(time * 1.8 + n) * size;

  // Chevelure dans le dos
  shape(ctx, HAIR_DARK, [[0, -128], [16, -124], [22, -104], [24 + wave(0, 2), -78], [32 + wave(1, 4), -48], [18 + wave(2, 3), -52], [12 + wave(3, 3), -40], [4, -66], [0, -96]]);
  shape(ctx, HAIR, [[2, -128], [14, -123], [19, -102], [20 + wave(0, 2), -76], [26 + wave(1, 3), -56], [12, -66], [4, -92]]);
  // Bottes à talon, dont une bat la mesure
  for (const [x, tilt] of [[12, 0], [-9, tap]] as const) {
    ctx.save();
    ctx.translate(x + 5, 0);
    ctx.rotate(tilt);
    shape(ctx, INK, [[-6, -26], [5, -26], [5, 0], [2, 0], [1, -5], [-9, 0], [-19, 0], [-18, -4], [-8, -9]]);
    stroke(ctx, '#33415c', 1.2, [[-3, -24], [-4, -11]]);
    ctx.restore();
  }
  // Long manteau
  shape(ctx, coat, [[-19, -92 - breath], [-6, -98 - breath], [10, -98 - breath], [21, -91 - breath], [20, -64], [27 + wave(2, 2), -34], [33 + wave(1, 3), -12], [16, -15 + wave(3, 1)], [2, -11], [-13, -14], [-24, -10], [-19, -40], [-15, -64]]);
  shape(ctx, dark, [[12, -97 - breath], [21, -91 - breath], [20, -64], [27 + wave(2, 2), -34], [33 + wave(1, 3), -12], [18, -15], [12, -50]]);
  shape(ctx, dark, [[-4, -64], [0, -64], [5, -12], [-5, -13]]);
  shape(ctx, light, [[-13, -62], [-10, -62], [-15, -16], [-20, -14]]);
  box(ctx, INK, -15.5, -66, 35, 5);
  box(ctx, STEEL, -5, -67, 7, 7);
  box(ctx, INK, -3.2, -65.2, 3.4, 3.4);
  // Bras croisés
  limb(ctx, dark, [[18, -89 - breath], [30, -76], [20, -68], [-2, -75]], 6.4, 5);
  limb(ctx, coat, [[-17, -89 - breath], [-28, -76], [-16, -67], [9, -78]], 6.6, 5);
  limb(ctx, light, [[-18, -90 - breath], [-28, -77], [-17, -70], [4, -80]], 2, 1.4, [0, -2.6]);
  ellipse(ctx, skin.skin, 12, -79.5, 4.4, 3.2, -0.5);
  for (let i = 0; i < 3; i++) stroke(ctx, skin.shade, 0.6, [[12 + i * 1.6, -82], [14 + i * 1.3, -79.4]]);
  // Col de fourrure
  for (let i = 0; i < 9; i++) disc(ctx, i % 2 ? fur : '#b9a8b6', -15 + i * 3.9, -96 - breath - Math.sin((i / 8) * Math.PI) * 3, 5);
  shape(ctx, skin.shade, [[-4, -106], [7, -108], [7, -96], [-3, -95]]);

  ctx.save();
  ctx.translate(-1, -116 - breath);
  ctx.rotate(Math.sin(time * 1.1) * 0.04);
  visage(ctx, { ...skin, brow: HAIR_DARK, iris: '#5b7f58', lips: RED_DARK, arch: 1.8 });
  // Raie sur le côté, longues mèches et lunettes de soleil sur la tête
  shape(ctx, HAIR, [[-11.6, 1], [-12, -9], [-6, -17], [3, -19], [11, -15], [14, -5], [13, 10], [16, 24], [8, 20], [9, 4], [7, -5], [0, -11], [-6, -9]]);
  shape(ctx, HAIR_LIGHT, [[-9, -9], [-4, -15], [4, -17], [9, -13], [2, -13]]);
  for (const x of [-6, 4]) ellipse(ctx, INK, x, -13.6, 5, 3.4, -0.14);
  stroke(ctx, INK, 1.2, [[-1, -14], [13, -12]]);
  for (const x of [-7.4, 2.6]) stroke(ctx, '#7f93b8', 0.9, [[x, -14.4], [x + 2.2, -15]]);
  disc(ctx, STEEL, 11, 8, 1.8);
  ctx.restore();
}

/** Caricature du président à son pupitre, une main pour chaque côté de la phrase. */
export function drawPresident(ctx: Context, time: number): void {
  const suit = '#1b2a4d';
  const dark = '#111b35';
  const light = '#31467a';
  const skin = { skin: '#e8c0a6', light: '#f7d9c4', shade: '#c4937c' };
  const hair = '#7a5a40';
  const balance = Math.sin(time * 2.2);
  const talk = Math.max(0, Math.sin(time * 8)) * 0.8;

  // Costume cintré
  shape(ctx, suit, [[-25, -88], [-9, -96], [11, -96], [27, -87], [25, -40], [-21, -40]]);
  shape(ctx, dark, [[11, -96], [27, -87], [25, -40], [8, -40]]);
  shape(ctx, PAPER, [[-9, -96], [9, -96], [-1, -58]]);
  shape(ctx, dark, [[-4, -93], [2, -93], [1.6, -88], [4, -62], [-1, -54], [-5, -62], [-3, -88]]);
  shape(ctx, light, [[-10, -96], [-2, -58], [-15, -78], [-11, -81], [-16, -85]]);
  shape(ctx, suit, [[10, -96], [0, -58], [16, -78], [12, -81], [17, -85]]);
  box(ctx, '#2f55b8', -18.5, -81, 1.6, 3);
  box(ctx, PAPER, -16.9, -81, 1.6, 3);
  box(ctx, RED, -15.3, -81, 1.6, 3);

  // D'un côté, et en même temps de l'autre
  for (const side of [1, -1] as const) {
    const rise = balance * side * 9;
    const hand: Point = [side * 45, -76 - rise];
    limb(ctx, side > 0 ? dark : suit, [[side * 23, -84], [side * 32, -66], [side * 36, -62], [side * 41, -70 - rise]], 7.4, 5);
    limb(ctx, PAPER, [[side * 40, -69 - rise], [side * 41, -70 - rise], [side * 42, -72 - rise], [side * 42, -72 - rise]], 4.6, 4.6);
    ellipse(ctx, skin.skin, hand[0], hand[1], 7, 3.4, side * -0.25);
    for (let i = 0; i < 4; i++) stroke(ctx, skin.skin, 2.2, [[hand[0] + side * 2, hand[1]], [hand[0] + side * (7 + (i % 2)), hand[1] - 5 + i * 2.3]]);
    stroke(ctx, skin.skin, 2.4, [[hand[0] - side * 2, hand[1]], [hand[0] - side * 3, hand[1] - 6]]);
    stroke(ctx, skin.light, 1, [[hand[0] - 3, hand[1] - 1.6], [hand[0] + 3, hand[1] - 1.8]]);
  }

  // Tête trop grande pour lui
  shape(ctx, skin.shade, [[-6, -104], [8, -106], [9, -94], [0, -88], [-8, -95]]);
  ctx.save();
  ctx.translate(-1, -121 + Math.abs(balance) * 0.8);
  ctx.rotate(balance * 0.05);
  ctx.scale(1.32, 1.32);
  visage(ctx, { ...skin, brow: '#5e4330', iris: '#4a86d8', lips: '#b0685e', arch: 0.9 + balance * 0.7, open: talk });
  // Nez en pointe et rides du sourire
  shape(ctx, skin.skin, [[-3.4, -2], [-9.6, 5.2], [-3, 6.4]]);
  shape(ctx, skin.light, [[-3.8, -1], [-9.6, 5.2], [-5, 3.8]]);
  stroke(ctx, skin.shade, 0.7, [[1, 6], [2.2, 9], [1, 11.6]]);
  // Mèche coiffée de côté, favoris
  shape(ctx, hair, [[-10.8, -5], [-11.4, -11], [-7, -17], [1, -19.4], [9, -17], [12.6, -9], [12, 4.6], [9.4, 5.4], [8.8, -3], [6.4, -8], [0, -10], [-6, -9.4]]);
  shape(ctx, '#a07b58', [[-10.6, -9.6], [-6, -15.4], [2, -17.6], [8, -15.4], [0, -13.6], [-6, -11]]);
  stroke(ctx, '#5e4330', 0.7, [[-8, -10.4], [0, -12.4], [8, -9.6]]);
  ctx.restore();

  // Pupitre et micros
  shape(ctx, '#7f95bd', [[-36, -52], [36, -52], [31, -44], [-31, -44]]);
  shape(ctx, '#dfe8f8', [[-31, -44], [31, -44], [25, 0], [-25, 0]]);
  shape(ctx, '#b6c6e2', [[14, -44], [31, -44], [25, 0], [11, 0]]);
  shape(ctx, '#2f55b8', [[-15, -34], [-5, -34], [-5, -15], [-14, -15]]);
  shape(ctx, PAPER, [[-5, -34], [5, -34], [5, -15], [-5, -15]]);
  shape(ctx, RED, [[5, -34], [15, -34], [14, -15], [5, -15]]);
  box(ctx, '#5f769f', -28, -4, 56, 4);
  for (const x of [-9, 8]) {
    stroke(ctx, INK, 1.4, [[x * 1.6, -52], [x * 1.5, -62], [x, -68]]);
    ellipse(ctx, INK, x * 0.85, -70, 2.6, 3.8, x * -0.05);
  }
  stroke(ctx, fade(PAPER, 0.8), 1, [[-33, -51], [32, -51]]);
}
