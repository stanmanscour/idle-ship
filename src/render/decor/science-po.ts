import { box, disc, ellipse, fade, halo, hash, mist, paint, RED, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#dfe9e6';
const INK = '#1f2733';
const WOOD = '#cf9058';
const WOOD_LIGHT = '#ecb980';
const WOOD_DARK = '#98603a';
const SLAT = '#dcb68c';
const STEEL = '#35495c';
const STEEL_LIGHT = '#5b7387';
const GLASS = '#8fb3c2';
const GLASS_DARK = '#5f8496';
const WHITE = '#f7f9f8';
const SHADE = '#c9d3d4';
const PAVING = '#d3d9d8';
const GREEN = '#1f4a3d';
const LAWN = '#6aa651';
const LAWN_LIGHT = '#94c86a';
const LAWN_DARK = '#417a42';
const BANNER = '#2b87bb';
const BENCH_TOP = BASE - 21;

/** Verrière : vitres laiteuses entre des poutres d'acier qui fuient vers le fond. */
function createRoof(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#7fa9bd', '#b9d3da', '#eef4ee'), 0, 0, width, height);
    const middle = width * 0.52;
    const end = horizon * 0.52;
    const at = (n: number, near: number): Point => [middle + n * width * (0.05 + near * 0.13), end * (1 - near)];
    // Vitres plus ou moins claires
    for (let i = -8; i < 8; i++) {
      for (let row = 0; row < 6; row++) {
        const [a, b] = [(row / 6) ** 1.7, ((row + 1) / 6) ** 1.7];
        if (hash(i * 9 + row) > 0.45) shape(ctx, fade('#ffffff', 0.1 + hash(i + row * 5) * 0.22), [at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)]);
      }
    }
    for (let i = -8; i <= 8; i++) stroke(ctx, fade('#ffffff', 0.55), 1.4, [at(i, 0), at(i, 1)]);
    // Poutres, de plus en plus épaisses en approchant
    for (let row = 0; row <= 6; row++) {
      const near = (row / 6) ** 1.7;
      const y = end * (1 - near);
      const thick = 2.5 + near * 15;
      box(ctx, STEEL, 0, y, width, thick);
      box(ctx, STEEL_LIGHT, 0, y, width, thick * 0.22);
      box(ctx, fade(INK, 0.35), 0, y + thick * 0.78, width, thick * 0.22);
    }
    for (const n of [-4.5, -1.5, 1.5, 4.5]) {
      const [near, far] = [at(n, 1), at(n, 0)];
      shape(ctx, STEEL, [[far[0] - 1.4, far[1]], [far[0] + 1.4, far[1]], [near[0] + 6, near[1]], [near[0] - 6, near[1]]]);
    }
    halo(ctx, '#ffffff', middle, end, width * 0.4, 0.55);
  });
}

/** Façade intérieure : fenêtres derrière des lattes de bois clair. */
function facade(ctx: Context, x: number, top: number, width: number, stories: number): void {
  const story = (BASE - top) / stories;
  box(ctx, SLAT, x, top, width, BASE - top);
  for (let s = 0; s < stories; s++) {
    const y = top + s * story;
    for (let wx = x + 5; wx < x + width - 14; wx += 26) {
      const lit = hash(wx + s * 31) > 0.7;
      box(ctx, lit ? '#ffe9c4' : hash(wx + s) > 0.5 ? GLASS : GLASS_DARK, wx, y + 11, 17, story - 20);
      if (!lit) shape(ctx, fade('#ffffff', 0.3), [[wx, y + 11], [wx + 9, y + 11], [wx, y + story * 0.6]]);
    }
    for (let sx = x + 1; sx < x + width; sx += 6.5) box(ctx, hash(sx + s * 7) > 0.5 ? WOOD : WOOD_LIGHT, sx, y + 6, 2.1, story - 9);
    box(ctx, WHITE, x, y, width, 4);
    box(ctx, SHADE, x, y + 4, width, 2);
  }
}

function createFacades(scale: number): Layer {
  const width = 1120;
  const painting = paint(width, BASE, scale, (ctx) => {
    for (let i = 0; i < 4; i++) {
      facade(ctx, i * 280, 62, 280, 4);
      box(ctx, STEEL, i * 280, 40, 5, BASE - 40);
      box(ctx, STEEL_LIGHT, i * 280, 40, 1.6, BASE - 40);
    }
    // Vitrage entre la façade et le toit
    box(ctx, fade('#ffffff', 0.45), 0, 40, width, 22);
    for (let x = 0; x < width; x += 28) box(ctx, STEEL_LIGHT, x, 40, 1.4, 22);
    box(ctx, STEEL, 0, 36, width, 5);
    mist(ctx, width, 40, BASE, 0.42, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

const VISTA = 300;
const VANISH: Point = [150, 148];
/** Point du mur, du sol ou du toit ramené vers le fond : 1 au premier plan, 0 au point de fuite. */
const toward = (x: number, y: number, near: number): Point => [VANISH[0] + (x - VANISH[0]) * near, VANISH[1] + (y - VANISH[1]) * near];

/** L'atrium en enfilade, comme on le voit depuis l'étage. */
function createVista(scale: number): Painting {
  return paint(VISTA, BASE, scale, (ctx) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(8, 14, VISTA - 16, BASE - 14);
    ctx.clip();
    box(ctx, vertical(ctx, 14, 150, '#a9c8d3', '#f1f7f3'), 0, 0, VISTA, BASE);
    const far = 0.17;
    const steps = Array.from({ length: 15 }, (_, i) => far + (1 - far) * (i / 14) ** 2);
    // Toit
    for (let i = 0; i < steps.length; i += 2) {
      const [near, thick] = [steps[i]!, 1 + steps[i]! * 8];
      const [left, y] = toward(0, 0, near);
      const [right] = toward(VISTA, 0, near);
      box(ctx, STEEL, left, y, right - left, thick);
    }
    for (const x of [60, 150, 240]) stroke(ctx, STEEL, 2, [toward(x, 0, far), toward(x, 0, 1)]);
    // Mur du fond, ses deux passerelles et ses drapeaux
    const [fx, fy] = toward(0, 14, far);
    const [gx, gy] = toward(VISTA, BASE, far);
    box(ctx, '#e3efe9', fx, fy, gx - fx, gy - fy);
    ['#e8584a', '#3f9c6d', '#3487bd', '#ef9a4e', '#8a5aa8'].forEach((color, i) => box(ctx, color, fx + 5 + i * 9, fy + 10, 4.6, 8));
    // Sol : pelouses de part et d'autre de l'allée
    shape(ctx, LAWN, [toward(0, BASE, far), toward(VISTA, BASE, far), [VISTA, BASE], [0, BASE]]);
    for (let i = 0; i < 90; i++) {
      const near = far + hash(i) * (1 - far);
      const side = i % 2 ? 214 + hash(i + 7) * 86 : hash(i + 7) * 86;
      const [x, y] = toward(side, BASE, near);
      ellipse(ctx, i % 3 ? LAWN_LIGHT : LAWN_DARK, x, y - near * 2, near * 8, near * 3);
    }
    shape(ctx, PAVING, [toward(96, BASE, far), toward(204, BASE, far), [204, BASE], [96, BASE]]);
    for (const near of steps) stroke(ctx, SHADE, 0.8, [toward(96, BASE, near), toward(204, BASE, near)]);
    // Façades en fuite
    for (const edge of [0, VISTA]) {
      shape(ctx, SLAT, [toward(edge, 40, far), toward(edge, 40, 1), toward(edge, BASE, 1), toward(edge, BASE, far)]);
      for (let i = 0; i < steps.length - 1; i++) {
        const [a, b] = [steps[i]!, steps[i]! + (steps[i + 1]! - steps[i]!) * 0.72];
        for (const [top, bottom] of [[56, 100], [116, 160], [180, 238]] as const) {
          shape(ctx, i % 3 ? GLASS_DARK : GLASS, [toward(edge, top, a), toward(edge, top, b), toward(edge, bottom, b), toward(edge, bottom, a)]);
        }
      }
      for (let i = 0; i < 44; i++) {
        const near = far + (1 - far) * (i / 44) ** 1.8;
        stroke(ctx, i % 2 ? WOOD : WOOD_LIGHT, 0.5 + near * 1.8, [toward(edge, 44, near), toward(edge, BASE, near)]);
      }
      for (const y of [40, 108, 170]) stroke(ctx, WHITE, 2.4, [toward(edge, y, far), toward(edge, y, 1)]);
    }
    for (const [near, y] of [[0.24, 90], [0.36, 96]] as const) {
      const [left, top] = toward(0, y, near);
      const [right] = toward(VISTA, y, near);
      box(ctx, fade('#bfe0dc', 0.75), left, top - near * 24, right - left, near * 24);
      box(ctx, WHITE, left, top, right - left, near * 12);
      box(ctx, SHADE, left, top + near * 12, right - left, near * 5);
    }
    // Grands poteaux, plantés dans la pelouse de gauche
    for (const near of [0.27, 0.32, 0.39, 0.48, 0.6, 0.78]) {
      const [x, foot] = toward(62, BASE, near);
      const [, top] = toward(62, 26, near);
      box(ctx, WOOD, x, top, near * 9, foot - top);
      box(ctx, WOOD_LIGHT, x, top, near * 3, foot - top);
    }
    stroke(ctx, WOOD_DARK, 4, [toward(66, 32, 0.27), toward(66, 32, 0.78)]);
    box(ctx, fade('#ffffff', 0.16), 0, 0, VISTA, BASE);
    ctx.restore();
    for (const x of [0, VISTA - 10]) {
      box(ctx, WOOD, x, 6, 10, BASE - 6);
      box(ctx, WOOD_LIGHT, x, 6, 3.4, BASE - 6);
    }
    box(ctx, WOOD, 0, 6, VISTA, 10);
    box(ctx, WOOD_LIGHT, 0, 6, VISTA, 3);
  });
}

const COATS = ['#7c2531', '#27405f', '#1f2733', '#c39a6b', GREEN, '#e8584a', '#4d3150'] as const;
const SKINS = ['#edc4a4', '#8a5a3f', '#f0cbb0', '#cf9a74'] as const;

/** Silhouettes qui remontent l'allée du fond, en rapetissant. */
function drawStrollers(ctx: Context, left: number, top: number, time: number): void {
  for (let i = 0; i < 9; i++) {
    const trip = (time * (0.018 + hash(i) * 0.014) + i / 9) % 1;
    const near = 0.2 + (i % 2 ? trip : 1 - trip) * 0.62;
    const [x, y] = toward(108 + hash(i + 3) * 84, BASE, near);
    const size = near * 34;
    const step = Math.sin(time * 7 + i) * size * 0.1;
    ctx.save();
    ctx.translate(left + x, top + y);
    ctx.globalAlpha = Math.min(1, trip * 12, (1 - trip) * 12);
    for (const side of [-1, 1]) stroke(ctx, INK, size * 0.11, [[side * size * 0.06, -size * 0.45], [side * size * 0.06, side * step]]);
    box(ctx, COATS[i % COATS.length]!, -size * 0.16, -size * 0.84, size * 0.32, size * 0.44);
    disc(ctx, i % 2 ? INK : SKINS[i % SKINS.length]!, 0, -size * 0.94, size * 0.12);
    ctx.restore();
  }
}

/** Passant sur une passerelle, vu à travers le garde-corps. */
function drawPasser(ctx: Context, x: number, y: number, facing: number, i: number, time: number): void {
  const step = Math.sin(time * 6 + i * 2) * 4;
  ctx.save();
  ctx.translate(x, y - Math.abs(step) * 0.2);
  ctx.scale(facing, 1);
  for (const side of [-1, 1]) stroke(ctx, INK, 3, [[0, -13], [side * step, 0]]);
  box(ctx, COATS[(i * 3) % COATS.length]!, -5, -29, 10, 17);
  box(ctx, COATS[(i * 3 + 2) % COATS.length]!, -8.4, -28, 4.4, 11);
  disc(ctx, SKINS[i % SKINS.length]!, 0.6, -33.4, 4.2);
  shape(ctx, i % 2 ? '#5a3524' : INK, [[-4, -31], [-4.4, -36], [0, -38.6], [4, -36.6], [0.6, -35]]);
  ctx.restore();
}

const WALK_WIDTH = 1240;
const DECKS = [98, 178] as const;

/** Passerelles blanches suspendues, où l'on se croise entre deux cours. */
function createWalkways(scale: number): Layer {
  const spans = [[0, 330, 0], [330, 420, 1], [900, 340, 0]] as const;
  const painting = paint(WALK_WIDTH, BASE, scale, (ctx) => {
    for (const [x, length, level] of spans) {
      const y = DECKS[level];
      for (let hx = x + 40; hx < x + length; hx += 125) stroke(ctx, STEEL, 1.6, [[hx, 0], [hx, y]]);
      box(ctx, WHITE, x, y, length, 9);
      box(ctx, SHADE, x, y + 9, length, 4);
      for (let lx = x + 20; lx < x + length; lx += 50) box(ctx, '#fff3d6', lx, y + 11, 22, 2);
    }
    for (const x of [322, 742, 892, 1232]) {
      box(ctx, STEEL, x, 0, 8, BASE);
      box(ctx, STEEL_LIGHT, x, 0, 2.4, BASE);
    }
    // Bannière de la maison
    box(ctx, STEEL, 796, 40, 52, 3);
    box(ctx, BANNER, 799, 43, 46, 150);
    box(ctx, '#58aad6', 799, 43, 5, 150);
    ctx.save();
    ctx.translate(829, 182);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = WHITE;
    ctx.font = '29px "Pirata One", serif';
    ctx.fillText('Science po', 0, 0, 126);
    ctx.restore();
    mist(ctx, WALK_WIDTH, BASE - 130, BASE, 0.2, HAZE);
  });
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      spans.forEach(([start, length, level], s) => {
        const y = DECKS[level];
        for (let i = 0; i < 3; i++) {
          const room = length - 50;
          const lap = (time * (9 + i * 4) + i * 190 + s * 70) % (room * 2);
          const x = start + 25 + (lap < room ? lap : room * 2 - lap);
          if (isVisible(x)) drawPasser(ctx, x, y, lap < room ? 1 : -1, i + s * 3, time);
        }
        if (!isVisible(start) && !isVisible(start + length / 2) && !isVisible(start + length)) return;
        box(ctx, fade('#cfeae6', 0.5), start, y - 21, length, 21);
        for (let x = start; x <= start + length; x += 30) box(ctx, fade(WHITE, 0.9), x, y - 21, 1.4, 21);
        box(ctx, WHITE, start, y - 23, length, 2.6);
      });
    },
  };
}

const READERS = [
  { x: 150, coat: '#7c2531', hair: '#33241f', skin: '#cf9a74' }, { x: 216, coat: '#27405f', hair: '#c58b4f', skin: '#f0cbb0' },
  { x: 590, coat: '#e8584a', hair: '#5a3524', skin: '#edc4a4' }, { x: 656, coat: '#c39a6b', hair: INK, skin: '#8a5a3f' },
  { x: 1050, coat: '#4d3150', hair: '#96452c', skin: '#f0cbb0' }, { x: 1116, coat: '#f3ead8', hair: INK, skin: '#a8714f' },
] as const;
const TABLES = [120, 560, 1020] as const;
const TABLE_TOP = BASE - 32;

/** Étudiant devant son ordinateur ; un sur trois s'endort. */
function drawReader(ctx: Context, { x, coat, hair, skin }: (typeof READERS)[number], index: number, time: number): void {
  const nod = index % 3 === 1 ? Math.max(0, Math.sin(time * 0.9 + x)) * 7 : Math.sin(time * 1.3 + x) * 0.8;
  shape(ctx, coat, [[x - 9, TABLE_TOP + 2], [x - 7, TABLE_TOP - 15], [x + 7, TABLE_TOP - 15], [x + 9, TABLE_TOP + 2]]);
  disc(ctx, skin, x, TABLE_TOP - 20 + nod, 5);
  shape(ctx, hair, [[x - 5.6, TABLE_TOP - 19 + nod], [x - 5, TABLE_TOP - 25 + nod], [x, TABLE_TOP - 27 + nod], [x + 5, TABLE_TOP - 25 + nod], [x + 5.6, TABLE_TOP - 19 + nod], [x + 3, TABLE_TOP - 22 + nod], [x - 3, TABLE_TOP - 22 + nod]]);
  shape(ctx, SHADE, [[x - 9, TABLE_TOP - 11], [x + 9, TABLE_TOP - 11], [x + 10, TABLE_TOP], [x - 10, TABLE_TOP]]);
  disc(ctx, WHITE, x, TABLE_TOP - 5.6, 1.6);
}

/** Massif qui déborde de sa bordure. */
function bed(ctx: Context, random: () => number, x: number, y: number, width: number): void {
  for (let i = 0; i < width / 5; i++) {
    const r = 5 + random() * 6;
    ellipse(ctx, [LAWN_DARK, LAWN, LAWN_LIGHT][Math.min(2, Math.floor(i / (width / 15)))]!, x + 6 + random() * (width - 12), y - 2 - random() * 7 + i / (width / 5) * 4, r, r * 0.62);
  }
  for (let i = 0; i < width / 16; i++) tuft(ctx, random, i % 2 ? LAWN_LIGHT : LAWN_DARK, x + 6 + random() * (width - 12), y, 10 + random() * 8);
}

/** Les grands poteaux de bois dans la pelouse, et les tables où l'on révise. */
function createGrove(scale: number): Layer {
  const width = 1340;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(33);
    box(ctx, vertical(ctx, BASE - 18, BASE, LAWN, LAWN_DARK), 0, BASE - 16, width, 16);
    bed(ctx, random, 0, BASE - 13, width);
    for (const start of [300, 790, 1200]) {
      const count = start === 1200 ? 2 : 4;
      for (let i = 0; i < count; i++) {
        const x = start + i * 46;
        const top = 8 + (i % 2) * 26;
        box(ctx, WOOD, x, top, 9, BASE - 8 - top);
        box(ctx, WOOD_LIGHT, x, top, 3.2, BASE - 8 - top);
        box(ctx, WOOD_DARK, x + 7, top, 2, BASE - 8 - top);
        for (const y of [90, 170]) box(ctx, fade(WOOD_DARK, 0.7), x, y + i * 6, 9, 1.2);
        ellipse(ctx, LAWN_DARK, x + 4.5, BASE - 8, 11, 4);
      }
      box(ctx, WOOD_DARK, start - 8, 40, (count - 1) * 46 + 25, 7);
      box(ctx, WOOD_LIGHT, start - 8, 40, (count - 1) * 46 + 25, 2.2);
    }
    for (const x of TABLES) {
      box(ctx, WOOD, x, TABLE_TOP, 130, 5);
      box(ctx, WOOD_LIGHT, x, TABLE_TOP, 130, 1.8);
      for (const dx of [12, 108]) shape(ctx, WOOD_DARK, [[x + dx, TABLE_TOP + 5], [x + dx + 6, TABLE_TOP + 5], [x + dx + 12, BASE], [x + dx - 6, BASE]]);
    }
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
    stroke(ctx, WOOD_DARK, 2.6, [[dx, -1.3], [dx + 3, -1.3]]);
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
    box(ctx, WOOD, hand[0] - 0.2, hand[1] - 3.6, 5, 2.4);
  } else {
    shape(ctx, scarf, [[hand[0] - 1, hand[1] - 1], [hand[0] + 5, hand[1] - 8], [hand[0] + 8, hand[1] - 6], [hand[0] + 2, hand[1] + 1.4]]);
  }
  ctx.restore();
}

/** Renard à écharpe, plongé dans son livre sur un banc. */
const FOX_X = 700;
function drawFox(ctx: Context, time: number): void {
  const fur = '#c9602f';
  const y = BENCH_TOP;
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
  ctx.strokeStyle = '#c9935a';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(FOX_X - 4, y - 23.6, 2.4, 0, Math.PI * 2);
  ctx.stroke();
  box(ctx, '#27405f', FOX_X - 6, y - 17.4, 12, 4);
  box(ctx, '#27405f', FOX_X + 2, y - 15, 3.6, 10);
  shape(ctx, '#7c2531', [[FOX_X - 20, y - 11], [FOX_X - 12, y - 4], [FOX_X - 5, y - 9], [FOX_X - 6, y - 10.4], [FOX_X - 12, y - 6], [FOX_X - 19, y - 12.4]]);
}

/** Banc blanc tout en courbes, assise de bois. */
function bench(ctx: Context, x: number, width: number): void {
  ellipse(ctx, fade(INK, 0.16), x + width / 2, BASE, width * 0.52, 4);
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(x, BENCH_TOP + 3);
  ctx.quadraticCurveTo(x + 3, BASE - 1, x + 20, BASE - 1);
  ctx.lineTo(x + width - 20, BASE - 1);
  ctx.quadraticCurveTo(x + width - 3, BASE - 1, x + width, BENCH_TOP + 3);
  ctx.fill();
  box(ctx, SHADE, x + 14, BASE - 5, width - 28, 4);
  box(ctx, WOOD, x - 2, BENCH_TOP, width + 4, 4.4);
  box(ctx, WOOD_LIGHT, x - 2, BENCH_TOP, width + 4, 1.6);
}

/** Bac de graminées au bord de l'allée. */
function planter(ctx: Context, random: () => number, x: number, width: number): void {
  bed(ctx, random, x + 2, BASE - 18, width - 4);
  for (let i = 0; i < width / 9; i++) tuft(ctx, random, [LAWN, LAWN_LIGHT, LAWN_DARK][i % 3]!, x + 8 + random() * (width - 16), BASE - 16, 18 + random() * 14);
  box(ctx, WHITE, x, BASE - 17, width, 17);
  box(ctx, SHADE, x, BASE - 5, width, 5);
}

/** Panneau d'affichage de la maison. */
function noticeBoard(ctx: Context, x: number): void {
  for (const dx of [-38, 34]) box(ctx, STEEL, x + dx, BASE - 82, 4, 82);
  box(ctx, STEEL, x - 50, BASE - 88, 100, 60);
  box(ctx, BANNER, x - 47, BASE - 85, 94, 54);
  ctx.fillStyle = WHITE;
  ctx.font = '13.5px "Pirata One", serif';
  ctx.textAlign = 'left';
  ['Vous êtes', 'plus intelligent', 'que les autres'].forEach((line, i) => ctx.fillText(line, x - 40, BASE - 68 + i * 16, 82));
}

/** L'allée : bancs, massifs, affiches et grand oral permanent. */
function createAvenue(scale: number): Layer {
  const width = 1480;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(61);
    signpost(ctx, 120, ['Science po'], { board: WOOD_LIGHT, shade: WOOD_DARK, ink: '#5c1a25' });
    planter(ctx, random, 196, 74);
    noticeBoard(ctx, 340);
    bench(ctx, 640, 124);
    planter(ctx, random, 806, 104);
    // Kiosque à café
    box(ctx, WHITE, 1156, BASE - 40, 78, 40);
    for (let x = 1158; x < 1232; x += 6) box(ctx, WOOD, x, BASE - 36, 3.4, 34);
    box(ctx, WOOD_DARK, 1150, BASE - 44, 90, 5);
    for (const x of [1154, 1232]) box(ctx, STEEL, x, BASE - 92, 3.4, 50);
    for (let i = 0; i < 6; i++) shape(ctx, i % 2 ? WHITE : RED, [[1146 + i * 16.4, BASE - 100], [1162.4 + i * 16.4, BASE - 100], [1162.4 + i * 16.4, BASE - 84], [1146 + i * 16.4, BASE - 84]]);
    box(ctx, STEEL_LIGHT, 1166, BASE - 60, 22, 16);
    box(ctx, INK, 1170, BASE - 56, 14, 5);
    for (let i = 0; i < 4; i++) shape(ctx, WHITE, [[1198 + i * 8, BASE - 52], [1204 + i * 8, BASE - 52], [1203 + i * 8, BASE - 44], [1199 + i * 8, BASE - 44]]);
    bench(ctx, 1300, 110);
    ctx.fillStyle = BANNER;
    ctx.fillRect(1330, BENCH_TOP - 7, 18, 7);
    box(ctx, RED, 1332, BENCH_TOP - 11, 15, 4);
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

/** Grandes dalles claires, sur une coupe de béton et de racines. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(19);
    box(ctx, vertical(ctx, 0, depth, '#b7c1c2', '#7f8d93'), 0, 0, width, depth);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 10; i++) {
        const x = i * 96 + (row % 2) * 48;
        box(ctx, fade(hash(i + row * 13) > 0.5 ? '#ffffff' : STEEL, 0.1), x + 1.5, 16 + row * 24, 93, 21);
        for (const dx of [10, 83]) disc(ctx, fade(STEEL, 0.4), x + dx, 26 + row * 24, 1.6);
      }
    }
    // Bande plantée au pied de la dalle
    for (let x = 0; x < width; x += 7) ellipse(ctx, [LAWN_DARK, LAWN, LAWN_LIGHT][Math.floor(random() * 3)]!, x, 17 + random() * 4, 7, 4.6);
    for (let i = 0; i < 70; i++) stroke(ctx, i % 2 ? LAWN : LAWN_LIGHT, 1.4, [[i * 13.7, 17], [i * 13.7 + (random() - 0.5) * 10, 28 + random() * 12]]);
    box(ctx, PAVING, 0, 0, width, 13);
    box(ctx, WHITE, 0, 0, width, 3);
    box(ctx, '#aab6b8', 0, 11, width, 2.4);
    for (let x = 0; x < width; x += 80) box(ctx, '#aab6b8', x, 0, 1.4, 12);
  });
}

/** Feuillages sombres au premier plan. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const shade = '#17302f';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(83);
    box(ctx, shade, 0, height - 10, width, 10);
    for (const x of [90, 380, 690, 960, 1290]) {
      for (let i = 0; i < 13; i++) {
        const lean = (i - 6) * 0.17 + (random() - 0.5) * 0.12;
        const reach = 46 + random() * 30;
        const [fx, fy] = [x + (i - 6) * 4, height - 6];
        const tip: Point = [fx + Math.sin(lean) * reach, fy - Math.cos(lean) * reach];
        shape(ctx, shade, [[fx - 4, fy], [(fx + tip[0]) / 2 - 5, (fy + tip[1]) / 2], tip, [(fx + tip[0]) / 2 + 5, (fy + tip[1]) / 2], [fx + 4, fy]]);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un bac planté ; haute, une passerelle sur poteaux de bois. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      for (const x of [6, width / 2 - 4, width - 14]) {
        box(ctx, WOOD, x, 8, 8, height);
        box(ctx, WOOD_LIGHT, x, 8, 2.8, height);
        box(ctx, WOOD_DARK, x + 6.4, 8, 1.6, height);
      }
      for (let x = 24; x < width - 24; x += 12) box(ctx, fade(WOOD_LIGHT, 0.85), x, 14, 3, 18);
      box(ctx, STEEL, 0, 9, width, 4);
      box(ctx, STEEL, 8, 31, width - 16, 2.6);
    } else {
      box(ctx, WHITE, 3, 6, width - 6, height);
      box(ctx, SHADE, 3, height - 7, width - 6, 7);
      for (let x = 9; x < width - 8; x += 9) box(ctx, x % 2 ? WOOD : WOOD_LIGHT, x, 12, 4.6, height - 21);
      for (let x = 10; x < width - 8; x += 15) tuft(ctx, random, x % 2 ? LAWN : LAWN_DARK, x, height, 9);
    }
    box(ctx, WHITE, 0, 0, width, 9);
    box(ctx, SHADE, 0, 7, width, 2.4);
  });
}

/** Lumière qui tombe de la verrière, pollen, et quelques copies qui s'envolent. */
function drawAir(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 60;
  for (let i = 0; i < 26; i++) {
    const drift = hash(i + 40) * span - camera * (0.4 + hash(i + 9) * 0.6) + Math.sin(time * 0.6 + i) * 18;
    const x = (((drift % span) + span) % span) - 30;
    const fall = (hash(i) + time * (i % 9 ? 0.012 : 0.05)) % 1;
    const y = fall * height * 0.78;
    if (i % 9) {
      disc(ctx, fade('#ffffff', 0.4 + Math.sin(time * 1.5 + i) * 0.3), x, y, 0.7 + hash(i + 3));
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

/** Science po : un atrium de bois clair sous verrière, ses passerelles, ses pelouses et ses grands oraux. */
export function createSciencePo(scale: number): Decor {
  const vista = createVista(scale);
  return {
    layers: [createFacades, createWalkways, createGrove, createAvenue].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [WHITE, SHADE, LAWN_LIGHT],
    snowy: false,
    bright: true,
    sky: (width, height, horizon) => createRoof(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark(ctx, x, groundY, time) {
      ctx.drawImage(vista.image, x - VISTA / 2, groundY - BASE, vista.width, vista.height);
      drawStrollers(ctx, x - VISTA / 2, groundY - BASE, time);
    },
    drawWeather: drawAir,
  };
}
