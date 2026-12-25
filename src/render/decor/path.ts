import { canvas, disc, glow, INK, line, pick, rect, seeded, type Context } from '../pixels';
import { LAYER_HEIGHT, type Layer, type Light } from './layer';

export const GROUND_DEPTH = 72;
/** Hauteur des brins d'herbe qui dépassent de la ligne du sol. */
export const GRASS = 7;

const ACID = '#d4ee1c';
const ACID_DARK = '#8fa80f';
const BONE = '#f1e4c8';
const BONE_DARK = '#b9a08f';
const WOOD = '#7a4a3a';
const WOOD_LIGHT = '#a86c4a';
const WOOD_DARK = '#4b2b30';
const IRON = '#5b5268';
const IRON_LIGHT = '#8d86a0';

/** Rectangle cerné d'encre, éclairé à gauche. */
function block(ctx: Context, dark: string, base: string, light: string, x: number, y: number, width: number, height: number): void {
  rect(ctx, INK, x - 1, y - 1, width + 2, height + 2);
  rect(ctx, base, x, y, width, height);
  rect(ctx, light, x, y, Math.ceil(width / 4), height);
  rect(ctx, light, x, y, width, 1);
  rect(ctx, dark, x + width - Math.ceil(width / 4), y + 1, Math.ceil(width / 4), height - 1);
}

function skull(ctx: Context, x: number, y: number): void {
  rect(ctx, INK, x - 1, y, 10, 6);
  rect(ctx, INK, x, y - 1, 8, 10);
  rect(ctx, BONE, x, y, 8, 6);
  rect(ctx, BONE, x + 1, y + 6, 6, 2);
  rect(ctx, BONE_DARK, x + 6, y + 1, 2, 5);
  rect(ctx, INK, x + 1, y + 2, 2, 2);
  rect(ctx, INK, x + 5, y + 2, 2, 2);
  for (const tooth of [2, 4]) rect(ctx, INK, x + tooth, y + 7, 1, 1);
}

function fence(ctx: Context, x: number, count: number): void {
  const base = LAYER_HEIGHT;
  for (let i = 0; i < count; i++) {
    const post = x + i * 38;
    if (i < count - 1) {
      for (let step = 4; step < 38; step++) {
        const sag = Math.round(Math.sin((step / 38) * Math.PI) * 9);
        const wide = step % 4 < 2;
        rect(ctx, INK, post + step, base - 25 + sag, 1, wide ? 5 : 3);
        rect(ctx, wide ? IRON : IRON_LIGHT, post + step, base - 24 + sag, 1, wide ? 3 : 1);
      }
    }
    block(ctx, WOOD_DARK, WOOD, WOOD_LIGHT, post, base - 31, 5, 31);
    rect(ctx, IRON_LIGHT, post - 1, base - 27, 7, 2);
    for (let y = 0; y < 9; y++) rect(ctx, y < 7 ? '#c3cbd6' : INK, post + 2 - Math.floor(y / 4), base - 40 + y, 1 + Math.floor(y / 4) * 2, 1);
  }
}

function grave(ctx: Context, x: number, lean: number): void {
  const base = LAYER_HEIGHT;
  for (let y = 0; y < 27; y++) {
    const shift = Math.round(((26 - y) / 26) * lean);
    const inset = y < 4 ? 4 - y : 0;
    rect(ctx, INK, x + shift + inset - 1, base - 27 + y, 22 - inset * 2, 1);
    rect(ctx, '#77698a', x + shift + inset, base - 27 + y + (y === 0 ? 1 : 0), 20 - inset * 2, 1);
    rect(ctx, '#a59ab8', x + shift + inset, base - 27 + y, 3, 1);
    rect(ctx, '#54476a', x + shift + 16 - inset, base - 27 + y, 4, 1);
  }
  rect(ctx, '#3f3452', x + lean + 8, base - 22, 3, 13);
  rect(ctx, '#3f3452', x + lean + 5, base - 18, 9, 3);
  line(ctx, '#3f3452', 1, x + 3, base - 4, x + 8, base - 9);
  rect(ctx, ACID_DARK, x, base - 3, 12, 3);
}

function barrel(ctx: Context, x: number, y: number): void {
  block(ctx, WOOD_DARK, WOOD, WOOD_LIGHT, x + 1, y - 22, 16, 22);
  block(ctx, WOOD_DARK, WOOD, WOOD_LIGHT, x, y - 18, 18, 14);
  for (let i = 4; i < 17; i += 4) rect(ctx, WOOD_DARK, x + i, y - 21, 1, 21);
  for (const hoop of [19, 6]) {
    rect(ctx, IRON, x, y - hoop, 18, 3);
    rect(ctx, IRON_LIGHT, x, y - hoop, 18, 1);
  }
}

function brazier(ctx: Context, x: number, flames: Light[]): void {
  const base = LAYER_HEIGHT;
  glow(ctx, '#ff9a4d', x + 8, base - 26, 34, 0.45);
  glow(ctx, '#ffcf70', x + 8, base - 26, 17, 0.5);
  line(ctx, INK, 3, x + 3, base - 17, x, base);
  line(ctx, INK, 3, x + 13, base - 17, x + 16, base);
  line(ctx, IRON, 1, x + 3, base - 17, x, base);
  line(ctx, IRON, 1, x + 13, base - 17, x + 16, base);
  block(ctx, '#3a3346', IRON, IRON_LIGHT, x, base - 22, 17, 6);
  for (let i = 0; i < 17; i += 4) rect(ctx, '#c3cbd6', x + i, base - 26, 1, 4);
  flames.push({ x: x + 5, y: base - 22 }, { x: x + 11, y: base - 22 }, { x: x + 8, y: base - 24 });
}

/** Mur du son gothique : des enceintes taillées comme des retables. */
function organStack(ctx: Context, x: number): void {
  const base = LAYER_HEIGHT;
  for (const [dx, y, h] of [[0, 34, 34], [34, 34, 34], [0, 62, 26], [34, 58, 22]] as const) {
    block(ctx, '#2b1a35', '#432a4b', '#64406a', x + dx, base - y, 30, h);
    const cy = base - y + Math.round(h / 2) + 1;
    disc(ctx, INK, x + dx + 15, cy, h / 2 - 3);
    disc(ctx, '#2f2438', x + dx + 15, cy, h / 2 - 5);
    disc(ctx, '#ff2e63', x + dx + 15, cy, 3);
    rect(ctx, '#ff9db8', x + dx + 14, cy - 2, 2, 1);
    for (const cx of [2, 26]) for (const corner of [2, h - 4]) rect(ctx, '#ffb703', x + dx + cx, base - y + corner, 2, 2);
  }
  for (let i = 0; i < 6; i++) {
    const height = 10 + Math.round(Math.sin((i / 5) * Math.PI) * 14);
    block(ctx, '#7d8798', '#c3cbd6', '#fff8ea', x + 3 + i * 5, base - 63 - height, 3, height);
  }
  line(ctx, INK, 1, x + 64, base - 20, x + 74, base - 1);
}

function signpost(ctx: Context, x: number): void {
  const base = LAYER_HEIGHT;
  block(ctx, WOOD_DARK, WOOD, WOOD_LIGHT, x, base - 42, 4, 42);
  block(ctx, WOOD_DARK, WOOD_LIGHT, '#cf9560', x - 9, base - 38, 26, 8);
  rect(ctx, WOOD_LIGHT, x + 17, base - 36, 3, 4);
  block(ctx, WOOD_DARK, WOOD, WOOD_LIGHT, x - 14, base - 26, 22, 7);
  line(ctx, '#ff2e63', 1, x - 5, base - 34, x + 12, base - 34);
  line(ctx, ACID, 1, x - 10, base - 23, x + 3, base - 23);
}

function thistle(ctx: Context, x: number, height: number): void {
  const base = LAYER_HEIGHT;
  line(ctx, '#3e5a3a', 1, x, base, x + 1, base - height);
  for (let y = 3; y < height - 3; y += 4) {
    line(ctx, '#5f8240', 1, x, base - y, x - 5, base - y - 3);
    line(ctx, '#7fa03c', 1, x + 1, base - y - 2, x + 6, base - y - 5);
  }
  disc(ctx, '#5f8240', x + 1, base - height, 2);
  for (const dx of [-2, 0, 2]) line(ctx, dx ? '#ff2e63' : '#ff9db8', 1, x + 1, base - height - 2, x + 1 + dx, base - height - 6);
}

function mushrooms(ctx: Context, x: number): void {
  const base = LAYER_HEIGHT;
  for (const [dx, height, radius] of [[0, 8, 4], [8, 13, 6], [17, 6, 3]] as const) {
    rect(ctx, INK, x + dx - 2, base - height, 5, height);
    rect(ctx, BONE, x + dx - 1, base - height, 3, height);
    for (let y = 0; y <= radius; y++) {
      const half = Math.round(Math.sqrt(radius * radius - (radius - y) ** 2)) + 1;
      rect(ctx, INK, x + dx - half - 1, base - height - radius + y, half * 2 + 3, 2);
      rect(ctx, '#ff2e63', x + dx - half, base - height - radius + y, half * 2 + 1, 1);
    }
    rect(ctx, '#fff8ea', x + dx - 2, base - height - radius + 2, 2, 1);
    rect(ctx, '#fff8ea', x + dx + 2, base - height - 1, 1, 1);
  }
}

function pike(ctx: Context, x: number): void {
  const base = LAYER_HEIGHT;
  block(ctx, WOOD_DARK, WOOD, WOOD_LIGHT, x + 3, base - 46, 3, 46);
  skull(ctx, x, base - 55);
  for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? ACID : '#7fa03c', x + 1 + i, base - 62 + Math.abs(i - 3), 1, 6 - Math.abs(i - 3));
}

export function createRoadside(): Layer {
  const width = 1180;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const flames: Light[] = [];
  const random = seeded(77);
  for (let i = 0; i < 46; i++) thistle(ctx, Math.floor(random() * (width - 20)) + 8, 8 + Math.floor(random() * 13));
  fence(ctx, 24, 5);
  grave(ctx, 206, -3);
  grave(ctx, 240, 4);
  mushrooms(ctx, 272);
  brazier(ctx, 318, flames);
  organStack(ctx, 384);
  barrel(ctx, 468, LAYER_HEIGHT);
  signpost(ctx, 540);
  fence(ctx, 590, 4);
  pike(ctx, 742);
  grave(ctx, 772, 2);
  mushrooms(ctx, 830);
  barrel(ctx, 880, LAYER_HEIGHT);
  barrel(ctx, 901, LAYER_HEIGHT);
  barrel(ctx, 890, LAYER_HEIGHT - 23);
  brazier(ctx, 948, flames);
  pike(ctx, 1010);
  fence(ctx, 1040, 3);
  return { image, depth: 1, flames, chimneys: [] };
}

function cobble(ctx: Context, x: number, y: number, width: number, height: number, shade: number, random: () => number): void {
  const [base, light, dark] = [
    ['#54395f', '#7b5580', '#3b2747'],
    ['#4a3357', '#694a72', '#33223f'],
    ['#3d2a4a', '#543b60', '#2a1c35'],
    ['#2f203b', '#412d4d', '#20152a'],
  ][shade]!;
  rect(ctx, base!, x + 1, y, width - 2, height);
  rect(ctx, base!, x, y + 1, width, height - 2);
  rect(ctx, light!, x + 1, y, width - 3, 1);
  rect(ctx, light!, x, y + 1, 1, height - 3);
  rect(ctx, dark!, x + 1, y + height - 1, width - 2, 1);
  rect(ctx, dark!, x + width - 1, y + 2, 1, height - 3);
  if (random() > 0.6) line(ctx, dark!, 1, x + 3 + random() * 4, y + 1, x + 6 + random() * 5, y + height - 2);
  for (let i = 0; i < 3; i++) rect(ctx, pick(random, [light!, dark!]), x + 2 + random() * (width - 5), y + 2 + random() * (height - 5), 1, 1);
}

/** Pavés de plus en plus sombres, sous l'herbe et une peinture acide qui dégouline. */
export function createGround(depth: number): HTMLCanvasElement {
  const width = 640;
  const [image, ctx] = canvas(width, depth + GRASS);
  const random = seeded(91);
  ctx.translate(0, GRASS);
  rect(ctx, '#1c1226', 0, 0, width, depth);
  for (let row = 0; row * 11 < depth; row++) {
    const widths = [18, 14, 22, 16, 10];
    for (let x = row % 2 ? 0 : -8, i = row; x < width; i++) {
      const w = widths[i % widths.length]!;
      if (x + w <= width) cobble(ctx, x + 1, 7 + row * 11, w - 1, 10, Math.min(3, Math.floor(row / 1.6)), random);
      x += w;
    }
  }
  for (const [x, y] of [[84, 30], [330, 44], [512, 27]] as const) skull(ctx, x, y);
  for (const [x, y] of [[190, 40], [430, 33], [590, 50]] as const) {
    line(ctx, INK, 4, x, y, x + 16, y + 4);
    line(ctx, BONE_DARK, 2, x, y, x + 16, y + 4);
    for (const end of [0, 16]) disc(ctx, BONE, x + end, y + end / 4, 2);
  }
  for (const x of [250, 560]) {
    block(ctx, '#0f0915', '#140c1b', '#241631', x, 24, 26, 15);
    for (let bar = 3; bar < 26; bar += 5) block(ctx, IRON, IRON_LIGHT, '#c3cbd6', x + bar, 24, 2, 15);
    for (const [dx, length] of [[6, 16], [12, 26], [19, 11]] as const) {
      rect(ctx, ACID_DARK, x + dx, 38, 3, length);
      rect(ctx, ACID, x + dx, 38, 1, length - 2);
    }
  }

  let drip = 7;
  for (let x = 0; x < width; x++) {
    if (x % 5 === 0) drip = 6 + Math.floor(random() ** 4 * 20);
    const edge = x % 5 === 0 || x % 5 === 4 ? 2 : 0;
    rect(ctx, '#5d7010', x, 0, 1, drip + 2 - edge);
    rect(ctx, ACID_DARK, x, 0, 1, drip + 1 - edge);
    rect(ctx, x % 5 === 1 ? '#efff7a' : ACID, x, 0, 1, drip - 1 - edge);
  }
  for (let i = 0; i < 120; i++) rect(ctx, '#b3cc18', random() * width, 2 + random() * 4, 2 + random() * 3, 1);
  rect(ctx, '#f3ff8a', 0, 0, width, 1);
  for (let x = 0; x < width; x += 2) {
    const blade = Math.floor(random() ** 2 * GRASS);
    rect(ctx, pick(random, [ACID, '#a9c41a', ACID_DARK, '#efff7a']), x, -blade, 1, blade);
  }
  return image;
}

/** Ronces et ferronnerie au tout premier plan, en contre-jour. */
export function createForeground(): Layer {
  const width = 1300;
  const height = 60;
  const [image, ctx] = canvas(width, height);
  const random = seeded(5);
  const shade = '#140b1c';
  const edge = '#38203f';
  for (const start of [60, 420, 700, 1040]) {
    const curve = (t: number, shift: number): [number, number] => [start + t * 170, height - Math.sin(t * Math.PI) * 38 - Math.sin(t * 11) * 5 + shift];
    for (let i = 0; i < 90; i++) {
      line(ctx, shade, 5, ...curve(i / 90, 6), ...curve((i + 1) / 90, 6));
      line(ctx, edge, 1, ...curve(i / 90, 3), ...curve((i + 1) / 90, 3));
      if (i % 8 === 4) {
        const [x, y] = curve(i / 90, 4);
        line(ctx, shade, 2, x, y, x - 4 + random() * 8, y - 9);
      }
    }
  }
  for (const start of [270, 910]) {
    for (let i = 0; i < 6; i++) {
      const top = 14 + Math.abs(i - 2.5) * 5;
      rect(ctx, shade, start + i * 14, top, 4, height);
      rect(ctx, edge, start + i * 14, top, 1, height);
      for (let y = 0; y < 10; y++) rect(ctx, shade, start + i * 14 + 2 - Math.ceil(y / 3), top - 10 + y, Math.ceil(y / 3) * 2, 1);
    }
    rect(ctx, shade, start - 4, 40, 82, 4);
    rect(ctx, edge, start - 4, 40, 82, 1);
  }
  return { image, depth: 1.45, flames: [], chimneys: [] };
}

/** Échafaudage de bois. `height` est la distance au sol, que rejoignent les étais. */
export function createPlatform(width: number, height: number): HTMLCanvasElement {
  const [image, ctx] = canvas(width, height);
  const posts = [6, Math.round(width / 2) - 2, width - 10];
  for (const x of posts) block(ctx, '#38202b', '#54323a', '#6d4444', x, 8, 3, height);
  posts.slice(1).forEach((x, i) => {
    line(ctx, INK, 3, posts[i]! + 3, Math.min(height, 42), x, 10);
    line(ctx, '#54323a', 1, posts[i]! + 3, Math.min(height, 42), x, 10);
  });
  rect(ctx, INK, 0, 0, width, 9);
  for (let x = 1, i = 0; x < width - 1; x += 16, i++) {
    const w = Math.min(15, width - 1 - x);
    rect(ctx, i % 2 ? '#8b5638' : '#9a6140', x, 1, w, 6);
    rect(ctx, '#d99a5f', x, 1, w, 1);
    rect(ctx, '#6b3f30', x, 6, w, 1);
    rect(ctx, '#6b3f30', x + 4, 3 + (i % 2), 7, 1);
    rect(ctx, '#c3cbd6', x + 1, 3, 1, 1);
    rect(ctx, '#c3cbd6', x + w - 2, 3, 1, 1);
  }
  for (const x of posts) {
    rect(ctx, IRON, x - 1, 8, 5, 3);
    rect(ctx, IRON_LIGHT, x - 1, 8, 5, 1);
  }
  return image;
}
