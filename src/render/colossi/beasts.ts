import { box, disc, ellipse, fade, halo, hash, mapleLeaf, RED, RED_DARK, shape, stroke, type Context, type Point } from '../paint';
import { baldHead } from '../passersby';
import { along, INK, limb, PAPER, type Curve } from './anatomy';

/** Ramure palmée, dessinée vers la gauche ; `side` la retourne. */
function antler(ctx: Context, side: 1 | -1, bone: string, edge: string): void {
  ctx.save();
  ctx.scale(side, 1);
  stroke(ctx, edge, 6, [[-4, 0], [-16, -6], [-24, -12]]);
  shape(ctx, edge, [[-16, -4], [-30, -4], [-44, -8], [-40, -13], [-54, -20], [-46, -23], [-56, -34], [-46, -33], [-50, -46], [-40, -40], [-38, -50], [-30, -36], [-22, -22], [-12, -10]]);
  shape(ctx, bone, [[-17, -7], [-30, -8], [-39, -11], [-36, -15], [-48, -21], [-41, -24], [-50, -32], [-42, -32], [-45, -41], [-37, -36], [-36, -44], [-28, -32], [-20, -20]]);
  ctx.restore();
}

/** Orignal grand comme un chalet, en écharpe. */
export function drawMoose(ctx: Context, time: number): void {
  const coat = '#6a4a3a';
  const dark = '#46302b';
  const light = '#8d6850';
  const pale = '#b09a88';
  const breath = Math.sin(time * 1.5);
  const nod = Math.sin(time * 0.9) * 0.06;

  for (const [x, lift, color] of [[50, 0, dark], [-14, 0, dark]] as const) {
    limb(ctx, color, [[x, -58], [x + 5, -42], [x - 4, -30], [x, -8 - lift]], 11, 4.4);
    shape(ctx, INK, [[x - 6, 0], [x - 4, -8], [x + 4, -8], [x + 5, 0]]);
  }
  // Corps à bosse
  const body: Curve = [[-22, -82 - breath], [2, -92 - breath], [34, -78], [54, -72]];
  limb(ctx, coat, body, 29, 22);
  limb(ctx, light, body, 11, 8, [-2, -15]);
  disc(ctx, coat, -14, -92 - breath, 24);
  for (let i = 0; i < 46; i++) {
    const t = hash(i);
    const x = -24 + t * 84;
    const y = -104 + t * 18 + hash(i + 60) * (42 - t * 8);
    stroke(ctx, fade(dark, 0.5), 1, [[x, y], [x + 3, y + 5]]);
  }
  shape(ctx, dark, [[72, -82], [80, -76], [78 + breath, -62], [73, -66]]);
  // Poitrail hirsute
  const shaggy: Point[] = [[-46, -92], [-10, -92]];
  for (let i = 0; i <= 8; i++) shaggy.push([-10 - i * 4.2, i % 2 ? -44 + hash(i) * 4 : -56]);
  shape(ctx, dark, shaggy);
  for (const x of [62, -30]) {
    limb(ctx, coat, [[x, -60], [x + 6, -42], [x - 5, -32], [x, -8]], 12.5, 5);
    limb(ctx, pale, [[x - 1, -30], [x - 1, -24], [x, -16], [x, -9]], 5.4, 4.8);
    shape(ctx, INK, [[x - 8, 0], [x - 5, -8], [x + 5, -8], [x + 6, 0]]);
    stroke(ctx, pale, 0.8, [[x - 1, 0], [x - 1, -6]]);
  }

  ctx.save();
  ctx.translate(-36, -106 - breath);
  ctx.rotate(nod);
  ctx.save();
  ctx.translate(4, -4);
  antler(ctx, -1, '#c9b394', '#94795f');
  ctx.restore();
  limb(ctx, coat, [[14, 8], [6, 4], [0, 2], [-4, 0]], 19, 13);
  shape(ctx, dark, [[6, -9], [22, -18], [17, -4]]);
  shape(ctx, dark, [[-14, 22], [-6, 24], [-8, 41 + breath], [-13, 36]]);
  // Long museau tombant
  limb(ctx, coat, [[-2, -1], [-16, 2], [-24, 12], [-30, 22]], 12.5, 10.5);
  limb(ctx, light, [[-6, -6], [-17, -4], [-26, 6], [-34, 17]], 4, 3);
  limb(ctx, pale, [[-28, 22], [-31, 23], [-33, 25], [-34, 27]], 10, 7.6);
  ellipse(ctx, INK, -39, 19, 2, 3, 0.6);
  stroke(ctx, dark, 1.4, [[-38, 32], [-30, 32], [-23, 27]]);
  ctx.save();
  ctx.translate(4, -8);
  antler(ctx, 1, '#e2cfb0', '#ab8f70');
  ctx.restore();
  ellipse(ctx, PAPER, -12, 1, 4, 3.4);
  disc(ctx, INK, -13, 1.4, 2.2);
  stroke(ctx, dark, 2.4, [[-17, -3.4], [-11, -5], [-6, -2.6]]);
  ctx.restore();

  // Écharpe à feuille d'érable
  shape(ctx, RED_DARK, [[-44, -84], [-20, -80], [-4, -104], [4, -96], [-14, -70], [-42, -74]]);
  shape(ctx, RED, [[-46, -82], [-22, -78], [-5, -102], [1, -97], [-16, -71], [-44, -75]]);
  const flap = Math.sin(time * 2.4) * 3;
  shape(ctx, RED, [[-26, -76], [-13, -75], [-12 + flap, -42], [-27 + flap, -42]]);
  mapleLeaf(ctx, PAPER, -19.5 + flap * 0.6, -54, 5.4);
  for (let i = 0; i < 5; i++) stroke(ctx, RED_DARK, 1.4, [[-25 + i * 3 + flap, -42], [-25 + i * 3 + flap * 1.2, -38]]);
  // Souffle dans l'air froid
  const puff = (time * 0.5) % 1;
  for (let i = 0; i < 4; i++) disc(ctx, fade('#ffffff', 0.34 * (1 - puff)), -80 - puff * 22 - i * 5, -82 - puff * 8 + (i % 2) * 4, 3 + puff * 6);
}

/** La tête du jeune homme, agrandie et centrée sur ses yeux. */
function grownHead(ctx: Context, x: number, y: number, size: number, talking = false): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.translate(0, 43);
  baldHead(ctx, talking);
  ctx.restore();
}

/** Gorille à dos argenté, posé sur ses poings, une tasse de café grande comme un seau à la main. */
export function drawGorilla(ctx: Context, time: number): void {
  const fur = '#2c3449';
  const dark = '#1b2133';
  const light = '#475372';
  const silver = '#9aa7c2';
  const skin = '#5a5a6e';
  const breath = Math.sin(time * 1.6) * 1.2;
  const sip = Math.max(0, Math.sin(time * 0.9)) ** 3;

  // Jambe et bras du fond
  limb(ctx, dark, [[34, -44], [28, -30], [36, -18], [32, -7]], 14, 9);
  ellipse(ctx, dark, 27, -4, 13, 5);
  limb(ctx, dark, [[-8, -80], [2, -56], [-6, -30], [-4, -8]], 15, 10);
  ellipse(ctx, skin, -7, -5, 10, 6);
  // Tronc voûté et selle argentée
  const back: Curve = [[-14, -92 - breath], [10, -90 - breath], [38, -72], [46, -42]];
  limb(ctx, fur, back, 27, 25);
  limb(ctx, silver, [[0, -100 - breath], [22, -98], [46, -80], [58, -52]], 8, 9, [-1, 0]);
  limb(ctx, fade(light, 0.6), [[-8, -78], [8, -72], [24, -58], [30, -46]], 9, 7);
  for (let i = 0; i < 40; i++) {
    const t = hash(i);
    const x = -10 + t * 66;
    const y = -104 + t * t * 46 + hash(i + 40) * 20;
    stroke(ctx, fade(i % 3 ? dark : PAPER, 0.32), 1, [[x, y], [x + 4, y + 5]]);
  }
  limb(ctx, fur, [[50, -42], [40, -26], [54, -18], [50, -7]], 17, 10);
  ellipse(ctx, dark, 43, -4.6, 16, 5.4);
  for (let i = 0; i < 4; i++) disc(ctx, skin, 30 + i * 4, -3, 2.6);

  // Le visage du jeune homme, au-dessus du poitrail
  ctx.save();
  ctx.translate(-28, -92 - breath);
  ellipse(ctx, fur, 2, 9, 21, 15);
  ctx.rotate(sip * 0.05);
  grownHead(ctx, -4, -15, 3.3, Math.sin(time * 7) > 0.3 && sip < 0.1);
  ctx.restore();
  limb(ctx, fur, [[-38, -76 - breath], [-34, -70 - breath], [-22, -70], [-10, -76]], 8, 12);
  limb(ctx, light, [[-42, -79 - breath], [-36, -75 - breath], [-28, -74], [-20, -78]], 2.4, 3);

  // Bras avant, tasse fumante
  const cup: Point = [-52, -52 - sip * 26];
  limb(ctx, fur, [[-20, -88], [-10, -60], [-26, -44], [cup[0] + 15, cup[1] + 6]], 17, 9);
  limb(ctx, light, [[-22, -92], [-15, -66], [-24, -52], [cup[0] + 18, cup[1] + 2]], 5, 3);
  shape(ctx, '#d9e2f2', [[cup[0] - 13, cup[1] - 9], [cup[0] + 11, cup[1] - 9], [cup[0] + 9, cup[1] + 13], [cup[0] - 10, cup[1] + 13]]);
  shape(ctx, PAPER, [[cup[0] - 13, cup[1] - 9], [cup[0] - 2, cup[1] - 9], [cup[0] - 3, cup[1] + 13], [cup[0] - 10, cup[1] + 13]]);
  ellipse(ctx, '#4a2a20', cup[0] - 1, cup[1] - 9, 11.4, 2.4);
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cup[0] - 14, cup[1] + 1, 5.4, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  for (let i = 0; i < 4; i++) stroke(ctx, skin, 4.4, [[cup[0] + 13, cup[1] - 3 + i * 4], [cup[0] + 4, cup[1] - 2 + i * 4]]);
  box(ctx, RED, cup[0] - 11.4, cup[1] + 6, 12, 2.4);
  for (const i of [0, 1]) {
    const drift = (time * 0.6 + i * 0.5) % 1;
    const x = cup[0] - 5 + i * 7;
    stroke(ctx, fade(PAPER, 0.5 * (1 - drift)), 2, [[x, cup[1] - 13 - drift * 14], [x + 3, cup[1] - 18 - drift * 14], [x, cup[1] - 23 - drift * 14]]);
  }
}

/** Huître grande ouverte, sa perle dans la chair et un quartier de citron pour l'accueil. */
export function drawOyster(ctx: Context, time: number, damage: number): void {
  const breath = Math.sin(time * 1.6);
  const shell = '#6f7484';
  const dark = '#4a4f60';
  const light = '#9aa1b0';
  const nacre = '#e9e6ee';
  // Valve du haut, dressée derrière
  ctx.save();
  ctx.translate(44, -34);
  ctx.rotate(-0.06 + breath * 0.025 + damage * 0.12);
  const upper: Point[] = [[4, 6], [16, -26], [14, -62], [2, -92], [-22, -110], [-48, -106], [-74, -88], [-88, -58], [-84, -28], [-70, -4]];
  shape(ctx, dark, upper.map(([x, y]): Point => [x * 1.08 + 5, y * 1.05 - 1]));
  for (let i = 0; i < 9; i++) shape(ctx, i % 2 ? shell : light, [[-86 + i * 11, -70 - Math.sin((i / 8) * Math.PI) * 36], [-76 + i * 11, -78 - Math.sin((i / 8) * Math.PI) * 38], [-72 + i * 11, -62 - Math.sin((i / 8) * Math.PI) * 32]]);
  shape(ctx, nacre, upper);
  shape(ctx, '#cfcbe0', [[4, 6], [16, -26], [14, -62], [2, -92], [-6, -60], [-14, -20], [-40, 0]]);
  shape(ctx, '#ffffff', [[-76, -58], [-62, -82], [-40, -94], [-52, -74], [-66, -48]]);
  ellipse(ctx, '#a893b8', -10, -36, 10, 14, 0.4);
  ctx.restore();
  // Valve du bas, feuilletée
  shape(ctx, dark, [[-66, -34], [58, -40], [64, -24], [44, -4], [10, 0], [-34, 0], [-62, -12]]);
  for (let i = 0; i < 10; i++) {
    const x = -60 + i * 12;
    shape(ctx, i % 2 ? shell : light, [[x - 4, -30 + (i % 3) * 2], [x + 12, -33], [x + 10, -14 + (i % 2) * 4], [x + 2, -9]]);
  }
  for (let i = 0; i < 7; i++) stroke(ctx, fade(dark, 0.8), 1.6, [[-54 + i * 16, -24], [-46 + i * 15, -14], [-40 + i * 13, -3]]);
  ellipse(ctx, nacre, -4, -38, 60, 9);
  // Chair, perle et regard humide
  const flesh: Point[] = [];
  for (let i = 0; i <= 30; i++) {
    const angle = (i / 30) * Math.PI * 2;
    flesh.push([-6 + Math.cos(angle) * (50 + Math.sin(i * 2.6 + time * 2) * 3), -44 + Math.sin(angle) * (13 + Math.sin(i * 3.1 + time * 2.4) * 2.4) - breath]);
  }
  shape(ctx, '#5d5866', flesh.map(([x, y]): Point => [x, y + 3]));
  shape(ctx, '#c9b9b4', flesh);
  ellipse(ctx, '#e8dcd4', -16, -50 - breath, 28, 7);
  halo(ctx, '#ffffff', 26, -57, 24, 0.7);
  disc(ctx, '#d8d2e6', 26, -57 - breath, 11);
  disc(ctx, '#f8f5ff', 24, -59 - breath, 8);
  disc(ctx, '#ffffff', 21.6, -62 - breath, 2.6);
  const blink = Math.sin(time * 1.3) > 0.97 ? 0.1 : 1;
  for (const [x, y] of [[-33, -72], [-13, -76]] as const) {
    limb(ctx, '#c9b9b4', [[x + 5, -50], [x + 4, -58], [x, -64], [x, y]], 5, 4.4);
    disc(ctx, '#c9b9b4', x, y - breath, 8.6);
    ellipse(ctx, PAPER, x - 1, y - breath, 6.6, 6.6 * blink);
    ellipse(ctx, INK, x - 3.4, y - breath + 0.6, 3.2, 3.2 * blink);
    disc(ctx, PAPER, x - 4.4, y - breath - 0.8, 1);
  }
  stroke(ctx, '#7b6470', 2.4, [[-40, -50 - breath], [-30, -46 - breath], [-18, -48 - breath]]);
  // Citron
  shape(ctx, '#dcc94a', [[-60, -40], [-38, -30], [-46, -20], [-60, -22], [-67, -32]]);
  shape(ctx, '#f7f0b8', [[-60, -40], [-38, -30], [-62, -34]]);
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.7 + i / 6) % 1;
    disc(ctx, fade('#d9efff', 0.8 * (1 - t)), -52 + hash(i) * 90, -58 - t * 44, 1.6 + hash(i + 9) * 2);
  }
}

/** Serpent des sentiers, avec la tête du jeune homme. Randonneur jusqu'au bout de la queue. */
export function drawSnake(ctx: Context, time: number): void {
  const skin = '#5f8a54';
  const dark = '#3d6140';
  const light = '#96b872';
  const belly = '#d9cf9c';
  const sway = Math.sin(time * 1.4) * 5;
  const coils: [Curve, number, number][] = [
    [[[70, -5], [60, -30 + sway], [44, -12], [30, -9]], 2, 8],
    [[[34, -11], [70, -14], [62, -38], [0, -36]], 13, 13],
    [[[-52, -14], [-40, -44], [40, -52], [44, -28]], 14, 14],
    [[[-52, -16], [-50, -14], [40, -14], [46, -22]], 14, 14],
  ];
  for (const [curve, from, to] of coils) {
    limb(ctx, dark, curve, from, to, [0, 1.6]);
    limb(ctx, skin, curve, from * 0.92, to * 0.92, [0, -1]);
    limb(ctx, light, curve, from * 0.36, to * 0.36, [0, -from * 0.5]);
    for (let i = 1; i < 10; i++) {
      const [x, y] = along(curve, i / 10);
      const r = (from + ((to - from) * i) / 10) * 0.55;
      shape(ctx, dark, [[x - r, y], [x, y - r * 0.8], [x + r, y], [x, y + r * 0.8]]);
    }
  }
  const neck: Curve = [[26, -40], [52, -74], [-30, -76], [-6 + sway, -112]];
  limb(ctx, dark, neck, 15, 11, [1.4, 1]);
  limb(ctx, skin, neck, 14, 10);
  limb(ctx, belly, neck, 7, 6, [-6, 1]);
  for (let i = 1; i < 14; i++) {
    const [x, y] = along(neck, i / 14);
    stroke(ctx, fade('#a3935f', 0.8), 1.1, [[x - 12, y], [x - 1, y + 2]]);
    shape(ctx, dark, [[x + 3, y], [x + 7, y - 4], [x + 11, y], [x + 7, y + 4]]);
  }
  const hiss = Math.sin(time * 2.4) > 0.5;
  ctx.save();
  ctx.translate(-4 + sway, -127);
  ctx.rotate(Math.sin(time * 1.4) * 0.05);
  if (hiss) {
    const flick = Math.sin(time * 22) * 2;
    stroke(ctx, RED, 2, [[-14, 12], [-26, 14 + flick], [-34, 10 + flick]]);
    stroke(ctx, RED, 2, [[-26, 14 + flick], [-33, 18 + flick]]);
  }
  grownHead(ctx, 0, 0, 3.4, hiss);
  // Chapeau de brousse
  ellipse(ctx, '#7c5f3e', 1, -13, 25, 4.6, 0.06);
  shape(ctx, '#a5835a', [[-14, -14], [-11, -28], [1, -25], [12, -28], [16, -13]]);
  shape(ctx, INK, [[-14, -17], [16, -16], [16, -13], [-14, -14]]);
  ctx.restore();
  // Foulard de marcheur
  shape(ctx, RED_DARK, [[-19 + sway, -108], [12 + sway, -108], [15 + sway, -92], [-16 + sway, -92]]);
  shape(ctx, RED, [[-20 + sway, -110], [11 + sway, -110], [13 + sway, -97], [-17 + sway, -97]]);
  shape(ctx, RED, [[8 + sway, -106], [26 + sway * 1.4, -98 + Math.sin(time * 5) * 3], [22 + sway * 1.4, -88 + Math.sin(time * 5) * 3], [7 + sway, -98]]);
}

/** Merle dodu, avec la tête du jeune homme. Il sautille et bat des ailes. */
export function drawGreatBlackbird(ctx: Context, time: number): void {
  const plume = '#1c2030';
  const dark = '#10131e';
  const sheen = '#3c4a70';
  const leg = '#d9803e';
  const hop = Math.max(0, Math.sin(time * 4)) ** 2 * 7;
  const flap = Math.sin(time * 9) * (hop > 0.6 ? 1 : 0.15);
  const y = -hop;
  for (const x of [16, -8]) {
    stroke(ctx, leg, 4, [[x + 2, y - 34], [x + 5, y - 18], [x, y - 3]]);
    for (const toe of [-14, -7, 9]) stroke(ctx, leg, 3, [[x, y - 3], [x + toe, y - 0.6]]);
  }
  // Queue et corps rond
  shape(ctx, dark, [[34, y - 62], [84, y - 50 + flap * 3], [90, y - 38 + flap * 3], [76, y - 36], [36, y - 40]]);
  shape(ctx, plume, [[34, y - 64], [80, y - 58 + flap * 3], [86, y - 47 + flap * 3], [36, y - 48]]);
  limb(ctx, plume, [[-14, y - 74], [4, y - 60], [22, y - 56], [38, y - 54]], 31, 16);
  limb(ctx, fade(sheen, 0.5), [[-32, y - 74], [-28, y - 58], [-14, y - 48], [4, y - 44]], 8, 5);
  for (let i = 0; i < 26; i++) {
    const x = -30 + hash(i) * 44;
    const fy = y - 84 + hash(i + 30) * 40;
    stroke(ctx, fade(sheen, 0.6), 1.2, [[x - 3, fy], [x, fy + 3], [x + 3, fy]]);
  }
  // Aile
  ctx.save();
  ctx.translate(2, y - 78);
  ctx.rotate(-Math.max(0, flap) * 0.9);
  shape(ctx, dark, [[-8, -8], [22, -10], [54, 12], [62, 30], [40, 30], [16, 26], [-4, 12]]);
  for (let i = 0; i < 4; i++) shape(ctx, i % 2 ? plume : sheen, [[4 + i * 7, 2 + i * 2], [30 + i * 8, 10 + i * 4], [34 + i * 7, 17 + i * 4], [8 + i * 6, 11 + i * 3]]);
  ctx.restore();
  ctx.save();
  ctx.translate(-20, y - 120);
  ctx.rotate(Math.sin(time * 4) * 0.08);
  grownHead(ctx, 0, 0, 3.5, Math.sin(time * 6) > 0.2);
  // Huppe
  for (let i = 0; i < 3; i++) shape(ctx, i === 1 ? sheen : plume, [[-2 + i * 4, -21], [4 + i * 4, -22], [8 + i * 6, -36 + i * 5 + Math.sin(time * 5 + i) * 1.5]]);
  ctx.restore();
  // Collerette de plumes au ras du menton
  for (let i = 0; i < 11; i++) {
    const angle = Math.PI * (0.02 + i * 0.096);
    const [x, fy] = [-17 + Math.cos(angle) * 20, y - 100 + Math.sin(angle) * 9];
    shape(ctx, i % 2 ? plume : dark, [[x - 7, fy - 6], [x + 7, fy - 6], [x + Math.cos(angle) * 9, fy + 11]]);
  }
  disc(ctx, plume, -10, y - 88, 11);
  // Trille
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.6 + i / 3) % 1;
    const nx = -46 - t * 30;
    const ny = y - 122 - Math.sin(t * 5 + i) * 7 - t * 14;
    ellipse(ctx, fade(PAPER, 1 - t), nx, ny, 3.4, 2.6, -0.4);
    stroke(ctx, fade(PAPER, 1 - t), 1.4, [[nx + 3, ny - 1], [nx + 3, ny - 12], [nx + 8, ny - 9]]);
  }
}
