import { canvas, disc, dithered, glow, gradient, haze, line, rect, seeded, type Context } from '../pixels';
import { LAYER_HEIGHT, type Layer } from './layer';

const PINK = '#ff2e63';
const CORAL = '#ff6f61';
const GOLD = '#ffd23f';
const LEAD = '#8e1f4b';

/** Crépuscule tramé, avec une rosace de cathédrale en guise de soleil. */
export function createSky(width: number, height: number, horizon: number): HTMLCanvasElement {
  const [image, ctx] = canvas(width, height);
  gradient(ctx, width, height, ['#23495a', '#3f7177', '#86a58c', '#e6d79c', '#ffc27f', '#ff8d78', '#f2647a']);
  const radius = Math.round(Math.min(66, horizon * 0.24, width * 0.2));
  const cx = Math.round(width * 0.47);
  const cy = Math.round(horizon * 0.44);
  rays(ctx, cx, cy, radius, width, horizon);
  glow(ctx, '#ffe9a8', cx, cy, Math.round(radius * 1.9), 0.9);
  roseWindow(ctx, cx, cy, radius);
  return image;
}

function rays(ctx: Context, cx: number, cy: number, radius: number, width: number, bottom: number): void {
  for (let y = 0; y < bottom; y++) {
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot(x - cx, y - cy);
      const beam = Math.sin(Math.atan2(y - cy, x - cx) * 14);
      const density = beam > 0.35 ? 0.3 * (1 - distance / (radius * 5)) : 0;
      if (dithered(x, y, density)) rect(ctx, '#ffe9a8', x, y, 1, 1);
    }
  }
}

function roseWindow(ctx: Context, cx: number, cy: number, radius: number): void {
  const at = (turn: number, distance: number): [number, number] => {
    const angle = turn * Math.PI * 2;
    return [Math.round(cx + Math.cos(angle) * distance * radius), Math.round(cy + Math.sin(angle) * distance * radius)];
  };
  const pane = (color: string, shine: string, turn: number, distance: number, size: number) => {
    const [x, y] = at(turn, distance);
    disc(ctx, LEAD, x, y, size * radius + 1);
    disc(ctx, color, x, y, size * radius);
    disc(ctx, shine, x - 1, y - 1, size * radius * 0.5);
  };
  disc(ctx, LEAD, cx, cy, radius);
  disc(ctx, PINK, cx, cy, radius - 2);
  disc(ctx, LEAD, cx, cy, radius - 5);
  disc(ctx, CORAL, cx, cy, radius - 6);
  for (let i = 0; i < 32; i++) {
    const [x, y] = at(i / 32, 0.955);
    rect(ctx, GOLD, x, y, 1, 1);
  }
  for (let i = 0; i < 16; i++) line(ctx, LEAD, 1, ...at((i + 0.5) / 16, 0.3), ...at((i + 0.5) / 16, 0.92));
  for (let i = 0; i < 16; i++) {
    if (i % 2) pane(GOLD, '#fff3b8', i / 16, 0.76, 0.115);
    else pane(PINK, '#ff86a3', i / 16, 0.76, 0.115);
    if (i % 2) pane('#e8437a', '#ff9db8', i / 16, 0.51, 0.07);
    else pane('#ffb347', '#ffe08a', i / 16, 0.51, 0.07);
  }
  pane(GOLD, '#fff3b8', 0, 0, 0.27);
  for (let i = 0; i < 8; i++) pane(PINK, '#ff86a3', i / 8, 0.17, 0.045);
  pane('#fff3b8', '#ffffff', 0, 0, 0.07);
}

export function createClouds(): HTMLCanvasElement {
  const width = 900;
  const [image, ctx] = canvas(width, 170);
  const random = seeded(12);
  for (let i = 0; i < 9; i++) {
    const x = 50 + i * 95 + random() * 30;
    const y = 30 + random() * 105;
    const size = 0.6 + random() * 0.8;
    const puffs = Array.from({ length: 9 }, (_, n) => ({
      x: x + (n - 4) * 9 * size,
      y: y - Math.sin((n / 8) * Math.PI) * 9 * size * (0.6 + random() * 0.7),
      radius: (5 + Math.sin((n / 8) * Math.PI) * 7 * random() + 2) * size,
    }));
    for (const [color, shift, shrink] of [['#d9778a', 3, 0], ['#f3a58e', 1, 0], ['#ffd9a3', -1, 2], ['#fff0c4', -3, 5]] as const) {
      for (const puff of puffs) {
        if (puff.radius > shrink) disc(ctx, color, Math.round(puff.x), Math.round(puff.y + shift), puff.radius - shrink);
      }
    }
    // Ventre plat, comme sur une gravure
    ctx.clearRect(x - 70, Math.round(y + 5 * size), 140, 40);
    for (let n = 0; n < 5; n++) rect(ctx, '#f3a58e', x - 40 * size + random() * 50 * size, y + 6 * size + n * 2, 10 + random() * 26, 1);
  }
  return image;
}

/** Montagnes en dents de scie et châteaux noyés dans la brume. */
export function createMountains(): Layer {
  const width = 960;
  const [image, ctx] = canvas(width, LAYER_HEIGHT);
  const ridge = (color: string, light: string, base: number, amplitude: number, waves: number, phase: number) => {
    let previous = 0;
    for (let x = 0; x <= width; x++) {
      const turn = (x / width) * Math.PI * 2;
      const saw = Math.abs(((x * waves) / width + phase) % 1 - 0.5) * 2;
      const height = Math.round(base + saw * amplitude + Math.sin(turn * 3 + phase) * 12 + (Math.floor(x / 5) % 3) * 2);
      rect(ctx, color, x, LAYER_HEIGHT - height, 1, height);
      if (height < previous) rect(ctx, light, x, LAYER_HEIGHT - height, 1, 5 + ((x * 7) % 23));
      previous = height;
    }
  };
  ridge('#e88f86', '#ffb795', 92, 58, 7, 0.3);
  for (const x of [130, 455, 790]) castle(ctx, x, LAYER_HEIGHT - 148);
  ridge('#cf727f', '#e88f86', 66, 42, 11, 0.8);
  haze(ctx, '#ffb795', width, 170, LAYER_HEIGHT, 0.75);
  return { image, depth: 0.07, flames: [], chimneys: [] };
}

function castle(ctx: Context, x: number, y: number): void {
  const color = '#c9687c';
  for (const [dx, top, w] of [[0, 8, 8], [10, -10, 10], [22, 2, 8], [32, 14, 7]] as const) {
    rect(ctx, color, x + dx, y + top, w, 60 - top);
    for (let i = 0; i < w; i++) {
      const height = Math.round((1 - Math.abs(i - w / 2) / (w / 2)) * 12);
      rect(ctx, color, x + dx + i, y + top - height, 1, height);
    }
    rect(ctx, '#ffd9a3', x + dx + Math.floor(w / 2), y + top + 6, 1, 3);
  }
  rect(ctx, color, x, y + 24, 39, 40);
}
