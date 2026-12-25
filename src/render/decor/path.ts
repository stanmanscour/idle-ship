import { bareTree, box, brush, crack, disc, fade, NIGHT, paint, RED, RED_DARK, seeded, shape, SNOW, SNOW_SHADE, snowCap, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { LAYER_HEIGHT as BASE, type Layer } from './layer';

export const GROUND_DEPTH = 84;
/** Ce qui dépasse de la ligne du sol, dans l'image du sol. */
export const SNOW_RISE = 6;

const STONE = '#354868';
const STONE_LIGHT = '#4c6288';
const STONE_DARK = '#243450';

function banner(ctx: Context, random: () => number, x: number): void {
  stroke(ctx, STONE_DARK, 2.4, [[x, BASE], [x + 2, BASE - 78]]);
  stroke(ctx, STONE_DARK, 1.6, [[x - 3, BASE - 72], [x + 21, BASE - 73]]);
  const hem: Point[] = [];
  for (let i = 0; i <= 8; i++) hem.push([x + 20 - i * 2.2, BASE - 34 + (i % 2) * 7 - random() * 9]);
  shape(ctx, RED, [[x + 2, BASE - 72], [x + 20, BASE - 73], ...hem]);
  shape(ctx, fade(RED_DARK, 0.8), [[x + 13, BASE - 73], [x + 16, BASE - 73], [x + 15, BASE - 40], [x + 12, BASE - 46]]);
  // Crâne cousu
  disc(ctx, SNOW, x + 10, BASE - 59, 4);
  box(ctx, SNOW, x + 8, BASE - 57, 4, 4.4);
  disc(ctx, RED_DARK, x + 8.5, BASE - 59, 1.1);
  disc(ctx, RED_DARK, x + 11.6, BASE - 59, 1.1);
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
    bareTree(ctx, random, STONE_DARK, 70, BASE + 2, 42);
    grave(ctx, random, 180, -0.1);
    grave(ctx, random, 208, 0.07);
    plantedSword(ctx, 262);
    banner(ctx, random, 350);
    pillar(ctx, random, 455, 15, 52);
    pillar(ctx, random, 482, 13, 30);
    amplifier(ctx, random, 610);
    bareTree(ctx, random, STONE_DARK, 735, BASE + 2, 36);
    grave(ctx, random, 800, 0.12);
    plantedSword(ctx, 880);
    pillar(ctx, random, 960, 16, 40);
    banner(ctx, random, 1060);
    bareTree(ctx, random, STONE_DARK, 1190, BASE + 2, 46);
    grave(ctx, random, 1270, -0.05);
    pillar(ctx, random, 1330, 14, 60);
    for (let i = 0; i < 44; i++) tuft(ctx, random, STONE_DARK, 10 + random() * (width - 20), BASE + 1, 6 + random() * 9);
  });
  return { ...painting, depth: 1, chimneys: [] };
}

/** Falaise sous croûte de neige, fendue de rouge. */
export function createGround(depth: number, scale: number): Painting {
  const width = 1000;
  return paint(width, depth + SNOW_RISE, scale, (ctx) => {
    ctx.translate(0, SNOW_RISE);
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
    for (const [x, size] of [[210, 15], [560, 18], [880, 14], [1240, 19]] as const) bareTree(ctx, random, NIGHT, x, surface(x) + 6, size);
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
 * Basse, c'est un linteau de ruine ; haute, une passerelle de fer.
 */
export function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + SNOW_RISE, scale, (ctx) => {
    ctx.translate(0, SNOW_RISE);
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
      for (const x of [5, width - 19]) {
        shape(ctx, vertical(ctx, 0, height, '#3a4e70', '#2c3d5a'), [[x, height], [x + 1.5, 6], [x + 13, 6], [x + 14, height]]);
        shape(ctx, fade('#1d2b43', 0.7), [[x + 9, height], [x + 9, 6], [x + 13, 6], [x + 14, height]]);
        stroke(ctx, fade('#1d2b43', 0.8), 0.8, [[x + 4, 14], [x + 6, 22], [x + 4, 30]]);
      }
      shape(ctx, '#3a4e70', [[0, 0], [width, 0], [width - 1, 10], [width - 8, 12], [width - 13, 10], [14, 11], [7, 12], [1, 10]]);
      box(ctx, '#273853', 1, 8, width - 2, 2.4);
      crack(ctx, random, width * 0.7, 2, 9, 0.4, 1.4);
    }
    snowCap(ctx, random, 0, 0.8, width, 5);
  });
}
