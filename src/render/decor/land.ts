import { box, disc, shape, stroke, type Context, type Point } from '../paint';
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

/** Épinette, avec de la neige sur chaque étage. */
export function spruce(ctx: Context, random: () => number, x: number, y: number, height: number, color: string, snow: string): void {
  box(ctx, color, x - height * 0.025, y - height * 0.16, height * 0.05, height * 0.16);
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const base = y - height * (0.1 + t * 0.78);
    const half = height * 0.24 * (1 - t * 0.82);
    const top = base - height * 0.24;
    const droop = height * 0.02 + random() * 2;
    shape(ctx, color, [[x, top], [x + half, base + droop], [x + half * 0.5, base - 1], [x, base + 1.6], [x - half * 0.5, base - 1], [x - half, base + droop]]);
    shape(ctx, snow, [[x, top], [x + half * 0.34, base - height * 0.09], [x - half * 0.1, base - height * 0.08], [x - half * 0.5, base - height * 0.02], [x - half, base + droop], [x - half * 0.62, base - height * 0.07]]);
  }
}

/** Panneau de bois sur deux pieux ; la première ligne est la plus grande. */
export function signpost(ctx: Context, x: number, lines: readonly string[], colors: { board: string; shade: string; ink: string }): void {
  const height = 13 + lines.length * 13;
  const half = Math.max(...lines.map((line, i) => line.length * (i ? 2.9 : 3.9))) + 9;
  const top = BASE - 34 - height;
  for (const px of [x - half * 0.7, x + half * 0.7]) stroke(ctx, colors.shade, 3.4, [[px, BASE + 2], [px, top + 4]]);
  shape(ctx, colors.board, [[x - half, top + 1], [x + half, top - 1], [x + half + 1, top + height], [x - half + 1, top + height + 1]]);
  shape(ctx, colors.shade, [[x - half + 1, top + height - 2], [x + half + 1, top + height - 3], [x + half + 1, top + height], [x - half + 1, top + height + 1]]);
  ctx.fillStyle = colors.ink;
  ctx.textAlign = 'center';
  lines.forEach((line, i) => {
    ctx.font = `${i ? 12.5 : 16}px "Pirata One", serif`;
    ctx.fillText(line, x, top + 15 + i * 12.5);
  });
}
