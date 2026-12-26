import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { animateBird, drawBlackbird, drawChase, type Bird } from './blackbirds';
import { hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { animateGathering, drawPals, drawRider, paintGathering, type Gathering } from './lutins';
import { crust, skyPainting } from './props';

const HAZE = '#d8efe6';
const BIRCH = '#f6f4f0';
const BIRCH_SHADE = '#cfd6da';
const BIRCH_MARK = '#4d5566';
const TEAL = '#3f8f88';
const TEAL_LIGHT = '#7cc4b0';
const TEAL_DARK = '#2a6670';
const MINT = '#b9e6cf';
const ROSE = '#f3b5c6';
const LILAC = '#c3b3ea';
const WHITE = '#ffffff';
const SPARKS = [WHITE, '#ffe3ec', '#dffff2', '#e8e0ff'] as const;

/** Éclat à quatre branches. */
function spark(ctx: Context, color: string, x: number, y: number, size: number, alpha: number): void {
  if (alpha <= 0.03) return;
  halo(ctx, color, x, y, size * 2.2, 0.5 * alpha);
  const pinch = size * 0.16;
  shape(ctx, fade(color, alpha), [[x, y - size], [x + pinch, y - pinch], [x + size, y], [x + pinch, y + pinch], [x, y + size], [x - pinch, y + pinch], [x - size, y], [x - pinch, y - pinch]]);
}

/** Lueur brève, chacune à son rythme. */
const glint = (time: number, seed: number) => Math.max(0, Math.sin(time * (0.9 + hash(seed) * 1.3) + seed * 2.7)) ** 5;

function birch(ctx: Context, random: () => number, x: number, top: number, base: number, width: number, light: string, shade: string, mark: string): void {
  const lean = (random() - 0.5) * 10;
  shape(ctx, light, [[x - width * 0.36 + lean, top], [x + width * 0.36 + lean, top], [x + width * 0.62, base], [x - width * 0.62, base]]);
  shape(ctx, shade, [[x + width * 0.08 + lean, top], [x + width * 0.36 + lean, top], [x + width * 0.62, base], [x + width * 0.14, base]]);
  for (let y = top + 6; y < base - 4; y += 9 + random() * 13) {
    const at = x + lean * (1 - (y - top) / (base - top));
    const side = random() < 0.5 ? -1 : 1;
    shape(ctx, mark, [[at + side * width * 0.42, y - 1], [at - side * width * (random() * 0.3), y], [at + side * width * 0.42, y + 1.4]]);
  }
}

function foliage(ctx: Context, random: () => number, x: number, y: number, rx: number, ry: number, colors: readonly string[], count: number): void {
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random());
    disc(ctx, colors[i % colors.length]!, x + Math.cos(angle) * rx * reach, y + Math.sin(angle) * ry * reach, 6 + random() * 9);
  }
}

/** Fûts pâles perdus dans la lumière. */
function createDistance(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(16);
    for (let i = 0; i < 46; i++) {
      const x = 14 + ((width - 28) * i) / 45 + (random() - 0.5) * 12;
      birch(ctx, random, x, 30 + random() * 40, BASE, 4 + random() * 4, '#e3f3ee', '#cfe6e2', '#b4d2d0');
    }
    for (let i = 0; i < 24; i++) foliage(ctx, random, 40 + i * 44, 62 + random() * 40, 26, 20, ['#c7e6dc', '#d5ede2', '#dcd9ee'], 12);
    mist(ctx, width, 90, BASE, 0.8, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Le vieil arbre du milieu, tout en branches : la cour de récréation des merles. */
const TREE_WIDTH = 420;
const LIMBS: readonly (readonly [from: Point, bend: Point, to: Point, thick: number])[] = [
  [[205, 150], [130, 150], [48, 112], 10], [[208, 120], [280, 128], [370, 92], 10], [[206, 92], [150, 82], [84, 48], 8],
  [[212, 78], [262, 66], [326, 34], 8], [[210, 176], [290, 186], [388, 160], 8], [[204, 190], [120, 200], [26, 178], 8],
];

/** Point d'une branche, de 0 (tronc) à 1 (pointe), à la surface de l'écorce. */
function onLimb(index: number, t: number): Point {
  const [from, bend, to, thick] = LIMBS[index]!;
  const mix = (axis: 0 | 1) => (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * bend[axis] + t * t * to[axis];
  return [mix(0), mix(1) - thick * 0.45 * (1 - t * 0.6)];
}

function createOldTree(scale: number): Painting {
  return paint(TREE_WIDTH, BASE, scale, (ctx) => {
    const random = seeded(88);
    const bark = '#5d7f86';
    halo(ctx, WHITE, 210, 110, 190, 0.7);
    for (let i = 0; i < 14; i++) foliage(ctx, random, 60 + random() * 300, 40 + random() * 90, 40, 24, [fade('#8fd0bb', 0.7), fade(MINT, 0.8), fade('#e9c9dc', 0.7)], 9);
    shape(ctx, bark, [[186, BASE], [196, 180], [201, 0], [214, 0], [222, 180], [240, BASE]]);
    shape(ctx, '#4a6a74', [[216, BASE], [212, 180], [209, 0], [214, 0], [222, 180], [240, BASE]]);
    for (const [from, bend, to, thick] of LIMBS) {
      for (let i = 0; i < 12; i++) {
        const a = i / 12;
        const b = (i + 1) / 12;
        const at = (t: number): Point => [(1 - t) ** 2 * from[0] + 2 * t * (1 - t) * bend[0] + t * t * to[0], (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * bend[1] + t * t * to[1]];
        stroke(ctx, bark, thick * (1 - a * 0.7), [at(a), at(b)]);
      }
      foliage(ctx, random, to[0], to[1] - 6, 30, 15, ['#7cc4b0', MINT, ROSE], 16);
    }
    foliage(ctx, random, 207, 14, 60, 13, ['#7cc4b0', MINT, ROSE], 26);
    mist(ctx, TREE_WIDTH, 150, BASE, 0.7, HAZE);
  });
}

const TREE_BIRDS: readonly Bird[] = Array.from({ length: 16 }, (_, i) => ({
  size: 0.95 + hash(i) * 0.3,
  seed: i + 40,
  perches: Array.from({ length: 4 }, (_, n) => onLimb((i + n * 2 + Math.floor(n / 2)) % LIMBS.length, 0.22 + hash(i * 5 + n) * 0.6)),
}));

function drawOldTree(ctx: Context, tree: Painting, x: number, groundY: number, time: number): void {
  ctx.save();
  ctx.translate(x - TREE_WIDTH / 2, groundY - BASE);
  ctx.drawImage(tree.image, 0, 0, tree.width, tree.height);
  for (let i = 0; i < 34; i++) spark(ctx, SPARKS[i % 4]!, 30 + hash(i + 5) * 360, 22 + hash(i + 65) * 120, 3 + hash(i) * 5, glint(time, i));
  for (const bird of TREE_BIRDS) animateBird(ctx, bird, time, () => true, -Infinity);
  ctx.restore();
}

interface Bough { x: number; y: number; length: number; dir: 1 | -1 }

/** Futaie : bouleaux, grandes branches et merles à tous les étages. */
function createGrove(scale: number, options: { depth: number; seed: number; width: number; trunks: readonly number[]; boughs: readonly Bough[]; thick: number; pale: boolean; birds: number; pals: readonly number[]; gatherings: readonly Gathering[]; riders: number }): Layer {
  const { depth, seed, width, trunks, boughs, thick, pale, birds, pals, gatherings, riders } = options;
  const light = pale ? '#eef6f3' : BIRCH;
  const shade = pale ? '#cde0df' : BIRCH_SHADE;
  const mark = pale ? '#9fb9bd' : BIRCH_MARK;
  const leaves = pale ? ['#9ad3c0', '#bfe6d3', '#e6cbe0'] : [TEAL, TEAL_LIGHT, MINT, ROSE];
  const rise = ({ dir, length, x, y }: Bough, t: number): Point => [x + dir * length * t, y - Math.sin(t * 1.9) * 13];
  const surface = relief(width, BASE - 15, [[2, 5, seed], [7, 2.4, 0]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(seed);
    for (const x of trunks) birch(ctx, random, x, 0, BASE, thick, light, shade, mark);
    for (const bough of boughs) {
      for (let i = 0; i < 10; i++) stroke(ctx, i < 7 ? shade : mark, thick * 0.4 * (1 - i * 0.08), [rise(bough, i / 10), rise(bough, (i + 1) / 10)]);
      const [tx, ty] = rise(bough, 1);
      foliage(ctx, random, tx, ty, 22, 13, leaves, 13);
      foliage(ctx, random, ...rise(bough, 0.55), 12, 5, leaves, 4);
    }
    // Voûte de feuillage
    for (let x = 34; x < width - 30; x += 46) foliage(ctx, random, x, 4 + random() * 10, 34, 13, leaves, 13);
    hill(ctx, vertical(ctx, BASE - 24, BASE, pale ? '#b9e0cf' : '#8fcfb2', pale ? '#a3d3c3' : TEAL), width, surface);
    for (let i = 0; i < 40; i++) tuft(ctx, random, pale ? '#94cbb8' : TEAL_DARK, 10 + random() * (width - 20), BASE - 12, 7 + random() * 8);
    for (const gathering of gatherings) paintGathering(ctx, gathering);
    if (pale) mist(ctx, width, BASE - 130, BASE, 0.55, HAZE);
  });
  const flock: Bird[] = Array.from({ length: birds }, (_, i) => {
    const near = (n: number) => boughs[(i + n) % boughs.length]!;
    return { size: pale ? 0.85 : 1.15, seed: seed + i * 1.7, perches: [0, 0, 1, 0].map((n, k): Point => {
      const [x, y] = rise(near(n), 0.25 + hash(i * 3 + k) * 0.55);
      return [x, y - thick * 0.16];
    }) };
  });
  const sparkles = Math.round(width / 26);
  return {
    ...painting,
    depth,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (let i = 0; i < sparkles; i++) {
        const x = 12 + hash(i + seed) * (width - 24);
        if (isVisible(x)) spark(ctx, SPARKS[i % 4]!, x, 8 + hash(i + seed + 50) * (BASE - 40), 2.4 + hash(i) * 4.4, glint(time, i + seed));
      }
      for (const bird of flock) animateBird(ctx, bird, time, isVisible, heroX);
      const size = pale ? 0.85 : 1.15;
      for (const index of pals) {
        const [x, y] = rise(boughs[index]!, 0.42);
        if (isVisible(x)) drawPals(ctx, x, y - thick * 0.16, size, index + seed, time);
      }
      for (const gathering of gatherings) if (isVisible(gathering.x)) animateGathering(ctx, gathering, time);
      for (let i = 0; i < riders; i++) {
        const x = (time * (30 + i * 7) + (i * width) / riders) % width;
        if (isVisible(x)) drawRider(ctx, x, 66 + i * 26 + Math.sin(time * 1.7 + i) * 12, size, i + 1, time);
      }
    },
  };
}

function toadstool(ctx: Context, x: number, size: number): void {
  shape(ctx, '#fff7f0', [[x - 2.4 * size, BASE], [x - 1.8 * size, BASE - 9 * size], [x + 1.8 * size, BASE - 9 * size], [x + 2.6 * size, BASE]]);
  ctx.fillStyle = '#e87c8f';
  ctx.beginPath();
  ctx.ellipse(x, BASE - 8 * size, 8 * size, 7.4 * size, 0, Math.PI, 0);
  ctx.fill();
  for (const [dx, dy] of [[-4, 10], [0, 13], [4, 10.4]] as const) disc(ctx, WHITE, x + dx * size, BASE - dy * size, 1.2 * size);
}

/** Nichoir à deux trous, suspendu à son piquet. */
function birdhouse(ctx: Context, x: number, wall: string): void {
  box(ctx, '#8b6f6a', x - 1.8, BASE - 46, 3.6, 48);
  box(ctx, wall, x - 12, BASE - 70, 24, 26);
  shape(ctx, '#e87c8f', [[x - 16, BASE - 68], [x, BASE - 84], [x + 16, BASE - 68]]);
  disc(ctx, '#4d5566', x, BASE - 60, 4);
  stroke(ctx, '#8b6f6a', 1.6, [[x, BASE - 52], [x, BASE - 49]]);
  box(ctx, '#8b6f6a', x - 15, BASE - 45, 30, 2.6);
}

function bramble(ctx: Context, random: () => number, x: number): void {
  foliage(ctx, random, x, BASE - 11, 27, 9, [TEAL, TEAL_DARK, TEAL_LIGHT], 17);
  for (let i = 0; i < 11; i++) disc(ctx, i % 3 ? '#5b3f7a' : '#e87c8f', x + (random() - 0.5) * 50, BASE - 5 - random() * 17, 2);
}

const LOG_BIRDS: readonly Bird[] = [
  { size: 1.35, seed: 3, perches: [[250, BASE - 23], [286, BASE - 24], [470, BASE - 73]] },
  { size: 1.35, seed: 8, perches: [[300, BASE - 24], [262, BASE - 23], [120, BASE - 72]] },
  { size: 1.3, seed: 11, perches: [[830, BASE - 84], [900, BASE - 1], [940, BASE - 1]] },
  { size: 1.3, seed: 15, perches: [[1118, BASE - 23], [1160, BASE - 24], [1140, BASE - 23]] },
  { size: 1.3, seed: 21, perches: [[1174, BASE - 24], [1126, BASE - 23], [1010, BASE - 1]] },
];

function mossyLog(ctx: Context, random: () => number, x: number): void {
  box(ctx, '#7f6d72', x, BASE - 21, 84, 20);
  for (let i = 0; i < 9; i++) box(ctx, '#665761', x + 6 + random() * 50, BASE - 17 + random() * 14, 10 + random() * 14, 1);
  for (let i = 0; i < 15; i++) ellipse(ctx, i % 2 ? TEAL : TEAL_LIGHT, x + 4 + i * 5.4, BASE - 21 + random() * 2, 5, 2.6);
  ellipse(ctx, '#665761', x + 84, BASE - 11, 4.6, 10);
  ellipse(ctx, '#d8bfae', x + 84, BASE - 11, 3.2, 8);
}

function createUndergrowth(scale: number): Layer {
  const width = 1380;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(45);
    signpost(ctx, 120, ['LPO'], { board: '#e9ddd2', shade: '#8b6f6a', ink: TEAL_DARK });
    mossyLog(ctx, random, 234);
    toadstool(ctx, 348, 1.4);
    toadstool(ctx, 366, 0.9);
    bramble(ctx, random, 416);
    birdhouse(ctx, 480, '#cfe6e2');
    toadstool(ctx, 600, 1.1);
    bramble(ctx, random, 700);
    birdhouse(ctx, 830, '#e6d7f0');
    toadstool(ctx, 980, 1.5);
    mossyLog(ctx, random, 1104);
    bramble(ctx, random, 1262);
    toadstool(ctx, 1320, 1.2);
    for (let i = 0; i < 60; i++) {
      const x = 10 + random() * (width - 20);
      if (i % 3) tuft(ctx, random, i % 2 ? TEAL : TEAL_DARK, x, BASE + 1, 6 + random() * 8);
      else {
        stroke(ctx, TEAL, 1, [[x, BASE], [x + 1, BASE - 11]]);
        disc(ctx, [ROSE, LILAC, WHITE][(i / 3) % 3]!, x + 1, BASE - 12, 2.2);
      }
    }
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const bird of LOG_BIRDS) animateBird(ctx, bird, time, isVisible, heroX);
      // Rosée : tout s'illumine au passage de l'héroïne
      for (let i = 0; i < 90; i++) {
        const x = hash(i + 300) * width;
        if (!isVisible(x)) continue;
        const lit = Math.max(glint(time, i + 300), Math.max(0, 1 - Math.abs(heroX - x) / 48));
        spark(ctx, SPARKS[i % 4]!, x, BASE - 3 - hash(i + 400) * 22, 2 + hash(i) * 3, lit);
      }
    },
  };
}

function createGround(scale: number): Painting {
  const width = 1000;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(34);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, '#7a6b78', '#5c566e', '#443f5c'), 0, 0, width, GROUND_DEPTH);
    brush(ctx, random, 230, [fade('#9a8791', 0.35), fade('#48415e', 0.4)], 0, 10, width - 34, GROUND_DEPTH, 0.2);
    for (let i = 0; i < 22; i++) {
      // Cristaux de quartz
      const x = 20 + random() * (width - 40);
      const y = 34 + random() * 42;
      const size = 3 + random() * 5;
      const color = [LILAC, ROSE, MINT][i % 3]!;
      halo(ctx, color, x, y, size * 3, 0.4);
      for (const lean of [-0.6, 0, 0.6]) shape(ctx, lean ? fade(color, 0.8) : WHITE, [[x - size * 0.3, y], [x + lean * size - size * 0.2, y - size * (lean ? 1.1 : 1.7)], [x + lean * size + size * 0.2, y - size * (lean ? 1 : 1.5)], [x + size * 0.3, y]]);
    }
    shape(ctx, TEAL_DARK, [[0, 0], [width, 0], ...crust(random, width, 9, 11)]);
    shape(ctx, TEAL, [[0, 0], [width, 0], ...crust(random, width, 5, 6)]);
    box(ctx, MINT, 0, -0.6, width, 2.6);
  });
}

function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const shadow = '#23424f';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(91);
    for (const [x, length] of [[90, 210], [560, 260], [1080, 230]] as const) {
      stroke(ctx, shadow, 8, [[x, height + 4], [x + length * 0.3, height - 32], [x + length, height - 46]]);
      stroke(ctx, shadow, 4, [[x + length * 0.5, height - 36], [x + length * 0.66, height - 62]]);
      for (let i = 0; i < 16; i++) ellipse(ctx, i % 2 ? shadow : '#2e5561', x + length * (0.35 + random() * 0.65), height - 40 - random() * 14, 8, 3.4, random() * 3);
      drawBlackbird(ctx, x + length * 0.42, height - 37, 2, {});
      drawBlackbird(ctx, x + length * 0.76, height - 44, 2, { left: true });
    }
    for (let i = 0; i < 50; i++) tuft(ctx, random, shadow, 14 + random() * (width - 28), height - 4, 13 + random() * 12);
    box(ctx, shadow, 0, height - 7, width, 7);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une souche couverte de mousse ; haute, une grosse branche entre deux bouleaux. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      for (const x of [13, width - 13]) birch(ctx, random, x, 4, height, 13, BIRCH, BIRCH_SHADE, BIRCH_MARK);
      box(ctx, '#7f6d72', 2, 0, width - 4, 9);
      box(ctx, '#665761', 2, 7, width - 4, 3);
      for (let x = 26; x < width - 20; x += 13) {
        const drop = 13 + random() * 26;
        stroke(ctx, fade(TEAL_LIGHT, 0.8), 1, [[x, 9], [x, 9 + drop]]);
        spark(ctx, WHITE, x, 11 + drop, 3.4, 0.9);
      }
    } else {
      shape(ctx, '#7f6d72', [[6, 4], [width - 6, 4], [width - 2, height], [2, height]]);
      for (let i = 0; i < width / 7; i++) stroke(ctx, '#665761', 1.2, [[8 + i * 7, 10], [6 + i * 7 + random() * 3, height]]);
      for (let i = 0; i < width / 24; i++) ellipse(ctx, '#e6d3c4', 15 + i * 24, 18 + random() * (height - 26), 8, 2.6);
    }
    for (let x = 5; x < width - 3; x += 5) ellipse(ctx, x % 2 ? TEAL : TEAL_LIGHT, x, 2 + random() * 2, 5.4, 3);
    box(ctx, MINT, 1, -0.6, width - 2, 2.4);
  });
}

function drawLight(ctx: Context, { width, height, camera, time }: View): void {
  // Rais de lumière obliques
  const span = width + 240;
  for (let i = 0; i < 5; i++) {
    const at = hash(i + 7) * span - camera * 0.15;
    const x = (((at % span) + span) % span) - 120;
    const alpha = 0.1 + Math.sin(time * 0.5 + i * 2) * 0.05;
    ctx.fillStyle = vertical(ctx, 0, height * 0.75, fade(WHITE, alpha), fade(WHITE, 0));
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 40, 0);
    ctx.lineTo(x - 50, height * 0.75);
    ctx.lineTo(x - 130, height * 0.75);
    ctx.fill();
  }
  // Le feuillage continue au-dessus des arbres peints, jusqu'en haut de l'écran
  const edge = height - GROUND_DEPTH - BASE;
  const scroll = camera * 0.55;
  for (let y = edge + 2; y > -14; y -= 15) {
    for (let i = Math.floor(scroll / 17) - 1; i * 17 - scroll < width + 20; i++) {
      disc(ctx, [TEAL, TEAL_LIGHT, MINT, ROSE][Math.floor(hash(i * 3 + Math.round(edge - y)) * 4)]!, i * 17 - scroll, y + hash(i) * 7, 11 + hash(i + 9) * 5);
    }
  }
  for (let i = 0; i < 2; i++) {
    const at = hash(i + 2) * (width + 260) - camera * (0.35 + i * 0.2);
    drawChase(ctx, (((at % (width + 260)) + width + 260) % (width + 260)) - 130, height * (0.27 + i * 0.14), 5 - i, 1.1 + i * 0.2, time + i * 3);
  }
  for (let i = 0; i < 26; i++) {
    const at = hash(i + 80) * width - camera * (0.4 + hash(i) * 0.7) + Math.sin(time * 0.5 + i) * 16;
    const y = ((hash(i + 110) - time * 0.012 * (1 + hash(i))) % 1 + 1) % 1;
    spark(ctx, SPARKS[i % 4]!, ((at % width) + width) % width, y * height * 0.76, 2 + hash(i + 9) * 2.6, 0.25 + glint(time, i + 80) * 0.75);
  }
}

/** Forêt scintillante : bouleaux pâles, rosée qui brille, merles qui s'amusent partout et lutins qui sont leurs meilleurs amis. */
export function createGlimmerForest(scale: number): Decor {
  const tree = createOldTree(scale);
  const far = {
    depth: 0.2, seed: 23, width: 1160, thick: 9, pale: true, birds: 14, pals: [0, 2, 3, 5], riders: 1, gatherings: [{ x: 180, y: BASE - 34, pastime: 'dance' }, { x: 605, y: BASE - 34, pastime: 'house' }, { x: 920, y: BASE - 34, pastime: 'choir' }], trunks: [40, 96, 260, 420, 505, 700, 840, 1000, 1110],
    boughs: [{ x: 96, y: 92, length: 92, dir: 1 }, { x: 260, y: 140, length: 80, dir: -1 }, { x: 420, y: 104, length: 86, dir: 1 }, { x: 700, y: 96, length: 96, dir: -1 }, { x: 700, y: 150, length: 84, dir: 1 }, { x: 1000, y: 110, length: 92, dir: -1 }],
  } as const;
  const near = {
    depth: 0.55, seed: 57, width: 1300, thick: 17, pale: false, birds: 15, pals: [0, 2, 4], riders: 2,
    gatherings: [
      { x: 200, y: BASE - 24, pastime: 'house' }, { x: 330, y: BASE - 24, pastime: 'dance' }, { x: 640, y: BASE - 24, pastime: 'choir' }, { x: 752, y: BASE - 24, pastime: 'cuddle' },
      { x: 846, y: 86, pastime: 'swing' }, { x: 1010, y: BASE - 24, pastime: 'feast' }, { x: 1130, y: BASE - 24, pastime: 'house' },
    ], trunks: [90, 470, 545, 930, 1220],
    boughs: [{ x: 90, y: 120, length: 124, dir: 1 }, { x: 470, y: 88, length: 130, dir: -1 }, { x: 545, y: 142, length: 128, dir: 1 }, { x: 930, y: 98, length: 132, dir: -1 }, { x: 930, y: 154, length: 116, dir: 1 }, { x: 1220, y: 106, length: 120, dir: -1 }],
  } as const;
  return {
    layers: [createDistance(scale), createGrove(scale, far), createGrove(scale, near), createUndergrowth(scale)],
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [MINT, WHITE, ROSE],
    snowy: false,
    grass: [TEAL_DARK, TEAL, TEAL_LIGHT],
    birds: { body: '#17161f', wing: '#34344a', beak: '#ff9a4d' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#8fc6cf', '#b9e0dc', '#e4f3e6', '#fbeee6'], { color: WHITE, radius: 17, x: 0.3, y: 0.32 }, { color: WHITE, alpha: 0.2 }, 71),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY, time) => drawOldTree(ctx, tree, x, groundY, time),
    drawWeather: drawLight,
  };
}
