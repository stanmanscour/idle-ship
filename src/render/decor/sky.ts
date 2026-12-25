import { box, disc, fade, halo, hash, mapleLeaf, noise, paint, RED, RED_DARK, RED_LIGHT, seeded, shape, vertical, type Context, type Painting, type Point } from '../paint';

export function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#6488c0', '#7699cc', '#94b1de'), 0, 0, width, height);
    const random = seeded(3);
    for (let i = 0; i < 16; i++) {
      halo(ctx, i % 2 ? '#a9c2ea' : '#5b7fb8', random() * width, random() * horizon, 60 + random() * 90, 0.16);
    }
    const x = width * 0.3;
    const y = horizon * 0.27;
    halo(ctx, RED, x, y, 34, 0.22);
    disc(ctx, RED, x, y, 6.5);
  });
}

function leaf(ctx: Context, color: string, x: number, y: number, angle: number, length: number, width: number): void {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  shape(ctx, color, [
    [x, y],
    [x + dx * length * 0.35 - dy * width, y + dy * length * 0.35 + dx * width],
    [x + dx * length, y + dy * length],
    [x + dx * length * 0.4 + dy * width * 0.5, y + dy * length * 0.4 - dx * width * 0.5],
  ]);
}

/**
 * Le Panache : le torrent rouge qui jaillit de la cathédrale éventrée.
 * `base` est l'ordonnée de sa source ; il sort de l'écran par le haut.
 */
export function drawPlume(ctx: Context, x: number, base: number, time: number): void {
  const height = base + 30;
  const center = (t: number) =>
    x + Math.sin(t * 5.2 - 0.5) * 30 * Math.min(1, t * 2.5) + t * 34 + Math.sin(t * 9 - time * 0.5) * 3;
  const half = (t: number) => 15 + t * 23 + 26 * (1 - Math.min(1, t / 0.16)) ** 2;
  const at = (t: number, side: number): Point => [center(t) + half(t) * side, base - t * height];
  const heading = (t: number) => Math.atan2(-height * 0.02, center(t + 0.02) - center(t));

  halo(ctx, RED, center(0.25), base - height * 0.25, 170, 0.24);

  // Flammèches arrachées aux bords
  for (let i = 0; i < 58; i++) {
    const t = (hash(i) + time * 0.018) % 1;
    const side = i % 2 ? 1 : -1;
    const [px, py] = at(t, side * 0.88);
    leaf(ctx, RED, px, py, heading(t) + side * (0.14 + hash(i + 90) * 0.4), 15 + hash(i + 40) * 24, 4 + hash(i + 7) * 3.5);
  }
  // Feuilles d'érable emportées
  for (let i = 0; i < 26; i++) {
    const t = (hash(i + 500) + time * 0.03) % 1;
    const side = i % 2 ? 1 : -1;
    const [px, py] = at(t, side * (1.15 + hash(i + 300) * 0.45));
    mapleLeaf(ctx, RED, px, py, 2.4 + hash(i + 20) * 4, time * (0.4 + hash(i)) + i);
  }

  const edge = (side: number) =>
    Array.from({ length: 61 }, (_, i): Point => {
      const t = i / 60;
      return at(t, side * (0.86 + noise(i * 0.8 - time * 1.1 + side * 50) * 0.24));
    });
  shape(ctx, RED, [...edge(-1), ...edge(1).reverse()]);

  // Traînées qui filent vers le haut
  for (let i = 0; i < 46; i++) {
    const t = (hash(i + 200) + time * (0.02 + hash(i) * 0.02)) % 1;
    const [px, py] = at(t, (hash(i + 60) - 0.5) * 1.5);
    const color = i % 5 === 0 ? fade(RED_LIGHT, 0.75) : fade(RED_DARK, 0.7);
    leaf(ctx, color, px, py, heading(t) + (hash(i + 11) - 0.5) * 0.25, 18 + hash(i + 33) * 36, 0.8 + hash(i + 71) * 1.5);
  }
}
