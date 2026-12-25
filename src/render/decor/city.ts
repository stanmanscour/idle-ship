import { canvas, disc, glow, haze, line, pick, rect, seeded, type Context } from '../pixels';
import { LAYER_HEIGHT, type Layer, type Light } from './layer';

const LIT = '#ffd76a';
const LIT_HOT = '#fff3b8';

/** Teintes d'une même pierre, de l'ombre à la lumière. */
interface Stone { dark: string; base: string; light: string }

const CATHEDRAL: Stone = { dark: '#8a4468', base: '#a95a75', light: '#cf7f84' };
const RAMPART: Stone = { dark: '#321c3d', base: '#4a2a50', light: '#6b3f66' };

function pinnacle(ctx: Context, stone: Stone, x: number, base: number, width: number, height: number): void {
  for (let y = 0; y < height; y++) {
    const w = Math.max(1, Math.round((y / height) * width));
    const left = Math.round(x + (width - w) / 2);
    rect(ctx, stone.base, left, base - height + y, w, 1);
    rect(ctx, stone.light, left, base - height + y, Math.ceil(w / 4), 1);
    if (y > 5 && y % 6 === 0) {
      rect(ctx, stone.base, left - 1, base - height + y, 1, 2);
      rect(ctx, stone.base, left + w, base - height + y, 1, 2);
    }
  }
  rect(ctx, stone.light, Math.round(x + width / 2), base - height - 4, 1, 4);
  rect(ctx, stone.light, Math.round(x + width / 2) - 1, base - height - 3, 3, 1);
}

function wall(ctx: Context, stone: Stone, x: number, top: number, width: number, bottom: number, random: () => number): void {
  rect(ctx, stone.base, x, top, width, bottom - top);
  for (let i = 0; i < (width * (bottom - top)) / 42; i++) {
    const row = Math.floor((random() * (bottom - top)) / 4) * 4;
    rect(ctx, pick(random, [stone.dark, stone.dark, stone.light]), x + Math.floor(random() * Math.max(1, width - 5)), top + row, 3 + Math.floor(random() * 3), 1);
  }
  rect(ctx, stone.light, x, top, 2, bottom - top);
  rect(ctx, stone.dark, x + width - 3, top, 3, bottom - top);
}

function lancet(ctx: Context, frame: string, x: number, y: number, width: number, height: number): void {
  rect(ctx, frame, x - 1, y + 1, width + 2, height + 1);
  rect(ctx, frame, x, y - 1, width, 2);
  rect(ctx, LIT, x, y + 2, width, height - 1);
  rect(ctx, LIT, x + 1, y, width - 2, 2);
  rect(ctx, '#ff7d7d', x, y + Math.floor(height * 0.6), width, 2);
  rect(ctx, LIT_HOT, x, y + 3, 1, Math.floor(height * 0.4));
  if (width > 3) rect(ctx, frame, x + Math.floor(width / 2), y, 1, height + 1);
}

function cathedral(ctx: Context, x: number, scale: number, random: () => number): void {
  const s = (value: number) => Math.round(value * scale);
  const base = LAYER_HEIGHT;
  const nave = base - s(112);
  // Arcs-boutants
  for (let i = 0; i < 3; i++) {
    const foot = x + s(92 + i * 24);
    rect(ctx, CATHEDRAL.dark, foot, base - s(78), s(6), s(78));
    pinnacle(ctx, CATHEDRAL, foot - 1, base - s(78), s(6) + 2, s(20));
    line(ctx, CATHEDRAL.base, 3, foot, base - s(70), foot - s(20), base - s(96));
  }
  wall(ctx, CATHEDRAL, x + s(60), nave + s(18), s(76), base, random);
  for (let i = 0; i < s(76); i++) {
    const slope = Math.max(0, s(16) - Math.max(0, i - s(60)));
    rect(ctx, i % 4 === 0 ? CATHEDRAL.dark : '#97506f', x + s(60) + i, nave + s(18) - slope, 1, slope);
  }
  for (let i = 0; i < 4; i++) lancet(ctx, CATHEDRAL.dark, x + s(68 + i * 17), nave + s(34), Math.max(3, s(6)), s(26));
  // Façade et ses deux tours
  wall(ctx, CATHEDRAL, x + s(18), nave, s(34), base, random);
  for (let i = 0; i < s(34); i++) {
    const gable = Math.round((1 - Math.abs(i - s(17)) / s(17)) * s(22));
    rect(ctx, i < s(17) ? CATHEDRAL.light : CATHEDRAL.base, x + s(18) + i, nave - gable, 1, gable);
  }
  disc(ctx, CATHEDRAL.dark, x + s(35), nave + s(16), s(12));
  disc(ctx, '#ff6f7d', x + s(35), nave + s(16), s(10));
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    disc(ctx, i % 2 ? LIT : LIT_HOT, Math.round(x + s(35) + Math.cos(angle) * s(6)), Math.round(nave + s(16) + Math.sin(angle) * s(6)), s(2));
  }
  disc(ctx, LIT_HOT, x + s(35), nave + s(16), s(2));
  for (const [left, height] of [[2, 168], [50, 150]] as const) {
    const top = base - s(height);
    wall(ctx, CATHEDRAL, x + s(left), top, s(19), base, random);
    for (const level of [0, 34, 70]) {
      rect(ctx, CATHEDRAL.light, x + s(left) - 2, top + s(level), s(19) + 4, 2);
      rect(ctx, CATHEDRAL.dark, x + s(left) - 1, top + s(level) + 2, s(19) + 2, 1);
    }
    lancet(ctx, CATHEDRAL.dark, x + s(left + 7), top + s(8), Math.max(4, s(6)), s(20));
    lancet(ctx, CATHEDRAL.dark, x + s(left + 7), top + s(44), Math.max(4, s(6)), s(18));
    pinnacle(ctx, CATHEDRAL, x + s(left + 2), top, s(15), s(48));
    for (const side of [-1, 16]) pinnacle(ctx, CATHEDRAL, x + s(left + side), top, s(5), s(16));
  }
}

export function createCathedrals(): Layer {
  const width = 860;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const random = seeded(7);
  // Toits anonymes entre les cathédrales
  for (let x = 0; x < width - 30; x += 17) {
    const w = 18 + Math.floor(random() * 14);
    const h = 52 + Math.floor(random() * 34);
    wall(ctx, CATHEDRAL, x, LAYER_HEIGHT - h, w, LAYER_HEIGHT, random);
    pinnacle(ctx, CATHEDRAL, x - 2, LAYER_HEIGHT - h, w + 4, 14 + Math.floor(random() * 22));
    if (random() > 0.4) rect(ctx, LIT, x + 7, LAYER_HEIGHT - h + 6, 2, 4);
  }
  cathedral(ctx, 40, 1.05, random);
  cathedral(ctx, 345, 0.8, random);
  cathedral(ctx, 590, 1.25, random);
  haze(ctx, '#f59a86', width, 130, LAYER_HEIGHT, 0.7);
  return { image, depth: 0.16, flames: [], chimneys: [] };
}

function house(ctx: Context, x: number, width: number, height: number, random: () => number, chimneys: Light[]): void {
  const base = LAYER_HEIGHT;
  const floor = base - Math.round(height * 0.45);
  const eaves = base - height;
  const roof = Math.round(width * (0.75 + random() * 0.35));
  const plaster = pick(random, ['#9a5570', '#8a4a72', '#a8646c']);
  const timber = '#3a1f41';
  const [tile, tileLight, tileDark] = pick(random, [
    ['#5d2f58', '#7c4469', '#432048'],
    ['#8c2a4e', '#b8405c', '#651d42'],
    ['#3f4a63', '#5c6d80', '#2d3049'],
  ]);

  // Cheminée tordue
  const chimneyX = x + Math.round(width * 0.72);
  const chimneyTop = eaves - Math.round(roof * 0.75);
  rect(ctx, timber, chimneyX, chimneyTop, 7, roof);
  rect(ctx, '#6b3f66', chimneyX + 1, chimneyTop, 2, roof);
  rect(ctx, '#6b3f66', chimneyX - 1, chimneyTop, 9, 2);
  chimneys.push({ x: chimneyX + 3, y: chimneyTop - 2 });

  // Rez-de-chaussée en pierre, étage en colombages et en encorbellement
  wall(ctx, { dark: '#4a2850', base: '#603662', light: '#7d4b72' }, x + 3, floor, width - 6, base, random);
  rect(ctx, plaster, x, eaves, width, floor - eaves);
  rect(ctx, 'rgba(255, 200, 150, 0.22)', x, eaves, Math.round(width * 0.4), floor - eaves);
  rect(ctx, timber, x, floor - 2, width, 3);
  for (let i = 0; i <= 3; i++) rect(ctx, timber, x + Math.round(((width - 2) * i) / 3), eaves, 2, floor - eaves);
  line(ctx, timber, 1, x + 2, floor - 2, x + width / 3, eaves + 2);
  line(ctx, timber, 1, x + width - 3, floor - 2, x + (width * 2) / 3, eaves + 2);
  for (let i = 0; i < 4; i++) rect(ctx, timber, x + 3 + Math.round((i * (width - 8)) / 3), floor + 1, 2, 3);

  const windowX = x + Math.round(width / 2) - 4;
  const windowY = eaves + Math.round((floor - eaves) * 0.3);
  glow(ctx, '#ffb35c', windowX + 4, windowY + 5, 15, 0.55);
  rect(ctx, timber, windowX - 1, windowY - 1, 10, 13);
  rect(ctx, LIT, windowX, windowY, 8, 11);
  rect(ctx, LIT_HOT, windowX + 1, windowY + 5, 6, 4);
  rect(ctx, timber, windowX + 4, windowY, 1, 11);
  rect(ctx, timber, windowX, windowY + 4, 8, 1);
  rect(ctx, tileLight, windowX - 4, windowY, 3, 11);
  rect(ctx, tileLight, windowX + 9, windowY, 3, 11);

  const doorX = x + (random() > 0.5 ? 8 : width - 20);
  rect(ctx, timber, doorX, base - 24, 13, 24);
  rect(ctx, '#7a3b4e', doorX + 2, base - 22, 9, 22);
  for (let i = 0; i < 3; i++) rect(ctx, timber, doorX + 4 + i * 3, base - 22, 1, 22);

  // Toit à tuiles, parfois coiffé d'une crête
  for (let y = 0; y < roof; y++) {
    const half = Math.round((y / roof) * (width / 2 + 6));
    const center = x + Math.round(width / 2);
    rect(ctx, y % 5 === 4 ? tileDark : tile, center - half, eaves - roof + y, half * 2, 1);
    if (y % 5 === 0) rect(ctx, tileLight, center - half, eaves - roof + y, Math.round(half * 0.8), 1);
    if (y % 5 < 4) for (let i = (y % 10 < 5 ? 0 : 3) - half; i < half; i += 6) rect(ctx, tileDark, center + i, eaves - roof + y, 1, 1);
  }
  rect(ctx, timber, x - 6, eaves, width + 12, 2);
  if (random() > 0.45) {
    for (let i = 0; i < 9; i++) {
      const spike = 5 + Math.round(Math.sin((i / 8) * Math.PI) * 11);
      const spikeX = x + Math.round(width / 2) - 9 + i * 2;
      const roofY = eaves - roof + Math.round((Math.abs(i * 2 - 9) / (width / 2 + 6)) * roof);
      rect(ctx, i % 2 ? '#ff2e63' : '#ff6f8f', spikeX, roofY - spike, 2, spike + 2);
    }
  }
}

export function createTown(): Layer {
  const width = 900;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const random = seeded(31);
  const chimneys: Light[] = [];
  for (let x = 8; x < width - 74; ) {
    const w = 44 + Math.floor(random() * 22);
    house(ctx, x, w, 88 + Math.floor(random() * 42), random, chimneys);
    x += w + 8 + Math.floor(random() * 16);
  }
  // Linge et fanions tendus entre les maisons
  for (const [x, y] of [[60, 178], [330, 184], [620, 176]] as const) {
    for (let i = 0; i < 90; i++) {
      const sag = Math.round(Math.sin((i / 90) * Math.PI) * 9);
      rect(ctx, '#2a1633', x + i, y + sag, 1, 1);
      if (i % 11 === 5) {
        const color = pick(random, ['#ff2e63', '#d4ee1c', '#fff0c4', '#ffb347']);
        for (let n = 0; n < 6; n++) rect(ctx, color, x + i - 3 + Math.floor(n / 2), y + sag + 1 + n, 6 - n, 1);
      }
    }
  }
  haze(ctx, '#c4617c', width, 180, LAYER_HEIGHT, 0.55);
  return { image, depth: 0.34, flames: [], chimneys };
}

function torch(ctx: Context, x: number, y: number, flames: Light[]): void {
  glow(ctx, '#ff9a4d', x + 1, y - 4, 24, 0.5);
  glow(ctx, '#ffcf70', x + 1, y - 4, 12, 0.5);
  line(ctx, '#1f1129', 2, x - 2, y + 9, x + 1, y + 2);
  rect(ctx, '#8b5638', x, y, 3, 8);
  rect(ctx, '#c3cbd6', x - 1, y, 5, 2);
  flames.push({ x: x + 1, y });
}

function banner(ctx: Context, x: number, y: number, random: () => number): void {
  rect(ctx, '#1f1129', x - 2, y - 2, 20, 2);
  rect(ctx, '#ffb703', x - 3, y - 3, 2, 4);
  rect(ctx, '#ffb703', x + 17, y - 3, 2, 4);
  for (let i = 0; i < 16; i++) {
    const fold = i % 6;
    rect(ctx, fold === 5 ? '#7a0c22' : fold === 1 ? '#f0466e' : '#c9254f', x + i, y, 1, 32 + Math.floor(random() * 11));
  }
  rect(ctx, '#ffb703', x, y + 3, 16, 1);
  rect(ctx, '#fff0c4', x + 4, y + 9, 8, 6);
  rect(ctx, '#fff0c4', x + 5, y + 15, 6, 3);
  for (const eye of [5, 9]) rect(ctx, '#5a0a1e', x + eye, y + 11, 2, 3);
  for (const tooth of [6, 8]) rect(ctx, '#5a0a1e', x + tooth, y + 16, 1, 2);
  line(ctx, '#fff0c4', 1, x + 3, y + 20, x + 12, y + 25);
  line(ctx, '#fff0c4', 1, x + 12, y + 20, x + 3, y + 25);
}

function crownTag(ctx: Context, x: number, y: number): void {
  const points = [[0, 12], [0, 1], [6, 7], [11, 0], [16, 7], [22, 1], [22, 12], [0, 12]] as const;
  points.slice(1).forEach(([px, py], i) => {
    const [fromX, fromY] = points[i]!;
    line(ctx, '#d4ee1c', 2, x + fromX, y + fromY, x + px, y + py);
  });
  for (const [dx, length] of [[4, 8], [12, 5], [18, 11]] as const) rect(ctx, '#d4ee1c', x + dx, y + 13, 1, length);
}

function boltTag(ctx: Context, x: number, y: number): void {
  for (const [color, shift] of [['#8e1f4b', 1], ['#ff7d9c', 0]] as const) {
    line(ctx, color, 2, x + 9 + shift, y + shift, x + shift, y + 11 + shift);
    line(ctx, color, 2, x + shift, y + 11 + shift, x + 11 + shift, y + 9 + shift);
    line(ctx, color, 2, x + 11 + shift, y + 9 + shift, x + 2 + shift, y + 22 + shift);
  }
}

function ivy(ctx: Context, x: number, y: number, length: number, random: () => number): void {
  let vine = x;
  for (let i = 0; i < length; i++) {
    vine += Math.round(random() * 2 - 1);
    rect(ctx, '#3e5a3a', vine, y + i, 1, 1);
    if (random() > 0.35) rect(ctx, pick(random, ['#5f8240', '#7fa03c', '#3e5a3a']), vine + Math.round(random() * 6 - 3), y + i, 2, 2);
  }
}

/** Remparts à arcades, tours à crête d'iroquois, torches et graffitis. */
export function createRamparts(): Layer {
  const width = 1040;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const random = seeded(23);
  const flames: Light[] = [];
  const top = LAYER_HEIGHT - 66;
  wall(ctx, RAMPART, 0, top, width, LAYER_HEIGHT, random);
  rect(ctx, RAMPART.base, 0, top, 3, 66);
  rect(ctx, RAMPART.base, width - 3, top, 3, 66);
  for (let x = 0; x < width; x += 16) {
    rect(ctx, RAMPART.base, x, top - 8, 10, 8);
    rect(ctx, RAMPART.light, x, top - 8, 10, 1);
    rect(ctx, RAMPART.light, x, top - 8, 1, 8);
    rect(ctx, RAMPART.dark, x + 8, top - 7, 2, 7);
  }
  rect(ctx, RAMPART.light, 0, top + 3, width, 1);
  rect(ctx, RAMPART.dark, 0, top + 4, width, 2);

  // Arcades ouvertes sur la ville
  for (const start of [70, 330, 590, 850]) {
    for (let arch = 0; arch < 3; arch++) {
      const x = start + arch * 34;
      for (let i = -2; i < 26; i++) {
        const curve = Math.round(Math.sqrt(Math.max(0, 1 - ((i - 11.5) / 13.5) ** 2)) * 14);
        rect(ctx, RAMPART.light, x + i, top + 30 - curve, 1, 2);
      }
      for (let i = 0; i < 24; i++) {
        const curve = Math.round(Math.sqrt(1 - ((i - 11.5) / 12) ** 2) * 13);
        ctx.clearRect(x + i, top + 31 - curve, 1, LAYER_HEIGHT);
      }
      rect(ctx, RAMPART.dark, x + 23, top + 26, 1, 40);
      rect(ctx, RAMPART.light, x - 3, top + 29, 4, 2);
    }
  }

  [12, 262, 522, 782].forEach((x, i) => {
    const w = 42 + (i % 2) * 8;
    const towerTop = LAYER_HEIGHT - 128 - ((i * 19) % 34);
    wall(ctx, RAMPART, x, towerTop, w, LAYER_HEIGHT, random);
    for (let corbel = 0; corbel < w + 6; corbel += 6) rect(ctx, RAMPART.dark, x - 3 + corbel, towerTop + 2, 3, 5);
    rect(ctx, RAMPART.base, x - 5, towerTop - 8, w + 10, 10);
    rect(ctx, RAMPART.light, x - 5, towerTop - 8, w + 10, 2);
    for (let spike = 0; spike < w + 4; spike += 5) {
      const height = 9 + Math.round(Math.sin((spike / w) * Math.PI) * 24);
      for (let y = 0; y < height; y++) {
        const half = Math.ceil(((y + 1) / height) * 3);
        rect(ctx, i % 2 ? '#e0315e' : '#7fa03c', x + spike - half + 1, towerTop - 8 - height + y, half * 2 - 1, 1);
        rect(ctx, i % 2 ? '#ff7d9c' : '#d4ee1c', x + spike - half + 1, towerTop - 8 - height + y, 1, 1);
      }
    }
    lancet(ctx, RAMPART.dark, x + Math.round(w / 2) - 4, towerTop + 13, 7, 17);
    if (i % 2 === 0) banner(ctx, x + Math.round(w / 2) - 8, towerTop + 42, random);
    else ivy(ctx, x + 8, towerTop + 6, 70, random);
    torch(ctx, x - 9, top + 22, flames);
    torch(ctx, x + w + 6, top + 22, flames);
  });
  crownTag(ctx, 206, top + 20);
  boltTag(ctx, 462, top + 20);
  crownTag(ctx, 726, top + 22);
  boltTag(ctx, 1000, top + 18);
  for (const x of [190, 300, 500, 744, 980]) ivy(ctx, x, top - 6, 24 + Math.floor(random() * 24), random);
  haze(ctx, '#7c3f68', width, LAYER_HEIGHT - 46, LAYER_HEIGHT, 0.5);
  return { image, depth: 0.6, flames, chimneys: [] };
}
