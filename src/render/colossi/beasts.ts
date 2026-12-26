import { box, disc, ellipse, fade, hash, mapleLeaf, RED, RED_DARK, shape, stroke, type Context, type Point } from '../paint';
import { baldHead } from '../passersby';
import { INK, limb, PAPER, type Curve } from './anatomy';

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
