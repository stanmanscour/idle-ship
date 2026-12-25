export type Context = CanvasRenderingContext2D;
export type Point = readonly [x: number, y: number];

/** Un hiver bleu, le rouge pour la menace et la magie, le jaune réservé aux pièces. */
export const RED = '#f0383c';
export const RED_DARK = '#b81f2b';
export const RED_LIGHT = '#ff7a6e';
export const GOLD = '#ffc62e';
export const GOLD_DARK = '#b87a0c';
export const GOLD_LIGHT = '#ffedab';
export const SNOW = '#cfdff7';
export const SNOW_SHADE = '#9fb8e0';
export const NIGHT = '#0c1522';
export const MIST = '#8fadda';

/** Image peinte à la résolution de l'écran, mais mesurée en unités de jeu. */
export interface Painting {
  image: HTMLCanvasElement;
  width: number;
  height: number;
}

export function paint(width: number, height: number, scale: number, draw: (ctx: Context) => void): Painting {
  const image = document.createElement('canvas');
  image.width = Math.round(width * scale);
  image.height = Math.round(height * scale);
  const ctx = image.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  draw(ctx);
  return { image, width: image.width / scale, height: image.height / scale };
}

export function shape(ctx: Context, fill: string | CanvasGradient, points: readonly Point[]): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

export function box(ctx: Context, fill: string | CanvasGradient, x: number, y: number, width: number, height: number): void {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width, height);
}

export function stroke(ctx: Context, color: string, width: number, points: readonly Point[]): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

export function disc(ctx: Context, fill: string, x: number, y: number, radius: number): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx: Context, fill: string, x: number, y: number, rx: number, ry: number, angle = 0): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

export function vertical(ctx: Context, top: number, bottom: number, ...colors: string[]): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

/** Couleur `#rrggbb` rendue transparente. */
export function fade(color: string, alpha: number): string {
  return color + Math.round(alpha * 255).toString(16).padStart(2, '0');
}

export function halo(ctx: Context, color: string, x: number, y: number, radius: number, alpha: number): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, fade(color, alpha));
  gradient.addColorStop(0.5, fade(color, alpha * 0.35));
  gradient.addColorStop(1, fade(color, 0));
  box(ctx, gradient, x - radius, y - radius, radius * 2, radius * 2);
}

/** Noie le bas de ce qui est déjà peint dans la brume. */
export function mist(ctx: Context, width: number, top: number, bottom: number, strength: number, color = MIST): void {
  ctx.globalCompositeOperation = 'source-atop';
  box(ctx, vertical(ctx, top, bottom, fade(color, 0), fade(color, strength)), 0, top, width, bottom - top);
  ctx.globalCompositeOperation = 'source-over';
}

/** Hasard reproductible, pour que le décor soit le même à chaque partie. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** Feuille d'érable, centrée sur (x, y). */
export function mapleLeaf(ctx: Context, color: string, x: number, y: number, size: number, angle = 0): void {
  const half: Point[] = [[0, -1], [0.17, -0.68], [0.38, -0.78], [0.3, -0.3], [0.55, -0.52], [0.62, -0.38], [0.95, -0.42], [0.84, -0.12], [0.96, -0.02], [0.46, 0.36], [0.52, 0.52], [0.06, 0.46], [0.08, 0.95]];
  const outline = [...half, ...half.map(([px, py]): Point => [-px, py]).reverse()];
  const cos = Math.cos(angle) * size;
  const sin = Math.sin(angle) * size;
  shape(ctx, color, outline.map(([px, py]): Point => [x + px * cos - py * sin, y + px * sin + py * cos]));
}

/** Hasard fixe attaché à un nombre. */
export function hash(n: number): number {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Bruit continu, entre 0 et 1. */
export function noise(x: number): number {
  const cell = Math.floor(x);
  const t = x - cell;
  return hash(cell) + (hash(cell + 1) - hash(cell)) * t * t * (3 - 2 * t);
}

/** Touches de pinceau, posées seulement sur ce qui est déjà peint. */
export function brush(ctx: Context, random: () => number, count: number, colors: string[], x: number, y: number, width: number, height: number, slope: number): void {
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < count; i++) {
    const cx = x + random() * width;
    const cy = y + random() * height;
    const length = 6 + random() * 26;
    const thick = 1 + random() * 5;
    shape(ctx, colors[Math.floor(random() * colors.length)]!, [
      [cx, cy],
      [cx + length * 0.4, cy + length * 0.4 * slope - thick],
      [cx + length, cy + length * slope],
      [cx + length * 0.5, cy + length * 0.5 * slope + thick * 0.6],
    ]);
  }
  ctx.globalCompositeOperation = 'source-over';
}

/** Neige posée sur une arête : dessus bosselé, dessous qui coule. */
export function snowCap(ctx: Context, random: () => number, x: number, y: number, width: number, thickness: number): void {
  const lower: Point[] = [];
  const upper: Point[] = [];
  const steps = Math.max(3, Math.round(width / 4));
  for (let i = 0; i <= steps; i++) {
    const px = x - 1 + ((width + 2) * i) / steps;
    const edge = i === 0 || i === steps ? 0.3 : 1;
    upper.push([px, y - thickness * edge * (0.45 + random() * 0.3)]);
    lower.push([px, y + thickness * edge * (0.2 + random() ** 2)]);
  }
  shape(ctx, SNOW_SHADE, [...upper, ...lower.reverse()]);
  shape(ctx, SNOW, [...upper, ...upper.map(([px, py]): Point => [px, py + thickness * 0.6]).reverse()]);
}

/** Faille d'où suinte la lumière rouge. */
export function crack(ctx: Context, random: () => number, x: number, y: number, length: number, lean: number, width = 2.4): void {
  const points: Point[] = [[x, y]];
  const steps = Math.max(3, Math.round(length / 6));
  for (let i = 1; i <= steps; i++) {
    const [px, py] = points[i - 1]!;
    points.push([px + lean * 6 + (random() - 0.5) * 7, py + length / steps]);
  }
  for (const [color, extra] of [[fade(RED, 0.12), 9], [fade(RED, 0.2), 4], [RED, 0]] as const) {
    for (let i = 1; i < points.length; i++) stroke(ctx, color, extra + width * (1 - (i - 1) / points.length) + 0.3, [points[i - 1]!, points[i]!]);
  }
  if (length > 24) {
    const [bx, by] = points[Math.floor(steps / 2)]!;
    crack(ctx, random, bx, by, length * 0.35, lean > 0 ? -0.6 : 0.6, width * 0.6);
  }
}

export function bareTree(ctx: Context, random: () => number, color: string, x: number, y: number, length: number, angle = -Math.PI / 2, width = length / 13): void {
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  stroke(ctx, color, width, [[x, y], [(x + endX) / 2 + (random() - 0.5) * length * 0.12, (y + endY) / 2], [endX, endY]]);
  if (length < 6) return;
  const branches = 2 + Math.floor(random() * 2);
  for (let i = 0; i < branches; i++) {
    bareTree(ctx, random, color, endX, endY, length * (0.52 + random() * 0.24), angle + (random() - 0.5) * 1.3, width * 0.62);
  }
}

export function tuft(ctx: Context, random: () => number, color: string, x: number, y: number, size: number): void {
  for (let i = 0; i < 6; i++) {
    const lean = (i - 2.5) * 0.28 + (random() - 0.5) * 0.3;
    const height = size * (0.5 + random() * 0.6);
    shape(ctx, color, [[x + i - 3.2, y + 1], [x + i - 3 + lean * height, y - height], [x + i - 1.9, y + 1]]);
  }
}
