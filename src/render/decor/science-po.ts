import { box, brush, disc, ellipse, fade, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, roundTree, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { bistroTable, parasol, skyPainting } from './props';

const HAZE = '#dcdde0';
const INK = '#1f2733';
const STONE = '#efe5d3';
const STONE_SHADE = '#d2c3ac';
const STONE_DARK = '#b3a48f';
const ZINC = '#7f90a3';
const ZINC_DARK = '#64748a';
const GLASS = '#5b6d80';
const OAK = '#8a5a3a';
const OAK_LIGHT = '#b07c50';
const OAK_DARK = '#583726';
const GREEN = '#1f4a3d';
const GREEN_LIGHT = '#33695a';
const BRASS = '#c9935a';
const LEAVES = ['#b5532f', '#cf7440', '#96452c'] as const;
const BINDINGS = ['#7c2531', GREEN, '#27405f', '#a3623c', '#e3d5bd', '#4d3150'] as const;

/** Rangée de livres serrés, posés sur `y`. */
function books(ctx: Context, random: () => number, x: number, y: number, width: number, height: number): void {
  for (let bx = x; bx < x + width - 2; ) {
    const w = Math.min(2.2 + random() * 2.4, x + width - bx);
    const h = height * (0.72 + random() * 0.28);
    box(ctx, BINDINGS[Math.floor(random() * BINDINGS.length)]!, bx, y - h, w - 0.4, h);
    box(ctx, fade(BRASS, 0.8), bx, y - h * 0.78, w - 0.4, 0.8);
    bx += w;
  }
}

function bookPile(ctx: Context, x: number, y: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const w = 25 - hash(x + i) * 7;
    const left = x - w / 2 + (hash(x + i + 20) - 0.5) * 5;
    box(ctx, BINDINGS[(i + Math.floor(x)) % BINDINGS.length]!, left, y - (i + 1) * 5, w, 4.8);
    box(ctx, '#f7efe0', left + w - 2.4, y - (i + 1) * 5 + 1, 2.4, 2.8);
  }
}

/** Toits de zinc, tour Eiffel et clocher dans la brume du matin. */
function createSkyline(scale: number): Layer {
  const width = 1160;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(7);
    const color = '#a9b6c6';
    hill(ctx, '#bcc5d0', width, domes(width, BASE - 60, [[300, 260, 18], [840, 300, 24]]));
    // Tour Eiffel
    const tx = 250;
    const foot = BASE - 54;
    for (const side of [-1, 1]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(tx + side * 27, foot);
      ctx.quadraticCurveTo(tx + side * 8, foot - 48, tx + side * 1, foot - 134);
      ctx.lineTo(tx, foot - 134);
      ctx.quadraticCurveTo(tx + side * 1, foot - 62, tx + side * 15, foot);
      ctx.fill();
    }
    for (const [dy, half] of [[30, 16], [62, 9], [118, 3.4]] as const) box(ctx, color, tx - half, foot - dy, half * 2, 4);
    for (let i = 0; i < 9; i++) stroke(ctx, color, 0.8, [[tx - 5 + i * 0.4, foot - 66 - i * 6], [tx + 5 - i * 0.4, foot - 72 - i * 6]]);
    stroke(ctx, color, 1.2, [[tx, foot - 134], [tx, foot - 144]]);
    // Clocher de Saint-Germain
    box(ctx, color, 748, BASE - 130, 25, 80);
    shape(ctx, '#97a6b9', [[745, BASE - 129], [760.5, BASE - 168], [776, BASE - 129]]);
    for (const x of [752, 762]) box(ctx, '#8c9cb0', x, BASE - 122, 6, 14);
    for (let x = 0; x < width; ) {
      const w = Math.min(34 + random() * 34, width - x);
      const h = 54 + random() * 20;
      box(ctx, '#c5c6c6', x, BASE - h, w, h);
      shape(ctx, '#97a6b9', [[x, BASE - h], [x + 4, BASE - h - 11], [x + w - 4, BASE - h - 11], [x + w, BASE - h]]);
      for (let i = 0; i < 4; i++) box(ctx, '#b58d7e', x + w * 0.3 + i * 3.6, BASE - h - 17, 2.4, 7);
      x += w;
    }
    mist(ctx, width, BASE - 130, BASE - 30, 0.7, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Immeuble haussmannien. */
function haussmann(ctx: Context, x: number, width: number, height: number): void {
  const y = BASE - 8;
  const top = y - height;
  shape(ctx, ZINC, [[x, top], [x + 5, top - 21], [x + width - 5, top - 21], [x + width, top]]);
  box(ctx, ZINC_DARK, x + 5, top - 22.4, width - 10, 2);
  box(ctx, STONE_DARK, x + width * 0.66, top - 33, 17, 12);
  for (let i = 0; i < 4; i++) box(ctx, '#b06a50', x + width * 0.66 + 1 + i * 4, top - 38, 2.6, 6);
  box(ctx, STONE, x, top, width, height + 10);
  box(ctx, STONE_SHADE, x - 1, top - 1, width + 2, 3);
  const bays = Math.round(width / 18);
  const story = (height - 26) / 3;
  for (let bay = 0; bay < bays; bay++) {
    const cx = x + (width * (bay + 0.5)) / bays;
    shape(ctx, STONE, [[cx - 5, top], [cx - 5, top - 12], [cx, top - 16], [cx + 5, top - 12], [cx + 5, top]]);
    box(ctx, GLASS, cx - 2.8, top - 11, 5.6, 11);
    for (let floor = 0; floor < 3; floor++) {
      const wy = top + 6 + floor * story;
      box(ctx, STONE_SHADE, cx - 4.8, wy - 1.6, 9.6, story - 4);
      box(ctx, GLASS, cx - 3.4, wy, 6.8, story - 6);
      shape(ctx, fade('#dbe6ee', 0.55), [[cx - 3.4, wy + story * 0.45], [cx + 3.4, wy], [cx + 3.4, wy + story * 0.25], [cx - 3.4, wy + story * 0.7]]);
      box(ctx, STONE, cx - 0.5, wy, 1, story - 6);
    }
  }
  for (const floor of [1, 3]) {
    const by = top + floor * story + 1;
    box(ctx, INK, x + 2, by - 6, width - 4, 0.9);
    for (let bx = x + 3; bx < x + width - 2; bx += 3) box(ctx, INK, bx, by - 6, 0.8, 6);
    box(ctx, STONE_SHADE, x + 1, by, width - 2, 2);
  }
  for (let bay = 0; bay < bays; bay++) {
    const left = x + (width * bay) / bays + 2;
    box(ctx, bay % 3 ? GREEN : '#6d2733', left, y - 17, width / bays - 4, 19);
    box(ctx, '#9db0ba', left + 1.6, y - 14, width / bays - 7.2, 11);
  }
}

/** Le palais : fronton, colonnes, drapeaux et marches. */
function palace(ctx: Context, x: number): void {
  const width = 300;
  const middle = x + width / 2;
  const y = BASE - 8;
  const top = y - 92;
  shape(ctx, ZINC, [[x, top], [x + 8, top - 20], [x + width - 8, top - 20], [x + width, top]]);
  box(ctx, STONE, x, top, width, 104);
  for (let i = 1; i < 12; i++) box(ctx, fade(STONE_SHADE, 0.5), x, top + i * 8, width, 0.7);
  for (const side of [x + 20, x + 52, x + 228, x + 260]) {
    for (const [wy, wh] of [[top + 10, 28], [top + 50, 32]] as const) {
      box(ctx, STONE_SHADE, side - 3, wy - 3, 26, wh + 5);
      box(ctx, GLASS, side, wy, 20, wh);
      // Rayonnages derrière la vitre
      for (let shelf = 0; shelf < 3; shelf++) for (let i = 0; i < 6; i++) box(ctx, BINDINGS[(i + shelf * 2) % BINDINGS.length]!, side + 1.4 + i * 3, wy + 3 + (shelf * wh) / 3, 2.3, wh / 3 - 4);
      box(ctx, STONE, side + 9.3, wy, 1.4, wh);
    }
  }
  // Portique
  box(ctx, STONE_SHADE, middle - 62, top + 14, 124, 82);
  box(ctx, GREEN, middle - 13, y - 52, 26, 54);
  for (const dx of [-11, 1.5]) for (const dy of [-49, -26]) box(ctx, GREEN_LIGHT, middle + dx, y + dy, 9.5, 20);
  for (const dx of [-3, 3]) disc(ctx, BRASS, middle + dx, y - 24, 1.3);
  for (const dx of [-54, -30, 30, 54]) {
    box(ctx, STONE, middle + dx - 5, top + 18, 10, 78);
    box(ctx, STONE_DARK, middle + dx + 2, top + 18, 3, 78);
    box(ctx, STONE, middle + dx - 7, top + 14, 14, 5);
  }
  box(ctx, STONE, middle - 68, top - 5, 136, 20);
  box(ctx, STONE_DARK, middle - 68, top + 14, 136, 1.6);
  shape(ctx, STONE_DARK, [[middle - 74, top - 5], [middle, top - 37], [middle + 74, top - 5]]);
  shape(ctx, STONE, [[middle - 64, top - 7], [middle, top - 33], [middle + 64, top - 7]]);
  // Livre ouvert au fronton
  shape(ctx, STONE_DARK, [[middle, top - 11], [middle - 15, top - 14], [middle - 15, top - 23], [middle, top - 20], [middle + 15, top - 23], [middle + 15, top - 14]]);
  stroke(ctx, STONE, 1, [[middle, top - 20], [middle, top - 11]]);
  ctx.fillStyle = '#7c2531';
  ctx.textAlign = 'center';
  ctx.font = '20px "Pirata One", serif';
  ctx.fillText('Science po', middle, top + 10.6);
  for (let i = 0; i < 3; i++) box(ctx, i % 2 ? STONE_SHADE : STONE, middle - 70 - i * 6, y - 5 + i * 3, 140 + i * 12, 3.2);
  for (const dx of [-96, 96]) {
    stroke(ctx, OAK_DARK, 1.6, [[middle + dx, top + 50], [middle + dx + 6, top - 8]]);
    shape(ctx, RED, [[middle + dx + 6, top - 6], [middle + dx + 26, top + 1], [middle + dx + 21, top + 11], [middle + dx + 25, top + 21], [middle + dx + 3.4, top + 18]]);
    shape(ctx, RED_DARK, [[middle + dx + 14, top - 3], [middle + dx + 19, top - 1.4], [middle + dx + 16, top + 19.6], [middle + dx + 11, top + 19]]);
  }
}

function createStreet(scale: number): Layer {
  const width = 1280;
  const painting = paint(width, BASE, scale, (ctx) => {
    haussmann(ctx, 0, 126, 90);
    haussmann(ctx, 126, 108, 98);
    palace(ctx, 262);
    haussmann(ctx, 590, 126, 96);
    haussmann(ctx, 716, 144, 88);
    haussmann(ctx, 860, 108, 99);
    haussmann(ctx, 996, 126, 92);
    haussmann(ctx, 1122, 158, 97);
    mist(ctx, width, BASE - 70, BASE, 0.25, HAZE);
  });
  return { ...painting, depth: 0.32, chimneys: [] };
}

/** Boîte verte de bouquiniste. */
function bookstall(ctx: Context, random: () => number, x: number, y: number): void {
  for (const dx of [6, 60]) box(ctx, INK, x + dx, y - 18, 3, 20);
  shape(ctx, GREEN_LIGHT, [[x - 1, y - 36], [x + 5, y - 54], [x + 65, y - 54], [x + 71, y - 36]]);
  box(ctx, INK, x + 2, y - 38, 66, 12);
  books(ctx, random, x + 3, y - 26, 64, 11);
  box(ctx, GREEN, x, y - 27, 70, 12);
  for (const dx of [10, 28, 46]) box(ctx, ['#f3ead8', '#e6b7a2', '#c8d6dc'][Math.floor(dx / 18)]!, x + dx, y - 25, 10, 8);
}

/** Buste d'un penseur, coiffé du mortier des diplômés. */
function bust(ctx: Context, x: number, y: number): void {
  box(ctx, STONE_SHADE, x - 13, y - 5, 26, 7);
  box(ctx, STONE, x - 10, y - 38, 20, 34);
  box(ctx, STONE_DARK, x + 5, y - 38, 5, 34);
  box(ctx, STONE_SHADE, x - 12, y - 41, 24, 4);
  shape(ctx, '#f7f2e8', [[x - 11, y - 41], [x - 8, y - 50], [x - 3, y - 53], [x + 4, y - 53], [x + 9, y - 50], [x + 11, y - 41]]);
  ellipse(ctx, '#f7f2e8', x, y - 60, 6, 7.4);
  shape(ctx, STONE_SHADE, [[x - 5, y - 58], [x, y - 55], [x + 5, y - 58], [x + 3, y - 47], [x - 3, y - 47]]);
  for (const dx of [-2.4, 2.4]) disc(ctx, STONE_DARK, x + dx, y - 61, 0.9);
  box(ctx, INK, x - 6, y - 67.6, 12, 4);
  shape(ctx, INK, [[x - 12, y - 68], [x, y - 72], [x + 12, y - 68], [x, y - 64]]);
  stroke(ctx, RED, 1.1, [[x, y - 68], [x + 10, y - 67], [x + 10.6, y - 59]]);
}

/** Jardin : marronniers roux, bustes et bouquinistes. */
function createGarden(scale: number): Layer {
  const width = 1360;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(27);
    box(ctx, vertical(ctx, BASE - 11, BASE, '#d9cdb8', '#c2b398'), 0, BASE - 11, width, 11);
    for (const x of [70, 470, 850, 1230]) roundTree(ctx, random, x, BASE - 4, 92, LEAVES[2], LEAVES[1], '#4d3a35');
    for (const x of [190, 640, 1080]) bust(ctx, x, BASE - 4);
    bookstall(ctx, random, 260, BASE - 3);
    bookstall(ctx, random, 336, BASE - 3);
    bookstall(ctx, random, 930, BASE - 3);
    // Haies taillées au cordeau
    for (const x of [540, 700, 1130]) {
      box(ctx, GREEN, x, BASE - 18, 62, 18);
      box(ctx, GREEN_LIGHT, x, BASE - 18, 62, 4);
    }
    brush(ctx, random, 90, [fade(LEAVES[0], 0.7), fade(LEAVES[1], 0.7)], 0, BASE - 9, width - 34, 9, 0);
  });
  return { ...painting, depth: 0.58, chimneys: [] };
}

interface Student { x: number; coat: string; shade: string; scarf: string; hair: string; skin: string; long: boolean; glasses: boolean; prop: 'coffee' | 'book' }
const STUDENTS: readonly Student[] = [
  { x: 430, coat: '#c39a6b', shade: '#a27c50', scarf: '#7c2531', hair: '#5a3524', skin: '#edc4a4', long: true, glasses: true, prop: 'coffee' },
  { x: 462, coat: '#27405f', shade: '#1b2e46', scarf: '#e3d5bd', hair: INK, skin: '#8a5a3f', long: false, glasses: true, prop: 'book' },
  { x: 1010, coat: '#7c2531', shade: '#5c1a25', scarf: '#27405f', hair: '#c58b4f', skin: '#f0cbb0', long: false, glasses: false, prop: 'coffee' },
  { x: 1044, coat: '#e3d5bd', shade: '#c4b395', scarf: GREEN, hair: '#33241f', skin: '#cf9a74', long: true, glasses: false, prop: 'book' },
];

/** Étudiants en manteau long, en plein débat. */
function drawStudent(ctx: Context, student: Student, facing: number, time: number): void {
  const { coat, shade, scarf, hair, skin, long, glasses, prop } = student;
  const talk = Math.sin(time * 2.2 + student.x);
  ctx.save();
  ctx.translate(student.x, BASE);
  ctx.scale(facing, 1);
  for (const dx of [-3, 3]) {
    stroke(ctx, INK, 3, [[dx, -14], [dx, -2]]);
    stroke(ctx, OAK_DARK, 2.6, [[dx, -1.3], [dx + 3, -1.3]]);
  }
  if (long) shape(ctx, hair, [[-5, -45], [1, -46], [0, -31], [-7, -30]]);
  shape(ctx, coat, [[-6, -35], [5, -35], [8, -10], [-8, -10]]);
  shape(ctx, shade, [[-6, -35], [-2, -35], [-2, -10], [-8, -10]]);
  disc(ctx, skin, 0.6, -41.6, 4.8);
  shape(ctx, hair, [[-4.6, -40], [-5, -45], [-1, -47.6], [4, -46.6], [5.4, -44], [0, -43.4], [-2, -39]]);
  disc(ctx, INK, 3, -41.8, 0.7);
  if (glasses) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(3, -41.8, 1.8, 0, Math.PI * 2);
    ctx.stroke();
    stroke(ctx, INK, 0.7, [[1.2, -42], [-3, -42.4]]);
  }
  box(ctx, scarf, -5, -37.6, 10, 4);
  box(ctx, scarf, 1.4, -36, 3.4, 12);
  // Sac en toile à l'épaule
  stroke(ctx, '#f3ead8', 1, [[-4, -34], [-7, -20]]);
  box(ctx, '#f3ead8', -13, -21, 9, 10);
  const hand: Point = [11, -27 + talk * 2.4];
  stroke(ctx, coat, 3.6, [[1, -32], [5, -24], hand]);
  disc(ctx, skin, hand[0], hand[1], 1.6);
  if (prop === 'coffee') {
    shape(ctx, '#ffffff', [[hand[0], hand[1] - 5], [hand[0] + 4.6, hand[1] - 5], [hand[0] + 4, hand[1] + 1.4], [hand[0] + 0.6, hand[1] + 1.4]]);
    box(ctx, OAK, hand[0] - 0.2, hand[1] - 3.6, 5, 2.4);
  } else {
    shape(ctx, scarf, [[hand[0] - 1, hand[1] - 1], [hand[0] + 5, hand[1] - 8], [hand[0] + 8, hand[1] - 6], [hand[0] + 2, hand[1] + 1.4]]);
  }
  ctx.restore();
}

/** Renard à écharpe, plongé dans son livre au sommet d'une pile. */
const FOX_X = 1290;
function drawFox(ctx: Context, time: number): void {
  const fur = '#c9602f';
  const y = BASE - 25;
  const wag = Math.sin(time * 1.6) * 3;
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(FOX_X + 7, y - 3);
  ctx.quadraticCurveTo(FOX_X + 21, y, FOX_X + 20, y - 15 + wag);
  ctx.stroke();
  disc(ctx, '#f7efe4', FOX_X + 20, y - 16 + wag, 3);
  shape(ctx, fur, [[FOX_X - 7, y], [FOX_X - 6, y - 16], [FOX_X + 3, y - 18], [FOX_X + 10, y]]);
  shape(ctx, '#f7efe4', [[FOX_X - 7, y], [FOX_X - 6, y - 14], [FOX_X - 2, y]]);
  shape(ctx, fur, [[FOX_X - 7, y - 31], [FOX_X - 5, y - 24], [FOX_X + 6, y - 18], [FOX_X + 7, y - 26], [FOX_X + 6, y - 34], [FOX_X + 1, y - 28]]);
  shape(ctx, fur, [[FOX_X - 6, y - 27], [FOX_X + 5, y - 27], [FOX_X + 3, y - 17], [FOX_X - 14, y - 19]]);
  shape(ctx, '#f7efe4', [[FOX_X - 14, y - 19], [FOX_X - 4, y - 21], [FOX_X + 2, y - 17]]);
  disc(ctx, INK, FOX_X - 14, y - 19.4, 1.2);
  disc(ctx, INK, FOX_X - 4, y - 23.6, 0.8);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(FOX_X - 4, y - 23.6, 2.4, 0, Math.PI * 2);
  ctx.stroke();
  box(ctx, '#27405f', FOX_X - 6, y - 17.4, 12, 4);
  box(ctx, '#27405f', FOX_X + 2, y - 15, 3.6, 10);
  shape(ctx, '#7c2531', [[FOX_X - 20, y - 11], [FOX_X - 12, y - 4], [FOX_X - 5, y - 9], [FOX_X - 6, y - 10.4], [FOX_X - 12, y - 6], [FOX_X - 19, y - 12.4]]);
}

function blackboard(ctx: Context, x: number): void {
  for (const dx of [-34, 34]) stroke(ctx, OAK_DARK, 3, [[x + dx, BASE - 60], [x + dx + Math.sign(dx) * 5, BASE]]);
  box(ctx, OAK, x - 50, BASE - 86, 100, 62);
  box(ctx, '#26463c', x - 46, BASE - 82, 92, 54);
  ctx.fillStyle = '#f3efe2';
  ctx.font = '13px "Pirata One", serif';
  ctx.textAlign = 'left';
  ['I. Oui', 'II. Mais non', 'III. Interdit !'].forEach((line, i) => ctx.fillText(line, x - 38, BASE - 66 + i * 16));
  stroke(ctx, RED, 1.4, [[x - 40, BASE - 36], [x + 28, BASE - 40]]);
}

/** Bibliothèque de plein air, terrasse et grand oral permanent. */
function createTerrace(scale: number): Layer {
  const width = 1480;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(61);
    signpost(ctx, 120, ['Science po', 'Problématique : 3 km'], { board: '#efe5d3', shade: OAK_DARK, ink: '#7c2531' });
    bookPile(ctx, 204, BASE, 5);
    blackboard(ctx, 316);
    for (const x of [570, 680]) {
      bistroTable(ctx, x, INK, '#f7f2e8', '#7c2531');
      box(ctx, '#ffffff', x - 7, BASE - 27, 5, 4);
      box(ctx, GREEN, x + 2, BASE - 25.4, 9, 2.4);
    }
    parasol(ctx, 625, 86, 50, GREEN, '#efe5d3', INK);
    // Rayonnage et son échelle
    box(ctx, OAK_DARK, 800, BASE - 104, 96, 106);
    for (let shelf = 0; shelf < 4; shelf++) {
      books(ctx, random, 805, BASE - 80 + shelf * 25, 86, 19);
      box(ctx, OAK_LIGHT, 803, BASE - 80 + shelf * 25, 90, 2.4);
    }
    box(ctx, OAK, 796, BASE - 109, 104, 6);
    for (const dx of [0, 14]) stroke(ctx, BRASS, 2.2, [[902 + dx, BASE], [878 + dx, BASE - 104]]);
    for (let i = 1; i < 9; i++) stroke(ctx, BRASS, 1.6, [[902 - i * 2.7, BASE - i * 11.6], [916 - i * 2.7, BASE - i * 11.6]]);
    // Fauteuil club et lampe de banquier
    shape(ctx, '#6d2733', [[1140, BASE - 4], [1138, BASE - 44], [1150, BASE - 49], [1158, BASE - 24], [1186, BASE - 24], [1188, BASE - 4]]);
    shape(ctx, '#8b3a45', [[1152, BASE - 6], [1152, BASE - 29], [1158, BASE - 32], [1188, BASE - 31], [1193, BASE - 27], [1191, BASE - 6]]);
    for (const x of [1145, 1184]) box(ctx, OAK_DARK, x, BASE - 5, 4, 5);
    box(ctx, OAK, 1204, BASE - 24, 26, 3);
    stroke(ctx, OAK_DARK, 2.4, [[1217, BASE - 22], [1217, BASE]]);
    stroke(ctx, BRASS, 1.8, [[1217, BASE - 24], [1217, BASE - 37]]);
    shape(ctx, GREEN_LIGHT, [[1206, BASE - 35], [1209, BASE - 42], [1225, BASE - 42], [1228, BASE - 35]]);
    bookPile(ctx, FOX_X, BASE, 5);
    for (let i = 0; i < 46; i++) ellipse(ctx, LEAVES[i % 3]!, 8 + random() * (width - 16), BASE - 0.6, 3, 1.2, random() - 0.5);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      STUDENTS.forEach((student, i) => {
        if (isVisible(student.x)) drawStudent(ctx, student, i % 2 ? -1 : 1, time);
      });
      if (isVisible(FOX_X)) drawFox(ctx, time);
    },
  };
}

/** Parquet en point de Hongrie, sous un tapis rouge un peu usé. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const tones = [OAK, OAK_LIGHT, '#9b6a45', '#7c4f33'];
    box(ctx, OAK, 0, 0, width, depth);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 10, width, depth - 10);
    ctx.clip();
    for (let column = 0; column < width / 24; column++) {
      const x = column * 24;
      const rise = column % 2 ? 14 : -14;
      for (let y = -12, row = 0; y < depth + 30; y += 9, row++) {
        const from = y - Math.min(0, rise);
        const plank: Point[] = [[x, from], [x + 24, from + rise], [x + 24, from + rise + 9], [x, from + 9]];
        shape(ctx, tones[Math.floor(hash(column * 17 + row) * tones.length)]!, plank);
        stroke(ctx, fade(OAK_DARK, 0.6), 0.7, [plank[0]!, plank[1]!]);
      }
      stroke(ctx, fade(OAK_DARK, 0.6), 0.7, [[x, 0], [x, depth]]);
    }
    ctx.restore();
    box(ctx, vertical(ctx, 10, depth, fade(OAK_DARK, 0), fade('#2a1a1c', 0.75)), 0, 10, width, depth - 10);
    box(ctx, '#7c2531', 0, 0, width, 10);
    box(ctx, '#a3333f', 0, 0, width, 2.6);
    box(ctx, BRASS, 0, 7.4, width, 1.2);
    for (let x = 0; x < width; x += 4) stroke(ctx, BRASS, 1, [[x + 1, 10], [x + 1, 13]]);
  });
}

/** Piles de livres, plumes et encriers au premier plan. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const shade = '#1b1a24';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(83);
    box(ctx, shade, 0, height - 10, width, 10);
    for (const x of [120, 390, 700, 980, 1290]) {
      const count = 3 + Math.floor(random() * 3);
      for (let i = 0; i < count; i++) {
        const w = 70 - i * 6 + random() * 12;
        const left = x - w / 2 + (random() - 0.5) * 12;
        const y = height - 10 - (i + 1) * 10;
        box(ctx, shade, left, y, w, 10.4);
        box(ctx, '#3a3744', left + 4, y + 2, w - 10, 1);
      }
      const top = height - 10 - count * 10;
      if (random() > 0.4) {
        box(ctx, shade, x - 8, top - 12, 16, 13);
        stroke(ctx, shade, 1.6, [[x, top - 10], [x + 16, top - 38]]);
        shape(ctx, shade, [[x + 4, top - 18], [x + 9, top - 36], [x + 19, top - 45], [x + 15, top - 28]]);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un rayonnage ; haute, une mezzanine de bibliothèque. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      for (const x of [2, width / 2 - 4, width - 10]) {
        box(ctx, OAK_DARK, x, 8, 8, height);
        box(ctx, OAK_LIGHT, x + 1, 8, 2, height);
      }
      for (let i = 0; i < 2; i++) {
        const left = 14 + (i * width) / 2;
        const right = width / 2 - 8 + (i * width) / 2;
        ctx.strokeStyle = OAK_DARK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(left, 34);
        ctx.quadraticCurveTo((left + right) / 2, 4, right, 34);
        ctx.stroke();
        box(ctx, OAK_DARK, left - 4, height - 34, right - left + 8, 34);
        books(ctx, random, left - 2, height - 3, right - left + 4, 26);
        box(ctx, OAK_LIGHT, left - 4, height - 34, right - left + 8, 2);
      }
      box(ctx, OAK, 0, 0, width, 11);
    } else {
      box(ctx, OAK_DARK, 2, 4, width - 4, height);
      books(ctx, random, 6, height - 3, width - 12, height - 16);
      for (let x = width / 3; x < width - 10; x += width / 3) box(ctx, OAK, x - 1.6, 4, 3.2, height);
      box(ctx, OAK, 2, height - 3, width - 4, 3);
      box(ctx, OAK, 0, 0, width, 9);
    }
    box(ctx, OAK_LIGHT, 0, -0.6, width, 2.8);
    for (let x = 8; x < width; x += 16) disc(ctx, BRASS, x, 5.8, 1);
  });
}

/** Feuilles de marronnier qui tombent, et une copie de temps en temps. */
function drawLeaves(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 60;
  for (let i = 0; i < 22; i++) {
    const fall = (hash(i) + time * (0.045 + hash(i + 5) * 0.04)) % 1;
    const drift = hash(i + 40) * span - camera * (0.5 + hash(i + 9) * 0.6) + Math.sin(time * 1.4 + i) * 14;
    const x = (((drift % span) + span) % span) - 30;
    const angle = time * (1 + hash(i + 3)) + i;
    if (i % 7 === 0) {
      ctx.save();
      ctx.translate(x, fall * height);
      ctx.rotate(Math.sin(angle) * 0.7);
      box(ctx, '#ffffff', -4, -5, 8, 10);
      for (let line = 0; line < 3; line++) box(ctx, line ? '#8fa0b3' : RED, -2.6, -3 + line * 2.4, 5.2, 0.8);
      ctx.restore();
    } else ellipse(ctx, LEAVES[i % 3]!, x, fall * height, 3.4, 1.5 + Math.sin(angle), angle);
  }
}

/** Science po : le Paris des bibliothèques, des manteaux longs et des plans en deux parties. */
export function createSciencePo(scale: number): Decor {
  return {
    layers: [createSkyline, createStreet, createGarden, createTerrace].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [LEAVES[1], '#d9c3a0', STONE],
    snowy: false,
    birds: { body: '#8d95a6', wing: '#64748a', beak: '#c9935a' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#6f94b8', '#a3bccf', '#dcdcd6', '#f3dfc4'], { color: '#fff4dc', radius: 14, x: 0.72, y: 0.4 }, { color: '#ffffff', alpha: 0.22 }, 13),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: () => undefined,
    drawWeather: drawLeaves,
  };
}
