import { bareTree, box, brush, disc, fade, halo, mapleLeaf, paint, seeded, shape, SNOW, snowCap, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { signpost, spruce } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Layer } from './layer';
import { GLOW } from './village';

const STONE = '#6d7ba6';
const STONE_LIGHT = '#93a1c9';
const MAPLE = '#d8504c';
const WOOD = '#94706a';
const WOOD_LIGHT = '#b98f7c';
const WOOD_DARK = '#6b4f55';

/** Drapeau unifolié, bien tendu. */
function flag(ctx: Context, x: number): void {
  stroke(ctx, WOOD_DARK, 2.4, [[x, BASE], [x, BASE - 94]]);
  box(ctx, MAPLE, x, BASE - 91, 48, 29);
  box(ctx, '#f4f8ff', x + 12, BASE - 91, 24, 29);
  mapleLeaf(ctx, MAPLE, x + 24, BASE - 76.5, 10);
}

/** Érable entaillé, avec son seau pour l'eau d'érable. */
function sugarMaple(ctx: Context, random: () => number, x: number, size: number): void {
  bareTree(ctx, random, WOOD_DARK, x, BASE + 2, size);
  for (let i = 0; i < 9; i++) mapleLeaf(ctx, i % 3 ? '#e8795a' : MAPLE, x + (random() - 0.5) * size * 1.7, BASE - size * (1.1 + random() * 1.1), 3 + random() * 2, random() * 6);
  shape(ctx, '#a9bfe0', [[x + 1, BASE - 25], [x + 10, BASE - 25], [x + 9, BASE - 14], [x + 2, BASE - 14]]);
  box(ctx, '#dce8fa', x + 0.6, BASE - 26, 9.8, 1.8);
  stroke(ctx, STONE_LIGHT, 1.4, [[x, BASE - 29], [x + 5, BASE - 27]]);
}

/** But de hockey oublié, crosse et palet. */
function hockeyGoal(ctx: Context, random: () => number, x: number): void {
  for (let i = 0; i <= 7; i++) stroke(ctx, fade(SNOW, 0.6), 0.7, [[x + i * 6.4, BASE - 32], [x + 6 + i * 5.6, BASE]]);
  for (let i = 1; i < 6; i++) stroke(ctx, fade(SNOW, 0.6), 0.7, [[x + i, BASE - 32 + i * 5.4], [x + 45 - i * 0.4, BASE - 32 + i * 5.4]]);
  stroke(ctx, MAPLE, 3, [[x, BASE], [x, BASE - 33], [x + 46, BASE - 33], [x + 46, BASE]]);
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

/** Bonhomme de neige, tuque et écharpe. */
function snowman(ctx: Context, x: number, scarf: string, hat: string): void {
  for (const [y, radius] of [[-11, 13], [-30, 9.6], [-45, 7.2]] as const) {
    disc(ctx, '#b3c2ea', x, BASE + y, radius);
    disc(ctx, '#f7f8ff', x - radius * 0.1, BASE + y - radius * 0.1, radius * 0.9);
  }
  stroke(ctx, WOOD_DARK, 1.4, [[x - 8, BASE - 31], [x - 19, BASE - 40], [x - 21, BASE - 45]]);
  stroke(ctx, WOOD_DARK, 1.4, [[x + 8, BASE - 31], [x + 19, BASE - 42], [x + 23, BASE - 42]]);
  stroke(ctx, scarf, 4, [[x - 6.4, BASE - 38.6], [x, BASE - 37], [x + 6.4, BASE - 38.6]]);
  stroke(ctx, scarf, 3.6, [[x + 4, BASE - 37.6], [x + 6, BASE - 26]]);
  shape(ctx, hat, [[x - 7, BASE - 48], [x - 5, BASE - 56], [x + 5, BASE - 56], [x + 7, BASE - 48]]);
  box(ctx, '#f7f8ff', x - 7.6, BASE - 50, 15.2, 3);
  disc(ctx, '#f7f8ff', x, BASE - 57.4, 2.6);
  for (const dx of [-3.4, 1.4]) disc(ctx, '#3f4a6b', x + dx, BASE - 46, 1);
  shape(ctx, '#ff9d6b', [[x - 1.6, BASE - 44.6], [x - 9, BASE - 42.6], [x - 1.4, BASE - 42.4]]);
  for (const dy of [-34, -29, -24]) disc(ctx, '#3f4a6b', x - 1, BASE + dy, 1);
}

/** Lanterne posée au bout d'un piquet. */
function lantern(ctx: Context, random: () => number, x: number): void {
  halo(ctx, GLOW, x, BASE - 44, 38, 0.6);
  box(ctx, WOOD_DARK, x - 1.6, BASE - 36, 3.2, 38);
  box(ctx, '#ffd9b0', x - 4, BASE - 50, 8, 13);
  for (const dx of [-4.6, 3.4]) box(ctx, WOOD_DARK, x + dx, BASE - 51, 1.2, 15);
  box(ctx, WOOD_DARK, x - 5.4, BASE - 38, 10.8, 2);
  shape(ctx, WOOD_DARK, [[x - 6, BASE - 50], [x, BASE - 57], [x + 6, BASE - 50]]);
  snowCap(ctx, random, x - 5, BASE - 53, 10, 3);
}

/** Banc de rondins, plaid et deux chocolats chauds. */
function bench(ctx: Context, random: () => number, x: number): void {
  for (const dx of [6, 48]) box(ctx, WOOD_DARK, x + dx, BASE - 14, 5, 15);
  box(ctx, WOOD, x, BASE - 19, 60, 6);
  box(ctx, WOOD_LIGHT, x, BASE - 19, 60, 2);
  shape(ctx, MAPLE, [[x + 4, BASE - 20.6], [x + 24, BASE - 20.6], [x + 25, BASE - 6], [x + 3, BASE - 6]]);
  for (let i = 0; i < 3; i++) box(ctx, fade('#fff1e2', 0.7), x + 4, BASE - 18 + i * 4.4, 20.5, 1);
  for (let i = 0; i < 3; i++) box(ctx, fade('#fff1e2', 0.7), x + 7 + i * 6, BASE - 20.6, 1, 14.6);
  for (const dx of [36, 46]) {
    box(ctx, '#f7f8ff', x + dx, BASE - 25.4, 6, 6.4);
    box(ctx, '#8a5a48', x + dx + 0.6, BASE - 25.6, 4.8, 1.4);
    stroke(ctx, '#f7f8ff', 1, [[x + dx + 6, BASE - 24], [x + dx + 8, BASE - 22.4], [x + dx + 6, BASE - 20.8]]);
  }
  snowCap(ctx, random, x + 54, BASE - 19, 6, 2);
}

/** Traîneau chargé de bûches. */
function sled(ctx: Context, random: () => number, x: number): void {
  stroke(ctx, MAPLE, 2.6, [[x + 58, BASE - 1], [x + 4, BASE - 1], [x - 5, BASE - 5], [x - 6, BASE - 13]]);
  for (const dx of [10, 30, 50]) box(ctx, WOOD_DARK, x + dx, BASE - 9, 2.4, 8);
  box(ctx, WOOD_LIGHT, x + 2, BASE - 11, 56, 3);
  for (const [dx, dy] of [[12, 0], [24, 0], [36, 0], [48, 0], [18, 10], [30, 10], [42, 10], [30, 20]] as const) {
    disc(ctx, WOOD_DARK, x + dx, BASE - 17 - dy, 6);
    disc(ctx, '#d9b08f', x + dx, BASE - 17 - dy, 4.8);
    disc(ctx, WOOD_LIGHT, x + dx, BASE - 17 - dy, 2.2);
  }
  snowCap(ctx, random, x + 25, BASE - 42, 11, 3);
}

function drawCampfire(ctx: Context, x: number, time: number): void {
  halo(ctx, GLOW, x, BASE - 14, 70 + Math.sin(time * 7) * 5, 0.6);
  for (const [color, size, speed] of [['#ff8a5c', 1, 7], ['#ffb27a', 0.7, 9], ['#fff1e2', 0.36, 11]] as const) {
    const lean = Math.sin(time * speed) * 2.6;
    const tip = (30 + Math.sin(time * speed * 1.3) * 4) * size;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 10 * size, BASE - 4);
    ctx.quadraticCurveTo(x - 11 * size, BASE - 4 - tip * 0.5, x + lean, BASE - 4 - tip);
    ctx.quadraticCurveTo(x + 11 * size, BASE - 4 - tip * 0.5, x + 10 * size, BASE - 4);
    ctx.fill();
  }
  for (const side of [-1, 1]) stroke(ctx, WOOD_DARK, 4.6, [[x - side * 13, BASE - 1], [x + side * 11, BASE - 7]]);
  for (let i = 0; i < 6; i++) {
    const age = (time * 0.6 + i / 6) % 1;
    disc(ctx, fade('#ff9d6b', 1 - age), x + Math.sin(i * 9 + time * 2) * 9, BASE - 26 - age * 34, 1);
  }
}

const SHADOW = '#4a5f93';
const CAMPFIRE = 640;

export function createRoadside(scale: number): Layer {
  const width = 1400;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(61);
    sugarMaple(ctx, random, 70, 42);
    snowman(ctx, 190, MAPLE, '#5d8a78');
    snowman(ctx, 232, '#6d5b9c', '#e8795a');
    lantern(ctx, random, 286);
    flag(ctx, 340);
    cairn(ctx, random, 470);
    lantern(ctx, random, 552);
    bench(ctx, random, CAMPFIRE - 88);
    sugarMaple(ctx, random, 735, 36);
    hockeyGoal(ctx, random, 830);
    signpost(ctx, 1010, ['Poutine', '3 km, à droite'], { board: '#d9b08f', shade: WOOD_DARK, ink: '#4a3540' });
    sugarMaple(ctx, random, 1170, 44);
    sled(ctx, random, 1240);
    lantern(ctx, random, 1345);
    for (let i = 0; i < 44; i++) tuft(ctx, random, '#8791bd', 10 + random() * (width - 20), BASE + 1, 6 + random() * 9);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(CAMPFIRE)) drawCampfire(ctx, CAMPFIRE, time);
    },
  };
}

/** Terre gelée sous une épaisse croûte de neige. */
export function createGround(scale: number): Painting {
  const width = 1000;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(17);
    box(ctx, vertical(ctx, 0, depth, '#8f9dcb', '#7585b8', '#5f6fa3'), 0, 0, width, depth);
    brush(ctx, random, 420, [fade('#a9b5dc', 0.35), fade('#6474a8', 0.4), fade('#8191c2', 0.5)], 0, 6, width - 34, depth, 0.75);
    for (let i = 0; i < 46; i++) {
      const x = random() * width;
      stroke(ctx, fade('#5a699c', 0.5), 0.9, [[x, 8], [x + random() * 3, 24 + random() * 40]]);
    }
    // Cailloux et flocons pris dans la glace
    for (let i = 0; i < 40; i++) disc(ctx, i % 3 ? '#a9b5dc' : '#d9cbe6', 8 + random() * (width - 16), 22 + random() * 56, 1 + random() * 2.6);
    const crust: Point[] = [];
    const shade: Point[] = [];
    for (let x = 0; x <= width; x += 5) {
      const seam = x === 0 || x === width;
      crust.push([x, seam ? 6 : 4 + random() ** 2 * 7]);
      shade.push([x, seam ? 9 : 7 + random() ** 2 * 10]);
    }
    const surface: Point[] = [];
    for (let x = 0; x <= width; x += 10) surface.push([x, x % width === 0 ? 0 : -random() * 1.6]);
    shape(ctx, '#b3c2ea', [...surface, ...shade.reverse()]);
    shape(ctx, '#f2f3ff', [...surface, ...crust.reverse()]);
    for (let i = 0; i < 70; i++) {
      const x = random() * (width - 30);
      shape(ctx, '#d3daf4', [[x, 2.6], [x + 8, 1.4 + random()], [x + 12 + random() * 14, 2.8], [x + 9, 3.8]]);
    }
  });
}

/** Congères bleutées et petites épinettes au tout premier plan. */
export function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(44);
    const surface = (x: number) => {
      const turn = (x / width) * Math.PI * 2;
      return height - 27 - Math.sin(turn * 2) * 13 - Math.sin(turn * 5 + 2) * 8;
    };
    for (const [x, size] of [[210, 15], [560, 18], [880, 14], [1240, 19]] as const) spruce(ctx, random, x, surface(x) + 8, size * 4.4, '#3f5686', '#8fa3d6');
    for (let i = 0; i < 30; i++) {
      const x = 14 + random() * (width - 28);
      tuft(ctx, random, SHADOW, x, surface(x) + 3, 10 + random() * 9);
    }
    const ridge: Point[] = [];
    for (let x = 0; x <= width; x += 20) ridge.push([x, surface(x) + (x % width === 0 ? 0 : (random() - 0.5) * 8)]);
    shape(ctx, SHADOW, [[0, height], ...ridge, [width, height]]);
    ridge.slice(1, -2).forEach(([x, y], i) => {
      if (random() < 0.45) return;
      const [nx, ny] = ridge[i + 2]!;
      shape(ctx, i % 2 ? '#6377ad' : '#566a9f', [[x, y + 0.8], [nx, ny + 0.8], [nx - 5, ny + 8 + random() * 8], [x + 5, y + 5 + random() * 5]]);
    });
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/**
 * Surface où l'héroïne se pose. `height` est la distance au sol.
 * Basse, c'est un tas de bûches ; haute, un belvédère de bois.
 */
export function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      const posts = [8, width / 2, width - 8];
      for (const x of posts) box(ctx, WOOD_DARK, x - 1.5, 4, 3, height);
      posts.slice(1).forEach((x, i) => {
        const from = posts[i]!;
        for (let y = 8; y < height; y += 48) {
          stroke(ctx, WOOD_DARK, 1.4, [[from, y], [x, Math.min(height, y + 46)]]);
          stroke(ctx, WOOD_DARK, 1.4, [[x, y], [from, Math.min(height, y + 46)]]);
        }
      });
      box(ctx, WOOD, 0, 0, width, 6);
      box(ctx, WOOD_LIGHT, 0, 4.6, width, 1.2);
      for (let x = 10; x < width - 4; x += 12) {
        halo(ctx, GLOW, x, 11, 9, 0.6);
        disc(ctx, '#ffd9b0', x, 11, 1.7);
      }
    } else {
      const rows = Math.floor(height / 11);
      const size = height / rows;
      for (let row = 0; row < rows; row++) {
        for (let x = size / 2 + (row % 2) * 3; x < width - size / 2 + 1; x += size) {
          disc(ctx, WOOD_DARK, x, height - size * (row + 0.5), size / 2);
          disc(ctx, '#d9b08f', x, height - size * (row + 0.5), size / 2 - 1.4);
          disc(ctx, WOOD_LIGHT, x + 0.4, height - size * (row + 0.5) + 0.3, size / 4);
        }
      }
      for (const x of [1.5, width - 1.5]) box(ctx, WOOD_DARK, x - 1.5, 0, 3, height);
      box(ctx, WOOD, 0, 0, width, 3);
    }
    snowCap(ctx, random, 0, 0.8, width, 5);
  });
}
