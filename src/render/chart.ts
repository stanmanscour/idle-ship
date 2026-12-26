import { disc, ellipse, fade, hash, seeded, shape, stroke, type Context, type Point } from './paint';

const PAPER = '#dfe8f4';
const PAPER_SHADE = '#c3d1e6';
const INK = '#4a5f86';
const ROUTE = '#d8282e';

/** Courbe souple qui passe par toutes les étapes. */
function route(ctx: Context, stops: readonly Point[], start = 0): void {
  ctx.beginPath();
  stops.forEach(([x, y], n) => {
    const i = start + n;
    if (n === 0) return ctx.moveTo(x, y);
    const [px, py] = stops[n - 1]!;
    const sag = Math.abs(y - py) < 10 ? (i % 2 ? 26 : -26) : 0;
    ctx.quadraticCurveTo((x + px) / 2 + (sag ? 0 : i % 2 ? 40 : -40), (y + py) / 2 + sag, x, y);
  });
  ctx.stroke();
}

function mountain(ctx: Context, x: number, y: number, size: number): void {
  shape(ctx, PAPER, [[x - size, y], [x, y - size * 1.2], [x + size, y]]);
  shape(ctx, PAPER_SHADE, [[x, y - size * 1.2], [x + size, y], [x + size * 0.2, y], [x + size * 0.1, y - size * 0.5]]);
  stroke(ctx, INK, 1.6, [[x - size, y], [x, y - size * 1.2], [x + size, y]]);
}

function pine(ctx: Context, x: number, y: number, size: number): void {
  stroke(ctx, INK, 1.4, [[x, y], [x, y - size * 0.4]]);
  shape(ctx, PAPER_SHADE, [[x - size * 0.42, y - size * 0.3], [x, y - size * 1.5], [x + size * 0.42, y - size * 0.3]]);
  stroke(ctx, INK, 1.4, [[x - size * 0.42, y - size * 0.3], [x, y - size * 1.5], [x + size * 0.42, y - size * 0.3], [x - size * 0.42, y - size * 0.3]]);
}

function tower(ctx: Context, x: number, y: number, size: number): void {
  const outline: Point[] = [[x - size * 0.4, y], [x - size * 0.4, y - size], [x - size * 0.55, y - size], [x - size * 0.55, y - size * 1.35], [x - size * 0.2, y - size * 1.35], [x - size * 0.2, y - size * 1.15], [x + size * 0.2, y - size * 1.15], [x + size * 0.2, y - size * 1.35], [x + size * 0.55, y - size * 1.35], [x + size * 0.55, y - size], [x + size * 0.4, y - size], [x + size * 0.4, y]];
  shape(ctx, PAPER_SHADE, outline);
  stroke(ctx, INK, 1.5, outline);
}

function waves(ctx: Context, x: number, y: number, size: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (const [dx, dy] of [[0, 0], [size, size * 0.5], [-size * 0.4, size]] as const) {
    ctx.beginPath();
    for (const i of [0, 1]) ctx.arc(x + dx + i * size * 0.6, y + dy, size * 0.3, Math.PI, 0);
    ctx.stroke();
  }
}

const RELIEFS = [mountain, pine, tower, mountain, pine, waves] as const;

/**
 * Peint le fond de la carte. `known` : étapes ouvertes, puis la suivante, encore mystérieuse.
 * `hidden` : étapes que la brume recouvre.
 */
export function drawChart(ctx: Context, width: number, height: number, known: readonly Point[], hidden: readonly Point[], mystery: boolean): void {
  const random = seeded(12);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < (width * height) / 9000; i++) ellipse(ctx, fade(PAPER_SHADE, 0.35), random() * width, random() * height, 20 + random() * 60, 10 + random() * 24);
  const stops = [...known, ...hidden];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let y = 50, n = 0; y < height; y += 62) {
    for (let x = 24 + (n % 2) * 34; x < width; x += 74, n++) {
      const [px, py] = [x + (hash(n) - 0.5) * 34, y + (hash(n + 500) - 0.5) * 30];
      if (stops.some(([sx, sy]) => Math.hypot(px - sx, (py - 10 - sy) * 0.85) < 92)) continue;
      RELIEFS[Math.floor(hash(n + 900) * RELIEFS.length)]!(ctx, px, py, 13 + hash(n + 70) * 9);
    }
  }
  // Route : pleine jusqu'au dernier monde ouvert, puis en pointillés vers l'inconnu
  const open = mystery ? known.slice(0, -1) : known;
  ctx.strokeStyle = fade('#ffffff', 0.8);
  ctx.lineWidth = 11;
  route(ctx, known);
  ctx.strokeStyle = ROUTE;
  ctx.lineWidth = 5;
  route(ctx, open);
  if (mystery) {
    ctx.setLineDash([3, 13]);
    route(ctx, known.slice(-2), known.length - 2);
    ctx.setLineDash([]);
  }
  for (const [sx, sy] of hidden) drawFog(ctx, sx, sy);
}

function drawFog(ctx: Context, x: number, y: number): void {
  for (const [color, drop] of [['#b4c4dd', 9], ['#ffffff', 0]] as const) {
    for (let i = 0; i < 13; i++) {
      const angle = (i / 13) * Math.PI * 2;
      disc(ctx, color, x + Math.cos(angle) * 78, y + drop + Math.sin(angle) * 52, 34 + hash(i + x + y) * 20);
    }
    ellipse(ctx, color, x, y + drop, 96, 66);
  }
  ctx.strokeStyle = '#c9d6ea';
  ctx.lineWidth = 3;
  for (const [dx, dy, r] of [[-34, -8, 20], [22, 10, 24], [34, -28, 15]] as const) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r, Math.PI * 1.05, Math.PI * 1.8);
    ctx.stroke();
  }
}
