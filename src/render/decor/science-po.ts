import { box, disc, ellipse, fade, halo, hash, mist, paint, RED, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#edc9a2';
const INK = '#1f2733';
const STONE = '#efe5d3';
const STONE_SHADE = '#d2c3ac';
const STONE_DARK = '#b3a48f';
const OAK = '#8a5a3a';
const OAK_LIGHT = '#b07c50';
const OAK_DARK = '#583726';
const GREEN = '#1f4a3d';
const GREEN_LIGHT = '#33695a';
const BRASS = '#c9935a';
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

const WALL = '#c99f78';
const WALL_DARK = '#a87a58';
const LAMP = '#ffc9a0';

/** Rayonnage mural : montants, tablettes et corniche. */
function bookcase(ctx: Context, random: () => number, x: number, y: number, width: number, height: number, shelves: number): void {
  box(ctx, OAK_DARK, x, y - height, width, height);
  const story = (height - 6) / shelves;
  for (let shelf = 1; shelf <= shelves; shelf++) {
    const floor = y - height + 4 + shelf * story;
    books(ctx, random, x + 3, floor - 1.6, width - 6, story - 4);
    box(ctx, OAK_LIGHT, x + 2, floor - 1.6, width - 4, 1.8);
  }
  for (const side of [x, x + width - 3]) box(ctx, OAK, side, y - height, 3, height);
  box(ctx, OAK, x - 2, y - height - 3, width + 4, 5);
  box(ctx, OAK_LIGHT, x - 2, y - height - 3, width + 4, 1.4);
}

/** Lampe de banquier, abat-jour vert et halo chaud. */
function deskLamp(ctx: Context, x: number, y: number): void {
  halo(ctx, LAMP, x, y - 8, 30, 0.65);
  box(ctx, BRASS, x - 5, y - 1.8, 10, 1.8);
  stroke(ctx, BRASS, 1.6, [[x, y - 2], [x, y - 13]]);
  shape(ctx, GREEN_LIGHT, [[x - 10, y - 11], [x - 7, y - 17.6], [x + 7, y - 17.6], [x + 10, y - 11]]);
  box(ctx, '#fff1dc', x - 8.6, y - 11, 17.2, 1.3);
}

/** Salle immense : murs miel et plafond à caissons. */
function createHall(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#8a5c43', '#c08f69', '#e3bd94'), 0, 0, width, height);
    const middle = width * 0.52;
    const ceiling = horizon * 0.3;
    // Caissons en fuite vers le fond
    for (let row = 0; row < 4; row++) {
      const near = ceiling * (1 - row / 4) ** 1.5;
      const far = ceiling * (1 - (row + 1) / 4) ** 1.5;
      const top = ceiling - near;
      const bottom = ceiling - far;
      const spread = (y: number) => 1.9 - (y / ceiling) * 1.1;
      for (let i = -9; i < 9; i++) {
        const at = (n: number, y: number): Point => [middle + n * 62 * spread(y), y];
        shape(ctx, (i + row) % 2 ? '#7a4d38' : '#6c4231', [at(i + 0.1, top + 2), at(i + 0.9, top + 2), at(i + 0.9, bottom - 1.5), at(i + 0.1, bottom - 1.5)]);
        const [cx] = at(i + 0.5, (top + bottom) / 2);
        disc(ctx, BRASS, cx, (top + bottom) / 2, 2.6 - row * 0.4);
      }
    }
    box(ctx, OAK_LIGHT, 0, ceiling, width, 3);
    box(ctx, OAK, 0, ceiling + 3, width, 4);
    for (let i = 0; i < 6; i++) halo(ctx, '#ffe6c4', (width * (i + 0.5)) / 6, horizon * 0.55, 110, 0.35);
  });
}

/** Tour Eiffel, vue par la fenêtre. */
function eiffel(ctx: Context, x: number, foot: number): void {
  const color = '#7f93a8';
  for (const side of [-1, 1]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + side * 20, foot);
    ctx.quadraticCurveTo(x + side * 6, foot - 36, x + side, foot - 98);
    ctx.lineTo(x, foot - 98);
    ctx.quadraticCurveTo(x + side, foot - 46, x + side * 11, foot);
    ctx.fill();
  }
  for (const [dy, half] of [[22, 12], [46, 7], [86, 2.6]] as const) box(ctx, color, x - half, foot - dy, half * 2, 3);
  stroke(ctx, color, 1, [[x, foot - 98], [x, foot - 106]]);
}

/** Verrière du fond, sous le nom de la maison. */
function createWindow(scale: number): Painting {
  return paint(230, BASE, scale, (ctx) => {
    const arch = (inset: number, bottom: number) => {
      ctx.beginPath();
      ctx.moveTo(25 + inset, bottom);
      ctx.lineTo(25 + inset, 118);
      ctx.arc(115, 118, 90 - inset, Math.PI, 0);
      ctx.lineTo(205 - inset, bottom);
      ctx.closePath();
    };
    halo(ctx, '#ffe6c4', 115, 130, 115, 0.8);
    ctx.fillStyle = OAK_DARK;
    arch(0, BASE);
    ctx.fill();
    ctx.save();
    arch(8, 218);
    ctx.clip();
    box(ctx, vertical(ctx, 34, 218, '#8fb4cc', '#cfdcd9', '#ffe3c0'), 30, 30, 170, 190);
    eiffel(ctx, 140, 208);
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 30;
      const h = 24 + hash(i + 4) * 13;
      box(ctx, '#d8cdbf', x, 218 - h, 29, h);
      shape(ctx, '#8d9cae', [[x, 218 - h], [x + 4, 210 - h], [x + 25, 210 - h], [x + 29, 218 - h]]);
    }
    for (const x of [67, 99, 131, 163]) box(ctx, OAK_DARK, x - 1.4, 26, 2.8, 194);
    for (const y of [86, 122, 160]) box(ctx, OAK_DARK, 30, y, 170, 2.4);
    ctx.restore();
    box(ctx, OAK, 18, 214, 194, 7);
    box(ctx, '#7c2531', 52, 222, 126, 25);
    box(ctx, BRASS, 54, 224, 122, 1.2);
    box(ctx, BRASS, 54, 243.6, 122, 1.2);
    ctx.fillStyle = '#f7e6cd';
    ctx.textAlign = 'center';
    ctx.font = '20px "Pirata One", serif';
    ctx.fillText('Science po', 115, 240);
  });
}

/** Mur du fond : deux étages de livres entre des pilastres. */
function createStacks(scale: number): Layer {
  const width = 1120;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(7);
    for (let i = 0; i < 8; i++) {
      const x = i * 140;
      box(ctx, WALL, x, 84, 140, BASE - 84);
      bookcase(ctx, random, x + 18, 166, 104, 70, 4);
      bookcase(ctx, random, x + 18, BASE, 104, 88, 4);
      box(ctx, WALL_DARK, x + 1, 84, 10, BASE - 84);
      box(ctx, '#e3bd94', x + 2, 84, 4, BASE - 84);
      box(ctx, '#e3bd94', x, 80, 14, 6);
    }
    box(ctx, OAK, 0, 170, width, 5);
    for (let x = 3; x < width; x += 7) box(ctx, OAK_DARK, x, 158, 1.4, 13);
    box(ctx, OAK, 0, 156, width, 2.4);
    mist(ctx, width, 60, BASE, 0.5, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

const LADDERS = [{ x: 130, reach: 90 }, { x: 750, reach: 90 }] as const;
const GALLERY = 112;

/** Lecteur en équilibre sur une échelle qui roule le long des rayons. */
function drawLadder(ctx: Context, { x, reach }: (typeof LADDERS)[number], time: number): void {
  const roll = Math.sin(time * 0.5 + x);
  ctx.save();
  ctx.translate(x + roll * reach, 0);
  for (const dx of [0, 14]) stroke(ctx, BRASS, 2.2, [[dx, BASE - 4], [dx, GALLERY + 14]]);
  for (let y = GALLERY + 24; y < BASE - 8; y += 12) stroke(ctx, BRASS, 1.6, [[0, y], [14, y]]);
  for (const dx of [0, 14]) disc(ctx, INK, dx, BASE - 3, 2.4);
  const lean = Math.cos(time * 0.5 + x) * -0.16;
  ctx.translate(7, 190);
  ctx.rotate(lean);
  stroke(ctx, INK, 3.2, [[-2, 0], [-2, -13]]);
  stroke(ctx, INK, 3.2, [[3, -1], [2, -13]]);
  shape(ctx, '#27405f', [[-6, -32], [6, -32], [6, -11], [-6, -11]]);
  stroke(ctx, '#27405f', 3.2, [[4, -30], [15, -35 + Math.sin(time * 3 + x) * 2]]);
  box(ctx, '#7c2531', 14, -42 + Math.sin(time * 3 + x) * 2, 4, 10);
  disc(ctx, '#edc4a4', 0, -37.6, 4.6);
  shape(ctx, '#5a3524', [[-5, -37], [-4, -42.4], [3, -43], [5, -39], [0, -39.6], [-2, -35]]);
  ctx.restore();
}

/** Galerie à balustrade, rayonnages hauts et échelles roulantes. */
function createGallery(scale: number): Layer {
  const width = 1240;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(27);
    for (let i = 0; i < 4; i++) {
      const x = i * 310;
      // Une travée sur deux reste ouverte, sur la verrière et les rayons du fond
      if (i % 2 === 0) {
        bookcase(ctx, random, x + 20, BASE, 118, BASE - GALLERY - 12, 6);
        bookcase(ctx, random, x + 144, BASE, 118, BASE - GALLERY - 12, 6);
        bookcase(ctx, random, x + 34, GALLERY - 2, 76, 56, 3);
        bookcase(ctx, random, x + 172, GALLERY - 2, 76, 56, 3);
      }
      // Colonne et applique
      box(ctx, STONE, x + 276, 26, 18, BASE - 26);
      box(ctx, STONE_DARK, x + 288, 26, 6, BASE - 26);
      for (const y of [22, BASE - 10]) box(ctx, STONE_SHADE, x + 271, y, 28, 10);
      halo(ctx, LAMP, x + 285, 170, 42, 0.7);
      disc(ctx, '#fff1dc', x + 285, 168, 5.4);
      box(ctx, BRASS, x + 281, 173, 8, 3);
    }
    for (const start of [-26, 594, 1214]) {
      box(ctx, OAK_DARK, start, GALLERY, 330, 9);
      box(ctx, OAK_LIGHT, start, GALLERY, 330, 2);
      for (let x = start + 5; x < start + 330; x += 10) {
        box(ctx, OAK, x - 1.4, GALLERY - 22, 2.8, 22);
        disc(ctx, OAK_LIGHT, x, GALLERY - 11, 2.2);
      }
      box(ctx, OAK, start, GALLERY - 25, 330, 4);
    }
    mist(ctx, width, BASE - 90, BASE, 0.25, HAZE);
  });
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const ladder of LADDERS) if (isVisible(ladder.x)) drawLadder(ctx, ladder, time);
    },
  };
}

const READERS = [
  { x: 130, coat: '#7c2531', hair: '#33241f', skin: '#cf9a74' }, { x: 206, coat: '#27405f', hair: '#c58b4f', skin: '#f0cbb0' },
  { x: 560, coat: GREEN, hair: '#5a3524', skin: '#edc4a4' }, { x: 636, coat: '#c39a6b', hair: INK, skin: '#8a5a3f' },
  { x: 1010, coat: '#4d3150', hair: '#96452c', skin: '#f0cbb0' }, { x: 1086, coat: '#e3d5bd', hair: INK, skin: '#a8714f' },
] as const;
const TABLES = [90, 520, 970] as const;
const TABLE_TOP = BASE - 34;

/** Étudiant penché sur son livre ; un sur trois s'endort. */
function drawReader(ctx: Context, { x, coat, hair, skin }: (typeof READERS)[number], index: number, time: number): void {
  const nod = index % 3 === 1 ? Math.max(0, Math.sin(time * 0.9 + x)) * 7 : Math.sin(time * 1.3 + x) * 0.8;
  shape(ctx, coat, [[x - 9, TABLE_TOP + 2], [x - 7, TABLE_TOP - 15], [x + 7, TABLE_TOP - 15], [x + 9, TABLE_TOP + 2]]);
  disc(ctx, skin, x, TABLE_TOP - 20 + nod, 5);
  shape(ctx, hair, [[x - 5.6, TABLE_TOP - 19 + nod], [x - 5, TABLE_TOP - 25 + nod], [x, TABLE_TOP - 27 + nod], [x + 5, TABLE_TOP - 25 + nod], [x + 5.6, TABLE_TOP - 19 + nod], [x + 3, TABLE_TOP - 22 + nod], [x - 3, TABLE_TOP - 22 + nod]]);
  // Page qui se tourne
  const turn = (time * 0.35 + index * 0.3) % 1;
  shape(ctx, '#f7efe0', [[x, TABLE_TOP - 1], [x - 10, TABLE_TOP - 4], [x - 10, TABLE_TOP - 7], [x, TABLE_TOP - 4], [x + 10, TABLE_TOP - 7], [x + 10, TABLE_TOP - 4]]);
  if (turn < 0.18) stroke(ctx, '#ffffff', 1.4, [[x, TABLE_TOP - 4], [x + Math.cos((turn / 0.18) * Math.PI) * 9, TABLE_TOP - 6 - Math.sin((turn / 0.18) * Math.PI) * 6]]);
}

/** Salle de lecture : longues tables, lampes vertes et bustes. */
function createReadingRoom(scale: number): Layer {
  const width = 1340;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(33);
    box(ctx, vertical(ctx, BASE - 9, BASE, '#9a6a48', '#7c4f33'), 0, BASE - 9, width, 9);
    for (const x of TABLES) {
      box(ctx, OAK, x, TABLE_TOP, 180, 5);
      box(ctx, OAK_LIGHT, x, TABLE_TOP, 180, 1.6);
      box(ctx, OAK_DARK, x + 5, TABLE_TOP + 5, 170, 5);
      for (const dx of [8, 86, 164]) box(ctx, OAK_DARK, x + dx, TABLE_TOP + 8, 7, 24);
      deskLamp(ctx, x + 78, TABLE_TOP);
      deskLamp(ctx, x + 158, TABLE_TOP);
      bookPile(ctx, x + 16, TABLE_TOP, 3);
    }
    for (const x of [360, 790, 1240]) bust(ctx, x, BASE - 4);
    bookcase(ctx, random, 400, BASE - 4, 76, 62, 3);
    bookcase(ctx, random, 830, BASE - 4, 76, 62, 3);
    // Mappemonde
    stroke(ctx, OAK_DARK, 3, [[1190, BASE - 4], [1190, BASE - 24]]);
    disc(ctx, '#6f94a8', 1190, BASE - 40, 16);
    for (const [dx, dy, rx, ry] of [[-6, -5, 6, 5], [5, 2, 5, 7], [-3, 8, 4, 3]] as const) ellipse(ctx, '#c9b27e', 1190 + dx, BASE - 40 + dy, rx, ry);
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1190, BASE - 40, 18.6, -0.9, Math.PI - 0.5);
    ctx.stroke();
  });
  return {
    ...painting,
    depth: 0.62,
    chimneys: [],
    animate(ctx, time, isVisible) {
      READERS.forEach((reader, i) => {
        if (isVisible(reader.x)) drawReader(ctx, reader, i, time);
      });
    },
  };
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

/** Allée centrale : rayonnages, tableau, fauteuil et grand oral permanent. */
function createAisle(scale: number): Layer {
  const width = 1480;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(61);
    signpost(ctx, 120, ['Science po', 'Bibliothèque : chuuut'], { board: '#efe5d3', shade: OAK_DARK, ink: '#7c2531' });
    bookPile(ctx, 204, BASE, 5);
    blackboard(ctx, 316);
    // Chariot de retours
    box(ctx, OAK, 570, BASE - 44, 84, 4);
    box(ctx, OAK, 570, BASE - 19, 84, 4);
    books(ctx, random, 574, BASE - 44, 76, 19);
    books(ctx, random, 574, BASE - 19, 76, 19);
    for (const x of [568, 651]) box(ctx, OAK_DARK, x, BASE - 62, 4, 57);
    for (const x of [574, 649]) disc(ctx, INK, x, BASE - 3, 3.4);
    bookPile(ctx, 712, BASE, 7);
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
    deskLamp(ctx, 1217, BASE - 24);
    bookPile(ctx, FOX_X, BASE, 5);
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

/** Poussière dorée dans la lumière, et quelques copies qui s'envolent. */
function drawDust(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 60;
  for (let i = 0; i < 40; i++) {
    const drift = hash(i + 40) * span - camera * (0.4 + hash(i + 9) * 0.6) + Math.sin(time * 0.6 + i) * 18;
    const x = (((drift % span) + span) % span) - 30;
    const fall = (hash(i) + time * (i % 9 ? 0.012 : 0.05)) % 1;
    const y = fall * height * 0.78;
    if (i % 9) {
      disc(ctx, fade('#fff1dc', 0.3 + Math.sin(time * 1.5 + i) * 0.25), x, y, 0.7 + hash(i + 3));
      continue;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 1.2 + i) * 0.7);
    box(ctx, '#ffffff', -4, -5, 8, 10);
    for (let line = 0; line < 3; line++) box(ctx, line ? '#8fa0b3' : RED, -2.6, -3 + line * 2.4, 5.2, 0.8);
    ctx.restore();
  }
}

/** Science po : une bibliothèque immense, ses échelles, ses dormeurs et ses plans en deux parties. */
export function createSciencePo(scale: number): Decor {
  const glass = createWindow(scale);
  return {
    layers: [createStacks, createGallery, createReadingRoom, createAisle].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#e3bd94', '#f7efe0', BRASS],
    snowy: false,
    sky: (width, height, horizon) => createHall(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(glass.image, x - 115, groundY - BASE - 4, glass.width, glass.height),
    drawWeather: drawDust,
  };
}
