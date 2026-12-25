import { box, disc, ellipse, fade, halo, hash, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';
import { LAYER_HEIGHT as BASE, type View } from './layer';

/** Lumière des foyers, orangée pour ne pas être prise pour une pièce. */
export const GLOW = '#ffb27a';

/** Feu de bois, posé sur `y`. */
export function drawCampfire(ctx: Context, x: number, y: number, time: number): void {
  halo(ctx, GLOW, x, y - 14, 70 + Math.sin(time * 7) * 5, 0.6);
  for (const [color, size, speed] of [['#ff8a5c', 1, 7], ['#ffb27a', 0.7, 9], ['#fff1e2', 0.36, 11]] as const) {
    const lean = Math.sin(time * speed) * 2.6;
    const tip = (30 + Math.sin(time * speed * 1.3) * 4) * size;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 10 * size, y - 4);
    ctx.quadraticCurveTo(x - 11 * size, y - 4 - tip * 0.5, x + lean, y - 4 - tip);
    ctx.quadraticCurveTo(x + 11 * size, y - 4 - tip * 0.5, x + 10 * size, y - 4);
    ctx.fill();
  }
  for (const side of [-1, 1]) stroke(ctx, '#6b4f55', 4.6, [[x - side * 13, y - 1], [x + side * 11, y - 7]]);
  for (let i = 0; i < 6; i++) {
    const age = (time * 0.6 + i / 6) % 1;
    disc(ctx, fade('#ff9d6b', 1 - age), x + Math.sin(i * 9 + time * 2) * 9, y - 26 - age * 34, 1);
  }
}

export interface Facade {
  x: number;
  /** Ordonnée du trottoir. */
  y: number;
  width: number;
  height: number;
  floors: number;
  wall: string;
  roof: string;
  shutter: string;
  glass: string;
  /** Part des fenêtres éclairées, et leur couleur. */
  lit?: { share: number; color: string };
}

/** Immeuble à volets, toit de tuiles et cheminée. */
export function facade(ctx: Context, random: () => number, { x, y, width, height, floors, wall, roof, shutter, glass, lit }: Facade): void {
  const top = y - height;
  const rise = Math.min(14, width * 0.2);
  box(ctx, roof, x + width * 0.7, top - rise - 7, 6, rise + 4);
  shape(ctx, roof, [[x - 2.5, top + 1.5], [x + width * 0.12, top - rise], [x + width * 0.88, top - rise], [x + width + 2.5, top + 1.5]]);
  box(ctx, wall, x, top, width, height + 4);
  box(ctx, fade('#1c1626', 0.12), x + width * 0.84, top, width * 0.16, height + 4);
  box(ctx, fade('#fffaf0', 0.35), x, top, width, 1.5);
  const columns = Math.max(2, Math.round(width / 15));
  const story = height / floors;
  for (let floor = 0; floor < floors; floor++) {
    const wy = top + floor * story + story * 0.24;
    const wh = story * 0.56;
    for (let column = 0; column < columns; column++) {
      const wx = x + (width * (column + 0.5)) / columns - 2.6;
      if (floor === floors - 1) {
        box(ctx, shutter, wx - 1.6, wy - 1, 8.4, story * 0.78 + 5);
        box(ctx, glass, wx - 0.4, wy + 1, 6, story * 0.7);
        continue;
      }
      box(ctx, lit && random() < lit.share ? lit.color : glass, wx, wy, 5.2, wh);
      for (const side of [-2.7, 5.5]) box(ctx, shutter, wx + side, wy, 2.4, wh);
      box(ctx, fade('#fffaf0', 0.5), wx - 0.6, wy + wh, 6.4, 0.9);
    }
  }
}

export function parasol(ctx: Context, x: number, height: number, half: number, color: string, stripe: string, pole: string): void {
  const top = BASE - height;
  stroke(ctx, pole, 2, [[x, BASE], [x, top]]);
  shape(ctx, color, [[x - half, top + half * 0.5], [x - half * 0.56, top + half * 0.16], [x, top], [x + half * 0.56, top + half * 0.16], [x + half, top + half * 0.5]]);
  for (const side of [-1, 1]) shape(ctx, stripe, [[x + side * half * 0.62, top + half * 0.5], [x + side * half * 0.3, top + half * 0.13], [x, top], [x + side * half * 0.18, top + half * 0.5]]);
}

/** Petite table ronde et deux chaises. */
export function bistroTable(ctx: Context, x: number, metal: string, cloth: string, check: string): void {
  for (const side of [-1, 1]) {
    const cx = x + side * 23;
    stroke(ctx, metal, 1.8, [[cx + side * 5, BASE], [cx + side * 5, BASE - 30]]);
    stroke(ctx, metal, 1.8, [[cx - side * 5, BASE], [cx - side * 5, BASE - 14], [cx + side * 5, BASE - 14]]);
    stroke(ctx, metal, 1.5, [[cx + side * 5, BASE - 23], [cx + side * 3, BASE - 23]]);
  }
  stroke(ctx, metal, 2, [[x, BASE], [x, BASE - 20]]);
  stroke(ctx, metal, 2, [[x - 7, BASE], [x + 7, BASE]]);
  shape(ctx, cloth, [[x - 14, BASE - 23], [x + 14, BASE - 23], [x + 16, BASE - 14], [x - 16, BASE - 14]]);
  for (let i = 0; i < 7; i++) box(ctx, check, x - 14 + i * 4.2, BASE - 23 + (i % 2) * 4.4, 2.2, 4.4);
}

/** Palmier incliné par le vent. */
export function palm(ctx: Context, random: () => number, x: number, y: number, height: number, trunk: string, dark: string, light: string): void {
  const lean = height * 0.14;
  ctx.strokeStyle = trunk;
  ctx.lineWidth = height * 0.055;
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.quadraticCurveTo(x + lean * 0.1, y - height * 0.6, x + lean, y - height);
  ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const angle = Math.PI * (1.08 + (i / 10) * 0.84) + (random() - 0.5) * 0.14;
    const reach = height * (0.36 + random() * 0.12);
    const cx = x + lean;
    const cy = y - height;
    const endX = cx + Math.cos(angle) * reach;
    const endY = cy + Math.sin(angle) * reach * 0.5 + reach * 0.32;
    const midX = cx + Math.cos(angle) * reach * 0.5;
    const midY = cy + Math.sin(angle) * reach * 0.62;
    ctx.fillStyle = i % 2 ? dark : light;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(midX, midY - height * 0.05, endX, endY);
    ctx.quadraticCurveTo(midX, midY + height * 0.07, cx, cy);
    ctx.fill();
  }
}

/** Étendue d'eau, de `shore` jusqu'au bas du plan, avec ses reflets. */
export function water(ctx: Context, random: () => number, width: number, shore: number, fill: CanvasGradient, light: string, dark: string): void {
  box(ctx, fill, 0, shore, width, BASE - shore);
  for (let i = 0; i < 190; i++) {
    const depth = random() ** 1.4;
    const x = random() * (width - 46);
    const y = shore + 1.5 + depth * (BASE - shore - 3);
    stroke(ctx, fade(random() > 0.4 ? light : dark, 0.45), 0.6 + depth, [[x, y], [x + 7 + random() * 30, y]]);
  }
}

/** Mouettes qui planent de gauche à droite. */
export function drawGulls(ctx: Context, { width, height, camera, time }: View, count: number, color: string): void {
  const span = width + 120;
  for (let i = 0; i < count; i++) {
    const drift = hash(i + 60) * span + time * (12 + hash(i) * 14) - camera * 0.1;
    const x = (((drift % span) + span) % span) - 60;
    const y = height * (0.12 + hash(i + 30) * 0.32) + Math.sin(time * 0.9 + i * 2) * 7;
    const size = 0.8 + hash(i + 12) * 0.8;
    const flap = Math.sin(time * 4 + i * 2) * 2.4 * size;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3 * size;
    ctx.beginPath();
    ctx.moveTo(x - 7 * size, y - flap);
    ctx.quadraticCurveTo(x - 3 * size, y - 3 * size, x, y);
    ctx.quadraticCurveTo(x + 3 * size, y - 3 * size, x + 7 * size, y - flap);
    ctx.stroke();
  }
}

/** Dégradé de ciel, astre et nuages étirés. */
export function skyPainting(
  width: number,
  height: number,
  horizon: number,
  scale: number,
  colors: readonly string[],
  sun: { color: string; radius: number; x: number; y: number } | undefined,
  cloud: { color: string; alpha: number },
  seed: number,
): Painting {
  return paint(width, height, scale, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, horizon);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    box(ctx, gradient, 0, 0, width, height);
    if (sun) {
      const x = width * sun.x;
      const y = horizon * sun.y;
      for (const [spread, alpha] of [[5, 0.12], [3, 0.16], [1.7, 0.25]] as const) disc(ctx, fade(sun.color, alpha), x, y, sun.radius * spread);
      disc(ctx, sun.color, x, y, sun.radius);
    }
    for (let i = 0; i < 9; i++) {
      const cx = hash(seed + i) * width;
      const cy = horizon * (0.06 + hash(seed + i + 20) * 0.48);
      const size = 0.6 + hash(seed + i + 40);
      for (let n = 0; n < 6; n++) ellipse(ctx, fade(cloud.color, cloud.alpha), cx + (n - 2.5) * 16 * size, cy - Math.sin((n / 5) * Math.PI) * 5 * size, 19 * size, 3.8 * size);
    }
  });
}

/** Bas d'une croûte de sol, de droite à gauche, qui se raccorde d'une copie à l'autre. */
export function crust(random: () => number, width: number, min: number, range: number): Point[] {
  const points: Point[] = [];
  for (let x = 0; x <= width; x += 5) points.push([x, min + (x === 0 || x === width ? range * 0.4 : random() ** 2 * range)]);
  return points.reverse();
}
