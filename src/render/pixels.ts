export const INK = '#17121a';

export type Context = CanvasRenderingContext2D;

export function canvas(width: number, height: number): [HTMLCanvasElement, Context] {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return [element, element.getContext('2d')!];
}

export function rect(ctx: Context, color: string, x: number, y: number, width: number, height: number): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), width, height);
}

/** Trait sans lissage, contrairement à `ctx.stroke`. */
export function line(ctx: Context, color: string, size: number, x0: number, y0: number, x1: number, y1: number): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    rect(ctx, color, x0 + ((x1 - x0) * i) / steps - size / 2, y0 + ((y1 - y0) * i) / steps - size / 2, size, size);
  }
}

export function disc(ctx: Context, color: string, cx: number, cy: number, radius: number): void {
  for (let y = -Math.floor(radius); y <= radius; y++) {
    const half = Math.floor(Math.sqrt(radius * radius - y * y));
    rect(ctx, color, cx - half, cy + y, half * 2 + 1, 1);
  }
}

/** Dessine un sprite, éclaire ses arêtes par le haut, puis le cerne d'un trait d'encre d'un pixel. */
export function sprite(width: number, height: number, draw: (ctx: Context) => void): HTMLCanvasElement {
  const [element, ctx] = canvas(width, height);
  draw(ctx);
  const { data } = ctx.getImageData(0, 0, width, height);
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3]! > 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (filled(x, y)) {
        if (!filled(x, y - 1)) rect(ctx, 'rgba(255, 244, 200, 0.4)', x, y, 1, 1);
        else if (!filled(x, y + 1) || !filled(x - 1, y)) rect(ctx, 'rgba(45, 10, 70, 0.3)', x, y, 1, 1);
      } else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
        rect(ctx, INK, x, y, 1, 1);
      }
    }
  }
  return element;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Trame ordonnée : vrai si le pixel doit être rempli pour une densité donnée, de 0 à 1. */
export function dithered(x: number, y: number, density: number): boolean {
  return density > (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;
}

function channels(color: string): [number, number, number] {
  const value = parseInt(color.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

/** Dégradé vertical tramé, passant par chaque couleur à intervalles réguliers. */
export function gradient(ctx: Context, width: number, height: number, colors: string[]): void {
  const stops = colors.map(channels);
  const levels = (colors.length - 1) * 5;
  const image = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    const exact = (y / height) * levels;
    for (let x = 0; x < width; x++) {
      const level = Math.floor(exact) + (dithered(x, y, exact % 1) ? 1 : 0);
      const position = Math.min(level / 5, stops.length - 1);
      const from = stops[Math.floor(position)]!;
      const to = stops[Math.ceil(position)]!;
      const offset = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) image.data[offset + c] = from[c]! + (to[c]! - from[c]!) * (position % 1);
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

/** Voile de brume tramé qui s'épaissit vers le bas, posé seulement sur ce qui est déjà peint. */
export function haze(ctx: Context, color: string, width: number, top: number, bottom: number, strength: number): void {
  ctx.globalCompositeOperation = 'source-atop';
  for (let y = top; y < bottom; y++) {
    const density = ((y - top) / (bottom - top)) * strength;
    for (let x = 0; x < width; x++) if (dithered(x, y, density)) rect(ctx, color, x, y, 1, 1);
  }
  ctx.globalCompositeOperation = 'source-over';
}

/** Halo tramé autour d'une source de lumière. */
export function glow(ctx: Context, color: string, cx: number, cy: number, radius: number, strength = 0.5): void {
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const density = (1 - Math.hypot(x, y) / radius) * strength;
      const px = Math.round(cx + x);
      const py = Math.round(cy + y);
      if (dithered(px, py, density)) rect(ctx, color, px, py, 1, 1);
    }
  }
}

/** Hasard reproductible, pour que le décor soit le même à chaque partie. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function pick<T>(random: () => number, options: readonly T[]): T {
  return options[Math.floor(random() * options.length)]!;
}
