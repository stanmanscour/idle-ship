import type { UniverseId } from '../game/universes';
import { MAGIC_BOX } from '../game/world';
import { drawBlackbird } from './decor/blackbirds';
import { CALM } from './motion';
import { box, disc, ellipse, hash, halo, heart, mapleLeaf, paint, shape, stroke, type Context, type Point } from './paint';

/** Ce qui est gravé sur la boîte annonce l'univers où elle mène. */
const SYMBOLS: Record<UniverseId, (ctx: Context) => void> = {
  hiver: (ctx) => mapleLeaf(ctx, '#ff5a58', 0, 0, 8.4),
  cochonat(ctx) {
    ctx.fillStyle = '#ffb3c1';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const x of [-2.9, 2.9]) {
      ctx.fillStyle = '#a8455f';
      ctx.beginPath();
      ctx.ellipse(x, 0, 1.5, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'pays-du-cafe'(ctx) {
    ctx.save();
    ctx.rotate(0.5);
    ctx.fillStyle = '#b87350';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38298a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0.5, -7.6);
    ctx.bezierCurveTo(3.6, -2.6, -3, 2.6, 0.2, 7.6);
    ctx.stroke();
    ctx.restore();
  },
  peyredragon(ctx) {
    // Œuf à écailles
    ellipse(ctx, '#d8505a', 0, 0.4, 5.8, 7.8);
    for (const [x, y] of [[0, -4.6], [-2.8, -1.6], [2.8, -1.6], [0, 1], [-2.8, 3.4], [2.8, 3.4]] as const) stroke(ctx, '#ffd3cb', 1.1, [[x - 1.6, y - 1], [x, y + 1], [x + 1.6, y - 1]]);
  },
  lyon(ctx) {
    // Tête de lion
    for (let i = 0; i < 11; i++) {
      const angle = (i / 11) * Math.PI * 2;
      disc(ctx, '#c8693f', Math.cos(angle) * 5.8, Math.sin(angle) * 5.8, 2.7);
    }
    disc(ctx, '#f0b98a', 0, 0.4, 5.4);
    for (const x of [-2, 2]) disc(ctx, '#2b2138', x, -0.8, 0.8);
    shape(ctx, '#7a3b2c', [[-1.5, 1.4], [1.5, 1.4], [0, 3]]);
  },
  'plage-du-maroc'(ctx) {
    ctx.save();
    ctx.rotate(0.5);
    ellipse(ctx, '#fff6e6', 0, 0, 3.6, 9);
    box(ctx, '#f0383c', -3.4, -3, 6.8, 2.4);
    ctx.restore();
    ellipse(ctx, '#5cc4c0', 0, 7, 8, 2.4);
  },
  'croix-rousse'(ctx) {
    // Bobine de soie
    box(ctx, '#e8d2a8', -4, -7, 8, 14);
    ['#d8485a', '#3f9aa6', '#8f6bb0', '#5f8fce'].forEach((color, i) => box(ctx, color, -5.4, -5.4 + i * 2.8, 10.8, 2.5));
    for (const y of [-9, 6.4]) box(ctx, '#b58259', -7, y, 14, 2.8);
  },
  ecritoire(ctx) {
    // Plume de stylo, la pointe en bas
    shape(ctx, '#f4f8ff', [[0, 9], [-5, -1], [-3.6, -8], [3.6, -8], [5, -1]]);
    ctx.fillStyle = '#1d2650';
    ctx.fillRect(-0.5, 0, 1, 8);
    ctx.fillRect(-1.5, -2, 3, 3);
  },
  meze(ctx) {
    // Huître et sa perle
    ellipse(ctx, '#8b929c', 0, 0, 8.4, 7, -0.4);
    ellipse(ctx, '#e9ebe6', 0.4, 0.4, 6.2, 4.8, -0.4);
    disc(ctx, '#f7c7d0', 1.6, 0.8, 2.2);
    disc(ctx, '#ffffff', 1, 0.2, 0.7);
  },
  odyssee(ctx) {
    // Tête de cheval de bois
    shape(ctx, '#c98a5c', [[-8, 2], [-3, -5], [0, -9], [2, -6], [6, -1], [6.4, 8], [-1, 8], [0, 2], [-5, 5]]);
    shape(ctx, '#f0383c', [[2, -6], [6, -5], [9, 1], [8.6, 8], [6.4, 8], [6, -1]]);
    disc(ctx, '#231c30', -1, -3, 1);
  },
  'science-po'(ctx) {
    // Mortier de diplômé
    box(ctx, '#17113a', -5, -1, 10, 6);
    shape(ctx, '#f3ead8', [[-10, -2], [0, -7], [10, -2], [0, 3]]);
    ctx.fillStyle = '#ff5a58';
    ctx.fillRect(7, -2, 1.6, 8);
  },
  tunnel(ctx) {
    // Bulle qui n'en finit pas
    box(ctx, '#f4f8ff', -9, -7, 18, 11);
    shape(ctx, '#f4f8ff', [[-5, 3], [1, 3], [-5, 9]]);
    for (const x of [-5, 0, 5]) disc(ctx, '#0c1522', x, -1.5, 1.5);
  },
  rituel(ctx) {
    // Éclipse
    disc(ctx, '#f0383c', 0, 0, 8.6);
    disc(ctx, '#ffd9b0', 0, 0, 7);
    disc(ctx, '#0d0a12', 0.6, 0.4, 6.3);
  },
  famille(ctx) {
    // Visage ravi, comme tous les autres
    disc(ctx, '#f0c3a0', 0, 0, 8.4);
    for (const x of [-3, 3]) disc(ctx, '#2a2530', x, -2, 1.2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-5.4, 1.4);
    ctx.quadraticCurveTo(0, 8.6, 5.4, 1.4);
    ctx.fill();
  },
  randonnee(ctx) {
    // Tente sous une étoile
    shape(ctx, '#ff9a78', [[0, -4], [8, 7], [-8, 7]]);
    shape(ctx, '#38298a', [[0, 0], [3, 7], [-3, 7]]);
    shape(ctx, '#fff1e2', [[-5, -9], [-4.2, -6.8], [-2, -6], [-4.2, -5.2], [-5, -3], [-5.8, -5.2], [-8, -6], [-5.8, -6.8]]);
  },
  'lune-bleue'(ctx) {
    // Île suspendue et sa cascade
    shape(ctx, '#7fa8f0', [[-8, -2], [8, -2], [4, 3], [0, 9], [-4, 3]]);
    for (const x of [-5, 0, 5]) disc(ctx, '#6ff2ec', x, -3.4, 3.4);
    box(ctx, '#ffffff', 1.6, -2, 1.8, 9);
  },
  'foret-scintillante': (ctx) => drawBlackbird(ctx, -1, 6, 1.25, { singing: true }),
  stade(ctx) {
    // Piste vue du ciel
    for (const [color, rx, ry] of [['#e4775a', 9.4, 6.4], ['#ffffff', 7.4, 4.6], ['#e4775a', 6.6, 3.9], ['#93cb7f', 4.6, 2.2]] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(-rx, -ry, rx * 2, ry * 2, ry);
      ctx.fill();
    }
  },
  soiree(ctx) {
    // Boule à facettes
    box(ctx, '#ffffff', -0.5, -12, 1, 5);
    disc(ctx, '#a9b2dc', 0, 1, 7.6);
    ['#ff5fa8', '#ffffff', '#6fc8f0', '#a57bff', '#ff9a5c', '#ffffff', '#5fe0b0'].forEach((color, i) => box(ctx, color, -5 + (i % 3) * 3.8, -4 + Math.floor(i / 3) * 4, 2.8, 2.8));
  },
  'prime-time'(ctx) {
    // Réverbère et son cône tamisé
    shape(ctx, 'rgb(255 178 122 / 0.55)', [[1, -6], [6, -6], [9, 8], [-3, 8]]);
    stroke(ctx, '#f1f5ff', 1.8, [[-6, 9], [-6, -6], [-3, -8.4], [3, -7.6]]);
    ellipse(ctx, '#ffe2c4', 3.6, -6.6, 3.6, 1.6);
  },
  'cringe-sur-saone'(ctx) {
    heart(ctx, '#ff5f93', 0, 0.6, 8.6);
    heart(ctx, '#ffd3e5', -3, -2.6, 2.2);
  },
  contrevent(ctx) {
    // Trois filets de vent qui s'enroulent
    ctx.strokeStyle = '#fff4e6';
    ctx.lineWidth = 1.9;
    for (const [y, x, r] of [[-3, 1, 3.4], [1.4, 4, 2.6], [5.6, -1, 2.2]] as const) {
      ctx.beginPath();
      ctx.moveTo(8, y);
      ctx.lineTo(-x, y);
      ctx.arc(-x, y - r, r, Math.PI * 0.5, Math.PI * 1.6);
      ctx.stroke();
    }
  },
  'apres-ski'(ctx) {
    // Chope mousseuse
    ctx.strokeStyle = '#fff8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, -2, 4, 6);
    box(ctx, '#e08a45', -6, -4, 10, 12);
    for (const x of [-3.4, 0.6]) box(ctx, '#ffc79a', x, -1, 1.6, 7);
    for (const x of [-5, -1, 3]) disc(ctx, '#fff8f0', x, -4.6, 3);
  },
  // Dé à vingt faces
  'bar-a-jeux'(ctx) {
    const rim: Point[] = Array.from({ length: 6 }, (_, i) => [Math.sin((i * Math.PI) / 3) * 8.4, -Math.cos((i * Math.PI) / 3) * 8.4]);
    shape(ctx, '#35b39a', rim);
    shape(ctx, '#7fe0c4', [[0, -5], [4.6, 3], [-4.6, 3]]);
    for (const i of [0, 1, 2]) {
      const [x, y] = ([[0, -5], [4.6, 3], [-4.6, 3]] as const)[i]!;
      for (const j of [i * 2 - 1, i * 2, i * 2 + 1]) stroke(ctx, '#1d6a5c', 0.8, [[x, y], rim[(j + 6) % 6]!]);
    }
  },
  // Une page blanche
  '2026-sans-stan': (ctx) => box(ctx, '#ffffff', -6.4, -8, 12.8, 16),
};

/** Symbole d'un univers, sur fond de boîte. */
export function universeIcon(id: UniverseId): string {
  const size = 28;
  return paint(size, size, 4, (ctx) => {
    box(ctx, '#38298a', 0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    ctx.scale(1.15, 1.15);
    SYMBOLS[id](ctx);
  }).image.toDataURL();
}

const GOLDEN = { glow: '#ffe08a', edge: '#4a2c0c', face: '#d9962a', light: '#ffd35c', well: '#38298a', rivet: '#fff3c4' };

function drawRays(ctx: Context, time: number): void {
  const turn = CALM ? 0 : time * 0.5;
  for (let i = 0; i < 8; i++) {
    const angle = turn + (i * Math.PI) / 4;
    const at = (spread: number, reach: number): Point => [Math.cos(angle + spread) * reach, Math.sin(angle + spread) * reach];
    shape(ctx, 'rgb(255 224 138 / 0.35)', [at(0, 12), at(-0.13, 46 + (i % 2) * 12), at(0.13, 46 + (i % 2) * 12)]);
  }
}

/** Boîte dorée flottante, centrée sur l'origine : elle ouvre un monde nouveau. `eagerness`, de 0 à 1, monte quand l'héroïne approche. */
export function drawMagicBox(ctx: Context, destination: UniverseId, time: number, eagerness: number): void {
  const half = MAGIC_BOX.size / 2;
  ctx.translate(0, Math.sin(time * 2.4) * 2);
  const { glow, edge, face, light, well, rivet } = GOLDEN;
  halo(ctx, glow, 0, 0, 44 + Math.sin(time * 4) * 5 + eagerness * 22, 0.6 + eagerness * 0.2);
  if (!CALM) {
    ctx.rotate(Math.sin(time * 34) * 0.1 * eagerness);
    ctx.translate(Math.sin(time * 47) * 1.4 * eagerness, 0);
  }
  ctx.scale(1 + eagerness * 0.1, 1 + eagerness * 0.1);
  for (let i = 0; i < 7; i++) {
    const age = (time * 0.5 + hash(i)) % 1;
    disc(ctx, '#ffffff', (hash(i + 9) - 0.5) * 38, 16 - age * 42, 1.3 * (1 - age));
  }
  drawRays(ctx, time);
  box(ctx, edge, -half, -half, half * 2, half * 2);
  box(ctx, face, -half + 1.6, -half + 1.6, half * 2 - 3.2, half * 2 - 3.2);
  shape(ctx, light, [[-half + 1.6, -half + 1.6], [half - 1.6, -half + 1.6], [half - 5, -half + 5], [-half + 5, -half + 5], [-half + 5, half - 5], [-half + 1.6, half - 1.6]]);
  box(ctx, well, -half + 5, -half + 5, half * 2 - 10, half * 2 - 10);
  for (const x of [-1, 1]) for (const y of [-1, 1]) disc(ctx, rivet, x * (half - 3.3), y * (half - 3.3), 1.1);
  SYMBOLS[destination](ctx);
}
