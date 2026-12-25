import { box, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, tuft, type Context, type Painting, type Point } from '../paint';
import { signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { bistroTable, drawGulls, parasol, skyPainting } from './props';

const HAZE = '#f0dcc8';
const WOOD = '#b98a62';
const WOOD_LIGHT = '#d9ae82';
const WOOD_DARK = '#7d5a44';
const SOIL = '#5a4038';
const LEAF = '#4f8f5b';
const LEAF_LIGHT = '#86bd6c';
const LEAF_DARK = '#2f6550';
const CLAY = '#cf7a55';
const CLAY_DARK = '#a85a40';
const TOMATO = '#e8504a';
const CREAM = '#fff6e6';
const ZINC = '#8fa3b8';
const ZINC_DARK = '#6d8199';
const IRON = '#3c4f5c';
const BULB = '#ffc9a0';

/** Tours et grands ensembles perdus dans la brume. */
function createSkyline(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(12);
    for (let x = 6; x < width - 50; x += 26 + random() * 34) {
      const w = 24 + random() * 24;
      const h = 90 + random() * 88;
      box(ctx, random() < 0.5 ? '#b5c3d2' : '#c4cbd6', x, BASE - h, w, h);
      for (let y = BASE - h + 7; y < BASE - 20; y += 7) box(ctx, fade('#ffffff', 0.25), x + 3, y, w - 6, 2);
      if (random() < 0.35) stroke(ctx, '#b5c3d2', 1.2, [[x + w / 2, BASE - h], [x + w / 2, BASE - h - 16]]);
    }
    mist(ctx, width, 90, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

interface Block { x: number; width: number; height: number; wall: string; shade: string; awning: string }

/** Immeuble à balcons fleuris. */
function block(ctx: Context, random: () => number, { x, width, height, wall, shade, awning }: Block): void {
  const top = BASE - height;
  box(ctx, wall, x, top, width, height);
  box(ctx, shade, x + width * 0.86, top, width * 0.14, height);
  box(ctx, shade, x - 2, top - 3, width + 4, 5);
  box(ctx, shade, x + width * 0.2, top - 14, 18, 12);
  stroke(ctx, IRON, 0.9, [[x + width * 0.66, top - 2], [x + width * 0.66, top - 20]]);
  for (const dy of [-19, -15, -11]) stroke(ctx, IRON, 0.8, [[x + width * 0.66 - 5, top + dy], [x + width * 0.66 + 5, top + dy]]);
  const columns = Math.max(2, Math.floor(width / 27));
  const step = (width * 0.86) / columns;
  for (let y = top + 9; y < BASE - 14; y += 24) {
    for (let column = 0; column < columns; column++) {
      const wx = x + step * column + (step - 18) / 2;
      box(ctx, random() < 0.22 ? '#ffe0bd' : '#7c9bb0', wx, y, 18, 14);
      box(ctx, fade('#ffffff', 0.3), wx + 2, y + 1, 3, 12);
      box(ctx, wall, wx + 8.4, y, 1.2, 14);
      if (random() < 0.3) shape(ctx, awning, [[wx - 1, y - 2], [wx + 19, y - 2], [wx + 21, y + 5], [wx - 3, y + 5]]);
      // Balcon, avec sa jardinière ou son linge
      box(ctx, shade, wx - 3, y + 14, 24, 2);
      for (let bar = 0; bar <= 6; bar++) box(ctx, fade(IRON, 0.7), wx - 2.4 + bar * 3.7, y + 7.4, 0.7, 7);
      box(ctx, fade(IRON, 0.7), wx - 3, y + 7, 24, 0.9);
      const deco = random();
      if (deco < 0.45) for (let i = 0; i < 6; i++) disc(ctx, i % 3 ? LEAF : i ? '#f08a9b' : LEAF_LIGHT, wx - 1 + i * 4, y + 7 + random() * 3, 2.2);
      else if (deco < 0.6) for (let i = 0; i < 3; i++) box(ctx, ['#f7f8ff', '#e8a0a8', '#8fc1cf'][i]!, wx + i * 6, y + 7.6, 4.6, 6 - i);
    }
  }
}

function createBlocks(scale: number): Layer {
  const width = 1180;
  const blocks: Block[] = [
    { x: 14, width: 112, height: 150, wall: '#f0d9bd', shade: '#d9bb9c', awning: '#e8795a' },
    { x: 142, width: 84, height: 116, wall: '#dfa98c', shade: '#c58c72', awning: CREAM },
    { x: 246, width: 126, height: 172, wall: '#e9e3dc', shade: '#c9c5c6', awning: '#5f9aa8' },
    { x: 392, width: 90, height: 130, wall: '#e6c39c', shade: '#cba57f', awning: '#e8795a' },
    { x: 500, width: 110, height: 104, wall: '#c9d3cf', shade: '#a9b8b6', awning: '#e8a0a8' },
    { x: 632, width: 104, height: 162, wall: '#f0d2c0', shade: '#d6b09c', awning: '#5f9aa8' },
    { x: 754, width: 88, height: 122, wall: '#d99a7e', shade: '#bd7f66', awning: CREAM },
    { x: 860, width: 128, height: 146, wall: '#efe6d6', shade: '#d0c3b2', awning: '#e8795a' },
    { x: 1008, width: 150, height: 112, wall: '#e3bf9f', shade: '#c7a183', awning: '#5f9aa8' },
  ];
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(37);
    for (const each of blocks) block(ctx, random, each);
    mist(ctx, width, BASE - 120, BASE, 0.6, HAZE);
  });
  return { ...painting, depth: 0.16, chimneys: [] };
}

/** Le grand immeuble d'en face, mangé par la verdure. Le centre est à la moitié de la largeur. */
function createGreenTower(scale: number): Painting {
  return paint(170, BASE, scale, (ctx) => {
    const random = seeded(73);
    box(ctx, '#dfe3e4', 35, 26, 100, BASE);
    box(ctx, '#bcc6cc', 117, 26, 18, BASE);
    for (let y = 34; y < BASE - 20; y += 25) {
      for (const x of [41, 67, 93]) {
        box(ctx, random() < 0.25 ? '#ffe0bd' : '#86a6b8', x, y, 21, 16);
        box(ctx, fade('#ffffff', 0.35), x + 2, y + 1, 4, 14);
      }
      const shift = (y / 25) % 2 < 1 ? -7 : 5;
      box(ctx, '#f4f5f2', 28 + shift, y + 16, 112, 4);
      for (let i = 0; i < 15; i++) {
        const x = 32 + shift + i * 7.3;
        disc(ctx, [LEAF, LEAF_DARK, LEAF_LIGHT][i % 3]!, x, y + 14 - random() * 3, 3.4 + random() * 2.6);
        if (random() < 0.3) stroke(ctx, LEAF, 1.6, [[x, y + 18], [x + 1, y + 23 + random() * 7]]);
      }
      const x = 46 + shift + random() * 74;
      stroke(ctx, WOOD_DARK, 1.2, [[x, y + 15], [x, y + 5]]);
      disc(ctx, LEAF, x, y + 2, 6);
      disc(ctx, LEAF_LIGHT, x - 1.6, y, 3.6);
    }
    for (let i = 0; i < 12; i++) disc(ctx, i % 2 ? LEAF : LEAF_LIGHT, 38 + i * 8.4, 24 - random() * 4, 6);
    mist(ctx, 170, 110, BASE, 0.8, HAZE);
  });
}

interface Mansard { x: number; width: number; height: number }

const MANSARDS: readonly Mansard[] = [
  { x: 20, width: 190, height: 74 }, { x: 236, width: 150, height: 92 }, { x: 410, width: 210, height: 68 },
  { x: 646, width: 160, height: 86 }, { x: 830, width: 200, height: 72 }, { x: 1056, width: 164, height: 90 },
];

function mansard(ctx: Context, random: () => number, { x, width, height }: Mansard): void {
  const top = BASE - height;
  for (const at of [0.16, 0.78]) {
    const cx = x + width * at;
    box(ctx, '#d6a98a', cx, top - 20, 22, 24);
    box(ctx, '#bd8d70', cx - 1, top - 21, 24, 3);
    for (const dx of [3, 9, 15]) box(ctx, CLAY, cx + dx, top - 28, 4, 8);
  }
  shape(ctx, ZINC, [[x, top + 34], [x + 10, top], [x + width - 10, top], [x + width, top + 34]]);
  box(ctx, '#aebdcd', x + 9, top - 1.5, width - 18, 3);
  for (let rx = x + 18; rx < x + width - 12; rx += 11) stroke(ctx, ZINC_DARK, 0.7, [[rx, top + 2], [rx, top + 33]]);
  box(ctx, '#ecdcc6', x, top + 34, width, height);
  box(ctx, '#d3bfa6', x - 2, top + 33, width + 4, 4);
  for (let i = 0; i < Math.floor(width / 40); i++) {
    const wx = x + 22 + i * 40;
    shape(ctx, '#ecdcc6', [[wx - 3, top + 30], [wx - 3, top + 10], [wx + 7, top + 4], [wx + 17, top + 10], [wx + 17, top + 30]]);
    shape(ctx, ZINC_DARK, [[wx - 5, top + 11], [wx + 7, top + 2.6], [wx + 19, top + 11], [wx + 7, top + 5.6]]);
    box(ctx, random() < 0.4 ? '#ffe0bd' : '#7c9bb0', wx, top + 12, 14, 18);
    box(ctx, '#ecdcc6', wx + 6.3, top + 12, 1.4, 18);
    for (let f = 0; f < 5; f++) disc(ctx, f % 2 ? '#f08a9b' : LEAF, wx + f * 3.4, top + 30 - random() * 2, 2);
    box(ctx, '#7c9bb0', wx, top + 44, 14, height);
    for (const side of [-6, 14.6]) box(ctx, '#b9c4c9', wx + side, top + 44, 5.4, height);
  }
}

function drawCat(ctx: Context, x: number, y: number, time: number, color: string): void {
  const step = Math.sin(time * 7);
  const facing = Math.cos(time * 0.3 + x) < 0 ? -1 : 1;
  ctx.save();
  ctx.translate(x + Math.sin(time * 0.3 + x) * 34, y);
  ctx.scale(facing, 1);
  for (const [dx, swing] of [[-5, step], [-3, -step], [4, step], [6, -step]] as const) stroke(ctx, color, 1.5, [[dx, -5], [dx + swing * 1.6, 0]]);
  ellipse(ctx, color, 0, -6.4, 7.6, 3);
  disc(ctx, color, 8.4, -9.4, 2.9);
  for (const dx of [6.6, 9.4]) shape(ctx, color, [[dx - 1, -11], [dx + 0.3, -14.4], [dx + 1.6, -11]]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-7, -7);
  ctx.quadraticCurveTo(-13, -8, -12 + Math.sin(time * 2) * 2, -17);
  ctx.stroke();
  ctx.restore();
}

/** Toits de zinc voisins, où passent les chats. */
function createRoofs(scale: number): Layer {
  const painting = paint(1240, BASE, scale, (ctx) => {
    const random = seeded(58);
    for (const each of MANSARDS) mansard(ctx, random, each);
    mist(ctx, 1240, BASE - 60, BASE, 0.45, HAZE);
  });
  return {
    ...painting,
    depth: 0.36,
    chimneys: [[56, BASE - 102], [962, BASE - 100]],
    animate(ctx, time, isVisible) {
      for (const [i, color] of [[0, '#3f4650'], [2, '#d98a5f'], [4, '#f4efe6']] as const) {
        const { x, width, height } = MANSARDS[i]!;
        if (isVisible(x + width / 2)) drawCat(ctx, x + width * 0.48, BASE - height - 1, time, color);
      }
    },
  };
}

/** Garde-corps de la terrasse : grimpantes, jardinières et guirlande. */
function createRailing(scale: number): Layer {
  const width = 1200;
  const span = width / 5;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(19);
    for (let x = 4; x < width; x += 8) box(ctx, IRON, x, BASE - 40, 1.4, 40);
    box(ctx, IRON, 0, BASE - 42, width, 3);
    box(ctx, IRON, 0, BASE - 8, width, 1.8);
    for (let i = 0; i < 5; i++) {
      const x = 60 + span * i;
      box(ctx, WOOD_DARK, x - 2, BASE - 104, 4, 104);
      // Grimpante enroulée autour du mât
      for (let n = 0; n < 26; n++) ellipse(ctx, [LEAF, LEAF_DARK, LEAF_LIGHT][n % 3]!, x + Math.sin(n * 1.1) * 7, BASE - 4 - n * 3.4, 4.6, 2.8, n);
      for (let n = 0; n < 5; n++) disc(ctx, '#e6a3d0', x + Math.sin(n * 2.3) * 7, BASE - 20 - n * 15, 2.2);
      ctx.strokeStyle = IRON;
      ctx.lineWidth = 0.9;
      for (const from of i === 4 ? [x, x - width] : [x]) {
        ctx.beginPath();
        ctx.moveTo(from, BASE - 102);
        ctx.quadraticCurveTo(from + span / 2, BASE - 62, from + span, BASE - 102);
        ctx.stroke();
      }
      const box0 = x + 58;
      box(ctx, CLAY, box0, BASE - 46, 118, 13);
      box(ctx, CLAY_DARK, box0, BASE - 36, 118, 3);
      for (let n = 0; n < 30; n++) {
        const px = box0 + 3 + random() * 112;
        ellipse(ctx, n % 2 ? LEAF : LEAF_LIGHT, px, BASE - 48 - random() * 9, 4, 2.6, random() * 3);
      }
      for (let n = 0; n < 10; n++) disc(ctx, i % 2 ? '#f08a9b' : '#f7f1ff', box0 + 6 + n * 11.6, BASE - 53 - random() * 7, 2.4);
      for (let n = 0; n < 7; n++) stroke(ctx, LEAF, 1.5, [[box0 + 8 + n * 17, BASE - 44], [box0 + 6 + n * 17, BASE - 30 + random() * 8]]);
    }
  });
  return {
    ...painting,
    depth: 0.66,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (let i = 0; i < 50; i++) {
        const t = ((i % 10) + 0.5) / 10;
        const x = (60 + span * (Math.floor(i / 10) + t)) % width;
        if (!isVisible(x)) continue;
        const y = BASE - 102 + 80 * t * (1 - t) + 2.4;
        halo(ctx, BULB, x, y, 9, 0.35 + Math.sin(time * 1.5 + i * 2) * 0.12);
        disc(ctx, '#fff1e2', x, y, 1.9);
      }
    },
  };
}

function planter(ctx: Context, x: number, width: number, height: number): void {
  const top = BASE - height;
  for (const dx of [3, width - 7]) box(ctx, WOOD_DARK, x + dx, BASE - 4, 4, 5);
  box(ctx, WOOD, x, top, width, height - 3);
  for (let y = top + 7; y < BASE - 5; y += 7) box(ctx, WOOD_DARK, x, y, width, 1);
  for (const dx of [0, width - 4]) box(ctx, WOOD_LIGHT, x + dx, top - 1, 4, height - 2);
  box(ctx, SOIL, x + 3, top - 2, width - 6, 4);
}

/** Étiquette plantée dans un bac. */
function tag(ctx: Context, x: number, y: number, text: string): void {
  const half = text.length * 2.3 + 4;
  box(ctx, WOOD_LIGHT, x - 0.9, y - 6, 1.8, 14);
  box(ctx, CREAM, x - half, y - 14, half * 2, 11);
  ctx.fillStyle = LEAF_DARK;
  ctx.font = '600 9.5px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 5.4);
}

function tomatoPlant(ctx: Context, random: () => number, x: number, y: number, height: number): void {
  stroke(ctx, WOOD_LIGHT, 1.6, [[x, y], [x, y - height - 5]]);
  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    ellipse(ctx, [LEAF, LEAF_DARK, LEAF_LIGHT][i % 3]!, x + (random() - 0.5) * 18 * (1.1 - t), y - 3 - t * height, 5.4 - t * 2, 3, random() * 3);
  }
  for (let i = 0; i < 6; i++) {
    const cx = x + (i % 2 ? 1 : -1) * (3 + random() * 6);
    const cy = y - 6 - (i / 6) * height * 0.8;
    disc(ctx, i === 5 ? '#a9c76c' : TOMATO, cx, cy, 3);
    disc(ctx, fade('#ffffff', 0.6), cx - 1, cy - 1, 0.8);
    stroke(ctx, LEAF_DARK, 0.9, [[cx - 1.6, cy - 2.6], [cx + 1.6, cy - 2.6]]);
  }
}

function lettuce(ctx: Context, x: number, y: number, light: string, dark: string): void {
  for (let i = 0; i < 7; i++) ellipse(ctx, i % 2 ? dark : light, x + (i - 3) * 2.2, y - 4 - (3 - Math.abs(i - 3)) * 1.1, 3, 5.4, (i - 3) * 0.3);
  ellipse(ctx, light, x, y - 5, 3.4, 4);
}

/** Fanes de carotte, et le haut de la carotte qui dépasse. */
function carrot(ctx: Context, x: number, y: number): void {
  ellipse(ctx, '#f08a45', x, y - 0.6, 2.6, 2.2);
  for (const lean of [-6, -3, 0, 3, 6]) {
    stroke(ctx, LEAF, 1.1, [[x, y - 2], [x + lean, y - 14 + Math.abs(lean) * 0.5]]);
    disc(ctx, LEAF_LIGHT, x + lean, y - 14 + Math.abs(lean) * 0.5, 1.7);
  }
}

function pot(ctx: Context, random: () => number, x: number, size: number, leaf: string, flower?: string): void {
  for (let i = 0; i < 15; i++) ellipse(ctx, i % 3 ? leaf : LEAF_LIGHT, x + (random() - 0.5) * size * 1.5, BASE - size * (0.95 + random() * 0.75), size * 0.24, size * 0.15, random() * 3);
  if (flower) for (let i = 0; i < 6; i++) disc(ctx, flower, x + (i - 2.5) * size * 0.26, BASE - size * (1.3 + random() * 0.45), size * 0.1);
  shape(ctx, CLAY, [[x - size * 0.5, BASE - size], [x + size * 0.5, BASE - size], [x + size * 0.36, BASE], [x - size * 0.36, BASE]]);
  box(ctx, CLAY_DARK, x - size * 0.56, BASE - size, size * 1.12, size * 0.2);
}

function wateringCan(ctx: Context, x: number): void {
  const color = '#5f9aa8';
  shape(ctx, color, [[x, BASE], [x + 1, BASE - 17], [x + 18, BASE - 17], [x + 19, BASE]]);
  shape(ctx, '#4a7f8d', [[x + 14, BASE], [x + 13, BASE - 17], [x + 18, BASE - 17], [x + 19, BASE]]);
  stroke(ctx, color, 2.6, [[x + 1, BASE - 5], [x - 11, BASE - 19]]);
  shape(ctx, color, [[x - 15, BASE - 17], [x - 8, BASE - 23], [x - 9, BASE - 17.6]]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x + 14, BASE - 17, 8, -2.6, 1);
  ctx.stroke();
}

/** Treille de haricots et ses fleurs. */
function beanTrellis(ctx: Context, random: () => number, x: number): void {
  for (let i = 0; i < 4; i++) stroke(ctx, WOOD_LIGHT, 1.8, [[x + i * 16, BASE - 16], [x + 24, BASE - 88]]);
  for (let i = 0; i < 46; i++) {
    const t = random();
    ellipse(ctx, [LEAF, LEAF_DARK, LEAF_LIGHT][i % 3]!, x + 24 + (random() - 0.5) * 54 * (1.05 - t), BASE - 18 - t * 66, 4.4, 3, random() * 3);
  }
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const px = x + 24 + Math.sin(i * 2.6) * 22 * (1 - t);
    stroke(ctx, '#a9d07e', 1.8, [[px, BASE - 24 - t * 54], [px + 1.4, BASE - 14 - t * 54]]);
  }
  for (let i = 0; i < 5; i++) disc(ctx, '#f7a6b8', x + 24 + Math.sin(i * 1.7) * 14, BASE - 34 - i * 9, 2);
}

function deckchair(ctx: Context, x: number): void {
  stroke(ctx, WOOD_DARK, 2.4, [[x, BASE], [x + 34, BASE - 34]]);
  stroke(ctx, WOOD_DARK, 2.4, [[x + 32, BASE], [x + 6, BASE - 16]]);
  const cloth: Point[] = [[x + 4, BASE - 14], [x + 14, BASE - 11], [x + 24, BASE - 18], [x + 35, BASE - 36], [x + 31, BASE - 38], [x + 20, BASE - 21], [x + 13, BASE - 15], [x + 4, BASE - 17]];
  shape(ctx, CREAM, cloth);
  shape(ctx, '#5f9aa8', cloth.map(([px, py]): Point => [px, py + 1.4]).slice(0, 4).concat([[x + 33, BASE - 36.6], [x + 22, BASE - 19.4], [x + 13, BASE - 13.4], [x + 4, BASE - 15.4]]));
}

const GARDEN_WIDTH = 1440;
/** Fleurs où les abeilles butinent. */
const BLOOMS: readonly Point[] = [[372, BASE - 50], [640, BASE - 60], [1110, BASE - 44], [1330, BASE - 40]];

/** Le potager : bacs de bois, pots de terre et coin repas. */
function createGarden(scale: number): Layer {
  const painting = paint(GARDEN_WIDTH, BASE, scale, (ctx) => {
    const random = seeded(83);
    planter(ctx, 40, 128, 30);
    for (const dx of [18, 46, 74, 102]) tomatoPlant(ctx, random, 40 + dx, BASE - 30, 40 + random() * 10);
    tag(ctx, 154, BASE - 32, 'Tomates');
    wateringCan(ctx, 196);
    signpost(ctx, 286, ['Terrasse', 'Arrosage : ce soir'], { board: WOOD_LIGHT, shade: WOOD_DARK, ink: '#3a2a2a' });
    pot(ctx, random, 372, 26, LEAF, '#c9a3e8');
    pot(ctx, random, 402, 18, LEAF_DARK);
    planter(ctx, 440, 120, 24);
    for (let i = 0; i < 7; i++) lettuce(ctx, 454 + i * 13.4, BASE - 25, i % 3 === 1 ? '#c98aa0' : '#b5d97e', i % 3 === 1 ? '#8f5068' : '#7fb35c');
    tag(ctx, 548, BASE - 26, 'Salades');
    planter(ctx, 604, 84, 18);
    beanTrellis(ctx, random, 622);
    parasol(ctx, 770, 98, 46, '#e8795a', CREAM, WOOD_DARK);
    bistroTable(ctx, 770, IRON, CREAM, '#8fc1cf');
    planter(ctx, 850, 124, 26);
    for (let i = 0; i < 7; i++) carrot(ctx, 864 + i * 13, BASE - 27);
    tag(ctx, 958, BASE - 28, 'Carottes');
    deckchair(ctx, 1000);
    pot(ctx, random, 1078, 16, '#6fae5e');
    pot(ctx, random, 1110, 24, LEAF, '#f08a9b');
    planter(ctx, 1150, 132, 22);
    // Courgettes et fraises
    for (let i = 0; i < 12; i++) ellipse(ctx, i % 2 ? LEAF : LEAF_LIGHT, 1162 + i * 9.4, BASE - 28 - random() * 9, 7, 4.4, (random() - 0.5) * 1.4);
    for (let i = 0; i < 4; i++) ellipse(ctx, '#3f7d4d', 1172 + i * 16, BASE - 24, 7, 2.4, 0.2);
    for (let i = 0; i < 6; i++) shape(ctx, TOMATO, [[1232 + i * 8, BASE - 24], [1237 + i * 8, BASE - 24], [1234.5 + i * 8, BASE - 17.6]]);
    tag(ctx, 1268, BASE - 24, 'Fraises');
    pot(ctx, random, 1330, 22, LEAF_DARK, '#f7f1ff');
    pot(ctx, random, 1362, 28, LEAF);
    tag(ctx, 1390, BASE - 8, 'Basilic');
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, y] of BLOOMS) {
        if (!isVisible(x)) continue;
        for (let bee = 0; bee < 2; bee++) {
          const phase = time * (1.3 + bee * 0.4) + x + bee * 2;
          const bx = x + Math.sin(phase) * 16;
          const by = y + Math.sin(phase * 2.3) * 7;
          ellipse(ctx, fade('#ffffff', 0.8), bx, by - 1.8, 1.2, 1.8 + Math.sin(time * 50) * 0.6);
          ellipse(ctx, '#e09a3f', bx, by, 2.2, 1.5);
          box(ctx, '#4a3238', bx - 0.4, by - 1.5, 0.9, 3);
        }
      }
    },
  };
}

/** Lames de bois, puis la façade de l'immeuble et les voisins du dessous. */
function createGround(scale: number): Painting {
  const width = 1000;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(27);
    box(ctx, '#d99a7e', 0, 0, width, GROUND_DEPTH);
    for (let row = 0; row < 11; row++) {
      for (let x = row % 2 ? 0 : 10; x < width; x += 20) box(ctx, fade(random() < 0.5 ? '#c9836a' : '#e6b096', 0.55), x + 0.6, 20 + row * 6, Math.min(18.8, width - x), 5);
    }
    for (let i = 0; i < 8; i++) {
      const x = 32 + i * 125;
      const lit = i % 3 !== 1;
      box(ctx, CREAM, x - 4, 32, 68, 56);
      box(ctx, lit ? '#ffdcb5' : '#6f8fa3', x, 36, 60, 52);
      if (lit) {
        // Voisin à sa fenêtre, ou étagère de plantes
        if (i % 2) {
          disc(ctx, '#a8674e', x + 30, 56, 6);
          disc(ctx, '#4a3238', x + 30, 52.6, 5.6);
          disc(ctx, '#a8674e', x + 30.6, 57, 4.6);
          shape(ctx, '#5f9aa8', [[x + 18, 88], [x + 22, 65], [x + 38, 65], [x + 42, 88]]);
        } else {
          box(ctx, WOOD, x + 8, 66, 44, 2.4);
          for (let n = 0; n < 4; n++) {
            box(ctx, CLAY, x + 11 + n * 11, 60, 7, 6);
            for (let l = 0; l < 4; l++) ellipse(ctx, l % 2 ? LEAF : LEAF_LIGHT, x + 11 + n * 11 + l * 2.4, 57 - (l % 2) * 3, 2, 3.4, l - 1.5);
          }
        }
        for (const side of [0, 48]) shape(ctx, fade('#ffffff', 0.75), [[x + side, 36], [x + side + 12, 36], [x + side + (side ? 12 : 7), 88], [x + side + (side ? 5 : 0), 88]]);
      } else shape(ctx, fade('#ffffff', 0.25), [[x + 8, 36], [x + 20, 36], [x + 4, 88], [x, 88], [x, 64]]);
      box(ctx, CREAM, x + 28.8, 36, 2.4, 52);
    }
    box(ctx, '#ecdcc6', 0, 13, width, 7);
    box(ctx, '#c9b098', 0, 18.6, width, 2);
    box(ctx, WOOD, 0, 0, width, 13);
    for (let x = 0; x < width; x += 25) {
      box(ctx, x % 50 ? WOOD : '#c4956c', x, 0, 25, 11);
      box(ctx, WOOD_DARK, x, 1, 1, 11);
      disc(ctx, WOOD_DARK, x + 4, 6, 0.7);
      disc(ctx, WOOD_DARK, x + 21, 6, 0.7);
    }
    box(ctx, WOOD_LIGHT, 0, -0.6, width, 2.4);
    box(ctx, WOOD_DARK, 0, 11, width, 2);
  });
}

/** Feuillages dans l'ombre, tout près. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(49);
    const dark = '#1f4a42';
    const darker = '#17393a';
    for (const [x, w] of [[60, 210], [430, 150], [760, 240], [1180, 190]] as const) {
      for (let i = 0; i < w / 4; i++) {
        const px = x + 8 + random() * (w - 16);
        const h = 24 + random() * 34;
        stroke(ctx, dark, 1.6, [[px, height - 14], [px + (random() - 0.5) * 10, height - 14 - h]]);
        for (let n = 1; n < 5; n++) ellipse(ctx, n % 2 ? dark : darker, px + (n % 2 ? 4 : -4), height - 14 - (h * n) / 5, 5.4, 2.8, n % 2 ? -0.5 : 0.5);
      }
      for (let i = 0; i < 6; i++) tuft(ctx, random, darker, x + 14 + random() * (w - 28), height - 12, 26);
      shape(ctx, '#4a332f', [[x, height - 18], [x + w, height - 18], [x + w - 4, height], [x + 4, height]]);
      box(ctx, '#5e4239', x - 2, height - 20, w + 4, 4);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un bac de semis ; haute, une pergola couverte de vigne. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      for (const x of [4, width / 2 - 2.5, width - 9]) {
        box(ctx, WOOD_DARK, x, 6, 5, height);
        box(ctx, WOOD, x, 6, 2, height);
        stroke(ctx, WOOD_DARK, 2, [[x + 2.5, 26], [x + (x < width / 2 ? 18 : -13), 10]]);
      }
      for (let i = 0; i < width / 3; i++) {
        const x = 5 + random() * (width - 10);
        ellipse(ctx, [LEAF, LEAF_DARK, LEAF_LIGHT][i % 3]!, x, 9 + random() ** 2 * 14, 5, 3.4, random() * 3);
      }
      for (let i = 0; i < 4; i++) {
        const x = 18 + (i * (width - 36)) / 3;
        for (const [dx, dy] of [[-2.4, 0], [2.4, 0], [0, 0.4], [-1.3, 3.6], [1.3, 3.6], [0, 7]] as const) disc(ctx, dy > 3 ? '#7a5296' : '#95699f', x + dx, 20 + dy, 2.3);
      }
      box(ctx, WOOD, 0, 0, width, 7);
      for (let x = 4; x < width; x += 12) box(ctx, WOOD_DARK, x, 5, 4, 4);
    } else {
      box(ctx, WOOD, 1, 3, width - 2, height);
      for (let y = 12; y < height - 2; y += 9) box(ctx, WOOD_DARK, 1, y, width - 2, 1.2);
      for (let x = 1; x < width - 4; x += (width - 6) / 3) box(ctx, WOOD_LIGHT, x, 3, 4, height);
      for (let i = 0; i < width / 5; i++) ellipse(ctx, i % 2 ? LEAF : LEAF_LIGHT, 5 + random() * (width - 10), 5 + random() * 6, 4.4, 2.8, random() * 3);
      for (let i = 0; i < width / 18; i++) disc(ctx, TOMATO, 9 + i * 18, 9 + random() * 3, 2.4);
    }
    box(ctx, WOOD_LIGHT, 0, -0.6, width, 3);
  });
}

function drawButterflies(ctx: Context, view: View): void {
  drawGulls(ctx, view, 5, '#4a5f70');
  const { width, height, camera, time } = view;
  const span = width + 60;
  for (let i = 0; i < 6; i++) {
    const drift = hash(i + 60) * span - camera * 0.9 + Math.sin(time * 0.8 + i * 2) * 40;
    const x = (((drift % span) + span) % span) - 30;
    const y = height * (0.45 + hash(i + 70) * 0.2) + Math.sin(time * 1.9 + i) * 14;
    const wing = 1 + Math.abs(Math.sin(time * 11 + i)) * 3;
    for (const side of [-1, 1]) ellipse(ctx, ['#f7f1ff', '#f5a08a', '#a9c9f0'][i % 3]!, x + side * wing * 0.7, y, wing, 3, side * 0.5);
    box(ctx, '#4a3238', x - 0.5, y - 2.4, 1, 5);
  }
}

/** Terrasse : un potager en bacs sur le toit, face aux immeubles. */
export function createTerraceDecor(scale: number): Decor {
  const tower = createGreenTower(scale);
  return {
    layers: [createSkyline, createBlocks, createRoofs, createRailing, createGarden].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#e6c39c', '#fff6e6', LEAF_LIGHT],
    snowy: false,
    birds: { body: '#a5785c', wing: '#7d5a44', beak: '#e08a4f' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#5fa8cf', '#94c9dc', '#d5e4dc', '#fbe3c6'], { color: '#fff6e4', radius: 15, x: 0.27, y: 0.34 }, { color: '#ffffff', alpha: 0.26 }, 31),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(tower.image, x - 85, groundY - BASE, tower.width, tower.height),
    drawWeather: drawButterflies,
  };
}
