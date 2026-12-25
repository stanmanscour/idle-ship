import { bareTree, box, brush, disc, ellipse, fade, halo, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#8a3a4c';
const INK = '#0d0a12';
const ROBE = '#1a141f';
const ROBE_LIGHT = '#3a2a3a';
const STONE = '#4a3543';
const STONE_LIGHT = '#6d4d5a';
const STONE_DARK = '#2a1d29';
const BONE = '#ece1d6';
const BONE_SHADE = '#b59f9c';
const FLAME = '#ffd9b0';
const EMBER = '#ff7a5a';
/** Battements par seconde : tout l'univers respire au même tempo. */
const TEMPO = 1.5;

/** Force du dernier coup de tambour, de 1 à 0. */
function pulse(time: number): number {
  return (1 - ((time * TEMPO) % 1)) ** 2;
}

/** Sans `time`, la cire seule ; avec, la flamme, couchée par l'héroïne quand elle passe en `heroX`. */
function candle(ctx: Context, x: number, y: number, height: number, time?: number, heroX = -Infinity): void {
  if (time === undefined) {
    box(ctx, BONE, x - 1.8, y - height, 3.6, height);
    box(ctx, BONE_SHADE, x + 0.6, y - height, 1.2, height);
    disc(ctx, BONE, x - 1.6, y - height + 3, 1.2);
    return;
  }
  const gust = Math.exp(-(((heroX - x - 10) / 24) ** 2));
  const sway = Math.sin(time * 7 + x) * 0.8 + gust * (7 + Math.sin(time * 40) * 1.5);
  halo(ctx, EMBER, x, y - height - 3, 15 + Math.sin(time * 9 + x) * 1.5, 0.5);
  shape(ctx, FLAME, [[x - 1.5, y - height], [x + sway, y - height - 7 + gust * 4], [x + 1.5, y - height]]);
}

/** Masque d'os : deux fentes, et une marque peinte qui change d'un visage à l'autre. */
function mask(ctx: Context, x: number, y: number, size: number, mark: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, BONE, [[-4.4, -5], [0, -7], [4.4, -5], [4, 1.6], [0, 7], [-4, 1.6]]);
  shape(ctx, BONE_SHADE, [[1.4, -6.4], [4.4, -5], [4, 1.6], [0, 7], [1.6, 0]]);
  for (const side of [-1, 1]) shape(ctx, INK, [[side * 0.9, -0.8], [side * 3.3, -2.4], [side * 3, -0.4], [side * 1.4, 0.2]]);
  if (mark === 0) {
    stroke(ctx, RED_DARK, 0.9, [[0, -6], [0, 5]]);
    stroke(ctx, RED_DARK, 0.9, [[-1.8, -4.2], [0, -2.8], [1.8, -4.2]]);
  } else if (mark === 1) for (const dx of [-2, 0, 2]) stroke(ctx, RED_DARK, 0.8, [[dx, 1.6], [dx * 0.8, 4]]);
  else if (mark === 2) {
    disc(ctx, RED_DARK, 0, -4, 1.1);
    stroke(ctx, INK, 0.8, [[-1.6, 3], [1.6, 3]]);
  } else for (const side of [-1, 1]) stroke(ctx, RED_DARK, 0.8, [[side * 2.2, 0.4], [side * 1.6, 4]]);
  ctx.restore();
}

/** Silhouette encapuchonnée. `face` : numéro du masque, ou rien pour une ombre sans visage. */
function hooded(ctx: Context, x: number, y: number, size: number, bow: number, face?: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, ROBE, [[-10, 0], [-7.5, -28], [-4, -36], [4, -36], [7.5, -28], [10, 0]]);
  for (const [top, foot] of [[-3, -5], [1, 1], [4, 6]] as const) stroke(ctx, ROBE_LIGHT, 0.9, [[top, -28], [foot, -1]]);
  shape(ctx, ROBE_LIGHT, [[-7.5, -28], [-4, -36], [-2, -36], [-6, -20], [-8.6, -10]]);
  ctx.translate(0, -37 + bow);
  ctx.rotate(bow * 0.05);
  shape(ctx, ROBE, [[-7.6, 5], [-7, -5], [-2.6, -11], [1, -13], [5, -8], [7.4, -2], [7.6, 5], [0, 9]]);
  shape(ctx, INK, [[-5.4, 3], [-5, -4], [0, -8.4], [5, -4], [5.4, 3], [0, 7]]);
  if (face !== undefined) mask(ctx, 0, 0, 0.86, face);
  ctx.restore();
}

function gothicArch(ctx: Context, color: string, x: number, y: number, half: number, height: number): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - half, y);
  ctx.lineTo(x - half, y - height * 0.6);
  ctx.quadraticCurveTo(x - half, y - height * 0.86, x, y - height);
  ctx.quadraticCurveTo(x + half, y - height * 0.86, x + half, y - height * 0.6);
  ctx.lineTo(x + half, y);
  ctx.fill();
}

function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#0b0810', '#23101f', '#5a1f35', HAZE), 0, 0, width, height);
    for (let i = 0; i < 70; i++) disc(ctx, fade(BONE, 0.2 + hash(i) * 0.5), hash(i + 100) * width, hash(i + 200) ** 1.4 * horizon * 0.7, 0.4 + hash(i + 300) * 0.7);
    for (let i = 0; i < 12; i++) {
      const y = horizon * (0.1 + hash(i + 7) * 0.62);
      ellipse(ctx, fade(i % 2 ? '#0b0810' : '#a03a4c', 0.16), hash(i + 17) * width, y, 90 + hash(i) * 120, 4 + hash(i + 3) * 8);
    }
  });
}

/** Éclipse noire, dont la couronne bat comme un cœur. */
function drawEclipse(ctx: Context, x: number, groundY: number, time: number): void {
  const y = groundY - 178;
  const beat = pulse(time);
  halo(ctx, RED, x, y, 150 + beat * 14, 0.6);
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + time * 0.03;
    const reach = 50 + hash(i) * 22 + Math.sin(time * 1.4 + i * 2) * 5 + beat * 5;
    const wide = 0.09;
    shape(ctx, fade(i % 3 ? RED : EMBER, 0.55), [
      [x + Math.cos(angle - wide) * 41, y + Math.sin(angle - wide) * 41],
      [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach],
      [x + Math.cos(angle + wide) * 41, y + Math.sin(angle + wide) * 41],
    ]);
  }
  disc(ctx, FLAME, x, y, 43.6);
  disc(ctx, INK, x + 0.8, y + 0.4, 42);
}

/** Flèches et aiguilles de roche. */
function createSpires(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(13);
    for (let i = 0; i < 44; i++) {
      const x = 14 + random() * (width - 28);
      const h = 62 + random() ** 2 * 95;
      const w = 6 + random() * 9;
      shape(ctx, i % 2 ? '#3d1a2d' : '#4a1f33', [[x - w, BASE], [x - w * 0.6, BASE - h * 0.6], [x, BASE - h], [x + w * 0.5, BASE - h * 0.62], [x + w, BASE]]);
    }
    mist(ctx, width, BASE - 140, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Idole cornue, bras ouverts, qui veille entre les arcs. */
function idol(ctx: Context, x: number, y: number): void {
  const color = '#33202f';
  const light = '#54364a';
  shape(ctx, color, [[x - 30, y], [x - 20, y - 74], [x - 9, y - 90], [x + 9, y - 90], [x + 20, y - 74], [x + 30, y]]);
  for (const side of [-1, 1]) {
    shape(ctx, color, [[x + side * 14, y - 84], [x + side * 46, y - 66], [x + side * 58, y - 92], [x + side * 52, y - 94], [x + side * 42, y - 78], [x + side * 14, y - 70]]);
    ctx.strokeStyle = light;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + side * 7, y - 108);
    ctx.bezierCurveTo(x + side * 28, y - 110, x + side * 34, y - 132, x + side * 20, y - 142);
    ctx.stroke();
    stroke(ctx, light, 1.4, [[x + side * 8, y - 80], [x + side * 14, y - 6]]);
  }
  shape(ctx, color, [[x - 11, y - 88], [x - 11, y - 108], [x, y - 116], [x + 11, y - 108], [x + 11, y - 88]]);
  shape(ctx, light, [[x - 7, y - 106], [x, y - 111], [x + 7, y - 106], [x, y - 86]]);
  for (const side of [-1, 1]) disc(ctx, RED, x + side * 3.4, y - 101, 1.4);
}

/** Nef éventrée. */
function createNave(scale: number): Layer {
  const width = 1200;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(29);
    for (const [start, count] of [[20, 4], [700, 5]] as const) {
      for (let i = 0; i < count; i++) {
        const x = start + i * 84;
        const h = 128 - (i === count - 1 ? 46 : 0);
        box(ctx, '#3b2434', x, BASE - h, 16, h);
        box(ctx, '#54344a', x, BASE - h, 4, h);
        shape(ctx, '#3b2434', [[x - 3, BASE - h], [x + 8, BASE - h - 34], [x + 19, BASE - h]]);
        if (i === count - 1) continue;
        ctx.strokeStyle = '#3b2434';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(x + 12, BASE - 84);
        ctx.quadraticCurveTo(x + 20, BASE - 114, x + 50, BASE - 128);
        ctx.quadraticCurveTo(x + 80, BASE - 114, x + 88, BASE - 84);
        ctx.stroke();
        if (i % 2 === 0) {
          // Rosace ou vitrail encore embrasé
          gothicArch(ctx, fade(RED, 0.5), x + 50, BASE - 16, 17, 78);
          for (const dx of [-8, 0, 8]) stroke(ctx, '#3b2434', 1.8, [[x + 50 + dx, BASE - 16], [x + 50 + dx, BASE - 88]]);
          for (const dy of [34, 54]) stroke(ctx, '#3b2434', 1.8, [[x + 33, BASE - dy], [x + 67, BASE - dy]]);
        }
      }
    }
    idol(ctx, 520, BASE - 12);
    hill(ctx, '#3a2231', width, relief(width, BASE - 16, [[2, 5, 0], [5, 3, 1]]));
    brush(ctx, random, 80, [fade('#6b3a4c', 0.4)], 0, BASE - 20, width - 34, 20, 0);
    mist(ctx, width, BASE - 110, BASE, 0.62, HAZE);
  });
  return { ...painting, depth: 0.16, chimneys: [] };
}

const STAGES = [330, 1090] as const;
const DECK = 58;

function guitar(ctx: Context, long: boolean): void {
  const neck = long ? 34 : 28;
  stroke(ctx, STONE_LIGHT, 1.8, [[0, 0], [-neck, -13]]);
  shape(ctx, INK, [[-neck - 1, -11.6], [-neck - 7, -17], [-neck - 1, -15]]);
  shape(ctx, RED_DARK, [[-5, -5], [5, -8], [16, -2], [9, 1], [12, 8], [0, 6], [-6, 3]]);
  stroke(ctx, BONE, 0.6, [[8, 1], [-neck, -13]]);
}

function armTo(ctx: Context, from: Point, elbow: Point, hand: Point): void {
  stroke(ctx, ROBE_LIGHT, 4, [from, elbow, hand]);
  disc(ctx, INK, hand[0], hand[1], 1.9);
}

/** Le groupe : quatre officiants masqués, dont on ne saura jamais rien. */
function drawBand(ctx: Context, x: number, time: number): void {
  const y = BASE - DECK;
  const beat = pulse(time);
  const nod = beat * 3.4;
  // Faisceaux
  for (let i = 0; i < 4; i++) {
    const sweep = Math.sin(time * 0.6 + i * 1.7) * 34;
    const top = x - 96 + i * 64;
    shape(ctx, fade(i % 2 ? EMBER : RED, 0.1 + beat * 0.07), [[top - 2, y - 118], [top + 2, y - 118], [top + sweep + 24, y], [top + sweep - 24, y]]);
  }
  // Batteur, derrière ses fûts
  hooded(ctx, x + 38, y - 14, 1.02, nod * 0.7, 2);
  const left = Math.abs(Math.sin(time * TEMPO * Math.PI * 2)) * 11;
  const right = Math.abs(Math.cos(time * TEMPO * Math.PI * 2)) * 11;
  for (const [side, lift] of [[-1, left], [1, right]] as const) {
    armTo(ctx, [x + 38 + side * 6, y - 44], [x + 38 + side * 15, y - 36], [x + 38 + side * 14, y - 36 - lift * 0.6]);
    stroke(ctx, BONE, 1.3, [[x + 38 + side * 14, y - 36 - lift * 0.6], [x + 38 + side * 23, y - 30 - lift * 1.5]]);
  }
  for (const [dx, dy, r] of [[-23, 26, 8.5], [23, 26, 8.5]] as const) {
    box(ctx, RED_DARK, x + 38 + dx - r, y - dy, r * 2, 11);
    ellipse(ctx, BONE, x + 38 + dx, y - dy, r, 2.4);
  }
  disc(ctx, STONE_LIGHT, x + 38, y - 14, 15 + beat * 0.6);
  disc(ctx, INK, x + 38, y - 14, 13);
  mask(ctx, x + 38, y - 14, 1.25, 0);
  for (const side of [-1, 1]) {
    stroke(ctx, STONE_LIGHT, 1.2, [[x + 38 + side * 36, y], [x + 38 + side * 36, y - 44]]);
    ellipse(ctx, '#c08a62', x + 38 + side * 36, y - 44, 11, 1.8, side * 0.16 + Math.sin(time * 12) * 0.05 * beat);
  }
  // Basse et guitare
  for (const [dx, face, long] of [[-88, 1, true], [104, 3, false]] as const) {
    hooded(ctx, x + dx, y, 1.12, nod, face);
    ctx.save();
    ctx.translate(x + dx + 2, y - 23 + nod * 0.4);
    if (dx > 0) ctx.scale(-1, 1);
    guitar(ctx, long);
    ctx.restore();
    const side = dx > 0 ? -1 : 1;
    armTo(ctx, [x + dx + side * 7, y - 34], [x + dx + side * 13, y - 26], [x + dx + side * (8 + Math.sin(time * TEMPO * 12) * 1.5), y - 21]);
    armTo(ctx, [x + dx - side * 7, y - 34], [x + dx - side * 14, y - 26], [x + dx - side * 20, y - 33]);
  }
  // Le chanteur, une main tendue vers l'éclipse
  const sway = Math.sin(time * TEMPO * Math.PI) * 2;
  hooded(ctx, x - 26 + sway * 0.4, y, 1.3, Math.sin(time * 1.1) * 1.4, 0);
  stroke(ctx, STONE_LIGHT, 1.4, [[x - 42, y], [x - 38, y - 43]]);
  stroke(ctx, INK, 3.4, [[x - 38, y - 43], [x - 35.6, y - 46]]);
  armTo(ctx, [x - 34, y - 40], [x - 43, y - 32], [x - 39, y - 38]);
  armTo(ctx, [x - 18, y - 41], [x - 7, y - 47 + sway], [x - 1 + sway, y - 63 + sway]);
}

/** Autel dressé en scène, et le chœur des fidèles alentour. */
function createAltar(scale: number): Layer {
  const width = 1520;
  const choir = [40, 82, 124, 540, 582, 624, 666, 708, 750, 792, 834, 876, 1300, 1342, 1384, 1426, 1468] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(37);
    box(ctx, vertical(ctx, BASE - 14, BASE, '#54303f', '#3a2230'), 0, BASE - 14, width, 14);
    for (const x of STAGES) {
      for (const dx of [-150, 138]) {
        box(ctx, STONE_DARK, x + dx, BASE - 184, 12, 184);
        box(ctx, STONE, x + dx, BASE - 184, 3.4, 184);
        shape(ctx, STONE_DARK, [[x + dx - 3, BASE - 184], [x + dx + 6, BASE - 208], [x + dx + 15, BASE - 184]]);
      }
      // Tentures
      for (const [dx, w] of [[-138, 26], [112, 26]] as const) {
        shape(ctx, RED_DARK, [[x + dx, BASE - 178], [x + dx + w, BASE - 178], [x + dx + w - 3, BASE - 92], [x + dx + w / 2, BASE - 82], [x + dx + 3, BASE - 92]]);
        mask(ctx, x + dx + w / 2, BASE - 138, 1.5, 3);
      }
      box(ctx, STONE_DARK, x - 142, BASE - 182, 284, 5);
      box(ctx, STONE, x - 152, BASE - DECK, 304, DECK);
      box(ctx, STONE_LIGHT, x - 156, BASE - DECK - 2, 312, 5);
      for (let i = 0; i < 9; i++) gothicArch(ctx, STONE_DARK, x - 134 + i * 33.5, BASE - 2, 11, 46);
      for (let i = 0; i < 9; i++) candle(ctx, x - 134 + i * 33.5, BASE - 2, 6 + hash(i) * 8);
    }
    brush(ctx, random, 90, [fade('#7a4356', 0.4)], 0, BASE - 12, width - 34, 12, 0);
  });
  return {
    ...painting,
    depth: 0.32,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const x of STAGES) {
        if (!isVisible(x - 150) && !isVisible(x) && !isVisible(x + 150)) continue;
        drawBand(ctx, x, time);
        for (let i = 0; i < 9; i++) candle(ctx, x - 134 + i * 33.5, BASE - 2, 6 + hash(i) * 8, time, heroX);
      }
      choir.forEach((x, i) => {
        if (!isVisible(x)) return;
        hooded(ctx, x, BASE - 5, 1.02 + hash(i) * 0.16, pulse(time + hash(i) * 0.12) * 2.6, i % 3 === 1 ? undefined : i % 4);
        const lift = Math.sin(time * 0.9 + i) * 2;
        armTo(ctx, [x + 6, BASE - 34], [x + 13, BASE - 32], [x + 12, BASE - 41 + lift]);
        candle(ctx, x + 12, BASE - 41 + lift, 8);
        candle(ctx, x + 12, BASE - 41 + lift, 8, time, heroX);
      });
    },
  };
}

const CANDELABRA = [190, 610, 1010] as const;

/** Arbres morts, candélabres et brume rampante. */
function createGraveyard(scale: number): Layer {
  const width = 1360;
  const surface = relief(width, BASE - 8, [[3, 3, 0], [7, 1.4, 2]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(53);
    for (const [x, size] of [[420, 40], [860, 46], [1240, 38]] as const) bareTree(ctx, random, '#1c121c', x, surface(x) + 4, size);
    for (const x of CANDELABRA) {
      stroke(ctx, INK, 3, [[x, BASE], [x, BASE - 66]]);
      for (const side of [-1, 1]) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x, BASE - 44);
        ctx.quadraticCurveTo(x + side * 17, BASE - 42, x + side * 17, BASE - 62);
        ctx.stroke();
      }
      for (const dx of [-17, 0, 17]) candle(ctx, x + dx, BASE - (dx ? 61 : 65), 10);
    }
    for (const x of [90, 310, 700, 760, 1120]) {
      gothicArch(ctx, STONE_DARK, x, BASE, 12, 36);
      gothicArch(ctx, STONE, x - 1.4, BASE, 10, 33);
      stroke(ctx, STONE_DARK, 1.4, [[x - 6, BASE - 17], [x + 3, BASE - 17]]);
    }
    hill(ctx, vertical(ctx, BASE - 14, BASE, '#5e3444', '#2c1a27'), width, surface);
    for (let i = 0; i < 60; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, '#24161f', x, surface(x) + 2, 7);
    }
  });
  return {
    ...painting,
    depth: 0.58,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const x of CANDELABRA) if (isVisible(x)) for (const dx of [-17, 0, 17]) candle(ctx, x + dx, BASE - (dx ? 61 : 65), 10, time, heroX);
    },
  };
}

const FLAMINGOS = [560, 596, 1180] as const;

/** Flamant noir aux yeux rouges, égaré d'un jardin perdu. */
function drawFlamingo(ctx: Context, x: number, time: number): void {
  const dip = Math.sin(time * 0.8 + x) * 2;
  stroke(ctx, RED_DARK, 1.5, [[x, BASE - 25], [x - 1, BASE]]);
  stroke(ctx, RED_DARK, 1.5, [[x + 3, BASE - 25], [x + 7, BASE - 14], [x, BASE - 12]]);
  ellipse(ctx, '#241722', x + 3, BASE - 30, 12, 7, -0.16);
  ellipse(ctx, '#4b2a3c', x + 5, BASE - 31, 8, 4, -0.1);
  ctx.strokeStyle = '#241722';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(x - 6, BASE - 32);
  ctx.bezierCurveTo(x - 20, BASE - 40, x + 2, BASE - 50, x - 9, BASE - 59 + dip);
  ctx.stroke();
  disc(ctx, '#241722', x - 10, BASE - 60 + dip, 3.4);
  shape(ctx, BONE, [[x - 13, BASE - 61 + dip], [x - 19, BASE - 58 + dip], [x - 19, BASE - 53 + dip], [x - 12, BASE - 57.6 + dip]]);
  disc(ctx, RED, x - 11, BASE - 61 + dip, 0.9);
}

const CANDLES = [[260, 9], [272, 15], [283, 7], [810, 12], [822, 18], [833, 8], [1330, 14], [1342, 8]] as const;

function createOfferings(scale: number): Layer {
  const width = 1440;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(71);
    signpost(ctx, 120, ['Le Rituel', 'Chut, il dort'], { board: '#37222f', shade: INK, ink: BONE });
    for (const [x, height] of CANDLES) {
      ellipse(ctx, BONE_SHADE, x, BASE, 5, 1.4);
      candle(ctx, x, BASE, height);
    }
    // Masques cloués sur des pieux
    for (const [x, height, face] of [[390, 62, 1], [426, 48, 2], [960, 58, 3], [1000, 44, 0]] as const) {
      stroke(ctx, INK, 3, [[x, BASE], [x + 1, BASE - height]]);
      shape(ctx, RED_DARK, [[x - 5, BASE - height + 4], [x + 6, BASE - height + 4], [x + 8, BASE - height + 26], [x + 1, BASE - height + 20], [x - 6, BASE - height + 27]]);
      mask(ctx, x, BASE - height, 1.5, face);
    }
    // Roses noires
    for (let i = 0; i < 26; i++) {
      const x = 660 + random() * 100;
      const h = 8 + random() * 15;
      stroke(ctx, '#33202a', 1.2, [[x, BASE], [x + 1, BASE - h]]);
      disc(ctx, i % 3 ? '#4c1524' : RED_DARK, x + 1, BASE - h, 2.8);
      disc(ctx, INK, x + 1.4, BASE - h, 1.1);
    }
    for (let i = 0; i < 50; i++) tuft(ctx, random, '#2a1822', 10 + random() * (width - 20), BASE + 1, 4 + random() * 6);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const [x, height] of CANDLES) if (isVisible(x)) candle(ctx, x, BASE, height, time, heroX);
      for (const x of FLAMINGOS) if (isVisible(x)) drawFlamingo(ctx, x, time);
    },
  };
}

/** Dalles d'obsidienne gravées de signes. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(91);
    box(ctx, vertical(ctx, 0, depth, '#33222f', '#1a121b', '#0b0810'), 0, 0, width, depth);
    brush(ctx, random, 170, [fade('#5a3a4a', 0.3), fade(INK, 0.4)], 0, 8, width - 34, depth, 0.1);
    for (let x = 0; x < width; x += 96) stroke(ctx, INK, 1.8, [[x + 1, 6], [x + 1, depth]]);
    stroke(ctx, INK, 1.8, [[0, 52], [width, 52]]);
    for (let i = 0; i < 10; i++) {
      const x = i * 96 + 48;
      const y = 30;
      halo(ctx, RED, x, y, 24, 0.4);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 9.5, 0, Math.PI * 2);
      ctx.stroke();
      const spokes = 5 + (i % 3);
      for (let n = 0; n < spokes; n++) {
        const angle = (n / spokes) * Math.PI * 2 - Math.PI / 2;
        stroke(ctx, RED, 1.4, [[x, y], [x + Math.cos(angle) * 9.5, y + Math.sin(angle) * 9.5]]);
        disc(ctx, RED, x + Math.cos(angle) * 12.6, y + Math.sin(angle) * 12.6, 1);
      }
    }
    box(ctx, STONE_LIGHT, 0, 0, width, 6);
    box(ctx, '#93687a', 0, 0, width, 1.8);
  });
}

/** Ronces et mains tendues, tout près. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(103);
    const surface = relief(width, height - 10, [[2, 5, 0], [5, 3, 1]]);
    hill(ctx, INK, width, surface);
    box(ctx, INK, 0, height - 4, width, 4);
    for (const x of [160, 540, 900, 1290]) {
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        const reach = 40 + random() * 50;
        const side = i % 2 ? 1 : -1;
        const top = height - 30 - random() * 34;
        ctx.beginPath();
        ctx.moveTo(x, height);
        ctx.quadraticCurveTo(x + side * reach * 0.4, top - 14, x + side * reach, top + 18);
        ctx.stroke();
        for (let n = 1; n < 6; n++) {
          const t = n / 6;
          const px = x + side * reach * (0.8 * t * (1 - t) + t * t);
          const py = height * (1 - t) ** 2 + 2 * t * (1 - t) * (top - 14) + t * t * (top + 18);
          shape(ctx, INK, [[px - 2, py], [px + side * 2, py - 6], [px + 2, py]]);
        }
      }
    }
    for (const x of [350, 720, 1110]) {
      for (const [dx, h] of [[0, 46], [22, 36]] as const) {
        shape(ctx, INK, [[x + dx - 4, height], [x + dx - 3, height - h], [x + dx + 3, height - h], [x + dx + 4, height]]);
        for (let finger = 0; finger < 5; finger++) stroke(ctx, INK, 1.9, [[x + dx, height - h], [x + dx - 8 + finger * 4, height - h - 12 - (2 - Math.abs(finger - 2)) * 3]]);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un autel couvert de cire ; haute, un arc de fer forgé. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width);
    if (height > 60) {
      const posts = [6, width / 2, width - 6];
      for (let i = 1; i < posts.length; i++) {
        const left = posts[i - 1]!;
        const middle = (left + posts[i]!) / 2;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(left, 52);
        ctx.quadraticCurveTo(left + 4, 20, middle, 11);
        ctx.quadraticCurveTo(posts[i]! - 4, 20, posts[i]!, 52);
        ctx.stroke();
        stroke(ctx, INK, 1.4, [[middle, 10], [middle, 24]]);
        mask(ctx, middle, 31, 1.2, i);
      }
      for (const x of posts) {
        box(ctx, INK, x - 3.4, 6, 6.8, height);
        box(ctx, STONE_LIGHT, x - 2.4, 6, 1.4, height);
      }
    } else {
      box(ctx, STONE, 3, 4, width - 6, height);
      const bays = Math.round(width / 34);
      for (let i = 0; i < bays; i++) gothicArch(ctx, STONE_DARK, (width * (i + 0.5)) / bays, height, 11, height - 13);
    }
    box(ctx, STONE_DARK, 0, 0, width, 9);
    box(ctx, STONE_LIGHT, 0, -0.6, width, 3.4);
    for (let x = 6; x < width - 4; x += 5 + random() * 8) {
      const drip = 3 + random() * 9;
      box(ctx, BONE_SHADE, x, 0, 2.6, drip);
      disc(ctx, BONE_SHADE, x + 1.3, drip, 1.3);
    }
    box(ctx, BONE, 2, -0.8, width - 4, 2);
  });
}

/** Braises qui montent, et brume au ras du sol. */
function drawEmbers(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 60;
  for (let i = 0; i < 34; i++) {
    const rise = (hash(i) + time * (0.05 + hash(i + 5) * 0.07)) % 1;
    const drift = hash(i + 40) * span - camera * (0.4 + hash(i + 9) * 0.7) + Math.sin(time * 1.3 + i) * 12;
    const x = (((drift % span) + span) % span) - 30;
    disc(ctx, fade(i % 3 ? EMBER : RED, (1 - rise) * 0.9), x, height * (1 - rise), 0.7 + hash(i + 70) * 1.1);
  }
  for (let i = 0; i < 6; i++) {
    const reach = span + 260;
    const drift = hash(i + 80) * reach + time * (6 + i * 2) - camera * 0.8;
    const x = (((drift % reach) + reach) % reach) - 130;
    ellipse(ctx, fade('#c98593', 0.1), x, height - GROUND_DEPTH - 4 - hash(i) * 12, 130, 9);
  }
}

/** Le Rituel : une éclipse, un chœur, et quatre musiciens sans visage. */
export function createRitual(scale: number): Decor {
  return {
    layers: [createSpires, createNave, createAltar, createGraveyard, createOfferings].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [STONE_LIGHT, '#93687a', EMBER],
    snowy: false,
    grass: ['#33202a', '#4c1524'],
    birds: { body: '#0d0a12', wing: '#3a2a3a', beak: '#b81f2b' },
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawEclipse,
    drawWeather: drawEmbers,
  };
}
