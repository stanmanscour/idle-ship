import { box, disc, ellipse, fade, hash, RED, RED_DARK, shape, stroke, type Context, type Point } from '../paint';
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

/** Na'vi géant à la peau rayée, arc à la main, la queue qui balance. */
export function drawNavi(ctx: Context, time: number): void {
  const skin = { skin: '#4a86b8', light: '#7cb4d8', shade: '#2f5f92' };
  const stripe = '#2a4f86';
  const glow = '#c8fbff';
  const leather = '#6b4638';
  const breath = Math.sin(time * 1.5);
  const sway = Math.sin(time * 1.2);

  // Queue et tresse
  limb(ctx, skin.shade, [[8, -76], [40, -72], [34, -34], [58 + sway * 5, -40 + sway * 4]], 4.4, 1.8);
  for (let i = 0; i < 3; i++) stroke(ctx, HAIR_DARK, 3, [[57 + sway * 5, -40 + sway * 4], [64 + sway * 6, -46 + i * 5 + sway * 4]]);
  limb(ctx, HAIR_DARK, [[8, -146], [24, -132], [20, -110], [26 + sway * 3, -88]], 4, 2.4);
  for (let i = 0; i < 6; i++) disc(ctx, i % 2 ? RED : glow, 14 + i * 1.8 + sway * i * 0.4, -134 + i * 8, 1.6);
  // Longues jambes
  for (const [x, color] of [[15, skin.shade], [-10, skin.skin]] as const) {
    limb(ctx, color, [[x * 0.6, -80], [x - 4, -56], [x + 7, -40], [x, -7]], 9, 4);
    ellipse(ctx, color, x - 5, -3, 10, 3.4);
    for (let i = 0; i < 5; i++) stroke(ctx, stripe, 1.6, [[x * 0.7 - 5, -68 + i * 12], [x * 0.7 + 2, -65 + i * 12]]);
    box(ctx, leather, x - 4, -22, 9, 3);
  }
  // Bras du fond et carquois
  limb(ctx, skin.shade, [[15, -124], [27, -112], [28, -98], [20, -84]], 5.4, 3.4);
  shape(ctx, leather, [[14, -134], [24, -138], [32, -100], [22, -98]]);
  for (let i = 0; i < 4; i++) {
    stroke(ctx, '#d6c7a8', 1.4, [[17 + i * 2, -136], [12 + i * 3, -152]]);
    shape(ctx, i % 2 ? RED : PAPER, [[10 + i * 3, -158], [14 + i * 3, -156], [14 + i * 3, -148], [11 + i * 3, -150]]);
  }
  // Torse élancé, plastron de cuir et pagne
  shape(ctx, skin.skin, [[-17, -126 - breath], [-6, -132 - breath], [8, -132 - breath], [18, -125 - breath], [12, -100], [12, -78], [-10, -78], [-11, -100]]);
  shape(ctx, skin.shade, [[8, -132 - breath], [18, -125 - breath], [12, -100], [12, -78], [4, -78], [6, -104]]);
  shape(ctx, leather, [[-15, -122 - breath], [15, -122 - breath], [11, -100], [-11, -100]]);
  for (let i = 0; i < 4; i++) stroke(ctx, '#a87858', 1.6, [[-12 + i * 0.6, -117 + i * 5 - breath], [0, -114 + i * 5 - breath], [12 - i * 0.6, -117 + i * 5 - breath]]);
  for (const y of [-94, -87]) stroke(ctx, stripe, 1.6, [[-9, y], [-3, y + 2], [3, y]]);
  shape(ctx, leather, [[-13, -82], [15, -82], [13, -72], [6, -48 + sway * 2], [-4, -50 + sway * 2], [-11, -72]]);
  for (let i = 0; i < 6; i++) disc(ctx, i % 2 ? '#d6c7a8' : RED, -10 + i * 4.6, -80, 1.7);
  // Arc plus haut que l'héroïne, tenu devant lui
  const hand: Point = [-40, -92 + breath * 2];
  ctx.strokeStyle = '#8a5b3e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hand[0] + 9, hand[1] - 60);
  ctx.quadraticCurveTo(hand[0] - 15, hand[1], hand[0] + 9, hand[1] + 60);
  ctx.stroke();
  stroke(ctx, fade(PAPER, 0.8), 0.9, [[hand[0] + 9, hand[1] - 60], [hand[0] + 9, hand[1] + 60]]);
  limb(ctx, skin.skin, [[-14, -124 - breath], [-24, -110], [-22, -94], [hand[0] + 1, hand[1]]], 5.8, 3.6);
  for (let i = 0; i < 4; i++) stroke(ctx, stripe, 1.4, [[-22 - i * 2, -114 + i * 6], [-16 - i * 3, -112 + i * 6]]);
  for (let i = 0; i < 3; i++) stroke(ctx, skin.light, 2, [[hand[0] - 4, hand[1] - 3 + i * 3], [hand[0] + 3, hand[1] - 3 + i * 3]]);

  // Tête : grandes oreilles, yeux d'ambre et points lumineux
  shape(ctx, skin.shade, [[-4, -138], [7, -138], [8, -126], [-5, -127]]);
  ctx.save();
  ctx.translate(-2, -149 - breath);
  ctx.rotate(sway * 0.05);
  const twitch = Math.max(0, Math.sin(time * 3)) ** 8 * 0.3;
  for (const side of [1, -1] as const) {
    ctx.save();
    ctx.translate(side * 9, -3);
    ctx.rotate(side * -twitch);
    shape(ctx, skin.shade, [[0, -4], [side * 19, -13], [side * 12, 2], [side * 1, 5]]);
    shape(ctx, '#8a7fae', [[side * 3, -2], [side * 15, -10], [side * 9, 1]]);
    ctx.restore();
  }
  shape(ctx, HAIR_DARK, [[-10, -4], [-11, -12], [-2, -19], [9, -16], [14, -4], [12, 10], [8, 2]]);
  visage(ctx, { ...skin, brow: stripe, iris: '#e79a3a', lips: '#36517f', arch: 0.8 });
  shape(ctx, skin.light, [[-5.4, -3], [-1.6, -3], [-2.6, 6], [-6.6, 6]]);
  shape(ctx, HAIR_DARK, [[-10.6, -5], [-11, -12], [-2, -19], [9, -16], [13, -5], [8, -8], [0, -12], [-7, -10]]);
  for (const [x, y] of [[-8, -8], [-3, -9], [3, -8.6], [7, 3], [5, 6], [-8.6, 4], [2.6, 5]] as const) disc(ctx, glow, x, y, 0.8 + Math.sin(time * 3 + x) * 0.2);
  for (const y of [-2, 8]) stroke(ctx, stripe, 1.2, [[4, y], [8, y - 1]]);
  ctx.restore();
}

const CROWD = [
  // Du dernier rang au premier : place, hauteur des pieds, peau, cheveux, habit
  [-2, 92, '#e2bfae', '#6f7480', '#7f93a8'],
  [-23, 46, '#8a5b45', '#1d1719', '#c9a45f'],
  [21, 46, '#e8c0a6', '#a8683c', '#7fa88c'],
  [-44, 0, '#f0cdb8', '#d9c08a', '#8fa6cc'],
  [44, 0, '#5f4034', '#1d1719', '#b8848c'],
  [-1, 0, '#c99a78', '#3a2a26', '#e0d3bd'],
] as const;

/** Pyramide humaine : tous ces gens n'en font qu'un, et il sourit. */
export function drawCrowd(ctx: Context, time: number): void {
  const nod = Math.sin(time * 1.6);
  const wave = Math.sin(time * 5) * 5;
  for (const [x, base, skin, hair, cloth] of CROWD) {
    ctx.save();
    ctx.translate(x + nod * base * 0.03, -base);
    // Jambes, corps, bras levé à l'unisson
    for (const dx of [6, -6]) {
      limb(ctx, '#4c566c', [[dx, -26], [dx, -18], [dx, -10], [dx, -4]], 5, 4);
      ellipse(ctx, INK, dx - 2, -2, 7, 3);
    }
    shape(ctx, cloth, [[-14, -50], [-6, -55], [7, -55], [15, -49], [12, -22], [-12, -22]]);
    shape(ctx, fade(INK, 0.16), [[7, -55], [15, -49], [12, -22], [4, -22]]);
    limb(ctx, cloth, [[13, -48], [20, -42], [18, -34], [12, -28]], 4.4, 3.4);
    limb(ctx, cloth, [[-13, -48], [-22, -46], [-24, -54], [-23 + wave * 0.5, -61]], 4.4, 3.2);
    disc(ctx, skin, -23 + wave * 0.6, -66, 4.2);
    for (let i = 0; i < 4; i++) stroke(ctx, skin, 1.6, [[-23 + wave * 0.6, -67], [-27 + i * 2.6 + wave, -73]]);
    // La même tête penchée, le même sourire
    ctx.translate(0, -66);
    ctx.rotate(nod * 0.1);
    box(ctx, skin, -4, 5, 8, 8);
    ellipse(ctx, skin, 0, -2, 11, 12.4);
    shape(ctx, hair, [[-11.4, -3], [-11, -11], [-4, -16], [5, -16], [11, -11], [11.6, -2], [8, -8], [0, -10], [-8, -8]]);
    for (const ex of [-5, 3]) {
      ellipse(ctx, PAPER, ex, -2, 2.5, 2.2);
      disc(ctx, INK, ex - 0.6, -2, 1.3);
    }
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(-7.4, 2.6);
    ctx.quadraticCurveTo(-1, 4.8, 5.4, 2.6);
    ctx.quadraticCurveTo(-1, 11.6, -7.4, 2.6);
    ctx.fill();
    stroke(ctx, '#a5505a', 0.9, [[-7.4, 2.6], [-1, 4], [5.4, 2.6]]);
    ctx.restore();
  }
}

/** Snowboardeur en équilibre sur sa bosse de poudreuse, masque miroir et bras croisés de décontraction. */
export function drawSnowboarder(ctx: Context, time: number): void {
  const jacket = '#2f6f8f';
  const dark = '#1f4d69';
  const light = '#5aa3bd';
  const pants = '#262b42';
  const glove = '#1a1e30';
  const skin = { skin: '#d9a27e', shade: '#b47b5c' };
  const lean = Math.sin(time * 1.9);
  // Bosse et gerbe de neige
  shape(ctx, '#b9cdea', [[-62, 0], [-40, -10], [-6, -19], [30, -16], [58, -6], [66, 0]]);
  shape(ctx, '#f3f8ff', [[-62, 0], [-40, -10], [-6, -19], [30, -16], [44, -11], [10, -9], [-20, -3]]);
  for (let i = 0; i < 18; i++) {
    const t = (hash(i) + time * 1.1) % 1;
    disc(ctx, fade('#ffffff', 1 - t), 48 + t * 32, -16 - Math.sin(t * Math.PI) * (16 + hash(i + 8) * 24), 1.5 + hash(i + 3) * 3.4);
  }
  ctx.save();
  ctx.translate(-2, -20);
  ctx.rotate(-0.1 + lean * 0.06);
  // Planche
  ctx.lineCap = 'round';
  stroke(ctx, INK, 8, [[-54, -6], [-46, -2], [44, -2], [53, -7]]);
  stroke(ctx, RED, 5, [[-54, -6.4], [-46, -2.6], [44, -2.6], [53, -7.4]]);
  for (let i = 0; i < 5; i++) stroke(ctx, PAPER, 2, [[-30 + i * 14, -4], [-24 + i * 14, -1]]);
  // Pantalon trop large, genoux fléchis
  for (const [x, color] of [[21, '#1c2034'], [-20, pants]] as const) {
    limb(ctx, color, [[x * 0.2, -52], [x * 0.9, -44], [x * 1.2, -28], [x, -13]], 13, 9);
    shape(ctx, '#d9e2f2', [[x - 9, -14], [x + 9, -14], [x + 10, -4], [x - 11, -4]]);
    stroke(ctx, RED, 2.6, [[x - 9, -9], [x + 9, -9]]);
  }
  // Veste ample
  const y = lean * 1.2;
  shape(ctx, jacket, [[-20, -98 + y], [-7, -106 + y], [10, -106 + y], [22, -97 + y], [23, -48], [-19, -48]]);
  shape(ctx, dark, [[10, -106 + y], [22, -97 + y], [23, -48], [8, -48]]);
  shape(ctx, PAPER, [[-20, -84 + y], [22.4, -84 + y], [22.6, -74 + y], [-19.6, -74 + y]]);
  shape(ctx, RED, [[-19.6, -74 + y], [22.6, -74 + y], [22.8, -69 + y], [-19.4, -69 + y]]);
  stroke(ctx, light, 1.4, [[1, -104 + y], [1, -49]]);
  for (let i = 0; i < 3; i++) stroke(ctx, fade(dark, 0.7), 1.4, [[-15 + i * 3, -64 + i * 4], [-4, -61 + i * 4]]);
  // Un bras qui fait signe, l'autre détendu derrière
  limb(ctx, dark, [[19, -95 + y], [36, -86], [42, -74], [48, -82 - lean * 4]], 7.4, 5.4);
  disc(ctx, glove, 50, -85 - lean * 4, 5.6);
  const hand: Point = [-42, -96 + lean * 4];
  limb(ctx, jacket, [[-17, -96 + y], [-30, -80], [-42, -76], hand], 7.6, 5.4);
  disc(ctx, glove, hand[0], hand[1] - 3, 5.8);
  ctx.save();
  ctx.translate(hand[0], hand[1] - 4);
  ctx.rotate(Math.sin(time * 9) * 0.24);
  stroke(ctx, glove, 3.4, [[-3, -2], [-10, -8]]);
  stroke(ctx, glove, 3.2, [[4, -3], [8, -11]]);
  ctx.restore();

  // Tête : bonnet, masque miroir, sourire en coin
  shape(ctx, skin.shade, [[-4, -110 + y], [7, -110 + y], [8, -100 + y], [-5, -100 + y]]);
  ctx.translate(-1, -121 + y);
  ctx.rotate(-lean * 0.07);
  for (let i = 0; i < 5; i++) limb(ctx, i % 2 ? '#c79a5e' : '#a67a44', [[7 + i, -2], [15 + i, 4], [11 + i * 2, 14], [16 + i * 2 + lean, 20]], 2.8, 1.2);
  ellipse(ctx, skin.skin, -0.6, 1, 11.4, 13.4);
  shape(ctx, skin.shade, [[7, -8], [11, 0], [7, 11], [0, 14.4], [4, 6]]);
  shape(ctx, skin.skin, [[-10, 1], [-14, 5], [-9, 6.4]]);
  stroke(ctx, '#7c3f35', 1.6, [[-10, 7.4], [-6, 10.4], [1, 8.4]]);
  stroke(ctx, INK, 4, [[-8, -3], [11, -3.4]]);
  shape(ctx, INK, [[-14, -8], [5, -9], [7, 2], [1, 4], [-4, 1.6], [-12, 4]]);
  shape(ctx, '#e2563f', [[-12.6, -6.4], [3.6, -7.4], [5, 0.8], [1, 2], [-4, 0], [-11, 2]]);
  shape(ctx, '#f7b08a', [[-11, -6], [-3, -6.8], [-8, 0.6], [-11, 1]]);
  shape(ctx, RED_DARK, [[-13, -7], [-12, -17], [-3, -23], [6, -21], [12, -14], [12.6, -5], [4, -9]]);
  shape(ctx, RED, [[-13, -7], [-12, -17], [-3, -23], [3, -22], [4, -9]]);
  stroke(ctx, PAPER, 3.6, [[-13, -8.4], [0, -10.4], [12.4, -7]]);
  disc(ctx, PAPER, 2, -24, 4.4);
  ctx.restore();
}

/** Cupidon, vieux roublard de l'amour : bouc taillé, cornes mal cachées sous les boucles, auréole de travers et huit flèches d'avance. */
export function drawCupid(ctx: Context, time: number): void {
  const skin = '#eeb9a0';
  const light = '#fbd5c0';
  const shade = '#c98878';
  const curl = '#a8623f';
  const curlLight = '#cf8a5b';
  const toga = '#f6eef2';
  const fold = '#cdb9cc';
  const pink = '#e8557f';
  const hover = Math.sin(time * 2) * 3;
  const flap = Math.sin(time * 6);
  const heart = (x: number, y: number, size: number, color: string): void => {
    disc(ctx, color, x - size * 0.48, y - size * 0.3, size * 0.56);
    disc(ctx, color, x + size * 0.48, y - size * 0.3, size * 0.56);
    shape(ctx, color, [[x - size, y - size * 0.1], [x + size, y - size * 0.1], [x, y + size]]);
  };

  ctx.save();
  ctx.translate(0, hover);
  // Ailes, plumes roses au bout
  for (const [side, tone, tip] of [[1, fold, '#d98aa6'], [-1, toga, '#f0a9bf']] as const) {
    ctx.save();
    ctx.translate(12 + side * 5, -84);
    ctx.rotate(side * 0.1 + flap * 0.13);
    for (let i = 5; i >= 0; i--) {
      const angle = -0.95 + i * 0.27;
      const reach = 58 - i * 6;
      ellipse(ctx, tip, Math.cos(angle) * reach * 0.62, Math.sin(angle) * reach * 0.62, reach * 0.52, 7, angle);
      ellipse(ctx, tone, Math.cos(angle) * reach * 0.48, Math.sin(angle) * reach * 0.48, reach * 0.46, 7, angle);
    }
    ctx.restore();
  }
  // Carquois et ses huit flèches
  shape(ctx, '#7a3b4a', [[14, -92], [27, -99], [38, -58], [27, -54]]);
  stroke(ctx, pink, 2.4, [[16, -86], [29, -92]]);
  for (let i = 0; i < 8; i++) {
    const x = 14 + i * 1.8;
    const y = -96 - (i % 3) * 5;
    stroke(ctx, '#b98a64', 1.2, [[17 + i * 1.3, -93], [x - 3, y - 8]]);
    heart(x - 4, y - 12, 3.6, i % 2 ? pink : RED);
  }
  // Nuage qui lui sert de trône
  for (const [x, y, r] of [[-34, -20, 13], [-16, -27, 16], [8, -28, 18], [30, -21, 14], [44, -15, 8], [-46, -14, 8]] as const) disc(ctx, '#e3cfe0', x, y + 3, r);
  for (const [x, y, r] of [[-34, -22, 12], [-16, -30, 15], [8, -31, 17], [29, -23, 13], [-46, -16, 7]] as const) disc(ctx, '#fff7fb', x, y, r);
  // Jambes croisées, sandales
  limb(ctx, shade, [[8, -44], [-10, -46], [-22, -36], [-14, -14]], 9, 5);
  limb(ctx, skin, [[4, -46], [-20, -54], [-36, -40], [-32, -16]], 10, 5);
  for (const [x, y] of [[-37, -11], [-19, -9]] as const) {
    ellipse(ctx, skin, x, y, 8.6, 4, -0.15);
    stroke(ctx, '#7a3b4a', 1.6, [[x - 7, y + 3], [x + 8, y + 2.4]]);
    stroke(ctx, '#7a3b4a', 1.4, [[x - 1, y - 3], [x - 3, y + 3]]);
  }
  // Toge drapée, broche en cœur
  shape(ctx, toga, [[-18, -92], [-6, -98], [10, -98], [21, -90], [24, -62], [22, -38], [-6, -36], [-26, -46], [-22, -66]]);
  shape(ctx, fold, [[10, -98], [21, -90], [24, -62], [22, -38], [10, -37], [15, -64]]);
  shape(ctx, skin, [[-18, -92], [-6, -98], [2, -98], [-14, -70], [-21, -72]]);
  for (let i = 0; i < 4; i++) stroke(ctx, fold, 1.8, [[4 - i * 3, -92 + i * 9], [-6 - i * 3, -74 + i * 8], [-20 - i, -58 + i * 5]]);
  heart(6, -91, 5, RED);

  // Arc tendu vers l'héroïne
  const hand: Point = [-38, -78];
  ctx.strokeStyle = '#8c3148';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hand[0] + 12, hand[1] - 42);
  ctx.bezierCurveTo(hand[0] - 2, hand[1] - 38, hand[0] - 12, hand[1] - 14, hand[0] - 1, hand[1]);
  ctx.bezierCurveTo(hand[0] - 12, hand[1] + 14, hand[0] - 2, hand[1] + 38, hand[0] + 12, hand[1] + 42);
  ctx.stroke();
  const pull = 20 + Math.sin(time * 2.6) * 4;
  const nock: Point = [hand[0] + 12 + pull * 0.6, hand[1]];
  stroke(ctx, PAPER, 1, [[hand[0] + 12, hand[1] - 42], nock, [hand[0] + 12, hand[1] + 42]]);
  stroke(ctx, '#b98a64', 2, [nock, [hand[0] - 14, hand[1]]]);
  ctx.save();
  ctx.translate(hand[0] - 19, hand[1]);
  ctx.rotate(Math.PI / 2);
  heart(0, 0, 7.4, RED);
  heart(-1.6, -1.6, 2, '#ff9aa8');
  ctx.restore();
  limb(ctx, skin, [[-14, -88], [-24, -76], [-28, -74], hand], 6.4, 4.4);
  limb(ctx, shade, [[16, -88], [24, -72], [6, -66], nock], 6.4, 4);
  disc(ctx, skin, nock[0], nock[1], 4.4);

  // Tête un peu penchée, comme s'il complotait
  ctx.translate(-4, -121);
  ctx.rotate(-0.08 + Math.sin(time * 1.3) * 0.05);
  shape(ctx, shade, [[-4, 14], [9, 12], [12, 28], [-4, 27]]);
  for (const side of [-1, 1]) shape(ctx, RED_DARK, [[side * 10 - 4, -21], [side * 15, -37], [side * 10 + 5, -20]]);
  for (const [x, y, r] of [[15, -8, 8], [18, 2, 6.4], [12, -18, 9], [0, -23, 9.6], [-12, -18, 8.4], [16, 10, 5]] as const) disc(ctx, curl, x, y, r);
  ellipse(ctx, shade, 16, 3, 3.6, 5.6);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-17, -8);
  ctx.bezierCurveTo(-16, -25, 14, -26, 15, -6);
  ctx.bezierCurveTo(16, 8, 8, 17, -1, 23);
  ctx.quadraticCurveTo(-7, 25, -11, 19);
  ctx.quadraticCurveTo(-18, 8, -17, -8);
  ctx.fill();
  shape(ctx, shade, [[15, -6], [14, 4], [8, 14], [-1, 23], [4, 12], [9, 2]]);
  for (const x of [-13, 7]) ellipse(ctx, fade(pink, 0.45), x, 6.6, 4, 2.4);
  // Yeux mi-clos qui glissent vers elle, sourcils en accent circonflexe
  const glance = Math.sin(time * 0.8) * 0.8;
  for (const [x, w] of [[-9.6, 4.4], [4, 5]] as const) {
    ellipse(ctx, PAPER, x, -2, w, 3.4);
    disc(ctx, '#8c3148', x - 1.8 + glance, -1.4, 2.3);
    disc(ctx, INK, x - 2 + glance, -1.4, 1.2);
    shape(ctx, shade, [[x - w - 0.8, -6], [x + w + 0.8, -6], [x + w + 0.8, x > 0 ? -3.6 : -1.8], [x - w - 0.8, x > 0 ? -1.4 : -3.6]]);
    stroke(ctx, INK, 1.2, [[x - w - 0.8, x > 0 ? -1.4 : -3.6], [x + w + 0.8, x > 0 ? -3.6 : -1.8]]);
  }
  const wicked = Math.max(0, Math.sin(time * 1.7)) * 2;
  stroke(ctx, HAIR_DARK, 2.6, [[-17, -12 - wicked], [-12, -11 - wicked * 0.5], [-5, -6.4]]);
  stroke(ctx, HAIR_DARK, 2.6, [[-0.6, -6.4], [6, -12 - wicked * 0.5], [12, -13.4 - wicked]]);
  shape(ctx, light, [[-4.4, -2], [-10.4, 6.6], [-4.4, 8]]);
  stroke(ctx, shade, 1.2, [[-10.4, 6.6], [-7, 8.6], [-3.6, 7]]);
  // Rictus en coin, une canine, moustache et bouc en pointe
  shape(ctx, '#5c2028', [[-12.6, 11.4], [-4, 13], [9, 7], [6, 14], [-2, 17.4], [-9, 16]]);
  shape(ctx, PAPER, [[-11.8, 11.7], [-4, 13.2], [8.2, 7.8], [6, 11.6], [-3, 15], [-9.6, 14]]);
  shape(ctx, PAPER, [[2, 12], [5, 10.6], [4.4, 16]]);
  stroke(ctx, HAIR_DARK, 1.8, [[-6.4, 10], [-11, 9.6], [-15.4, 11.4], [-17.6, 8.6]]);
  stroke(ctx, HAIR_DARK, 1.8, [[-5.4, 10], [0, 9], [6, 9.4], [9.6, 5]]);
  shape(ctx, HAIR_DARK, [[-9.4, 19], [-1.4, 19.4], [-7.4, 32]]);
  // Boucles et auréole de travers
  for (const [x, y, r] of [[-15, -13, 5], [-9, -19, 6], [-1, -21, 6.4], [7, -19, 6], [13, -13, 5.6]] as const) {
    disc(ctx, curl, x, y, r);
    disc(ctx, curlLight, x - 1.4, y - 1.6, r * 0.5);
  }
  ctx.strokeStyle = '#ffe3ec';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(5, -37 + Math.sin(time * 3) * 0.8, 14, 4.2, 0.32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Petits cœurs qui s'échappent, peu crédibles
  for (let i = 0; i < 5; i++) {
    const age = (time * 0.35 + i / 5) % 1;
    heart(-30 + hash(i) * 80 + Math.sin(time * 2 + i) * 4, -60 - age * 96, 3 + hash(i + 9) * 2, fade(i % 2 ? pink : RED, 1 - age));
  }
}

/** Le présentateur qui sort de la cuisine, ses fiches sous le bras : il a déjà tout lu. */
export function drawHost(ctx: Context, time: number): void {
  const suit = '#5b6785';
  const dark = '#3d4664';
  const light = '#8491b3';
  const skin = { skin: '#dfa98a', light: '#f3cbb0', shade: '#b57a62' };
  const hair = '#6d5a52';
  const breath = Math.sin(time * 1.6) * 0.8;
  const talk = Math.max(0, Math.sin(time * 9)) * 0.8;
  const nod = Math.sin(time * 1.2);

  // Jambes plantées là, on ne passe pas
  for (const [x, color] of [[14, dark], [-11, suit]] as const) {
    shape(ctx, color, [[x - 9, -66], [x + 9, -66], [x + 8, -5], [x - 6, -5]]);
    stroke(ctx, fade(INK, 0.3), 1, [[x, -58], [x + 1, -7]]);
    shape(ctx, INK, [[x - 6, -7], [x + 8, -7], [x + 9, 0], [x - 17, 0], [x - 15, -4]]);
    stroke(ctx, '#46516f', 1, [[x - 13, -3.4], [x - 5, -5.4]]);
  }
  // Fiches de la conversation, serrées contre lui
  limb(ctx, dark, [[22, -102 - breath], [34, -86], [35, -74], [20, -70]], 7.4, 5.4);
  // Veste ouverte sur chemise bleue et cravate
  shape(ctx, suit, [[-27, -104 - breath], [-10, -113 - breath], [12, -113 - breath], [28, -103 - breath], [25, -80], [27, -56], [-23, -56], [-23, -80]]);
  shape(ctx, dark, [[12, -113 - breath], [28, -103 - breath], [25, -80], [27, -56], [9, -56]]);
  shape(ctx, '#bcd3f2', [[-10, -113 - breath], [10, -113 - breath], [0, -68]]);
  shape(ctx, RED_DARK, [[-4.4, -109 - breath], [2.4, -109 - breath], [1.4, -103 - breath], [4, -76], [-0.6, -69], [-4.4, -77], [-3, -103 - breath]]);
  for (let i = 0; i < 4; i++) stroke(ctx, '#e88a86', 1.1, [[-3.6, -96 + i * 7 - breath], [2.8, -99 + i * 7 - breath]]);
  shape(ctx, light, [[-11, -113 - breath], [-1, -68], [-16, -92], [-11, -95], [-18, -100]]);
  shape(ctx, suit, [[11, -113 - breath], [1, -68], [17, -92], [12, -95], [19, -100]]);
  disc(ctx, INK, 0, -62, 1.2);
  shape(ctx, PAPER, [[12, -91], [19, -92], [19, -88], [12, -87]]);
  // Micro-cravate
  box(ctx, INK, -9, -91 - breath, 2.4, 5);
  ctx.save();
  ctx.translate(18, -70);
  ctx.rotate(-0.16 + nod * 0.03);
  for (let i = 3; i >= 0; i--) box(ctx, i % 2 ? '#d5deef' : PAPER, -15 + i * 1.4, -12 - i * 1.4, 27, 21);
  for (let i = 0; i < 5; i++) box(ctx, i === 2 ? RED : '#8c9ab8', -12, -9 + i * 3.4, i % 2 ? 14 : 20, 1.2);
  ctx.restore();
  ellipse(ctx, skin.skin, 9, -67, 5, 3.6, -0.3);
  for (let i = 0; i < 3; i++) stroke(ctx, skin.shade, 0.6, [[6 + i * 2, -69], [7 + i * 2, -65]]);
  // L'autre main invite à s'asseoir
  const hand: Point = [-45, -82 + nod * 3 - talk * 3];
  limb(ctx, suit, [[-22, -103 - breath], [-34, -88], [-32, -74], [-40, -79 + nod * 3 - talk * 2]], 7.6, 5);
  limb(ctx, light, [[-23, -105 - breath], [-34, -91], [-34, -79], [-39, -81 + nod * 3]], 1.8, 1, [0, -2]);
  disc(ctx, '#bcd3f2', -41, -80 + nod * 3 - talk * 2, 4.6);
  ellipse(ctx, skin.skin, hand[0], hand[1], 6, 3.4, 0.3);
  for (let i = 0; i < 4; i++) stroke(ctx, skin.skin, 2.2, [[hand[0] - 2, hand[1]], [hand[0] - 9 + i * 0.6, hand[1] - 3 + i * 2.2]]);
  stroke(ctx, skin.skin, 2.4, [[hand[0] + 1, hand[1] - 1], [hand[0] - 1, hand[1] - 7]]);

  // Tête : mâchoire carrée, tempes grises, sourcil qui attend une explication
  shape(ctx, skin.shade, [[-6, -122 - breath], [8, -123 - breath], [10, -111 - breath], [0, -104 - breath], [-9, -111 - breath]]);
  ctx.save();
  ctx.translate(-1, -135 - breath);
  ctx.rotate(-0.05 + nod * 0.03);
  ctx.scale(1.26, 1.26);
  shape(ctx, skin.shade, [[9, 2], [8.6, 10], [1, 16], [4, 6]]);
  visage(ctx, { ...skin, brow: '#51423d', iris: '#4f7fb5', lips: '#a8625a', arch: 1.9, open: talk });
  shape(ctx, skin.skin, [[-9.4, 8], [-8.4, 14.6], [-4, 16.6], [2, 16], [8, 10.4], [5, 8], [0, 12.4], [-6.4, 13]]);
  if (talk > 0.05) ellipse(ctx, '#5c2028', -3.6, 10, 3, 0.8 + talk * 1.9);
  stroke(ctx, '#a8625a', 1.3, [[-7, 9.6], [-4.4, 9 - talk], [-0.4, 9.2]]);
  stroke(ctx, skin.shade, 0.7, [[-5.4, 13.8], [-3.4, 13.4]]);
  for (const line of [[[0.8, 6], [2.2, 8.4], [1.4, 11]], [[-6, -9.4], [0, -10], [5, -9.2]]] as const) stroke(ctx, fade(skin.shade, 0.8), 0.6, line);
  for (const x of [-6.6, 2]) stroke(ctx, fade(skin.shade, 0.8), 0.7, [[x - 1.8, 3], [x + 1.8, 2.8]]);
  shape(ctx, hair, [[-10.6, -6.4], [-11.4, -12], [-8, -18], [0, -20.6], [8, -18.6], [12, -11.4], [12, 2], [9.6, 2.6], [8.8, -5], [6.4, -9.4], [-1, -11.6], [-7, -10.4]]);
  shape(ctx, '#93827a', [[-10.4, -11], [-7, -16.8], [1, -19], [8, -16], [0, -15.4], [-6, -12.4]]);
  shape(ctx, '#b9b4b8', [[9.2, -9], [12, -8], [12, 2], [9.8, 2.4], [8.9, -4]]);
  ctx.restore();
}
