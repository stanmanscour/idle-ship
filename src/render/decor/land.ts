import { disc, shape, type Context, type Point } from '../paint';
import { LAYER_HEIGHT as BASE } from './layer';

/** Hauteur du terrain à chaque abscisse d'un plan. */
export type Relief = (x: number) => number;

/** Collines qui se raccordent d'une copie à l'autre. */
export function relief(width: number, base: number, waves: readonly (readonly [count: number, height: number, phase: number])[]): Relief {
  return (x) => base - waves.reduce((sum, [count, height, phase]) => sum + Math.sin((x / width) * Math.PI * 2 * count + phase) * height, 0);
}

/** Collines rondes posées côte à côte, qui se raccordent aussi. */
export function domes(width: number, base: number, hills: readonly (readonly [center: number, halfWidth: number, height: number])[]): Relief {
  return (x) => {
    let top = 0;
    for (const [center, halfWidth, height] of hills) {
      const gap = Math.abs(x - center);
      const distance = Math.min(gap, width - gap) / halfWidth;
      if (distance < 1) top = Math.max(top, height * Math.cos((distance * Math.PI) / 2) ** 1.4);
    }
    return base - top;
  };
}

export function hill(ctx: Context, fill: string | CanvasGradient, width: number, surface: Relief): void {
  const points: Point[] = [];
  for (let x = 0; x < width; x += 6) points.push([x, surface(x)]);
  points.push([width, surface(width)]);
  shape(ctx, fill, [[0, BASE], ...points, [width, BASE]]);
}

export function roundTree(ctx: Context, random: () => number, x: number, y: number, size: number, dark: string, light: string, trunk: string): void {
  shape(ctx, trunk, [[x - size * 0.07, y + 2], [x - size * 0.04, y - size * 0.6], [x + size * 0.04, y - size * 0.6], [x + size * 0.09, y + 2]]);
  for (const [color, shift, shrink] of [[dark, 0, 1], [light, -0.08, 0.72]] as const) {
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      disc(ctx, color, x + (Math.cos(angle) * 0.24 + shift) * size, y - size * (0.86 - shift) + Math.sin(angle) * size * 0.2, size * (0.17 + random() * 0.06) * shrink);
    }
    disc(ctx, color, x + shift * size, y - size * (0.86 - shift), size * 0.26 * shrink);
  }
}
