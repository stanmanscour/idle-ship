import { box, brush, disc, ellipse, fade, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { crust, drawGulls, skyPainting, water } from './props';

const HAZE = '#e3a98c';
const INK = '#231c30';
const MARBLE = '#f0ddcb';
const MARBLE_SHADE = '#c4a19c';
const SAND = '#cc9a78';
const SAND_LIGHT = '#e8c09a';
const BRONZE = '#a9743f';
const BRONZE_LIGHT = '#dba765';
const WOOD = '#6b4638';
const WOOD_LIGHT = '#96684c';
const WOOD_DARK = '#432c2c';
const OLIVE = '#6f7a58';

/** Île lointaine et temple sur la crête. */
function createIslands(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const back = domes(width, BASE - 84, [[180, 200, 56], [620, 170, 34], [920, 210, 66]]);
    hill(ctx, '#9a6f8a', width, back);
    for (const x of [176, 918]) {
      const y = back(x) + 3;
      for (let i = 0; i < 6; i++) box(ctx, '#b98a96', x - 17 + i * 6.4, y - 17, 2.8, 17);
      box(ctx, '#b98a96', x - 19, y - 19, 38, 3);
      shape(ctx, '#b98a96', [[x - 20, y - 19], [x, y - 28], [x + 20, y - 19]]);
    }
    hill(ctx, '#86617f', width, domes(width, BASE - 82, [[400, 150, 24], [760, 160, 30], [1060, 140, 26]]));
    mist(ctx, width, BASE - 130, BASE - 70, 0.55, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Le cheval de Troie, échoué de biais, une planche en moins et des flèches dans le flanc. */
function createTrojanHorse(scale: number): Painting {
  return paint(420, 330, scale, (ctx) => {
    const random = seeded(41);
    const planks = (points: readonly Point[], color: string, slope: number) => {
      shape(ctx, color, points);
      ctx.save();
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.clip();
      const xs = points.map(([x]) => x);
      const ys = points.map(([, y]) => y);
      const left = Math.min(...xs);
      const right = Math.max(...xs);
      for (let y = Math.min(...ys) - 40; y < Math.max(...ys) + 40; y += 8) {
        stroke(ctx, fade('#2f1d22', 0.55), 1.2, [[left, y], [right, y + (right - left) * slope]]);
        stroke(ctx, fade('#d79a6d', 0.28), 1, [[left, y + 1.6], [right, y + 1.6 + (right - left) * slope]]);
        const nail = left + random() * (right - left);
        disc(ctx, fade('#1d1218', 0.6), nail, y + 4 + (nail - left) * slope, 0.9);
      }
      ctx.restore();
    };
    ctx.translate(210, 300);
    ctx.rotate(0.15);
    ctx.scale(0.84, 0.84);
    ctx.translate(-190, -262);
    // Pattes côté ombre
    planks([[128, 160], [152, 160], [148, 268], [130, 268]], '#4d3032', 0);
    planks([[252, 160], [276, 160], [284, 268], [264, 268]], '#4d3032', 0);
    // Socle à roues, à moitié ensablé
    box(ctx, WOOD_DARK, 84, 246, 226, 11);
    for (const [x, r] of [[112, 19], [286, 19]] as const) {
      disc(ctx, WOOD_DARK, x, 250, r);
      disc(ctx, WOOD_LIGHT, x, 250, r - 4);
      for (let i = 0; i < 4; i++) stroke(ctx, WOOD_DARK, 3, [[x - Math.cos(i * 0.78) * r, 250 - Math.sin(i * 0.78) * r], [x + Math.cos(i * 0.78) * r, 250 + Math.sin(i * 0.78) * r]]);
      disc(ctx, BRONZE, x, 250, 4);
    }
    // Corps
    planks([[92, 118], [112, 98], [180, 90], [252, 94], [290, 110], [300, 138], [286, 172], [238, 186], [150, 186], [102, 170], [90, 142]], '#85573f', 0.03);
    planks([[104, 108], [180, 90], [252, 94], [290, 110], [262, 112], [180, 106], [118, 116]], '#a87350', 0.03);
    planks([[106, 158], [134, 162], [130, 268], [108, 268]], '#7a4f3b', 0);
    planks([[266, 158], [292, 152], [304, 268], [280, 268]], '#7a4f3b', 0);
    // Encolure et tête
    planks([[90, 142], [94, 112], [84, 70], [70, 40], [92, 18], [120, 34], [142, 66], [156, 94], [126, 126]], '#8f5e44', 0.5);
    planks([[92, 18], [70, 14], [40, 38], [14, 66], [10, 80], [22, 88], [38, 84], [62, 70], [88, 68], [104, 46]], '#a06a4b', -0.7);
    shape(ctx, '#6b4334', [[10, 80], [22, 88], [38, 84], [40, 78], [20, 80]]);
    shape(ctx, WOOD_LIGHT, [[74, 18], [72, -4], [90, 14]]);
    shape(ctx, WOOD, [[92, 20], [96, -2], [106, 22]]);
    // Crinière de poutres
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const x = 104 + t * 54;
      const y = 20 + t * 74;
      shape(ctx, i % 2 ? RED_DARK : '#7a2836', [[x - 6, y + 5], [x + 14, y - 15 + t * 5], [x + 20, y - 10 + t * 5], [x + 5, y + 10]]);
    }
    // Œil éteint, bride de bronze
    disc(ctx, INK, 62, 42, 7);
    disc(ctx, BRONZE_LIGHT, 62, 42, 5);
    disc(ctx, INK, 61, 43, 2.6);
    for (const line of [[[38, 40], [48, 78]], [[78, 24], [82, 68]], [[48, 78], [82, 68]]] as const) stroke(ctx, BRONZE, 3, line);
    disc(ctx, INK, 19, 70, 2.4);
    // La trappe ouverte, l'échelle de corde et une planche arrachée
    shape(ctx, '#1d1218', [[184, 122], [222, 123], [222, 162], [184, 161]]);
    shape(ctx, WOOD_LIGHT, [[222, 123], [250, 134], [250, 173], [222, 162]]);
    for (let i = 0; i < 4; i++) stroke(ctx, WOOD_DARK, 1.2, [[223, 132 + i * 9], [249, 143 + i * 9]]);
    for (const x of [193, 209]) stroke(ctx, '#d9bf94', 1.5, [[x, 160], [x + 3, 262]]);
    for (let y = 170; y < 260; y += 11) stroke(ctx, '#d9bf94', 1.5, [[193, y], [212, y + 1]]);
    shape(ctx, '#1d1218', [[126, 128], [166, 125], [170, 134], [140, 138]]);
    for (let i = 0; i < 4; i++) stroke(ctx, '#4d3032', 2.4, [[134 + i * 10, 126], [135 + i * 10, 138]]);
    // Boucliers fixés au flanc et flèches
    for (const [x, y] of [[262, 134], [282, 144]] as const) {
      disc(ctx, BRONZE, x, y, 11);
      disc(ctx, RED_DARK, x, y, 8.4);
      shape(ctx, BRONZE_LIGHT, [[x - 5, y + 5], [x, y - 6], [x + 5, y + 5], [x + 2.6, y + 5], [x, y - 0.6], [x - 2.6, y + 5]]);
    }
    for (const [x, y, dx] of [[168, 98, 12], [236, 100, 16], [146, 172, -14], [116, 70, 18]] as const) {
      stroke(ctx, '#e3cdaa', 1.4, [[x, y], [x + dx, y - 24]]);
      shape(ctx, RED, [[x + dx - 2.6, y - 22], [x + dx, y - 30], [x + dx + 2.6, y - 22]]);
    }
    // Queue de cordages, algues
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 ? '#c9a77d' : '#a5805f';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(292, 112);
      ctx.bezierCurveTo(326 + i * 3, 108, 312 + i * 5, 160, 322 + i * 5, 190 + i * 5);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const x = 108 + random() * 180;
      const y = 184 + random() * 5;
      ctx.strokeStyle = i % 2 ? '#4f6b55' : '#6d8461';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 4, y + 10, x - 2, y + 14 + random() * 16);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-atop';
    box(ctx, vertical(ctx, 0, 270, fade('#f0a878', 0.3), fade('#7a4a6a', 0.22), fade(HAZE, 0.3)), -80, -80, 560, 420);
    ctx.globalCompositeOperation = 'source-over';
    // Le sable a déjà avalé les roues
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const mound: Point[] = [];
    for (let x = 20; x <= 400; x += 8) mound.push([x, 326 - Math.sin(((x - 20) / 380) * Math.PI) ** 0.7 * (28 + hash(x) * 5)]);
    shape(ctx, vertical(ctx, 292, 328, '#d09a7c', '#b57d6a'), [...mound, [400, 328], [20, 328]]);
    for (let i = 0; i < 16; i++) {
      const x = 80 + random() * 250;
      stroke(ctx, fade('#efc39b', 0.6), 1.2, [[x, 306 + random() * 14], [x + 12 + random() * 20, 307 + random() * 14]]);
    }
  });
}

function trireme(ctx: Context, x: number, y: number, size: number, sail: string, time: number): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.1 + x) * 1.1);
  ctx.rotate(Math.sin(time * 0.8 + x) * 0.02);
  ctx.scale(size, size);
  stroke(ctx, WOOD_DARK, 2, [[2, -4], [2, -52]]);
  stroke(ctx, WOOD_DARK, 1.6, [[-24, -48], [28, -48]]);
  const belly = 4 + Math.sin(time * 1.3 + x) * 2;
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(-22, -47);
  ctx.lineTo(26, -47);
  ctx.quadraticCurveTo(24 - belly, -30, 24, -16);
  ctx.quadraticCurveTo(2, -10, -20, -16);
  ctx.quadraticCurveTo(-24 - belly, -30, -22, -47);
  ctx.fill();
  disc(ctx, MARBLE, 1, -31, 7);
  disc(ctx, INK, 1, -31, 3.2);
  shape(ctx, WOOD, [[-52, -3], [-40, -10], [36, -10], [46, -24], [54, -25], [50, -16], [44, 2], [-40, 3]]);
  shape(ctx, RED_DARK, [[-44, -8], [37, -8], [38, -5], [-46, -5]]);
  ellipse(ctx, MARBLE, -38, -4, 3.4, 2.2);
  disc(ctx, INK, -38, -4, 1.2);
  const row = Math.sin(time * 2) * 5;
  for (let i = 0; i < 10; i++) stroke(ctx, WOOD_LIGHT, 1, [[-28 + i * 6.6, -3], [-32 + i * 6.6 + row, 7]]);
  ctx.restore();
}

/** Récif où chante une sirène. */
function drawSiren(ctx: Context, x: number, y: number, time: number): void {
  shape(ctx, '#5b4660', [[x - 30, y + 3], [x - 20, y - 9], [x - 6, y - 14], [x + 9, y - 11], [x + 20, y - 4], [x + 30, y + 3]]);
  shape(ctx, '#7a5f78', [[x - 20, y - 9], [x - 6, y - 14], [x + 9, y - 11], [x - 2, y - 7]]);
  const flick = Math.sin(time * 2) * 2;
  ctx.strokeStyle = '#3f8a86';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y - 15);
  ctx.quadraticCurveTo(x + 14, y - 16, x + 18, y - 4);
  ctx.stroke();
  shape(ctx, '#5cb0a5', [[x + 17, y - 5], [x + 27, y - 9 + flick], [x + 23, y - 3], [x + 28, y + 3 + flick], [x + 17, y - 1]]);
  shape(ctx, '#3f8a86', [[x - 3.4, y - 14], [x - 3, y - 25], [x + 3, y - 25], [x + 3.6, y - 14]]);
  stroke(ctx, '#d3987c', 1.7, [[x - 2, y - 24], [x - 8, y - 20], [x - 9, y - 25]]);
  disc(ctx, '#d3987c', x - 0.6, y - 28.6, 2.7);
  shape(ctx, INK, [[x - 3, y - 30], [x, y - 32.6], [x + 3.6, y - 30], [x + 5.6, y - 16], [x + 1.4, y - 20], [x + 1, y - 28]]);
  for (let i = 0; i < 3; i++) {
    const age = (time * 0.24 + i / 3) % 1;
    const nx = x - 9 - age * 22;
    const ny = y - 32 - age * 16 + Math.sin(age * 9) * 2;
    disc(ctx, fade(MARBLE, 1 - age), nx, ny, 1.7);
    stroke(ctx, fade(MARBLE, 1 - age), 0.9, [[nx + 1.5, ny], [nx + 1.5, ny - 6], [nx + 4, ny - 4.6]]);
  }
}

/** Mer couleur de vin, navires d'Ulysse et récif des sirènes. */
function createSea(scale: number): Layer {
  const width = 1240;
  const shore = BASE - 88;
  const painting = paint(width, BASE, scale, (ctx) => {
    water(ctx, seeded(16), width, shore, vertical(ctx, shore, BASE, '#b0697a', '#74486e', '#4a3560'), '#ffc79a', '#3a2850');
  });
  return {
    ...painting,
    depth: 0.14,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, y, size, sail] of [[190, 16, 0.62, '#d8b894'], [820, 13, 0.55, '#c9a58c'], [470, 32, 0.95, '#ecd2ae']] as const) if (isVisible(x)) trireme(ctx, x, shore + y, size, sail, time);
      if (isVisible(1040)) drawSiren(ctx, 1040, shore + 34, time);
    },
  };
}

function wreck(ctx: Context, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.16);
  ctx.scale(size, size);
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = i % 2 ? WOOD_DARK : WOOD;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-44 + i * 12, 4);
    ctx.quadraticCurveTo(-54 + i * 12, -18, -42 + i * 12, -32 + Math.abs(i - 3) * 2.4);
    ctx.stroke();
  }
  shape(ctx, WOOD, [[-60, 6], [-52, -6], [44, -6], [66, -34], [73, -33], [56, 6]]);
  stroke(ctx, WOOD_LIGHT, 1.6, [[-52, -5], [44, -5], [66, -33]]);
  stroke(ctx, WOOD_DARK, 3.2, [[6, 0], [28, -58]]);
  shape(ctx, '#c9a58c', [[26, -54], [38, -40], [33, -28], [44, -14], [18, -22], [22, -36]]);
  ctx.restore();
}

/** Grève, épaves et colonnes tombées. */
function createStrand(scale: number): Layer {
  const width = 1320;
  const surface = relief(width, BASE - 36, [[2, 6, 0], [5, 2, 1]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(49);
    hill(ctx, vertical(ctx, BASE - 46, BASE, '#a06a68', '#c08a72'), width, surface);
    brush(ctx, random, 150, [fade('#e3a98c', 0.4), fade('#7a4a5c', 0.3)], 0, BASE - 36, width - 34, 36, -0.03);
    wreck(ctx, 240, surface(240) + 12, 1);
    wreck(ctx, 960, surface(960) + 14, 0.86);
    // Casques, lances et boucliers abandonnés
    for (const x of [420, 640, 1160]) {
      const y = surface(x) + 14;
      stroke(ctx, WOOD_DARK, 1.8, [[x, y], [x + 7, y - 46]]);
      shape(ctx, BRONZE_LIGHT, [[x + 5, y - 45], [x + 8.4, y - 57], [x + 10, y - 44]]);
      disc(ctx, BRONZE, x + 22, y - 6, 10);
      disc(ctx, WOOD_DARK, x + 22, y - 6, 6.4);
      disc(ctx, BRONZE_LIGHT, x + 22, y - 6, 2.4);
    }
  });
  return {
    ...painting,
    depth: 0.34,
    chimneys: [],
    animate(ctx, time, isVisible) {
      const reach = Math.sin(time * 0.7) * 3;
      for (let x = 0; x < width; x += 13) if (isVisible(x)) ellipse(ctx, fade('#ffe3cb', 0.7), x + 6, surface(x) + reach + Math.sin(x * 0.09 + time) * 1.4, 9, 1.9);
    },
  };
}

function column(ctx: Context, x: number, y: number, height: number, width: number, broken: boolean): void {
  const top = y - height;
  shape(ctx, MARBLE, broken ? [[x, y], [x + 0.6, top + 6], [x + width * 0.3, top], [x + width * 0.55, top + 8], [x + width - 0.6, top + 2], [x + width, y]] : [[x, y], [x + 1, top], [x + width - 1, top], [x + width, y]]);
  shape(ctx, MARBLE_SHADE, [[x + width * 0.68, y], [x + width * 0.68, top + 7], [x + width - 0.6, top + 3], [x + width, y]]);
  for (const t of [0.2, 0.42, 0.64]) stroke(ctx, fade('#9a7680', 0.6), 0.9, [[x + width * t, y - 3], [x + width * t, top + 9]]);
  box(ctx, MARBLE, x - 3, y - 4, width + 6, 5);
  if (broken) return;
  shape(ctx, MARBLE, [[x, top + 2], [x - 4, top - 4], [x + width + 4, top - 4], [x + width, top + 2]]);
  box(ctx, MARBLE_SHADE, x - 5, top - 7, width + 10, 3.4);
}

function oliveTree(ctx: Context, random: () => number, x: number, y: number, size: number): void {
  ctx.strokeStyle = WOOD_DARK;
  for (const [lean, w] of [[-0.2, 0.09], [0.16, 0.07]] as const) {
    ctx.lineWidth = size * w;
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.bezierCurveTo(x - size * 0.1, y - size * 0.2, x + size * 0.08, y - size * 0.3, x + size * lean, y - size * 0.58);
    ctx.stroke();
  }
  for (let i = 0; i < 54; i++) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random());
    ellipse(ctx, ['#5c6650', OLIVE, '#98a077'][i % 3]!, x + Math.cos(angle) * reach * size * 0.42, y - size * 0.72 + Math.sin(angle) * reach * size * 0.24, size * 0.09, size * 0.045, angle);
  }
}

/** Temple en ruine et oliviers. */
function createRuins(scale: number): Layer {
  const width = 1360;
  const surface = relief(width, BASE - 12, [[2, 4, 0.6], [5, 2, 0]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(60);
    for (const [x, size] of [[80, 92], [560, 84], [620, 98], [1130, 90], [1290, 80]] as const) oliveTree(ctx, random, x, surface(x) + 4, size);
    for (let i = 0; i < 4; i++) column(ctx, 260 + i * 32, BASE - 5, 74, 13, false);
    shape(ctx, MARBLE, [[250, BASE - 86], [382, BASE - 86], [382, BASE - 95], [250, BASE - 95]]);
    shape(ctx, MARBLE_SHADE, [[250, BASE - 88], [382, BASE - 88], [382, BASE - 86], [250, BASE - 86]]);
    shape(ctx, MARBLE, [[248, BASE - 96], [310, BASE - 117], [330, BASE - 110], [334, BASE - 96]]);
    column(ctx, 412, BASE - 4, 42, 13, true);
    for (const [x, h] of [[820, 60], [858, 34], [896, 74]] as const) column(ctx, x, BASE - 4, h, 14, true);
    hill(ctx, vertical(ctx, BASE - 18, BASE, '#d3a07c', SAND), width, surface);
    brush(ctx, random, 90, [fade(SAND_LIGHT, 0.5), fade('#94604f', 0.35)], 0, BASE - 16, width - 34, 16, 0);
    // Tambours de colonne renversés
    for (const x of [470, 960, 992]) {
      ellipse(ctx, MARBLE, x, BASE - 9, 12, 10);
      ellipse(ctx, MARBLE_SHADE, x - 3, BASE - 9, 6, 9);
    }
    for (let i = 0; i < 40; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, i % 2 ? OLIVE : '#98a077', x, surface(x) + 2, 7);
    }
  });
  return { ...painting, depth: 0.58, chimneys: [] };
}

function amphora(ctx: Context, x: number, size: number, tilt: number): void {
  ctx.save();
  ctx.translate(x, BASE);
  ctx.rotate(tilt);
  ctx.scale(size, size);
  shape(ctx, '#b8613c', [[-2.4, 0], [-8, -15], [-8.4, -22], [-3, -29], [-3, -35], [3, -35], [3, -29], [8.4, -22], [8, -15], [2.4, 0]]);
  shape(ctx, INK, [[-8.4, -22], [8.4, -22], [8, -15], [-8, -15]]);
  for (let i = 0; i < 5; i++) box(ctx, '#e3935f', -7 + i * 3, -20.4 + (i % 2) * 2, 2, 2);
  box(ctx, '#b8613c', -4.4, -37, 8.8, 2.6);
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#b8613c';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(side * 3, -33.6);
    ctx.quadraticCurveTo(side * 11, -33, side * 7.4, -24);
    ctx.stroke();
  }
  ctx.restore();
}

function helmet(ctx: Context, x: number): void {
  shape(ctx, RED, [[x - 13, BASE - 13], [x - 12, BASE - 26], [x - 2, BASE - 33], [x + 10, BASE - 30], [x + 17, BASE - 18], [x + 9, BASE - 22], [x, BASE - 25], [x - 8, BASE - 21]]);
  shape(ctx, BRONZE, [[x - 10, BASE], [x - 11, BASE - 15], [x - 5, BASE - 23], [x + 5, BASE - 23], [x + 11, BASE - 14], [x + 10, BASE - 2], [x + 3, BASE]]);
  shape(ctx, BRONZE_LIGHT, [[x - 9, BASE - 15], [x - 4, BASE - 22], [x + 1, BASE - 22], [x - 4, BASE - 14]]);
  shape(ctx, INK, [[x - 9, BASE - 12], [x - 2, BASE - 12.6], [x - 1, BASE - 9], [x - 4, BASE - 8], [x - 4, BASE], [x - 7, BASE], [x - 7, BASE - 8]]);
}

/** Feu de camp sur la plage. */
const FIRE_X = 780;
function drawFire(ctx: Context, time: number): void {
  disc(ctx, fade('#ff9a5a', 0.16), FIRE_X, BASE - 12, 40 + Math.sin(time * 9) * 2);
  for (const [color, size] of [[RED, 1], ['#ff7a4a', 0.7], ['#ffd0a0', 0.4]] as const) {
    const sway = Math.sin(time * 8 + size * 5) * 3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(FIRE_X - 10 * size, BASE - 4);
    ctx.quadraticCurveTo(FIRE_X - 11 * size, BASE - 18 * size, FIRE_X + sway, BASE - 4 - (30 + Math.sin(time * 11) * 4) * size);
    ctx.quadraticCurveTo(FIRE_X + 12 * size, BASE - 17 * size, FIRE_X + 10 * size, BASE - 4);
    ctx.fill();
  }
  stroke(ctx, WOOD_DARK, 4, [[FIRE_X - 13, BASE - 1], [FIRE_X + 12, BASE - 6]]);
  stroke(ctx, WOOD, 4, [[FIRE_X + 13, BASE - 1], [FIRE_X - 12, BASE - 6]]);
}

function createCamp(scale: number): Layer {
  const width = 1460;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(72);
    signpost(ctx, 130, ['L’Odyssée', 'Ithaque : 10 ans'], { board: '#b98a66', shade: WOOD_DARK, ink: INK });
    amphora(ctx, 270, 1, 0);
    amphora(ctx, 292, 0.86, 0.1);
    helmet(ctx, 390);
    column(ctx, 480, BASE + 1, 48, 15, true);
    // Lyre posée contre la colonne
    ctx.strokeStyle = BRONZE_LIGHT;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(506, BASE - 30);
    ctx.bezierCurveTo(500, BASE - 14, 506, BASE - 1, 514, BASE - 1);
    ctx.bezierCurveTo(522, BASE - 1, 528, BASE - 14, 522, BASE - 30);
    ctx.stroke();
    stroke(ctx, BRONZE, 2.4, [[504, BASE - 25], [524, BASE - 25]]);
    for (const dx of [-3, 0, 3]) stroke(ctx, MARBLE, 0.7, [[514 + dx, BASE - 25], [514 + dx, BASE - 4]]);
    // Tente d'Ulysse
    shape(ctx, '#ecd2ae', [[606, BASE + 1], [646, BASE - 66], [690, BASE + 1]]);
    shape(ctx, '#c9a58c', [[646, BASE - 66], [690, BASE + 1], [662, BASE + 1]]);
    shape(ctx, INK, [[634, BASE + 1], [646, BASE - 40], [656, BASE + 1]]);
    stroke(ctx, WOOD_DARK, 2, [[646, BASE - 62], [646, BASE - 80]]);
    shape(ctx, RED, [[647, BASE - 80], [668, BASE - 75], [647, BASE - 69]]);
    box(ctx, RED_DARK, 611, BASE - 6, 74, 3);
    amphora(ctx, 900, 0.9, -0.08);
    helmet(ctx, 990);
    for (const x of [1080, 1102]) {
      disc(ctx, BRONZE, x, BASE - 14, 15);
      disc(ctx, x > 1090 ? '#2f5f7a' : RED_DARK, x, BASE - 14, 11.6);
      shape(ctx, BRONZE_LIGHT, [[x - 7, BASE - 7], [x, BASE - 23], [x + 7, BASE - 7], [x + 3.6, BASE - 7], [x, BASE - 15], [x - 3.6, BASE - 7]]);
    }
    column(ctx, 1210, BASE + 1, 34, 15, true);
    amphora(ctx, 1320, 1, 0.05);
    amphora(ctx, 1344, 1.1, 0);
    for (let i = 0; i < 40; i++) tuft(ctx, random, i % 2 ? OLIVE : '#98a077', 10 + random() * (width - 20), BASE + 1, 4 + random() * 6);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(FIRE_X)) drawFire(ctx, time);
    },
  };
}

/** Sable, frise grecque et trésors enfouis. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(84);
    box(ctx, vertical(ctx, 0, depth, SAND, '#a06a5c', '#5f3f50', '#33243a'), 0, 0, width, depth);
    brush(ctx, random, 260, [fade(SAND_LIGHT, 0.25), fade('#7a4a50', 0.35)], 0, 8, width - 34, depth, 0.04);
    // Frise à méandres
    box(ctx, MARBLE_SHADE, 0, 21, width, 17);
    box(ctx, MARBLE, 0, 21, width, 2);
    for (let x = 0; x < width; x += 20) stroke(ctx, '#7a3b45', 1.9, [[x + 1, 35], [x + 1, 26], [x + 15, 26], [x + 15, 32], [x + 7, 32], [x + 7, 29.4]]);
    stroke(ctx, '#7a3b45', 1.4, [[0, 35.6], [width, 35.6]]);
    for (let i = 0; i < 12; i++) {
      const x = 20 + i * 78 + random() * 24;
      shape(ctx, fade('#5f3f50', 0.9), [[x, 21], [x + 3, 28], [x - 1, 32], [x + 4, 38], [x + 7, 38], [x + 3, 31], [x + 6, 27], [x + 4, 21]]);
    }
    for (const x of [140, 470, 780]) {
      ctx.save();
      ctx.translate(x, 60);
      ctx.rotate(x);
      ellipse(ctx, '#b8613c', 0, 0, 7, 11);
      box(ctx, INK, -7, -2.6, 14, 5);
      box(ctx, '#b8613c', -3, -17, 6, 8);
      ctx.restore();
    }
    shape(ctx, SAND_LIGHT, [[0, 0], [width, 0], ...crust(random, width, 5, 8)]);
    shape(ctx, '#f7d9b2', [[0, 0], [width, 0], ...crust(random, width, 1.6, 2.6)]);
  });
}

function createForeground(scale: number): Layer {
  const width = 1480;
  const height = 96;
  const shade = '#1f1629';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(99);
    const surface = relief(width, height - 18, [[2, 8, 0], [5, 5, 1]]);
    for (const [x, size] of [[170, 40], [700, 46], [1190, 38]] as const) {
      // Rames et lances plantées
      for (let i = 0; i < 3; i++) {
        const px = x + i * 13;
        const y = surface(px) + 6;
        stroke(ctx, shade, 2.4, [[px, y], [px + 8 - i * 7, y - size]]);
        ellipse(ctx, shade, px + 8.6 - i * 7.4, y - size - 5, 3.6, 8, (8 - i * 7) / size);
      }
    }
    for (const x of [430, 940, 1390]) {
      const y = surface(x) + 6;
      for (let i = 0; i < 18; i++) {
        const angle = -Math.PI * (0.12 + random() * 0.76);
        const reach = 18 + random() * 22;
        const ex = x + Math.cos(angle) * reach;
        const ey = y + Math.sin(angle) * reach;
        stroke(ctx, shade, 1.5, [[x, y], [ex, ey]]);
        for (let leaf = 0; leaf < 4; leaf++) ellipse(ctx, leaf % 3 ? shade : '#352a3e', x + (ex - x) * (0.4 + leaf * 0.2), y + (ey - y) * (0.4 + leaf * 0.2), 5, 1.7, angle + (leaf % 2 ? 0.7 : -0.7));
      }
    }
    const ridge: Point[] = [];
    for (let x = 0; x < width; x += 14) ridge.push([x, surface(x) + (hash(x) - 0.5) * 5 * (x ? 1 : 0)]);
    shape(ctx, shade, [[0, height], ...ridge, [width, surface(width)], [width, height]]);
    for (let i = 0; i < 60; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, shade, x, surface(x) + 2, 7 + random() * 8);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un linteau de marbre ; haute, une passerelle de siège. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      const posts = [8, width / 2, width - 8];
      for (const x of posts) {
        box(ctx, WOOD_DARK, x - 3, 6, 6, height);
        box(ctx, WOOD_LIGHT, x - 2.2, 6, 1.8, height);
      }
      for (let i = 1; i < posts.length; i++) {
        stroke(ctx, WOOD_DARK, 2.6, [[posts[i - 1]!, height - 8], [posts[i]!, 14]]);
        const x = (posts[i - 1]! + posts[i]!) / 2;
        disc(ctx, BRONZE, x, 24, 11);
        disc(ctx, i % 2 ? RED_DARK : '#2f5f7a', x, 24, 8.4);
        disc(ctx, BRONZE_LIGHT, x, 24, 2.6);
      }
      box(ctx, WOOD, 0, 0, width, 9);
      box(ctx, WOOD_LIGHT, 0, 0, width, 2.4);
      for (let x = 6; x < width; x += 12) disc(ctx, BRONZE_LIGHT, x, 5.6, 1.1);
      return;
    }
    for (const x of [6, width - 22]) {
      box(ctx, MARBLE, x, 10, 16, height - 10);
      box(ctx, MARBLE_SHADE, x + 11, 10, 5, height - 10);
      for (const dx of [3, 6.4, 9.6]) stroke(ctx, fade('#9a7680', 0.6), 0.9, [[x + dx, 14], [x + dx, height - 5]]);
      box(ctx, MARBLE, x - 3, height - 4, 22, 4);
    }
    box(ctx, MARBLE, 0, 0, width, 11);
    box(ctx, MARBLE_SHADE, 0, 9, width, 2.6);
    for (let x = 4; x < width - 10; x += 13) stroke(ctx, '#7a3b45', 1.1, [[x, 8], [x, 3.4], [x + 9, 3.4], [x + 9, 6.6], [x + 4, 6.6]]);
    box(ctx, '#fff0df', 0, -0.8, width, 2.4);
  });
}

/** L'Odyssée : une mer couleur de vin et le cheval de Troie rejeté sur la grève. */
export function createOdyssey(scale: number): Decor {
  const horse = createTrojanHorse(scale);
  return {
    layers: [createIslands, createSea, createStrand, createRuins, createCamp].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [SAND_LIGHT, SAND, '#f7d9b2'],
    snowy: false,
    grass: ['#6f7a58', '#98a077'],
    birds: { body: '#f0ddcb', wing: '#b08f94', beak: '#c25a3c' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#3d3a66', '#8a4f78', '#df7f68', '#fbc48d'], { color: '#ffe0b8', radius: 17, x: 0.24, y: 0.5 }, { color: '#f7a98a', alpha: 0.26 }, 29),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: () => undefined,
    drawShoreLandmark: (ctx, x, groundY) => ctx.drawImage(horse.image, x - 200, groundY - 340, horse.width, horse.height),
    drawWeather: (ctx, view) => drawGulls(ctx, view, 7, '#3d2a48'),
  };
}
