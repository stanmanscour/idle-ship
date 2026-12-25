import { box, disc, ellipse, fade, hash, paint, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';

const WHITE = '#ffffff';
const PAPER = '#f6f9f9';
const SHADE = '#e6eced';
const LINE = '#d3dcde';
const GREY = '#aab8bc';
const INK = '#33454c';
const SCREEN = '#17414d';
const GLOW = '#a8ece6';

/** Où se tient le couloir sans fin, en part de la largeur de l'écran. */
const VANISHING_X = 0.52;

/** Une pièce blanche, ouverte sur un couloir qui n'en finit pas. */
function createRoom(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    const x = width * VANISHING_X;
    const y = horizon - 62;
    box(ctx, vertical(ctx, 0, horizon, PAPER, WHITE), 0, 0, width, height);
    // Dalles lumineuses du plafond, qui filent vers le couloir
    const ceiling = horizon - 176;
    const rows = [1.35, 1.8, 2.5, 3.6, 5.4];
    for (let row = 0; row < rows.length - 1; row++) {
      const near = rows[row]! + (rows[row + 1]! - rows[row]!) * 0.72;
      const corner = (column: number, size: number): Point => [x + column * 58 * size, y + (ceiling - y) * size];
      for (let column = -9; column < 9; column++) {
        const tile = [corner(column + 0.12, rows[row]!), corner(column + 0.88, rows[row]!), corner(column + 0.88, near), corner(column + 0.12, near)];
        shape(ctx, WHITE, tile);
        stroke(ctx, SHADE, 0.8, [...tile, tile[0]!]);
      }
    }
    // Mur du fond, puis les cadres successifs du couloir
    box(ctx, vertical(ctx, ceiling - 22, horizon, WHITE, PAPER), 0, ceiling - 22, width, height);
    stroke(ctx, LINE, 0.9, [[0, ceiling - 22], [width, ceiling - 22]]);
    for (let i = 0; i < 9; i++) {
      const size = 0.74 ** i;
      const left = x - 54 * size;
      const top = y - 78 * size;
      const bottom = y + 62 * size;
      box(ctx, i % 2 ? WHITE : '#edf2f2', left, top, 108 * size, bottom - top);
      stroke(ctx, LINE, 0.9 * size + 0.2, [[left, bottom], [left, top], [left + 108 * size, top], [left + 108 * size, bottom]]);
      box(ctx, WHITE, x - 16 * size, top + 3 * size, 32 * size, 5 * size);
    }
    box(ctx, GREY, x - 1.6, y - 3.4, 3.2, 7.4);
  });
}

function desk(ctx: Context, x: number, y: number): void {
  ellipse(ctx, fade(GREY, 0.28), x, y, 62, 4);
  for (const side of [-48, 42]) box(ctx, LINE, x + side, y - 28, 6, 28);
  box(ctx, SHADE, x + 14, y - 28, 28, 22);
  for (const dy of [-20, -12]) stroke(ctx, GREY, 1, [[x + 24, y + dy], [x + 32, y + dy]]);
  box(ctx, WHITE, x - 54, y - 33, 108, 5);
  stroke(ctx, GREY, 1, [[x - 54, y - 28], [x + 54, y - 28]]);
}

/** Terminal d'un autre âge. Les chiffres de l'écran sont animés à part. */
function terminal(ctx: Context, x: number, y: number): void {
  box(ctx, GREY, x - 12, y - 4, 24, 4);
  shape(ctx, SHADE, [[x - 20, y - 4], [x - 23, y - 34], [x + 23, y - 34], [x + 20, y - 4]]);
  stroke(ctx, GREY, 1, [[x - 20, y - 4], [x - 23, y - 34], [x + 23, y - 34], [x + 20, y - 4], [x - 20, y - 4]]);
  box(ctx, SCREEN, x - 17, y - 30, 34, 21);
}

function drawNumbers(ctx: Context, x: number, y: number, time: number): void {
  ctx.fillStyle = GLOW;
  ctx.font = '600 5px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 6; column++) {
      const cell = row * 6 + column;
      const digit = Math.floor(hash(cell + Math.floor(time * 0.5 + hash(cell)) * 31) * 10);
      ctx.fillText(String(digit), x - 13 + column * 5.2 + Math.sin(time + cell) * 0.7, y - 23.6 + row * 6.2 + Math.cos(time * 1.3 + cell) * 0.7);
    }
  }
}

/** Chaise de bureau vide, qui tourne le dos. */
function chair(ctx: Context, x: number, y: number): void {
  ellipse(ctx, fade(GREY, 0.28), x, y, 18, 3);
  for (const dx of [-13, 0, 13]) {
    stroke(ctx, GREY, 2.4, [[x, y - 9], [x + dx, y - 3]]);
    disc(ctx, INK, x + dx, y - 1.8, 1.8);
  }
  stroke(ctx, GREY, 3, [[x, y - 9], [x, y - 20]]);
  box(ctx, INK, x - 13, y - 24, 26, 5);
  stroke(ctx, GREY, 2.4, [[x + 11, y - 22], [x + 14, y - 34]]);
  shape(ctx, INK, [[x + 10, y - 32], [x + 13, y - 54], [x + 18, y - 54], [x + 16, y - 31]]);
}

/** Au loin, un seul îlot de bureaux que personne n'occupe. */
function createOffice(scale: number): Layer {
  const width = 1300;
  const painting = paint(width, BASE, scale, (ctx) => {
    ctx.globalAlpha = 0.55;
    for (const x of [900, 1010]) {
      desk(ctx, x, BASE - 14);
      terminal(ctx, x, BASE - 47);
    }
    box(ctx, SHADE, 953, BASE - 74, 4, 60);
  });
  return { ...painting, depth: 0.3, chimneys: [] };
}

const DESK_X = 640;

/** Quelques objets, très espacés : c'est le vide qu'on doit remarquer. */
function createTraces(scale: number): Layer {
  const width = 1900;
  const painting = paint(width, BASE, scale, (ctx) => {
    ctx.textAlign = 'center';
    // Plaque murale
    box(ctx, WHITE, 116, BASE - 118, 128, 34);
    stroke(ctx, GREY, 1, [[116, BASE - 118], [244, BASE - 118], [244, BASE - 84], [116, BASE - 84], [116, BASE - 118]]);
    ctx.fillStyle = INK;
    ctx.font = '600 20px "Barlow Condensed", sans-serif';
    ctx.fillText('2026 sans Stan', 180, BASE - 94);
    // Son bureau
    desk(ctx, DESK_X, BASE);
    terminal(ctx, DESK_X - 14, BASE - 33);
    shape(ctx, INK, [[DESK_X + 20, BASE - 33], [DESK_X + 22, BASE - 42], [DESK_X + 48, BASE - 42], [DESK_X + 50, BASE - 33]]);
    ctx.fillStyle = WHITE;
    ctx.font = '600 8px "Barlow Condensed", sans-serif';
    ctx.fillText('STAN', DESK_X + 35, BASE - 34.8);
    chair(ctx, DESK_X + 84, BASE);
    // Calendrier où rien n'est noté
    box(ctx, WHITE, 1090, BASE - 128, 58, 66);
    box(ctx, INK, 1090, BASE - 128, 58, 15);
    ctx.fillStyle = WHITE;
    ctx.font = '600 13px "Barlow Condensed", sans-serif';
    ctx.fillText('2026', 1119, BASE - 116);
    for (let i = 0; i <= 5; i++) stroke(ctx, LINE, 0.8, [[1090, BASE - 113 + i * 10.2], [1148, BASE - 113 + i * 10.2]]);
    for (let i = 0; i <= 7; i++) stroke(ctx, LINE, 0.8, [[1090 + i * 8.28, BASE - 113], [1090 + i * 8.28, BASE - 62]]);
    // Porte sans poignée
    box(ctx, PAPER, 1540, BASE - 122, 58, 122);
    stroke(ctx, GREY, 1.2, [[1540, BASE], [1540, BASE - 122], [1598, BASE - 122], [1598, BASE]]);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(DESK_X)) drawNumbers(ctx, DESK_X - 14, BASE - 33, time);
    },
  };
}

function createFloor(scale: number): Painting {
  const width = 960;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, WHITE, SHADE), 0, 0, width, GROUND_DEPTH);
    box(ctx, LINE, 0, 0, width, 1.4);
    for (let x = 0; x < width; x += 160) stroke(ctx, SHADE, 1, [[x + 0.5, 3], [x + 0.5, GROUND_DEPTH]]);
  });
}

function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    box(ctx, vertical(ctx, 0, height, WHITE, '#edf2f2'), 0, 0, width, height);
    stroke(ctx, GREY, 1.2, [[0.6, height], [0.6, 0.6], [width - 0.6, 0.6], [width - 0.6, height]]);
    box(ctx, LINE, 1.2, 7, width - 2.4, 1.2);
  });
}

/** 2026 sans Stan : tout est blanc, et presque tout manque. */
export function createBlank(scale: number): Decor {
  return {
    layers: [createOffice, createTraces].map((create) => create(scale)),
    foreground: { ...paint(8, 8, scale, () => undefined), depth: 1, chimneys: [] },
    ground: createFloor(scale),
    haze: WHITE,
    dust: [SHADE, LINE, GREY],
    snowy: false,
    bright: true,
    sky: (width, height, horizon) => createRoom(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: () => undefined,
    drawWeather: () => undefined,
  };
}
