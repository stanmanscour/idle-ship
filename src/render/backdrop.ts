import { canvas, disc, INK, line, rect, seeded, type Context } from './pixels';

export const GROUND_DEPTH = 46;
const LAYER_HEIGHT = 170;

const BONE = '#f3e3bf';
const FAR = '#e59a92';
const FAR_LIGHT = '#f6c9a4';
const MIDDLE = '#84375a';
const MIDDLE_DARK = '#65284a';
const MIDDLE_LIGHT = '#a34a6b';
const PINK = '#ff2e63';
const ACID = '#d4ee1c';

export interface Layer {
  image: HTMLCanvasElement;
  /** 0 : immobile comme le ciel. 1 : solidaire du sol. */
  depth: number;
}

/** Ciel trame de fanzine, avec une rosace de cathédrale en guise de soleil. */
export function createSky(width: number, height: number): HTMLCanvasElement {
  const [image, ctx] = canvas(width, height);
  rect(ctx, BONE, 0, 0, width, height);
  const horizon = height - GROUND_DEPTH;
  for (let y = 0; y < horizon; y += 4) {
    const size = Math.floor((y / horizon) ** 1.6 * 4);
    if (size > 0) for (let x = (y / 4) % 2 ? 2 : 0; x < width; x += 4) rect(ctx, '#f7b49a', x, y, size, size);
  }
  roseWindow(ctx, Math.round(width * 0.62), Math.round(horizon * 0.5), Math.min(52, Math.round(horizon * 0.36)));
  return image;
}

function roseWindow(ctx: Context, cx: number, cy: number, radius: number): void {
  disc(ctx, PINK, cx, cy, radius);
  disc(ctx, '#ff6f61', cx, cy, radius - 4);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const at = (distance: number): [number, number] => [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance];
    disc(ctx, i % 2 ? '#ffd23f' : PINK, ...round(at(radius * 0.74)), radius * 0.15);
    disc(ctx, i % 2 ? PINK : '#ffd23f', ...round(at(radius * 0.42)), radius * 0.09);
  }
  disc(ctx, '#ffd23f', cx, cy, radius * 0.24);
  disc(ctx, PINK, cx, cy, radius * 0.13);
}

function round([x, y]: [number, number]): [number, number] {
  return [Math.round(x), Math.round(y)];
}

function spire(ctx: Context, color: string, x: number, top: number, width: number): void {
  const height = Math.round(width * 1.7);
  for (let y = 0; y < height; y++) {
    const w = Math.max(1, Math.round((y / height) * width));
    rect(ctx, color, x + (width - w) / 2, top + y, w, 1);
  }
  rect(ctx, color, x, top + height, width, LAYER_HEIGHT);
}

function lancet(ctx: Context, color: string, x: number, y: number, width: number, height: number): void {
  rect(ctx, color, x, y + 2, width, height);
  rect(ctx, color, x + 1, y, width - 2, 2);
}

function farCathedrals(): HTMLCanvasElement {
  const [image, ctx] = canvas(640, LAYER_HEIGHT);
  const random = seeded(7);
  rect(ctx, FAR, 0, 140, 640, 30);
  for (let x = 6; x < 590; x += 44 + Math.floor(random() * 40)) {
    const width = 14 + Math.floor(random() * 10);
    const top = 40 + Math.floor(random() * 50);
    spire(ctx, FAR, x, top, width);
    spire(ctx, FAR, x + width + 6, top + 26, width - 4);
    rect(ctx, FAR, x, top + 64, width * 2 + 4, 100);
    lancet(ctx, FAR_LIGHT, x + width / 2 - 2, top + width * 1.7 + 6, 4, 9);
    lancet(ctx, FAR_LIGHT, x + width + 10, top + 74, 4, 8);
  }
  return image;
}

/** Remparts à crêtes d'iroquois, bannières lacérées et graffitis. */
function ramparts(): HTMLCanvasElement {
  const width = 800;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const random = seeded(23);
  rect(ctx, MIDDLE, 0, 126, width, 44);
  for (let x = 0; x < width; x += 12) rect(ctx, MIDDLE, x, 120, 7, 6);
  for (let i = 0; i < 90; i++) {
    rect(ctx, MIDDLE_DARK, Math.floor(random() * width), 130 + Math.floor(random() * 9) * 4, 5 + Math.floor(random() * 5), 1);
  }
  [30, 172, 318, 470, 640].forEach((x, i) => {
    const w = 30 + (i % 3) * 7;
    const top = 62 + ((i * 17) % 34);
    rect(ctx, MIDDLE, x, top, w, LAYER_HEIGHT);
    rect(ctx, MIDDLE_LIGHT, x, top, 3, LAYER_HEIGHT);
    rect(ctx, MIDDLE_DARK, x + w - 6, top, 6, LAYER_HEIGHT);
    rect(ctx, MIDDLE, x - 3, top - 4, w + 6, 7);
    for (let spike = 0; spike < w; spike += 5) {
      const height = 8 + Math.round(Math.sin((spike / w) * Math.PI) * 15);
      for (let y = 0; y < height; y++) {
        const half = Math.ceil(((y + 1) / height) * 3);
        rect(ctx, i % 2 ? '#c9254f' : MIDDLE_DARK, x + spike + 2 - half + 1, top - 4 - height + y, half * 2 - 1, 1);
      }
    }
    lancet(ctx, '#ffd23f', x + w / 2 - 3, top + 14, 6, 11);
    rect(ctx, MIDDLE_DARK, x + w / 2 - 1, top + 14, 1, 13);
    if (i % 2 === 0) banner(ctx, x + w / 2 - 7, top + 34, random);
  });
  crownTag(ctx, 108, 140);
  crownTag(ctx, 560, 138);
  boltTag(ctx, 268, 136);
  boltTag(ctx, 738, 138);
  return image;
}

function banner(ctx: Context, x: number, y: number, random: () => number): void {
  for (let i = 0; i < 14; i++) {
    rect(ctx, i % 5 === 2 ? '#7a0c22' : '#c9254f', x + i, y, 1, 24 + Math.floor(random() * 10));
  }
  rect(ctx, BONE, x + 4, y + 7, 6, 5);
  rect(ctx, BONE, x + 5, y + 12, 4, 2);
  rect(ctx, '#7a0c22', x + 5, y + 9, 1, 2);
  rect(ctx, '#7a0c22', x + 8, y + 9, 1, 2);
}

function crownTag(ctx: Context, x: number, y: number): void {
  const points = [[0, 10], [0, 1], [5, 6], [9, 0], [13, 6], [18, 1], [18, 10], [0, 10]] as const;
  points.slice(1).forEach(([px, py], i) => {
    const [fromX, fromY] = points[i]!;
    line(ctx, ACID, 2, x + fromX, y + fromY, x + px, y + py);
  });
  rect(ctx, ACID, x + 3, y + 11, 1, 6);
  rect(ctx, ACID, x + 14, y + 11, 1, 4);
}

function boltTag(ctx: Context, x: number, y: number): void {
  line(ctx, '#ff7d9c', 2, x + 8, y, x, y + 9);
  line(ctx, '#ff7d9c', 2, x, y + 9, x + 9, y + 8);
  line(ctx, '#ff7d9c', 2, x + 9, y + 8, x + 2, y + 18);
}

/** Piques, chaînes et tombes au bord du chemin. */
function roadside(): HTMLCanvasElement {
  const width = 560;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const base = LAYER_HEIGHT;
  const posts = [40, 78, 116, 154, 340, 378, 416];
  posts.forEach((x, i) => {
    const next = posts[i + 1];
    if (next !== undefined && next - x < 50) {
      for (let step = 0; step < next - x; step++) {
        const sag = Math.sin((step / (next - x)) * Math.PI) * 8;
        rect(ctx, step % 4 < 2 ? '#5b5268' : INK, x + step + 2, base - 24 + sag, 1, step % 4 < 2 ? 3 : 1);
      }
    }
    rect(ctx, INK, x, base - 32, 5, 32);
    rect(ctx, '#5b4356', x + 1, base - 31, 2, 31);
    rect(ctx, INK, x + 1, base - 37, 3, 5);
    rect(ctx, '#c3cbd6', x + 2, base - 39, 1, 6);
  });
  for (const x of [232, 480]) {
    rect(ctx, INK, x, base - 22, 18, 22);
    rect(ctx, INK, x + 2, base - 24, 14, 2);
    rect(ctx, '#77698a', x + 1, base - 21, 15, 21);
    rect(ctx, '#9a8fae', x + 2, base - 22, 11, 2);
    rect(ctx, '#4c4160', x + 7, base - 17, 3, 11);
    rect(ctx, '#4c4160', x + 4, base - 14, 9, 3);
  }
  return image;
}

/** Pavés sombres sous une couche de peinture acide qui dégouline. */
export function createGround(depth: number): HTMLCanvasElement {
  const width = 384;
  const [image, ctx] = canvas(width, depth);
  const random = seeded(91);
  rect(ctx, '#2c2136', 0, 0, width, depth);
  for (let row = 0; row * 11 < depth; row++) {
    for (let x = row % 2 ? -12 : 0; x < width; x += 24) {
      const y = 8 + row * 11;
      rect(ctx, ['#40304c', '#3a2b46', '#483653'][Math.floor(random() * 3)]!, x + 1, y, 22, 9);
      rect(ctx, '#584365', x + 2, y, 20, 1);
    }
  }
  for (let x = 0; x < width; x += 3) {
    const drip = 6 + Math.floor(random() ** 3 * 16);
    rect(ctx, '#8fa80f', x, 0, 3, drip + 1);
    rect(ctx, ACID, x, 0, 3, drip - 1);
  }
  rect(ctx, INK, 0, 0, width, 1);
  rect(ctx, '#f3ff8a', 0, 1, width, 1);
  return image;
}

export function createLayers(): Layer[] {
  return [
    { image: farCathedrals(), depth: 0.12 },
    { image: ramparts(), depth: 0.35 },
    { image: roadside(), depth: 1 },
  ];
}

export function createPlatform(width: number): HTMLCanvasElement {
  const [image, ctx] = canvas(width, 14);
  rect(ctx, INK, 0, 0, width, 9);
  rect(ctx, '#8b5638', 1, 1, width - 2, 6);
  rect(ctx, '#c4834f', 1, 1, width - 2, 2);
  for (let x = 6; x < width - 4; x += 16) {
    rect(ctx, INK, x + 10, 1, 1, 7);
    rect(ctx, '#c3cbd6', x + 2, 4, 2, 2);
  }
  for (const x of [8, width - 12]) {
    rect(ctx, INK, x, 9, 4, 5);
    rect(ctx, '#7d8798', x + 1, 9, 2, 4);
  }
  return image;
}
