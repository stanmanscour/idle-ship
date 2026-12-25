import { bareTree, box, brush, crack, disc, fade, mapleLeaf, NIGHT, paint, RED, RED_DARK, seeded, shape, SNOW, SNOW_SHADE, snowCap, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { signpost, spruce } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Layer } from './layer';

const STONE = '#354868';
const STONE_LIGHT = '#4c6288';
const STONE_DARK = '#243450';

/** Drapeau unifolié, usé par le vent. */
function flag(ctx: Context, random: () => number, x: number): void {
  stroke(ctx, STONE_DARK, 2.4, [[x, BASE], [x, BASE - 94]]);
  const tail: Point[] = [];
  for (let i = 0; i <= 6; i++) tail.push([x + 46 + (i % 2) * 3 - random() * 5, BASE - 62 - (6 - i) * 4.6]);
  shape(ctx, RED, [[x, BASE - 91], ...tail, [x, BASE - 62]]);
  shape(ctx, SNOW, [[x + 12, BASE - 91], [x + 35, BASE - 90.4], [x + 35, BASE - 62], [x + 12, BASE - 62]]);
  mapleLeaf(ctx, RED, x + 23.5, BASE - 76, 10);
  shape(ctx, fade(RED_DARK, 0.35), [[x + 5, BASE - 91], [x + 9, BASE - 91], [x + 8, BASE - 62], [x + 4, BASE - 62]]);
}

/** Érable entaillé, avec son seau pour l'eau d'érable. */
function sugarMaple(ctx: Context, random: () => number, x: number, size: number): void {
  bareTree(ctx, random, STONE_DARK, x, BASE + 2, size);
  for (let i = 0; i < 9; i++) mapleLeaf(ctx, i % 3 ? RED : RED_DARK, x + (random() - 0.5) * size * 1.7, BASE - size * (1.1 + random() * 1.1), 3 + random() * 2, random() * 6);
  shape(ctx, '#a9bfe0', [[x + 1, BASE - 25], [x + 10, BASE - 25], [x + 9, BASE - 14], [x + 2, BASE - 14]]);
  box(ctx, '#dce8fa', x + 0.6, BASE - 26, 9.8, 1.8);
  stroke(ctx, STONE_LIGHT, 1.4, [[x, BASE - 29], [x + 5, BASE - 27]]);
}

/** But de hockey oublié, crosse et palet. */
function hockeyGoal(ctx: Context, random: () => number, x: number): void {
  for (let i = 0; i <= 7; i++) stroke(ctx, fade(SNOW, 0.6), 0.7, [[x + i * 6.4, BASE - 32], [x + 6 + i * 5.6, BASE]]);
  for (let i = 1; i < 6; i++) stroke(ctx, fade(SNOW, 0.6), 0.7, [[x + i, BASE - 32 + i * 5.4], [x + 45 - i * 0.4, BASE - 32 + i * 5.4]]);
  stroke(ctx, RED, 3, [[x, BASE], [x, BASE - 33], [x + 46, BASE - 33], [x + 46, BASE]]);
  snowCap(ctx, random, x - 1, BASE - 34, 48, 3);
  stroke(ctx, '#8d6b52', 2.4, [[x + 66, BASE - 42], [x + 55, BASE - 3], [x + 46, BASE - 1]]);
  stroke(ctx, SNOW, 2.6, [[x + 54, BASE - 2.6], [x + 47, BASE - 1]]);
  box(ctx, '#0c1522', x + 26, BASE - 3, 7, 3);
}

/** Cairn de pierres dressées. */
function cairn(ctx: Context, random: () => number, x: number): void {
  for (const [dx, y, w, h] of [[-11, 17, 8, 17], [4, 17, 8, 17], [-14, 25, 29, 8], [-7, 36, 15, 11], [-20, 43, 40, 7], [-5, 54, 11, 11]] as const) {
    shape(ctx, STONE, [[x + dx, BASE - y + h], [x + dx + 0.8, BASE - y + 1], [x + dx + w - 1, BASE - y], [x + dx + w, BASE - y + h]]);
    shape(ctx, STONE_LIGHT, [[x + dx + 0.8, BASE - y + 1], [x + dx + w - 1, BASE - y], [x + dx + w * 0.7, BASE - y + h * 0.4], [x + dx + 1, BASE - y + h * 0.5]]);
  }
  snowCap(ctx, random, x - 20, BASE - 43, 14, 2.4);
  snowCap(ctx, random, x - 5, BASE - 54, 11, 3);
}

function pillar(ctx: Context, random: () => number, x: number, width: number, height: number): void {
  shape(ctx, vertical(ctx, BASE - height, BASE, STONE_LIGHT, STONE), [[x, BASE], [x + 0.5, BASE - height + 4], [x + width * 0.4, BASE - height], [x + width, BASE - height + 6], [x + width + 0.5, BASE]]);
  shape(ctx, fade(STONE_DARK, 0.6), [[x + width * 0.68, BASE], [x + width * 0.65, BASE - height + 4], [x + width, BASE - height + 6], [x + width, BASE]]);
  for (const dx of [0.3, 0.6]) stroke(ctx, STONE_DARK, 0.9, [[x + width * dx, BASE - height + 3], [x + width * dx + 1, BASE - height - 7]]);
  snowCap(ctx, random, x, BASE - height + 2, width, 4);
}

function grave(ctx: Context, random: () => number, x: number, lean: number): void {
  ctx.save();
  ctx.translate(x, BASE + 2);
  ctx.rotate(lean);
  box(ctx, STONE, -2.6, -30, 5.2, 30);
  box(ctx, STONE, -9, -23, 18, 5);
  box(ctx, STONE_DARK, 1, -30, 1.6, 30);
  snowCap(ctx, random, -9, -23, 18, 2.6);
  snowCap(ctx, random, -2.6, -30, 5.2, 2.6);
  ctx.restore();
}

function plantedSword(ctx: Context, x: number): void {
  shape(ctx, '#a9bfe0', [[x - 1.6, BASE - 30], [x + 1.6, BASE - 30], [x + 1, BASE], [x - 1, BASE]]);
  box(ctx, '#dce8fa', x - 1.4, BASE - 30, 1, 30);
  box(ctx, STONE_DARK, x - 6, BASE - 32, 12, 2.4);
  box(ctx, STONE_DARK, x - 1.1, BASE - 40, 2.2, 9);
  disc(ctx, STONE_DARK, x, BASE - 41, 2);
}

/** Vieil ampli gelé, vestige des concerts d'avant. */
function amplifier(ctx: Context, random: () => number, x: number): void {
  for (const [dx, y, h] of [[0, 32, 32], [2, 54, 22]] as const) {
    box(ctx, STONE_DARK, x + dx, BASE - y, 36 - dx * 2, h);
    box(ctx, STONE, x + dx + 2, BASE - y + 2, 32 - dx * 2, h - 4);
    for (const cx of [10, 26]) {
      disc(ctx, '#1b2840', x + cx, BASE - y + h / 2, h / 3.4);
      disc(ctx, STONE_LIGHT, x + cx, BASE - y + h / 2, 1.8);
    }
  }
  stroke(ctx, RED, 1.8, [[x + 6, BASE - 6], [x + 17, BASE - 27], [x + 29, BASE - 5]]);
  stroke(ctx, RED, 1.8, [[x + 5, BASE - 14], [x + 31, BASE - 17]]);
  snowCap(ctx, random, x + 2, BASE - 54, 32, 4);
}

export function createRoadside(scale: number): Layer {
  const width = 1400;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(61);
    sugarMaple(ctx, random, 70, 42);
    grave(ctx, random, 180, -0.1);
    grave(ctx, random, 208, 0.07);
    plantedSword(ctx, 262);
    flag(ctx, random, 340);
    cairn(ctx, random, 470);
    amplifier(ctx, random, 610);
    sugarMaple(ctx, random, 735, 36);
    hockeyGoal(ctx, random, 830);
    signpost(ctx, 1010, ['Poutine', '3 km, à droite'], { board: '#8d7467', shade: STONE_DARK, ink: '#0c1522' });
    sugarMaple(ctx, random, 1170, 44);
    grave(ctx, random, 1270, -0.05);
    pillar(ctx, random, 1330, 14, 60);
    for (let i = 0; i < 44; i++) tuft(ctx, random, STONE_DARK, 10 + random() * (width - 20), BASE + 1, 6 + random() * 9);
  });
  return { ...painting, depth: 1, chimneys: [] };
}

/** Falaise sous croûte de neige, fendue de rouge. */
export function createGround(scale: number): Painting {
  const width = 1000;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(17);
    box(ctx, vertical(ctx, 0, depth, '#3b4f6c', '#2a3b54', '#18253a'), 0, 0, width, depth);
    brush(ctx, random, 420, [fade('#4c6283', 0.35), fade('#1f2e46', 0.4), fade('#30435f', 0.5)], 0, 6, width - 34, depth, 0.75);
    for (let i = 0; i < 46; i++) {
      const x = random() * width;
      stroke(ctx, fade('#1a283e', 0.6), 0.9, [[x, 8], [x + random() * 3, 24 + random() * 40]]);
    }
    for (const [x, length, lean] of [[110, 62, 0.5], [365, 74, -0.8], [430, 40, 0.3], [690, 78, -0.4], [905, 54, 0.8]] as const) {
      crack(ctx, random, x, 3, length, lean, 3.4);
    }
    const crust: Point[] = [];
    const shade: Point[] = [];
    for (let x = 0; x <= width; x += 5) {
      const seam = x === 0 || x === width;
      crust.push([x, seam ? 6 : 4 + random() ** 2 * 7]);
      shade.push([x, seam ? 9 : 7 + random() ** 2 * 10]);
    }
    const surface: Point[] = [];
    for (let x = 0; x <= width; x += 10) surface.push([x, x % width === 0 ? 0 : -random() * 1.6]);
    shape(ctx, '#7f9ac8', [...surface, ...shade.reverse()]);
    shape(ctx, SNOW, [...surface, ...crust.reverse()]);
    for (let i = 0; i < 70; i++) {
      const x = random() * (width - 30);
      shape(ctx, SNOW_SHADE, [[x, 2.6], [x + 8, 1.4 + random()], [x + 12 + random() * 14, 2.8], [x + 9, 3.8]]);
    }
  });
}

/** Rochers et branches mortes au tout premier plan, presque noirs. */
export function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(44);
    const surface = (x: number) => {
      const turn = (x / width) * Math.PI * 2;
      return height - 27 - Math.sin(turn * 2) * 13 - Math.sin(turn * 5 + 2) * 8;
    };
    for (const [x, size] of [[210, 15], [560, 18], [880, 14], [1240, 19]] as const) spruce(ctx, random, x, surface(x) + 8, size * 4.4, NIGHT, '#1b2a40');
    for (let i = 0; i < 30; i++) {
      const x = 14 + random() * (width - 28);
      tuft(ctx, random, NIGHT, x, surface(x) + 3, 10 + random() * 9);
    }
    const ridge: Point[] = [];
    for (let x = 0; x <= width; x += 20) ridge.push([x, surface(x) + (x % width === 0 ? 0 : (random() - 0.5) * 8)]);
    shape(ctx, NIGHT, [[0, height], ...ridge, [width, height]]);
    ridge.slice(1, -2).forEach(([x, y], i) => {
      if (random() < 0.45) return;
      const [nx, ny] = ridge[i + 2]!;
      shape(ctx, i % 2 ? '#1b2a40' : '#15233a', [[x, y + 0.8], [nx, ny + 0.8], [nx - 5, ny + 8 + random() * 8], [x + 5, y + 5 + random() * 5]]);
    });
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/**
 * Surface où l'héroïne se pose. `height` est la distance au sol.
 * Basse, c'est un tas de bûches ; haute, une passerelle de fer.
 */
export function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      const posts = [8, width / 2, width - 8];
      for (const x of posts) box(ctx, STONE_DARK, x - 1.5, 4, 3, height);
      posts.slice(1).forEach((x, i) => {
        const from = posts[i]!;
        for (let y = 8; y < height; y += 48) {
          stroke(ctx, STONE_DARK, 1.4, [[from, y], [x, Math.min(height, y + 46)]]);
          stroke(ctx, STONE_DARK, 1.4, [[x, y], [from, Math.min(height, y + 46)]]);
        }
      });
      box(ctx, '#1d2b43', 0, 0, width, 6);
      box(ctx, STONE_LIGHT, 0, 4.6, width, 1.2);
    } else {
      const rows = Math.floor(height / 11);
      const size = height / rows;
      for (let row = 0; row < rows; row++) {
        for (let x = size / 2 + (row % 2) * 3; x < width - size / 2 + 1; x += size) {
          disc(ctx, '#3b2f35', x, height - size * (row + 0.5), size / 2);
          disc(ctx, '#a58674', x, height - size * (row + 0.5), size / 2 - 1.4);
          disc(ctx, '#8d6b5c', x + 0.4, height - size * (row + 0.5) + 0.3, size / 4);
        }
      }
      for (const x of [1.5, width - 1.5]) box(ctx, STONE_DARK, x - 1.5, 0, 3, height);
      box(ctx, '#5b4a4a', 0, 0, width, 3);
    }
    snowCap(ctx, random, 0, 0.8, width, 5);
  });
}
