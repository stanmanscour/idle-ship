import { box, brush, disc, ellipse, fade, halo, mist, paint, seeded, shape, snowCap, SNOW, SNOW_SHADE, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { spruce } from './land';
import { LAYER_HEIGHT as BASE, type Layer } from './layer';

/** Lumière des foyers, orangée pour ne pas être prise pour une pièce. */
export const GLOW = '#ffb27a';
const DUSK_MIST = '#c9c3e6';
const BULBS = [GLOW, '#ff8f86', '#a5e0cf', '#fff1e2'];

/** Rocheuse aux arêtes vives, neige accrochée côté lumière. */
function rockyPeak(ctx: Context, random: () => number, x: number, width: number, height: number, rock: string, snow: string): void {
  const top = BASE - height;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    left.push([x - width * 0.5 * t - (random() - 0.5) * width * 0.06, top + height * t ** 0.9]);
    right.push([x + width * 0.5 * t + (random() - 0.5) * width * 0.06, top + height * t ** 0.9]);
  }
  shape(ctx, rock, [[x, top], ...right, ...left.slice().reverse()]);
  shape(ctx, snow, [[x, top], [x + width * 0.05, top + height * 0.2], [x - width * 0.02, top + height * 0.34], [x + width * 0.03, top + height * 0.52], [x - width * 0.1, top + height * 0.44], [x - width * 0.16, top + height * 0.7], [x - width * 0.22, top + height * 0.52], ...left.slice(0, 3).reverse()]);
  for (let i = 0; i < 3; i++) stroke(ctx, snow, 1.6, [[x + width * (0.06 + i * 0.05), top + height * (0.16 + i * 0.12)], [x + width * (0.09 + i * 0.07), top + height * (0.34 + i * 0.13)]]);
}

/** Les Rocheuses rosies par le soir et une forêt d'épinettes. */
export function createHorizon(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(14);
    for (const [x, w, h] of [[150, 260, 138], [410, 280, 166], [660, 240, 128], [930, 290, 158]] as const) rockyPeak(ctx, random, x, w, h, '#94a3d6', '#ffe1dc');
    for (const [x, w, h] of [[280, 200, 98], [540, 210, 112], [800, 200, 104]] as const) rockyPeak(ctx, random, x, w, h, '#8094cb', '#eed3e4');
    mist(ctx, width, 120, BASE, 0.55, DUSK_MIST);
    for (let i = 0; i < 90; i++) {
      const x = 12 + random() * (width - 24);
      const h = 20 + random() * 26;
      shape(ctx, '#7088bd', [[x - h * 0.2, BASE], [x, BASE - 26 - h], [x + h * 0.2, BASE]]);
    }
    mist(ctx, width, 150, BASE, 0.7, DUSK_MIST);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Grande épinette illuminée ; les ampoules clignotent dans `twinkle`. */
interface Tree { x: number; y: number; height: number }

function twinkle(ctx: Context, { x, y, height }: Tree, time: number): void {
  for (let i = 0; i < 26; i++) {
    const t = (i + 0.5) / 26;
    const half = height * 0.2 * (1 - t * 0.85);
    const lit = 0.55 + Math.sin(time * 1.6 + i * 2.1) * 0.45;
    const bx = x + Math.sin(i * 2.4) * half;
    const by = y - height * (0.13 + t * 0.8);
    disc(ctx, fade(BULBS[i % 4]!, 0.25 * lit), bx, by, height * 0.026);
    disc(ctx, fade(BULBS[i % 4]!, 0.4 + 0.6 * lit), bx, by, height * 0.0105);
  }
}

const LODGE_TREE: Tree = { x: 262, y: 196, height: 128 };

/** Le grand chalet sur sa butte, fenêtres allumées. Le centre est à la moitié de la largeur. */
export function createLodge(scale: number): Painting {
  return paint(360, BASE, scale, (ctx) => {
    const random = seeded(91);
    for (const [x, h] of [[52, 78], [78, 98], [292, 92], [316, 70]] as const) spruce(ctx, random, x, 204, h, '#6079ae', SNOW);
    spruce(ctx, random, LODGE_TREE.x, LODGE_TREE.y, LODGE_TREE.height, '#4b6a92', SNOW);
    halo(ctx, GLOW, 168, 170, 120, 0.4);
    const wall = '#94706a';
    box(ctx, wall, 104, 150, 128, 46);
    for (let y = 154; y < 196; y += 5) box(ctx, '#7b5b5a', 104, y, 128, 1.2);
    // Cheminée de pierre
    box(ctx, '#8d86a6', 206, 84, 14, 60);
    for (let i = 0; i < 12; i++) box(ctx, '#a7a1bd', 207 + (i % 2) * 6, 88 + i * 4, 5, 2.4);
    snowCap(ctx, random, 205, 84, 16, 4);
    // Toit, puis pignon central
    shape(ctx, SNOW_SHADE, [[94, 155], [116, 112], [220, 112], [242, 155]]);
    shape(ctx, SNOW, [[94, 152], [116, 110], [220, 110], [242, 152], [204, 144], [168, 149], [130, 143]]);
    shape(ctx, wall, [[136, 196], [136, 142], [168, 98], [200, 142], [200, 196]]);
    for (let y = 122; y < 196; y += 5) {
      const half = Math.min(32, (y - 98) * 0.72);
      box(ctx, '#7b5b5a', 168 - half, y, half * 2, 1.2);
    }
    const pane = '#ffd2a0';
    shape(ctx, pane, [[151, 162], [151, 142], [168, 119], [185, 142], [185, 162]]);
    for (const x of [156.5, 167.4, 178.4]) box(ctx, wall, x, 118, 1.3, 46);
    box(ctx, wall, 150, 143, 36, 1.4);
    for (const x of [109, 121, 206, 218]) {
      halo(ctx, GLOW, x + 4, 171, 16, 0.6);
      box(ctx, pane, x, 164, 8, 13);
      box(ctx, wall, x + 3.5, 164, 1, 13);
      box(ctx, wall, x, 170, 8, 1);
      box(ctx, SNOW, x - 1, 177, 10, 1.6);
    }
    box(ctx, '#c8574f', 162, 172, 12, 24);
    ellipse(ctx, '#5d8a78', 168, 180, 3.4, 3.4);
    ellipse(ctx, '#c8574f', 168, 180, 1.8, 1.8);
    shape(ctx, SNOW_SHADE, [[128, 150], [168, 94], [208, 150], [203, 153], [168, 105], [133, 153]]);
    shape(ctx, SNOW, [[127, 148], [168, 90], [209, 148], [204, 150], [168, 100], [132, 150]]);
    // Butte
    const hill: Point[] = [];
    for (let x = 0; x <= 360; x += 6) hill.push([x, BASE - 78 * Math.sin((x / 360) * Math.PI) ** 0.7]);
    shape(ctx, vertical(ctx, 190, BASE, '#dfe2f8', '#aebde6'), [[0, BASE], ...hill, [360, BASE]]);
    brush(ctx, random, 70, [fade('#ffffff', 0.4), fade('#9fb0de', 0.35), fade('#ffdccb', 0.4)], 20, 196, 300, 64, 0.1);
    // Allée éclairée
    shape(ctx, fade(GLOW, 0.35), [[162, 195], [174, 195], [198, 222], [184, 250], [160, 250], [176, 222]]);
    mist(ctx, 360, 205, BASE, 0.75, DUSK_MIST);
  });
}

export function drawLodge(ctx: Context, lodge: Painting, x: number, groundY: number, time: number): void {
  const left = x - lodge.width / 2;
  const top = groundY - BASE;
  drawSmoke(ctx, left + 213, top + 80, time, 1.1);
  ctx.drawImage(lodge.image, left, top, lodge.width, lodge.height);
  twinkle(ctx, { ...LODGE_TREE, x: left + LODGE_TREE.x, y: top + LODGE_TREE.y }, time);
}

function house(ctx: Context, random: () => number, x: number, width: number, height: number, chimneys: Point[]): void {
  const eaves = BASE - height;
  const roof = width * 0.17 + 7;
  const wall = '#a07d74';
  const beam = '#83635f';
  for (const at of [0.28, 0.72]) {
    const cx = x + width * at;
    box(ctx, '#7a6470', cx, eaves - roof - 7, 7, roof);
    box(ctx, '#7a6470', cx - 1, eaves - roof - 8, 9, 2);
    snowCap(ctx, random, cx - 1, eaves - roof - 8, 9, 2.5);
    if (at < 0.5) chimneys.push([cx + 3.5, eaves - roof - 9]);
  }
  box(ctx, wall, x, eaves, width, height);
  box(ctx, fade('#5d4a58', 0.4), x + width * 0.8, eaves, width * 0.2, height);
  // Rondins empilés, bouts croisés aux angles
  for (let y = eaves + 5; y < BASE; y += 5.4) {
    box(ctx, beam, x, y, width, 1.3);
    box(ctx, fade(SNOW, 0.16), x, y - 3.6, width, 1);
    for (const side of [x - 1, x + width + 1]) disc(ctx, beam, side, y - 2, 2.5);
  }
  for (let i = 0; i < 6; i++) {
    if (random() < 0.25) continue;
    const wx = x + (width * (i + 0.5)) / 6 - 3;
    const lit = random() < 0.8;
    if (lit) halo(ctx, GLOW, wx + 3, eaves + 10, 15, 0.5);
    box(ctx, lit ? '#ffd2a0' : '#5d6d99', wx, eaves + 6, 6, 9);
    box(ctx, wall, wx + 2.7, eaves + 6, 0.7, 9);
    box(ctx, wall, wx, eaves + 10, 6, 0.7);
    box(ctx, SNOW_SHADE, wx - 0.8, eaves + 15, 7.6, 1.1);
  }
  shape(ctx, SNOW_SHADE, [[x - 5, eaves + 2], [x + width * 0.1, eaves - roof], [x + width * 0.9, eaves - roof], [x + width + 5, eaves + 2]]);
  shape(ctx, SNOW, [[x - 5, eaves + 0.5], [x + width * 0.1, eaves - roof], [x + width * 0.9, eaves - roof], [x + width * 0.78, eaves - roof * 0.3], [x + width * 0.4, eaves - roof * 0.45], [x + width * 0.2, eaves - 1]]);
  for (let i = 0; i < 5; i++) shape(ctx, '#7f98c5', [[x + random() * width * 0.8 + 4, eaves - 3 - random() * roof * 0.5], [x + random() * width * 0.8 + 12, eaves - 4], [x + random() * width * 0.8 + 6, eaves - 1]]);
  box(ctx, beam, x - 4, eaves + 1.5, width + 8, 1.4);
}

export function createVillage(scale: number): Layer {
  const chimneys: Point[] = [];
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(52);
    for (const x of [18, 36, 262, 284, 505, 540, 742, 900, 1010, 1032, 1056]) spruce(ctx, random, x, BASE + 4, 88 + random() * 34, '#5f78ad', SNOW);
    for (const [x, w, h] of [[50, 104, 66], [172, 72, 54], [300, 118, 72], [452, 78, 56], [560, 96, 62], [672, 64, 52], [770, 122, 70], [918, 78, 58]] as const) {
      house(ctx, random, x, w, h, chimneys);
    }
    mist(ctx, width, BASE - 70, BASE, 0.5, DUSK_MIST);
  });
  return { ...painting, depth: 0.2, chimneys };
}

const SKATERS = [
  { x: 240, reach: 70, coat: '#c8574f', hat: '#f4f8ff', size: 1 },
  { x: 330, reach: 46, coat: '#5d8a78', hat: '#ff8f86', size: 0.72 },
  { x: 640, reach: 90, coat: '#6d5b9c', hat: '#a5e0cf', size: 1 },
  { x: 700, reach: 90, coat: '#d98a5f', hat: '#c8574f', size: 0.95 },
  { x: 1050, reach: 80, coat: '#4f7fae', hat: '#ff8f86', size: 1 },
] as const;

function drawSkater(ctx: Context, x: number, y: number, { reach, coat, hat, size }: (typeof SKATERS)[number], time: number): void {
  const phase = time * 0.55 + x;
  const glide = Math.sin(time * 4 + x);
  ctx.save();
  ctx.translate(x + Math.sin(phase) * reach, y);
  ctx.scale(Math.cos(phase) < 0 ? -size : size, size);
  ellipse(ctx, fade('#7d93c9', 0.35), 0, 1, 9, 1.6);
  ctx.rotate(0.12);
  stroke(ctx, '#3f4a6b', 2.6, [[0, -11], [-2 - glide * 4, -1]]);
  stroke(ctx, '#3f4a6b', 2.6, [[0, -11], [2 + glide * 4, -1]]);
  shape(ctx, coat, [[-3.4, -21], [3, -21], [4.4, -9.4], [-4.4, -9.4]]);
  stroke(ctx, coat, 2.2, [[0, -19.4], [6, -14 - glide * 2]]);
  stroke(ctx, coat, 2.2, [[0, -19.4], [-6, -14 + glide * 2]]);
  // Écharpe au vent
  stroke(ctx, hat, 1.6, [[1, -21.4], [-5, -20.6 + glide * 0.6], [-9, -21.6 - glide]]);
  disc(ctx, '#e8b99a', 0.6, -24, 2.7);
  shape(ctx, hat, [[-2.6, -24.6], [-1.8, -27.6], [2, -27.8], [3.4, -24.8]]);
  disc(ctx, '#ffffff', 0, -28.4, 1.2);
  ctx.restore();
}

/** Étang gelé où l'on patine, sous des guirlandes tendues entre des mâts de bois. */
export function createPond(scale: number): Layer {
  const width = 1280;
  const span = width / 4;
  const shore = BASE - 56;
  const poles = Array.from({ length: 4 }, (_, i) => 60 + span * i);
  const trees: Tree[] = [{ x: 480, y: shore + 9, height: 118 }, { x: 1130, y: shore + 9, height: 104 }];
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(8);
    for (const x of [150, 178, 540, 800, 828, 1180]) spruce(ctx, random, x, shore + 6, 74 + random() * 26, '#4f6a9c', SNOW);
    for (const { x, y, height } of trees) spruce(ctx, random, x, y, height, '#41618a', SNOW);
    const bank: Point[] = [];
    for (let x = 0; x <= width; x += 8) bank.push([x, shore + Math.sin((x / width) * Math.PI * 12) * 3]);
    shape(ctx, '#e4e6fa', [[0, BASE], ...bank, [width, BASE]]);
    box(ctx, vertical(ctx, shore + 10, BASE, '#e9d3df', '#b9d3f0', '#a9c4ea'), 0, shore + 10, width, 46);
    for (let i = 0; i < 80; i++) {
      const x = random() * (width - 60);
      stroke(ctx, fade('#ffffff', 0.6), 0.8, [[x, shore + 13 + random() * 38], [x + 14 + random() * 34, shore + 13 + random() * 38]].map(([px], _, [first]): Point => [px!, first![1]!]));
    }
    for (const x of poles) {
      box(ctx, '#7b5f62', x - 1.6, shore - 62, 3.2, 72);
      snowCap(ctx, random, x - 3, shore - 62, 6, 2.4);
      snowCap(ctx, random, x - 6, shore + 9, 12, 4);
    }
    for (let i = -1; i < 4; i++) {
      ctx.strokeStyle = '#6b6a90';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(60 + span * i, shore - 58);
      ctx.quadraticCurveTo(60 + span * (i + 0.5), shore - 10, 60 + span * (i + 1), shore - 58);
      ctx.stroke();
    }
  });
  return {
    ...painting,
    depth: 0.42,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const tree of trees) if (isVisible(tree.x)) twinkle(ctx, tree, time);
      for (let i = 0; i < 72; i++) {
        const t = ((i % 18) + 0.5) / 18;
        const x = (60 + span * (Math.floor(i / 18) + t)) % width;
        if (!isVisible(x)) continue;
        const y = shore - 58 + 96 * t * (1 - t) + 2;
        const lit = 0.75 + Math.sin(time * 1.4 + i * 1.9) * 0.25;
        disc(ctx, fade(BULBS[i % 4]!, 0.28 * lit), x, y, 5);
        disc(ctx, fade(BULBS[i % 4]!, lit), x, y, 1.8);
      }
      for (const skater of SKATERS) if (isVisible(skater.x)) drawSkater(ctx, skater.x, shore + 27 + (skater.size < 0.9 ? 3 : 0), skater, time);
    },
  };
}

/** Orignal, large ramure et fanon au menton. */
function drawMoose(ctx: Context, x: number, y: number, size: number, time: number): void {
  const coat = '#80655f';
  const shade = '#664e4e';
  const graze = Math.max(0, Math.sin(time * 0.4 + x)) ** 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  for (const [lx, color] of [[-10, shade], [15, shade], [-14, coat], [11, coat]] as const) {
    shape(ctx, color, [[lx - 2.6, -24], [lx + 3, -24], [lx + 1.4, -10], [lx + 1.7, 0], [lx - 1.7, 0], [lx - 1.2, -10]]);
    shape(ctx, '#a9bfe0', [[lx - 1.3, -11], [lx + 1.4, -11], [lx + 1.7, -3], [lx - 1.6, -3]]);
  }
  shape(ctx, coat, [[-18, -36], [-12, -45], [-5, -42], [10, -39], [19, -37], [21, -29], [17, -22], [2, -20], [-13, -21], [-19, -28]]);
  shape(ctx, shade, [[-13, -21], [-2, -25], [17, -26], [17, -22], [2, -20]]);
  shape(ctx, SNOW, [[-14, -43], [-11, -46.4], [-5, -43.6], [10, -40.4], [18, -38], [8, -38], [-6, -41]]);
  ctx.translate(-16, -37);
  ctx.rotate(-graze * 0.7);
  shape(ctx, coat, [[4, -5], [-8, -8], [-12, 0], [2, 11]]);
  for (const side of [-1, 1]) {
    const w = side < 0 ? 1 : 0.7;
    shape(ctx, side < 0 ? '#d8c8ac' : '#b3a68f', [[-8, -8], [-8 + side * 6 * w, -14], [-8 + side * 17 * w, -16], [-8 + side * 22 * w, -27], [-8 + side * 17 * w, -23], [-8 + side * 15 * w, -30], [-8 + side * 11 * w, -23], [-8 + side * 8 * w, -29], [-8 + side * 6 * w, -20], [-8 + side * 2 * w, -13]]);
  }
  shape(ctx, coat, [[-4, -9], [-10, -10], [-21, 2], [-23, 7], [-19, 9.6], [-13, 7], [-5, 2]]);
  shape(ctx, shade, [[-13, 6], [-9, 4], [-10, 14]]);
  shape(ctx, shade, [[-5, -9], [2, -13], [0, -6]]);
  disc(ctx, '#0c1522', -11, -4, 0.9);
  disc(ctx, '#0c1522', -20.6, 5, 0.8);
  ctx.restore();
}

function drawRabbit(ctx: Context, x: number, y: number, time: number): void {
  const hop = Math.max(0, Math.sin(time * 2.2 + x)) ** 6 * 6;
  ctx.save();
  ctx.translate(x, y - hop);
  for (const [color, dy] of [['#a9b4dc', 0.8], ['#ffffff', 0]] as const) {
    ellipse(ctx, color, 0, -4 + dy, 5.4, 4);
    disc(ctx, color, -5, -8 + dy, 2.9);
    ellipse(ctx, color, -3.6, -13 + dy, 1.1, 3.6, 0.25);
    ellipse(ctx, color, -5.8, -13 + dy, 1.1, 3.6, -0.05);
    disc(ctx, color, 5.2, -5 + dy, 1.7);
  }
  disc(ctx, '#3f4a6b', -6, -8.4, 0.6);
  ctx.restore();
}

/** Congères, épinettes, lapins blancs et orignaux. */
export function createDrifts(scale: number): Layer {
  const width = 1240;
  const surface = (x: number) => {
    const turn = (x / width) * Math.PI * 2;
    return BASE - 20 - Math.sin(turn * 3) * 10 - Math.sin(turn * 8 + 1) * 4 - Math.sin(turn * 21) * 1.3;
  };
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(29);
    for (const x of [270, 298, 850, 1060, 1092, 1128]) spruce(ctx, random, x, surface(x) + 6, 74 + random() * 30, '#466693', SNOW);
    const top: Point[] = [];
    for (let x = 0; x <= width; x += 5) top.push([x, surface(x)]);
    shape(ctx, vertical(ctx, BASE - 38, BASE, '#eceafb', '#b3c4ea'), [[0, BASE], ...top, [width, BASE]]);
    brush(ctx, random, 260, [fade('#a3b6e2', 0.4), fade('#ffffff', 0.5), fade('#ffdccb', 0.45)], 0, BASE - 32, width - 30, 32, -0.12);
    for (let i = 0; i < 70; i++) {
      const x = 12 + random() * (width - 34);
      const y = surface(x) + random() * 14;
      const size = 2 + random() * 6;
      shape(ctx, '#8a99c4', [[x, y + size * 0.6], [x + size * 0.3, y - size * 0.4], [x + size * 1.2, y - size * 0.5], [x + size * 1.8, y + size * 0.6]]);
      shape(ctx, SNOW, [[x + size * 0.1, y], [x + size * 0.3, y - size * 0.6], [x + size * 1.2, y - size * 0.7], [x + size * 1.5, y - size * 0.1]]);
    }
    for (let i = 0; i < 24; i++) {
      const x = 12 + random() * (width - 24);
      tuft(ctx, random, '#8791bd', x, surface(x) + 1, 9);
    }
  });
  const herd = [[420, 1], [500, 0.8], [965, 1.05]] as const;
  const rabbits = [170, 196, 680, 730, 1190] as const;
  return {
    ...painting,
    depth: 0.68,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, size] of herd) if (isVisible(x)) drawMoose(ctx, x, surface(x) + 7, size, time);
      for (const x of rabbits) if (isVisible(x)) drawRabbit(ctx, x, surface(x) + 4, time);
    },
  };
}

/** Fumée claire que le vent couche. */
export function drawSmoke(ctx: Context, x: number, y: number, time: number, size: number): void {
  for (let i = 0; i < 18; i++) {
    const age = (time * 0.05 + i / 18 + x * 0.0001) % 1;
    disc(ctx, fade('#c4d6f3', 0.15 * (1 - age)), x + age * age * 48 * size + Math.sin(age * 8 + i) * 2, y - age * 40 * size, (1.6 + age * 9) * size);
  }
}
