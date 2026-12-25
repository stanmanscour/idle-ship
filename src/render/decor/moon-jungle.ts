import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { crust, skyPainting } from './props';

const HAZE = '#2f6fa3';
const BARK = '#233a63';
const BARK_LIGHT = '#3c5b8c';
const BARK_DARK = '#152648';
const MOSS = '#1f6a72';
const MOSS_LIGHT = '#35a08f';
const CYAN = '#6ff2ec';
const VIOLET = '#b58bff';
const PINK = '#ff8fd8';
const WHITE = '#eefcff';
const GLOWS = [CYAN, VIOLET, PINK] as const;

/** Géante gazeuse et ses lunes, qui mangent la moitié du ciel. */
function createPlanet(scale: number): Painting {
  return paint(300, 300, scale, (ctx) => {
    halo(ctx, '#7fb6ff', 150, 150, 150, 0.4);
    ctx.save();
    ctx.beginPath();
    ctx.arc(150, 150, 98, 0, Math.PI * 2);
    ctx.clip();
    box(ctx, vertical(ctx, 52, 248, '#8fb9f2', '#5b7fd6', '#7f6fd0'), 40, 40, 220, 220);
    for (let i = 0; i < 15; i++) ellipse(ctx, fade(i % 2 ? '#c3d9ff' : '#4a62bd', 0.3), 150 + Math.sin(i * 2.4) * 34, 60 + i * 13, 120, 4 + hash(i) * 6, -0.16);
    ellipse(ctx, fade('#e6dcff', 0.7), 118, 176, 22, 10, -0.16);
    ellipse(ctx, fade('#8d78dd', 0.8), 118, 176, 14, 5.6, -0.16);
    // Face dans l'ombre
    const dusk = ctx.createRadialGradient(108, 108, 40, 108, 108, 160);
    dusk.addColorStop(0, fade('#12204f', 0));
    dusk.addColorStop(1, fade('#12204f', 0.8));
    box(ctx, dusk, 40, 40, 220, 220);
    ctx.restore();
    disc(ctx, '#d6d3f5', 270, 104, 13);
    disc(ctx, '#b9b4e6', 273, 107, 9);
    disc(ctx, '#ffd3e6', 238, 62, 7);
  });
}

interface Island { x: number; y: number; size: number }

/** Île suspendue : plateau de jungle, racines et cascade qui se perd en brume. */
function island(ctx: Context, random: () => number, { x, y, size }: Island, rock: string, shade: string, leaf: string, light: string): void {
  const s = (value: number) => value * size;
  shape(ctx, rock, [[x - s(60), y], [x + s(58), y], [x + s(46), y + s(16)], [x + s(30), y + s(28)], [x + s(20), y + s(56)], [x + s(6), y + s(84)], [x - s(4), y + s(60)], [x - s(18), y + s(50)], [x - s(30), y + s(26)], [x - s(48), y + s(16)]]);
  shape(ctx, shade, [[x + s(10), y], [x + s(58), y], [x + s(46), y + s(16)], [x + s(30), y + s(28)], [x + s(20), y + s(56)], [x + s(6), y + s(84)], [x + s(10), y + s(40)]]);
  for (let i = 0; i < 9; i++) {
    const px = x + s(-48 + i * 11);
    stroke(ctx, leaf, s(1.1), [[px, y + s(4)], [px + s(2), y + s(24 + random() * 34)]]);
  }
  for (let i = 0; i < 22; i++) {
    const px = x + s(-56 + random() * 110);
    disc(ctx, i % 3 ? leaf : light, px, y - s(2 + random() * 9), s(5 + random() * 6));
  }
}

const ISLANDS: readonly Island[] = [
  { x: 130, y: 92, size: 0.8 }, { x: 330, y: 44, size: 0.55 }, { x: 520, y: 104, size: 1 }, { x: 760, y: 58, size: 0.7 }, { x: 960, y: 98, size: 0.9 }, { x: 1110, y: 40, size: 0.45 },
];

function createIslands(scale: number): Layer {
  const width = 1200;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(14);
    for (const each of ISLANDS) island(ctx, random, each, '#4f78b8', '#3d61a0', '#3f94a0', '#69c4b8');
    // Lianes tendues d'une île à l'autre
    ISLANDS.slice(1).forEach((to, i) => {
      const from = ISLANDS[i]!;
      ctx.strokeStyle = '#3f94a0';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(from.x + from.size * 50, from.y);
      ctx.quadraticCurveTo((from.x + to.x) / 2, Math.max(from.y, to.y) + 34, to.x - to.size * 50, to.y);
      ctx.stroke();
    });
    const surface = relief(width, BASE - 48, [[3, 10, 0], [7, 5, 2]]);
    for (let i = 0; i < 80; i++) {
      const x = 14 + random() * (width - 28);
      disc(ctx, i % 2 ? '#3a78a4' : '#33699a', x, surface(x) - random() * 12, 9 + random() * 10);
    }
    hill(ctx, '#3a78a4', width, surface);
    mist(ctx, width, 120, BASE, 0.6, '#5fa3d0');
  });
  return {
    ...painting,
    depth: 0.05,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const { x, y, size } of ISLANDS) {
        if (!isVisible(x)) continue;
        const length = 112 * size;
        const left = x - 26 * size;
        box(ctx, vertical(ctx, y, y + length, fade(WHITE, 0.85), fade(WHITE, 0)), left, y, 6 * size, length);
        for (let i = 0; i < 4; i++) {
          const fall = (time * 0.5 + i / 4) % 1;
          box(ctx, fade(WHITE, 0.6 * (1 - fall)), left + i * 1.4 * size, y + fall * length, 1.4, 11 * size);
        }
      }
    },
  };
}

/** Arbre aux filaments : un tronc noueux d'où pleuvent des lueurs. */
const SOUL_TREE = { width: 340, crown: 92 };
const FILAMENTS = 46;

function createSoulTree(scale: number): Painting {
  return paint(SOUL_TREE.width, BASE, scale, (ctx) => {
    const x = SOUL_TREE.width / 2;
    halo(ctx, VIOLET, x, 150, 165, 0.5);
    for (const [lean, thick] of [[-1, 13], [-0.55, 9], [0, 16], [0.5, 9], [1, 13]] as const) {
      ctx.strokeStyle = lean ? '#5a5fae' : '#6d70c4';
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(x + lean * 44, BASE);
      ctx.bezierCurveTo(x + lean * 8, BASE - 50, x - lean * 16, 160, x + lean * 84, SOUL_TREE.crown + Math.abs(lean) * 14);
      ctx.stroke();
    }
    const random = seeded(9);
    for (let i = 0; i < 70; i++) {
      const angle = Math.PI * (1 + random());
      const reach = 0.3 + random() * 0.7;
      disc(ctx, fade(['#8f7fe6', '#c39cff', '#f0b3f0'][i % 3]!, 0.75), x + Math.cos(angle) * 132 * reach, 112 + Math.sin(angle) * 62 * reach, 8 + random() * 11);
    }
  });
}

function drawSoulTree(ctx: Context, tree: Painting, x: number, groundY: number, time: number): void {
  const top = groundY - BASE;
  ctx.drawImage(tree.image, x - tree.width / 2, top, tree.width, tree.height);
  for (let i = 0; i < FILAMENTS; i++) {
    const t = (i / (FILAMENTS - 1)) * 2 - 1;
    const px = x + t * 136;
    const from = top + 112 - Math.sqrt(1 - t * t * 0.9) * 22;
    const length = 56 + hash(i) * 70;
    const sway = Math.sin(time * 0.8 + i * 0.5) * 6;
    ctx.strokeStyle = fade(i % 3 ? '#e9c9ff' : '#ffc4ec', 0.6);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(px, from);
    ctx.quadraticCurveTo(px, from + length * 0.6, px + sway, from + length);
    ctx.stroke();
    // Une perle de lumière descend chaque filament
    const drop = (time * 0.16 + hash(i + 9)) % 1;
    disc(ctx, fade(WHITE, 0.9 * Math.sin(drop * Math.PI)), px + sway * drop * drop, from + length * drop, 1.7);
    disc(ctx, '#ffdff6', px + sway, from + length, 1.3);
  }
}

/** Troncs géants et champignons-parasols, dans la brume. */
function createGiants(scale: number): Layer {
  const width = 1180;
  const mushrooms = [[210, 84, 34], [250, 58, 22], [610, 96, 38], [930, 70, 28], [975, 92, 32]] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(26);
    for (const [x, w] of [[90, 26], [400, 34], [760, 28], [1080, 32]] as const) {
      shape(ctx, vertical(ctx, 0, BASE, '#2f559000', '#2f5590', '#315b95', '#35659c'), [[x - w * 0.4, 0], [x + w * 0.4, 0], [x + w * 0.5, BASE - 60], [x + w * 1.3, BASE], [x - w * 1.3, BASE], [x - w * 0.5, BASE - 60]]);
      for (let i = 0; i < 7; i++) {
        const y = 50 + i * 29;
        stroke(ctx, fade(CYAN, 0.45), 1.4, [[x - w * 0.3, y], [x + w * 0.1, y + 9], [x - w * 0.1, y + 20]]);
      }
      // Larges feuilles posées sur le tronc
      for (let i = 0; i < 6; i++) ellipse(ctx, i % 2 ? '#2f8290' : '#46a59f', x + (i % 2 ? 1 : -1) * w * 0.9, 50 + i * 30, w * 0.8, 5, (i % 2 ? 1 : -1) * 0.3);
    }
    for (const [x, h, r] of mushrooms) {
      stroke(ctx, '#7f9bd8', 5, [[x + 3, BASE], [x, BASE - h]]);
      halo(ctx, VIOLET, x, BASE - h, r * 1.7, 0.4);
      ctx.fillStyle = '#7d6fd6';
      ctx.beginPath();
      ctx.ellipse(x, BASE - h, r, r * 0.55, 0, Math.PI, 0);
      ctx.fill();
      ellipse(ctx, '#c7b3ff', x, BASE - h, r, r * 0.14);
      for (let i = 0; i < 6; i++) disc(ctx, '#f0d9ff', x + (random() - 0.5) * r * 1.4, BASE - h - 3 - random() * r * 0.28, 1.6);
    }
    mist(ctx, width, 60, BASE, 0.55, HAZE);
  });
  return { ...painting, depth: 0.22, chimneys: [] };
}

/** Peuple de la forêt : grand, turquoise, semé de points lumineux. */
function drawDweller(ctx: Context, x: number, y: number, time: number, sitting: boolean): void {
  const skin = '#3f8fb0';
  const shade = '#2f7396';
  const sway = Math.sin(time * 1.1 + x) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  if (sitting) {
    stroke(ctx, shade, 4, [[-3, -10], [-13, -9], [-14, 9 + Math.sin(time * 2 + x) * 2]]);
    stroke(ctx, skin, 4, [[3, -10], [-8, -8], [-8, 11 - Math.sin(time * 2 + x) * 2]]);
  } else {
    stroke(ctx, shade, 4, [[4, -34], [6, -16], [4, 0]]);
    stroke(ctx, skin, 4, [[-2, -34], [-4, -16], [-3, 0]]);
    ctx.translate(0, -24);
  }
  ctx.rotate(sway);
  // Queue-panache
  ctx.strokeStyle = shade;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -10);
  ctx.quadraticCurveTo(18, -8, 17 + Math.sin(time * 1.7 + x) * 4, -26);
  ctx.stroke();
  shape(ctx, skin, [[-5, -34], [6, -34], [4, -9], [-3, -9]]);
  shape(ctx, '#8a4f6d', [[-5, -14], [5, -14], [6, -7], [0, -2], [-5, -7]]);
  stroke(ctx, skin, 3, [[-4, -32], [-10, -22], [-15, -29 + Math.sin(time * 2.3 + x) * 3]]);
  stroke(ctx, '#8a4f6d', 1.6, [[-5, -31], [5, -26]]);
  // Tête, grandes oreilles et longue natte
  stroke(ctx, '#1b2342', 3, [[3, -44], [8, -34], [8, -20]]);
  disc(ctx, PINK, 8, -18, 1.8);
  ellipse(ctx, skin, -1, -41, 5, 6);
  shape(ctx, skin, [[2, -43], [12, -49], [4, -39]]);
  shape(ctx, '#1b2342', [[-5, -44], [-2, -48.6], [4, -47], [5, -39], [2, -43]]);
  disc(ctx, '#f0ffd0', -3.4, -41.4, 1.3);
  const pulse = 0.6 + Math.sin(time * 2 + x) * 0.4;
  for (const [dx, dy] of [[-4, -38], [-1, -37.6], [-2, -29], [1, -26], [-1, -22], [2, -18], [-9, -23]] as const) disc(ctx, fade(CYAN, pulse), dx, dy, 0.8);
  ctx.restore();
}

/** Corolle en spirale qui rentre sous terre quand on passe. */
function drawHelix(ctx: Context, x: number, y: number, size: number, time: number, heroX: number): void {
  const open = Math.min(1, Math.max(0, (Math.abs(heroX - x) - 16) / 34));
  if (open < 0.04) {
    halo(ctx, PINK, x, y - 2, 12, 0.7);
    return;
  }
  const height = size * open;
  halo(ctx, PINK, x, y - height * 0.8, size * 0.9, 0.35);
  stroke(ctx, '#7d4f9c', 2.4, [[x, y], [x, y - height * 0.6]]);
  for (const [color, grow] of [['#e06fc0', 1], ['#ffc4ec', 0.6]] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4 * grow + 1;
    ctx.beginPath();
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const angle = t * 10 + time * 0.5;
      ctx.lineTo(x + Math.cos(angle) * size * 0.4 * t * grow * open, y - height * (0.45 + t * 0.55) + Math.sin(angle) * size * 0.1 * t);
    }
    ctx.stroke();
  }
}

/** Grandes branches où vit le peuple de la forêt. */
function createCanopy(scale: number): Layer {
  const width = 1260;
  const surface = relief(width, BASE - 20, [[3, 7, 0], [8, 3, 1]]);
  const branches = [[120, 390, 116], [640, 940, 134]] as const;
  const helixes = [[60, 34], [440, 40], [476, 30], [580, 36], [1010, 42], [1046, 30], [1190, 36]] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(52);
    for (const [from, to, y] of branches) {
      ctx.strokeStyle = BARK_LIGHT;
      for (const [thick, dy] of [[12, 0], [5, 8]] as const) {
        ctx.lineWidth = thick;
        ctx.beginPath();
        ctx.moveTo(from + 8, BASE + 6);
        ctx.bezierCurveTo(from + 4, y + 50, from + 10, y + dy, from + 90, y + dy);
        ctx.quadraticCurveTo(to - 60, y + dy, to - 8, y - 26);
        ctx.stroke();
      }
      for (let i = 0; i < 26; i++) {
        const x = from + 60 + random() * (to - from - 90);
        stroke(ctx, MOSS_LIGHT, 1, [[x, y + 4], [x + 1, y + 12 + random() * 26]]);
        disc(ctx, GLOWS[i % 3]!, x + 1, y + 15 + random() * 24, 1.3);
      }
      for (let i = 0; i < 12; i++) ellipse(ctx, i % 2 ? MOSS : MOSS_LIGHT, to - 50 + random() * 40, y - 32 + random() * 26, 13, 4.4, -0.5 + random());
    }
    hill(ctx, vertical(ctx, BASE - 30, BASE, '#2f8d92', '#1e5a7d'), width, surface);
    brush(ctx, random, 130, [fade(CYAN, 0.2), fade('#174a6b', 0.5)], 0, BASE - 26, width - 30, 26, 0);
    // Fougères
    for (let i = 0; i < 34; i++) {
      const x = 22 + random() * (width - 44);
      for (let n = -2; n <= 2; n++) ellipse(ctx, n % 2 ? MOSS : MOSS_LIGHT, x + n * 7, surface(x) - 7 + Math.abs(n) * 2.4, 9, 2.2, n * 0.42 - (n < 0 ? -0.2 : 0.2));
    }
  });
  return {
    ...painting,
    depth: 0.56,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const [x, y, sitting] of [[250, 110, true], [306, 110, true], [800, 128, true], [540, 0, false], [1110, 0, false]] as const) {
        if (isVisible(x)) drawDweller(ctx, x, sitting ? y : surface(x) + 4, time, sitting);
      }
      for (const [x, size] of helixes) if (isVisible(x)) drawHelix(ctx, x, surface(x) + 3, size, time, heroX);
    },
  };
}

const PATH_WIDTH = 1360;
const MOSS_SPOTS = 100;

/** Bord du sentier : la mousse s'allume sous les pas, puis s'éteint. */
function createRoots(scale: number): Layer {
  const painting = paint(PATH_WIDTH, BASE, scale, (ctx) => {
    const random = seeded(77);
    signpost(ctx, 300, ['Lune bleue', 'Ici, tout te regarde'], { board: '#7f6fc0', shade: BARK_DARK, ink: '#10193a' });
    for (const [x, size] of [[80, 1], [560, 1.25], [1020, 1.1]] as const) {
      // Racine en arche
      ctx.strokeStyle = BARK;
      for (const [thick, spread] of [[13, 58], [6, 36]] as const) {
        ctx.lineWidth = thick * size;
        ctx.beginPath();
        ctx.moveTo(x, BASE + 4);
        ctx.bezierCurveTo(x + 6 * size, BASE - spread * 1.5 * size, x + (spread * 1.8 - 6) * size, BASE - spread * 1.5 * size, x + spread * 1.8 * size, BASE + 4);
        ctx.stroke();
      }
      for (let i = 0; i < 9; i++) disc(ctx, fade(CYAN, 0.8), x + (10 + i * 10) * size, BASE - (20 + Math.sin((i / 8) * Math.PI) * 44) * size, 1.6);
    }
    for (const x of [214, 440, 720, 880, 1230]) {
      const color = GLOWS[Math.floor(random() * 3)]!;
      for (const [dx, h] of [[0, 34], [13, 22], [-12, 18]] as const) {
        stroke(ctx, '#a9c6ea', 2.6, [[x + dx, BASE], [x + dx * 0.8, BASE - h]]);
        halo(ctx, color, x + dx * 0.8, BASE - h, 20, 0.6);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x + dx * 0.8, BASE - h, h * 0.3, h * 0.24, 0, Math.PI, 0);
        ctx.fill();
      }
    }
    for (let i = 0; i < 44; i++) {
      const x = 20 + random() * (PATH_WIDTH - 40);
      const lean = (random() - 0.5) * 10;
      stroke(ctx, i % 2 ? MOSS : MOSS_LIGHT, 1.8, [[x, BASE + 1], [x + lean * 0.4, BASE - 9], [x + lean, BASE - 13 - random() * 9]]);
      disc(ctx, GLOWS[i % 3]!, x + lean, BASE - 20, 1.3);
    }
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (let i = 0; i < MOSS_SPOTS; i++) {
        const x = ((i + 0.5) / MOSS_SPOTS) * PATH_WIDTH;
        if (!isVisible(x)) continue;
        const behind = heroX - x;
        const lit = behind > -14 ? Math.exp(-Math.max(0, behind) / 60) : 0;
        const rest = 0.16 + Math.sin(time * 1.2 + i * 1.3) * 0.08;
        const glow = Math.max(rest, lit);
        halo(ctx, GLOWS[i % 3]!, x, BASE, 9 + lit * 15, glow);
        ellipse(ctx, fade(lit > 0.3 ? WHITE : GLOWS[i % 3]!, Math.min(1, glow * 1.2)), x, BASE, 5.4, 1.5);
      }
    },
  };
}

function createGround(scale: number): Painting {
  const width = 1000;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(18);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, '#243e6b', '#182a52', '#101c3c'), 0, 0, width, GROUND_DEPTH);
    brush(ctx, random, 220, [fade('#35558a', 0.35), fade('#0f1b3a', 0.45)], 0, 8, width - 34, GROUND_DEPTH, 0.2);
    // Réseau de racines lumineuses
    for (let i = 0; i < 15; i++) {
      let x = 40 + i * 62;
      let y = 8;
      const color = GLOWS[i % 3]!;
      for (let n = 0; n < 6; n++) {
        const next: Point = [Math.min(width - 12, Math.max(12, x + (random() - 0.5) * 34)), y + 7 + random() * 8];
        stroke(ctx, fade(color, 0.18), 6, [[x, y], next]);
        stroke(ctx, fade(color, 0.85 - n * 0.11), 1.5, [[x, y], next]);
        [x, y] = next;
      }
      halo(ctx, color, x, y, 13, 0.6);
      disc(ctx, WHITE, x, y, 1.8);
    }
    shape(ctx, MOSS, [[0, 0], [width, 0], ...crust(random, width, 7, 11)]);
    shape(ctx, MOSS_LIGHT, [[0, 0], [width, 0], ...crust(random, width, 3, 5)]);
    box(ctx, '#8af0d8', 0, -0.6, width, 1.8);
  });
}

function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(63);
    const dark = '#0c1634';
    for (let i = 0; i < 17; i++) {
      const x = 60 + i * 84;
      const size = 26 + random() * 24;
      for (let n = -3; n <= 3; n++) {
        const angle = -Math.PI / 2 + n * 0.36;
        ellipse(ctx, n % 2 ? dark : '#13214a', x + Math.cos(angle) * size * 0.6, height + Math.sin(angle) * size * 0.6 - 2, size * 0.62, size * 0.13, angle);
      }
      if (i % 3 === 0) disc(ctx, fade(CYAN, 0.7), x, height - size * 1.12, 1.8);
    }
    box(ctx, dark, 0, height - 9, width, 9);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un champignon géant ; haute, une arche de racines. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      for (const [x, lean] of [[14, 8], [width - 14, -8]] as const) {
        ctx.strokeStyle = BARK;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x - lean, height + 4);
        ctx.quadraticCurveTo(x + lean, height * 0.5, x, 6);
        ctx.stroke();
        for (let y = 24; y < height; y += 16) disc(ctx, fade(CYAN, 0.8), x + lean * 0.3 + Math.sin(y) * 2, y, 1.5);
      }
      for (let x = 24; x < width - 20; x += 8) {
        const length = 14 + random() * 40;
        stroke(ctx, fade('#e9c9ff', 0.65), 1, [[x, 8], [x, 8 + length]]);
        disc(ctx, '#ffdff6', x, 8 + length, 1.6);
      }
      shape(ctx, BARK, [[2, 0], [width - 2, 0], [width - 10, 11], [width / 2, 8], [10, 11]]);
      for (let x = 6; x < width - 4; x += 7) ellipse(ctx, x % 2 ? MOSS : MOSS_LIGHT, x, 2.6, 6, 2.6);
    } else {
      const middle = width / 2;
      shape(ctx, '#8fb0dc', [[middle - 12, 12], [middle + 12, 12], [middle + 17, height], [middle - 17, height]]);
      for (let i = -2; i <= 2; i++) stroke(ctx, '#6f8fc6', 1, [[middle + i * 5, 14], [middle + i * 6.4, height]]);
      ctx.fillStyle = '#7d6fd6';
      ctx.beginPath();
      ctx.moveTo(0, 13);
      ctx.quadraticCurveTo(4, 0, 18, 0);
      ctx.lineTo(width - 18, 0);
      ctx.quadraticCurveTo(width - 4, 0, width, 13);
      ctx.fill();
      ellipse(ctx, '#c7b3ff', middle, 13, middle, 3.4);
      for (let i = 0; i < width / 13; i++) ellipse(ctx, '#e4d4ff', 12 + random() * (width - 24), 4 + random() * 5, 3, 1.6);
    }
    box(ctx, height > 60 ? '#8af0d8' : '#b9a8ff', height > 60 ? 0 : 14, -0.6, height > 60 ? width : width - 28, 2);
  });
}

/** Planeur à quatre ailes, monté par quelqu'un de la forêt. */
function drawGlider(ctx: Context, x: number, y: number, size: number, time: number, body: string, wing: string): void {
  const flap = Math.sin(time * 3) * 7;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.rotate(Math.sin(time * 0.8) * 0.12);
  shape(ctx, fade(wing, 0.75), [[-2, 0], [-14, -17 - flap], [-34, -14 - flap * 1.4], [-10, 3]]);
  shape(ctx, wing, [[6, 0], [2, -22 - flap], [-18, -32 - flap * 1.5], [-5, 2]]);
  shape(ctx, body, [[24, -2], [16, -5], [-6, -4], [-32, 3], [-6, 4], [15, 3]]);
  shape(ctx, body, [[20, -5], [29, -5], [36, -1], [25, 2]]);
  stroke(ctx, body, 1.4, [[21, -4], [14, -10]]);
  for (let i = 0; i < 4; i++) disc(ctx, CYAN, 12 - i * 7, 0, 1);
  stroke(ctx, '#3f8fb0', 2.6, [[2, -4], [4, -11]]);
  disc(ctx, '#3f8fb0', 5, -13.4, 2.4);
  shape(ctx, wing, [[8, 1], [2, 15 + flap * 0.5], [-14, 19 + flap], [-3, 2]]);
  ctx.restore();
}

function drawHeavens(ctx: Context, planet: Painting, { width, time }: View, horizon: number): void {
  for (let i = 0; i < 90; i++) disc(ctx, fade(WHITE, 0.4 + Math.sin(time * 1.4 + i) * 0.3), hash(i) * width, hash(i + 100) * horizon * 0.7, 0.5 + hash(i + 200) * 0.9);
  ctx.drawImage(planet.image, width * 0.14 - 60, horizon * 0.34 - 150, planet.width, planet.height);
}

function drawSpirits(ctx: Context, { width, height, camera, time }: View): void {
  for (const [i, body, wing, size] of [[0, '#2b4f9c', '#f0739c', 1], [1, '#3c3a86', '#4fc9c4', 0.7]] as const) {
    const span = width + 160;
    const drift = hash(i + 3) * span + time * (26 - i * 6) - camera * 0.12;
    drawGlider(ctx, (((drift % span) + span) % span) - 80, height * (0.2 + i * 0.12) + Math.sin(time * 0.6 + i * 2) * 14, size, time + i * 2, body, wing);
  }
  // Graines-méduses qui flottent
  const span = width + 40;
  for (let i = 0; i < 16; i++) {
    const drift = hash(i + 20) * span - camera * (0.6 + hash(i) * 0.5) + Math.sin(time * 0.5 + i) * 20;
    const x = (((drift % span) + span) % span) - 20;
    const y = height * (0.28 + hash(i + 40) * 0.42) + Math.sin(time * 0.7 + i * 1.6) * 16;
    const pulse = Math.sin(time * 2.4 + i);
    halo(ctx, WHITE, x, y, 13, 0.4);
    ctx.fillStyle = fade(WHITE, 0.85);
    ctx.beginPath();
    ctx.ellipse(x, y, 3.8 + pulse * 0.6, 2.7 - pulse * 0.4, 0, Math.PI, 0);
    ctx.fill();
    for (let n = -2; n <= 2; n++) stroke(ctx, fade(WHITE, 0.6), 0.6, [[x + n * 1.4, y], [x + n * (1.9 - pulse * 0.4), y + 7 + pulse]]);
  }
}

/** Lune bleue : jungle lumineuse sous une planète géante, îles suspendues et sol qui s'allume sous les pas. */
export function createMoonJungle(scale: number): Decor {
  const planet = createPlanet(scale);
  const tree = createSoulTree(scale);
  return {
    layers: [createIslands, createGiants, createCanopy, createRoots].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [CYAN, VIOLET, MOSS_LIGHT],
    snowy: false,
    grass: [MOSS, MOSS_LIGHT, '#5fd0c0'],
    birds: { body: '#6d5bd0', wing: '#ff8fd8', beak: CYAN },
    sky: (width, height, horizon) => skyPainting(width, height, horizon, scale, ['#0f1a4a', '#1f3f86', '#3a7fb8', '#6fc3cf'], undefined, { color: '#a9d9ff', alpha: 0.1 }, 57),
    drawHeavens: (ctx, view, horizon) => drawHeavens(ctx, planet, view, horizon),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY, time) => drawSoulTree(ctx, tree, x + 40, groundY, time),
    drawWeather: drawSpirits,
  };
}
