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

/** Dessine un sprite puis le cerne d'un trait d'encre d'un pixel. */
export function sprite(width: number, height: number, draw: (ctx: Context) => void): HTMLCanvasElement {
  const [element, ctx] = canvas(width, height);
  draw(ctx);
  const { data } = ctx.getImageData(0, 0, width, height);
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3]! > 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) {
        rect(ctx, INK, x, y, 1, 1);
      }
    }
  }
  return element;
}

/** Hasard reproductible, pour que le décor soit le même à chaque partie. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}
