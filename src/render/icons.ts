import type { ItemId } from '../game/items';
import { drawCoin } from './characters';
import { box, disc, ellipse, fade, paint, RED, RED_DARK, shape, stroke, type Context, type Point } from './paint';

const INK = '#0b1424';
const PAPER = '#f7faff';
const STEEL = '#c3d3ee';
const STEEL_DARK = '#7f9ac8';
const SLATE = '#3f5580';

function card(ctx: Context, color: string, x: number, y: number, width: number, height: number, radius: number): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function tilted(ctx: Context, angle: number, draw: () => void): void {
  ctx.save();
  ctx.translate(32, 32);
  ctx.rotate(angle);
  ctx.translate(-32, -32);
  draw();
  ctx.restore();
}

/** Icônes de l'échoppe, dans un carré de 64 unités. */
const ICONS: Record<ItemId, (ctx: Context) => void> = {
  'chaussures-vaches': (ctx) => {
    shape(ctx, PAPER, [[16, 8], [36, 8], [37, 28], [44, 34], [56, 37], [59, 46], [15, 46]]);
    shape(ctx, STEEL, [[15, 41], [58, 41], [59, 46], [15, 46]]);
    shape(ctx, INK, [[16, 14], [24, 12], [28, 19], [24, 26], [16, 25]]);
    shape(ctx, INK, [[31, 24], [37, 26], [44, 34], [38, 39], [31, 34]]);
    shape(ctx, INK, [[19, 32], [25, 31], [27, 38], [20, 40]]);
    shape(ctx, INK, [[49, 36], [56, 37], [57, 41], [50, 41]]);
    shape(ctx, RED, [[14, 46], [60, 46], [60, 51], [14, 51]]);
    for (let x = 17; x < 60; x += 9) shape(ctx, STEEL, [[x, 51], [x + 4, 51], [x + 2, 57]]);
    shape(ctx, RED_DARK, [[15, 6], [37, 6], [37, 10], [15, 10]]);
    shape(ctx, STEEL, [[8, 22], [12, 22], [15, 31], [5, 31]]);
    disc(ctx, STEEL_DARK, 10, 32, 2);
    stroke(ctx, STEEL_DARK, 1.4, [[10, 22], [15, 15]]);
  },
  'chaussures-decathlon': (ctx) => tilted(ctx, -0.16, () => {
    for (const [y, width] of [[24, 9], [33, 12], [42, 8]] as const) stroke(ctx, STEEL, 2.4, [[2, y], [2 + width, y]]);
    shape(ctx, '#2f6fe0', [[16, 18], [30, 16], [36, 27], [51, 34], [60, 39], [61, 46], [16, 46]]);
    shape(ctx, '#1d4aa8', [[16, 18], [23, 17], [26, 33], [22, 46], [16, 46]]);
    shape(ctx, PAPER, [[29, 46], [36, 33], [41, 35], [37, 46]]);
    shape(ctx, PAPER, [[51, 34], [60, 39], [61, 46], [50, 46]]);
    for (let i = 0; i < 3; i++) stroke(ctx, PAPER, 2, [[30 + i * 5, 25 + i * 3.2], [35 + i * 5, 21.6 + i * 3.4]]);
    shape(ctx, RED, [[13, 14], [19, 13], [20, 22], [15, 23]]);
    card(ctx, PAPER, 14, 45, 48, 6, 3);
    card(ctx, STEEL_DARK, 14, 50, 48, 3, 1.5);
  }),
  chat: (ctx) => {
    ctx.strokeStyle = '#a8623a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(44, 54);
    ctx.bezierCurveTo(62, 54, 60, 36, 53, 30);
    ctx.stroke();
    ellipse(ctx, '#d08a55', 32, 46, 15, 14);
    ellipse(ctx, '#f0dcc6', 30, 49, 8, 10);
    shape(ctx, '#d08a55', [[15, 24], [16, 6], [27, 13], [37, 13], [48, 6], [49, 24]]);
    shape(ctx, '#e8a9a0', [[18, 17], [18.6, 10.5], [24, 14.4]]);
    shape(ctx, '#e8a9a0', [[46, 17], [45.4, 10.5], [40, 14.4]]);
    ellipse(ctx, '#d08a55', 32, 25, 17, 13.5);
    ellipse(ctx, '#f0dcc6', 32, 31, 8, 6);
    for (const x of [28, 32, 36]) stroke(ctx, '#a8623a', 2, [[x, 13], [x, 18]]);
    for (const x of [24, 40]) {
      ellipse(ctx, '#d9efb0', x, 24, 3.6, 3.8);
      ellipse(ctx, INK, x, 24, 1.2, 3.2);
    }
    shape(ctx, RED_DARK, [[30, 28.6], [34, 28.6], [32, 31]]);
    stroke(ctx, INK, 1, [[29, 33.6], [32, 32], [35, 33.6]]);
    for (const side of [-1, 1]) for (const y of [29, 32]) stroke(ctx, PAPER, 0.8, [[32 + side * 9, 31], [32 + side * 20, y]]);
    box(ctx, RED, 21, 37, 22, 3.6);
    for (const x of [24, 38]) ellipse(ctx, '#f0dcc6', x, 58, 5, 3);
  },
  cafe: (ctx) => {
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(47, 38, 8, -1.4, 1.5);
    ctx.stroke();
    shape(ctx, PAPER, [[12, 27], [48, 27], [45, 53], [40, 57], [20, 57], [15, 53]]);
    shape(ctx, STEEL, [[38, 27], [48, 27], [45, 53], [40, 57], [33, 57], [37, 50]]);
    ellipse(ctx, STEEL_DARK, 30, 27, 18, 5);
    ellipse(ctx, '#5a3524', 30, 27.6, 15.6, 3.7);
    shape(ctx, RED, [[13, 37], [47, 37], [46.4, 42], [13.6, 42]]);
    ctx.lineWidth = 2.8;
    for (const x of [21, 30, 39]) {
      ctx.strokeStyle = fade(PAPER, 0.75);
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.bezierCurveTo(x - 6, 14, x + 6, 11, x, 4);
      ctx.stroke();
    }
  },
  'grains-de-cafe': (ctx) => {
    const beans = [[20, 22, 0.5], [44, 19, -0.6], [32, 36, 1.2], [15, 45, -0.3], [49, 43, 0.4], [32, 54, -1.1]] as const;
    for (const [x, y, angle] of beans) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ellipse(ctx, '#7b4a30', 0, 0, 8.6, 11.6);
      ellipse(ctx, '#a0694a', -2.6, -2.4, 4.4, 7.4);
      ctx.strokeStyle = '#3d2217';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0.6, -11);
      ctx.bezierCurveTo(5, -4, -4, 4, 0.4, 11);
      ctx.stroke();
      ctx.restore();
    }
  },
  'chewing-gum': (ctx) => {
    tilted(ctx, -0.3, () => {
      // Tablettes qui dépassent du paquet
      for (const [x, top] of [[16, 9], [27, 3], [38, 7]] as const) {
        card(ctx, STEEL, x, top, 9.5, 30, 1.5);
        box(ctx, PAPER, x + 1.4, top + 1.4, 3, 26);
      }
      card(ctx, '#2f9a78', 11, 24, 42, 35, 3);
      box(ctx, '#1f7259', 11, 24, 42, 4);
    });
    // Gousse d'ail barrée
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(35, 27);
    ctx.bezierCurveTo(35, 33, 23, 34, 24, 43);
    ctx.bezierCurveTo(25, 51, 47, 51, 48, 43);
    ctx.bezierCurveTo(49, 34, 38, 33, 38, 27);
    ctx.fill();
    for (const lean of [-5, 0, 5]) stroke(ctx, STEEL_DARK, 1.1, [[36.4, 32], [36 + lean, 40], [36 + lean * 0.8, 47]]);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(36, 40, 14, 0, Math.PI * 2);
    ctx.stroke();
    stroke(ctx, RED, 3.6, [[26.4, 30.4], [45.6, 49.6]]);
  },
  'cache-oreilles': (ctx) => {
    ctx.strokeStyle = STEEL_DARK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(32, 34, 22, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = STEEL;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(32, 34, 23, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    for (const x of [13, 51]) {
      for (const [color, radius, tuft] of [[RED_DARK, 11, 3.4], [RED, 9, 3]] as const) {
        for (let i = 0; i < 14; i++) {
          const angle = (i / 14) * Math.PI * 2;
          disc(ctx, color, x + Math.cos(angle) * radius * 0.78, 42 + Math.sin(angle) * radius, tuft);
        }
        ellipse(ctx, color, x, 42, radius * 0.9, radius);
      }
      for (const [dx, dy] of [[-3, -5], [2, -2], [-2, 3], [4, 5]] as const) stroke(ctx, '#ff8a86', 1.2, [[x + dx, 42 + dy], [x + dx + 2, 40.4 + dy]]);
    }
  },
  ramen: (ctx) => {
    stroke(ctx, '#8a5a3c', 2.6, [[34, 28], [58, 3]]);
    stroke(ctx, '#a8744c', 2.6, [[40, 28], [62, 8]]);
    ellipse(ctx, STEEL, 32, 31, 28, 9);
    ellipse(ctx, '#b8622f', 32, 31.4, 25, 7);
    ctx.strokeStyle = '#f3d9a4';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(26 + i * 3, 37);
      ctx.bezierCurveTo(22 + i * 4, 30, 32 + i * 3, 32, 30 + i * 4, 26);
      ctx.stroke();
    }
    shape(ctx, '#24402f', [[8, 14], [18, 12], [21, 32], [11, 33]]);
    ellipse(ctx, PAPER, 22, 30, 7.6, 5.6);
    ellipse(ctx, '#f29a38', 22, 30, 3.8, 2.8);
    ellipse(ctx, PAPER, 45, 34, 5.4, 3.4);
    stroke(ctx, '#f08aa0', 1.2, [[42.6, 34.4], [45, 32.8], [47, 34.6], [45, 35]]);
    for (const [x, y] of [[33, 36], [37, 30], [51, 30]] as const) disc(ctx, '#6fae5c', x, y, 1.4);
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(4, 33);
    ctx.bezierCurveTo(14, 42, 50, 42, 60, 33);
    ctx.bezierCurveTo(59, 48, 49, 56, 42, 57);
    ctx.lineTo(22, 57);
    ctx.bezierCurveTo(15, 56, 5, 48, 4, 33);
    ctx.fill();
    box(ctx, RED_DARK, 22, 56, 20, 4);
    for (let x = 14; x < 50; x += 9) stroke(ctx, PAPER, 1.3, [[x, 47], [x, 44], [x + 5, 44], [x + 5, 49], [x + 2.4, 49]]);
  },
  nounours: (ctx) => {
    const fur = '#9c7a58';
    const light = '#c2a27c';
    const dirt = '#5e4a38';
    for (const x of [17, 47]) {
      disc(ctx, fur, x, 11, 7.5);
      disc(ctx, light, x, 11.6, 4);
    }
    ellipse(ctx, fur, 12, 40, 6, 10, 0.5);
    ellipse(ctx, fur, 52, 40, 6, 10, -0.5);
    ellipse(ctx, fur, 32, 45, 16, 15);
    ellipse(ctx, light, 32, 46, 9.5, 10);
    for (const x of [18, 46]) {
      ellipse(ctx, fur, x, 57, 8, 6);
      ellipse(ctx, light, x, 57.4, 4.4, 3.4);
    }
    ellipse(ctx, fur, 32, 21, 18, 15.5);
    ellipse(ctx, light, 32, 26, 8, 6.5);
    ellipse(ctx, INK, 32, 23.6, 3, 2);
    stroke(ctx, INK, 1.2, [[29, 29], [32, 27.4], [35, 29]]);
    disc(ctx, INK, 24.6, 18, 2.4);
    disc(ctx, PAPER, 24, 17.2, 0.8);
    // Un œil perdu, quelques taches et un point de suture
    stroke(ctx, INK, 1.5, [[36.6, 15.6], [42, 20.6]]);
    stroke(ctx, INK, 1.5, [[42, 15.6], [36.6, 20.6]]);
    for (const [x, y, r] of [[20, 27, 3], [22.6, 29, 2], [41, 41, 3.6], [44, 44.6, 2.2], [24, 52, 2.6], [51, 37, 2.4], [38, 9.6, 2]] as const) disc(ctx, fade(dirt, 0.8), x, y, r);
    stroke(ctx, RED, 1.3, [[27, 42], [36, 50]]);
    for (const t of [0.2, 0.5, 0.8]) stroke(ctx, RED, 1.1, [[27 + 9 * t - 1.8, 42 + 8 * t + 1.8], [27 + 9 * t + 1.8, 42 + 8 * t - 1.8]]);
    for (const [x, y] of [[4, 24], [59, 20], [57, 27]] as const) disc(ctx, STEEL_DARK, x, y, 1.1);
  },
  'livre-astrologie': (ctx) => {
    shape(ctx, STEEL, [[14, 52], [18, 47], [54, 47], [54, 57], [18, 57]]);
    for (const y of [50, 52.6, 55]) box(ctx, STEEL_DARK, 18, y, 36, 0.8);
    card(ctx, '#3b3277', 12, 5, 42, 45, 3);
    box(ctx, '#272052', 12, 5, 7, 47);
    stroke(ctx, '#3b3277', 3, [[13.5, 50], [15, 57.5], [54, 57.5]]);
    ctx.strokeStyle = '#a79be8';
    ctx.lineWidth = 1.1;
    for (const radius of [15, 10.6]) {
      ctx.beginPath();
      ctx.arc(36.5, 27.5, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      stroke(ctx, '#a79be8', 1, [[36.5 + Math.cos(angle) * 10.6, 27.5 + Math.sin(angle) * 10.6], [36.5 + Math.cos(angle) * 15, 27.5 + Math.sin(angle) * 15]]);
    }
    disc(ctx, PAPER, 36, 27.5, 7);
    disc(ctx, '#3b3277', 39.4, 25.6, 6);
    for (const [x, y, r] of [[41, 27, 2.6], [23.6, 10.6, 1.8], [49.6, 10, 1.6], [49.8, 45, 1.8], [23.6, 45, 1.5]] as const) {
      shape(ctx, PAPER, [[x, y - r * 1.5], [x + r * 0.4, y - r * 0.4], [x + r * 1.5, y], [x + r * 0.4, y + r * 0.4], [x, y + r * 1.5], [x - r * 0.4, y + r * 0.4], [x - r * 1.5, y], [x - r * 0.4, y - r * 0.4]]);
    }
  },
  'seance-de-psy': (ctx) => {
    // Divan
    for (const x of [9, 52]) box(ctx, '#5a3524', x, 52, 4, 8);
    card(ctx, RED_DARK, 4, 40, 56, 14, 4);
    card(ctx, RED, 4, 37, 56, 9, 4);
    shape(ctx, RED, [[4, 42], [3, 24], [9, 19], [16, 22], [24, 38], [22, 43]]);
    shape(ctx, RED_DARK, [[4, 42], [3, 24], [6, 21.4], [9, 40]]);
    for (const x of [30, 41, 52]) disc(ctx, RED_DARK, x, 41, 1.2);
    card(ctx, PAPER, 14, 27, 15, 9, 4);
    // Bulle remplie d'un nœud
    ellipse(ctx, PAPER, 42, 14, 18, 11.5);
    shape(ctx, PAPER, [[31, 20], [38, 25], [29, 31]]);
    ctx.strokeStyle = SLATE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(29, 15);
    ctx.bezierCurveTo(38, 2, 48, 26, 40, 20);
    ctx.bezierCurveTo(32, 14, 46, 2, 47, 12);
    ctx.bezierCurveTo(48, 24, 34, 12, 42, 9);
    ctx.bezierCurveTo(50, 6, 48, 18, 56, 13);
    ctx.stroke();
  },
  videoprojecteur: (ctx) => {
    shape(ctx, fade('#cfe0ff', 0.4), [[20, 36], [0, 8], [0, 62]]);
    shape(ctx, fade(PAPER, 0.55), [[20, 36], [0, 20], [0, 50]]);
    card(ctx, STEEL, 16, 22, 44, 27, 5);
    card(ctx, PAPER, 16, 22, 44, 8, 4);
    disc(ctx, SLATE, 26, 37, 9.5);
    disc(ctx, INK, 26, 37, 7);
    disc(ctx, '#a9d0ff', 25, 36, 4);
    disc(ctx, PAPER, 23.6, 34.4, 1.5);
    for (let y = 34; y < 45; y += 3.4) box(ctx, STEEL_DARK, 41, y, 14, 1.5);
    disc(ctx, RED, 53, 26, 1.8);
    for (const x of [22, 49]) box(ctx, SLATE, x, 49, 6, 5);
  },
  epipen: (ctx) =>
    tilted(ctx, 0.72, () => {
      card(ctx, PAPER, 24, 10, 16, 44, 5);
      box(ctx, STEEL, 35, 14, 5, 36);
      card(ctx, '#3a78c9', 25.5, 1, 13, 12, 3);
      box(ctx, '#2a5a9c', 25.5, 10, 13, 3);
      shape(ctx, '#f08a3c', [[24, 49], [40, 49], [37, 59], [27, 59]]);
      stroke(ctx, STEEL, 1.4, [[32, 59], [32, 66]]);
      box(ctx, RED, 24, 20, 16, 3);
      card(ctx, '#a9d0ff', 28, 27, 8, 17, 3);
      card(ctx, '#5b8fd6', 28, 35, 8, 9, 3);
    }),
  'appareil-dentaire': (ctx) => {
    // Sourire bagué
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(2, 22);
    ctx.bezierCurveTo(14, 8, 26, 10, 32, 15);
    ctx.bezierCurveTo(38, 10, 50, 8, 62, 22);
    ctx.bezierCurveTo(56, 50, 44, 57, 32, 57);
    ctx.bezierCurveTo(20, 57, 8, 50, 2, 22);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(8, 23);
    ctx.quadraticCurveTo(32, 17, 56, 23);
    ctx.bezierCurveTo(51, 43, 42, 49, 32, 49);
    ctx.bezierCurveTo(22, 49, 13, 43, 8, 23);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      const x = 8.4 + i * 8;
      card(ctx, PAPER, x, 14, 7.4, 20, 2.4);
      card(ctx, STEEL, x, 36, 7.4, 16, 2.4);
    }
    for (const y of [27.5, 41.5]) {
      stroke(ctx, SLATE, 1.6, [[6, y - 1.6], [20, y], [44, y], [58, y - 1.6]]);
      for (let i = 0; i < 6; i++) {
        card(ctx, SLATE, 9.9 + i * 8, y - 2.3, 4.6, 4.6, 1);
        box(ctx, '#a9d0ff', 11 + i * 8, y - 1.2, 2.2, 1.6);
      }
    }
    ctx.restore();
  },
  'cles-de-voiture': (ctx) => {
    ctx.strokeStyle = STEEL;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(20, 14, 9, 0, Math.PI * 2);
    ctx.stroke();
    tilted(ctx, -0.5, () => {
      box(ctx, STEEL, 28, 34, 6, 28);
      for (const y of [44, 50, 56]) box(ctx, STEEL, 34, y, 4, 3);
      box(ctx, STEEL_DARK, 30.4, 36, 1.2, 24);
    });
    tilted(ctx, 0.25, () => {
      card(ctx, INK, 21, 15, 22, 30, 8);
      card(ctx, SLATE, 22.5, 16.5, 19, 27, 7);
      card(ctx, INK, 26, 21, 12, 7, 2);
      card(ctx, RED, 26, 31, 12, 7, 2);
      stroke(ctx, PAPER, 1.4, [[29.4, 25.6], [29.4, 24], [34.6, 24], [34.6, 25.6]]);
    });
  },
  podcast: (ctx) => {
    ctx.strokeStyle = STEEL;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(32, 32, 23, Math.PI, 0);
    ctx.stroke();
    for (const x of [4, 48]) {
      card(ctx, '#2fae62', x, 30, 12, 21, 5);
      card(ctx, '#1f7f46', x + (x < 32 ? 8 : 0), 32, 4, 17, 2);
    }
    card(ctx, PAPER, 25, 19, 14, 24, 7);
    for (let y = 24; y < 36; y += 4) box(ctx, STEEL_DARK, 27.5, y, 9, 1.4);
    ctx.strokeStyle = STEEL;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(32, 37, 11, 0.1, Math.PI - 0.1);
    ctx.stroke();
    box(ctx, STEEL, 30.8, 48, 2.4, 8);
    card(ctx, STEEL, 23, 55, 18, 3.4, 1.7);
  },
  'livre-adam-smith': (ctx) => {
    shape(ctx, STEEL, [[14, 52], [18, 47], [54, 47], [54, 57], [18, 57]]);
    for (const y of [50, 52.6, 55]) box(ctx, STEEL_DARK, 18, y, 36, 0.8);
    card(ctx, '#7d2230', 12, 5, 42, 45, 3);
    box(ctx, '#59141f', 12, 5, 7, 47);
    stroke(ctx, '#7d2230', 3, [[13.5, 50], [15, 57.5], [54, 57.5]]);
    ctx.strokeStyle = '#d9a064';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(22.5, 9, 28, 37);
    // La main invisible, en pointillés
    ctx.setLineDash([2.4, 2]);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 1.6;
    const hand: Point[] = [[31, 41], [29, 33], [26, 28], [28, 26.4], [32, 30], [31.4, 17], [34, 17], [35, 26], [36, 15], [38.6, 15], [38.8, 26], [41, 17], [43.4, 17.6], [42.6, 28], [45.4, 22], [47, 23], [44.4, 34], [42, 41]];
    ctx.beginPath();
    for (const [x, y] of hand) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  },
  'pass-canal-plus': (ctx) =>
    tilted(ctx, -0.16, () => {
      stroke(ctx, RED, 3, [[24, 14], [18, -4]]);
      stroke(ctx, RED, 3, [[40, 14], [46, -4]]);
      card(ctx, PAPER, 9, 12, 46, 40, 5);
      card(ctx, INK, 11, 14, 42, 36, 4);
      card(ctx, STEEL, 26, 16.5, 12, 3, 1.5);
      box(ctx, PAPER, 28.6, 24, 6.8, 20);
      box(ctx, PAPER, 22, 30.6, 20, 6.8);
      for (let i = 0; i < 6; i++) box(ctx, STEEL_DARK, 15 + i * 6, 46.4, 4, 1.4);
    }),
  'reduction-coiffeur': (ctx) => {
    tilted(ctx, 0.12, () => {
      card(ctx, PAPER, 4, 32, 56, 25, 3);
      for (const y of [36, 42, 48, 54]) for (const x of [4, 60]) disc(ctx, '#0c1522', x, y, 1.7);
      ctx.setLineDash([2.5, 2]);
      stroke(ctx, STEEL_DARK, 1, [[43, 33], [43, 56]]);
      ctx.setLineDash([]);
      stroke(ctx, RED, 2.6, [[14, 53], [30, 37]]);
      for (const [x, y] of [[15.6, 40], [28.6, 50]] as const) {
        disc(ctx, RED, x, y, 4.2);
        disc(ctx, PAPER, x, y, 1.8);
      }
      for (const y of [39, 44, 49]) box(ctx, STEEL, 47, y, 9, 2);
    });
    // Ciseaux
    stroke(ctx, STEEL, 4, [[20, 24], [52, 6]]);
    stroke(ctx, STEEL_DARK, 4, [[20, 8], [52, 25]]);
    disc(ctx, INK, 35, 16, 1.6);
    for (const y of [6, 26]) {
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(14.6, y, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  },
  singe: (ctx) => {
    for (const x of [10, 54]) {
      disc(ctx, '#7a513b', x, 31, 8.5);
      disc(ctx, '#d9ab8a', x, 31, 5);
    }
    ellipse(ctx, '#7a513b', 32, 31, 21, 22);
    shape(ctx, '#7a513b', [[26, 12], [29, 3], [32, 9], [37, 2], [38, 12]]);
    ellipse(ctx, '#d9ab8a', 25, 28, 8.5, 9.5);
    ellipse(ctx, '#d9ab8a', 39, 28, 8.5, 9.5);
    ellipse(ctx, '#e9c4a6', 32, 41, 14, 10.5);
    for (const x of [25, 39]) {
      disc(ctx, INK, x, 28, 3.2);
      disc(ctx, PAPER, x - 1, 26.8, 1.1);
    }
    for (const x of [30, 34]) disc(ctx, '#7a513b', x, 37, 1.1);
    ctx.strokeStyle = '#7a513b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(32, 40, 7, 0.25, Math.PI - 0.25);
    ctx.stroke();
    box(ctx, RED, 20, 55, 24, 5);
    ctx.save();
    ctx.translate(50, 52);
    ctx.scale(1.5, 1.5);
    drawCoin(ctx, 0);
    ctx.restore();
  },
  'seance-de-surf': (ctx) => {
    tilted(ctx, 0.42, () => {
      ellipse(ctx, PAPER, 34, 29, 9.5, 31);
      ellipse(ctx, STEEL, 38, 30, 4, 25);
      box(ctx, RED, 25, 19, 18.4, 4);
      box(ctx, RED, 24.6, 26, 19, 2);
      stroke(ctx, SLATE, 1, [[34, 0], [34, 58]]);
    });
    ctx.fillStyle = '#3f7fc4';
    ctx.beginPath();
    ctx.moveTo(2, 62);
    ctx.bezierCurveTo(4, 36, 24, 32, 34, 42);
    ctx.bezierCurveTo(26, 40, 22, 46, 28, 51);
    ctx.bezierCurveTo(38, 56, 50, 52, 62, 46);
    ctx.lineTo(62, 62);
    ctx.fill();
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(5, 52);
    ctx.bezierCurveTo(9, 36, 25, 33, 34, 42);
    ctx.stroke();
    for (const [x, y] of [[36, 39], [40, 43], [31, 36]] as const) disc(ctx, PAPER, x, y, 1.6);
  },
  'ticket-a-gratter': (ctx) =>
    tilted(ctx, -0.14, () => {
      card(ctx, RED, 7, 8, 50, 48, 4);
      box(ctx, RED_DARK, 7, 21, 50, 2);
      for (let i = 0; i < 5; i++) shape(ctx, PAPER, [[14 + i * 9, 11], [16 + i * 9, 14.6], [14 + i * 9, 18.4], [12 + i * 9, 14.6]]);
      for (const [i, x] of [13, 27, 41].entries()) {
        card(ctx, PAPER, x, 27, 11, 13, 2);
        if (i === 2) card(ctx, STEEL_DARK, x, 27, 11, 13, 2);
        else {
          ctx.save();
          ctx.translate(x + 5.5, 33.5);
          ctx.scale(0.8, 0.8);
          drawCoin(ctx, 0);
          ctx.restore();
        }
      }
      stroke(ctx, PAPER, 1.6, [[43, 37], [46, 30], [47, 37], [50, 30]]);
      card(ctx, STEEL, 13, 45, 39, 6, 2);
      stroke(ctx, RED_DARK, 1.4, [[17, 49], [20, 46.6], [23, 49.4], [27, 46.4], [30, 49]]);
    }),
};

export function itemIcon(id: ItemId): string {
  return paint(64, 64, 3, ICONS[id]).image.toDataURL();
}
