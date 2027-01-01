import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, relief, roundTree, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#4a5688';
const INK = '#0f1730';
const NIGHT = '#1a2550';
/** Lueur des lampadaires et des fenêtres, orangée pour ne pas être prise pour une pièce. */
const LAMP = '#ffb27a';
const LAMP_LIGHT = '#ffe2c4';
const SCREEN = '#9fd0ff';
const TRIM = '#c3cdec';
const TRIM_SHADE = '#8a98c6';
const LAWN = '#2c5058';
const LAWN_LIGHT = '#3f6d6c';
const LEAF = '#1d3a4c';
const LEAF_LIGHT = '#2f5862';
const RED = '#e0454a';

/** Nuit claire de fin d'été, rosie à l'horizon par les lumières de la ville. */
function createNight(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#0f1a42', '#223468', '#46528f', '#8a6f9c', '#d69a94'), 0, 0, width, height);
    const random = seeded(71);
    for (let i = 0; i < 150; i++) disc(ctx, fade('#ffffff', 0.25 + random() * 0.65), random() * width, random() ** 1.5 * horizon * 0.72, 0.4 + random() * 0.8);
    const x = width * 0.74;
    const y = horizon * 0.24;
    halo(ctx, '#cfdcff', x, y, 90, 0.5);
    disc(ctx, '#eef3ff', x, y, 15);
    for (const [dx, dy, r] of [[-5, -3, 3], [4, 4, 4], [5, -6, 2]] as const) disc(ctx, '#d3def6', x + dx, y + dy, r);
    for (let i = 0; i < 7; i++) {
      const cx = hash(i + 5) * width;
      const cy = horizon * (0.18 + hash(i + 25) * 0.5);
      for (let n = 0; n < 6; n++) ellipse(ctx, fade('#7c84bb', 0.2), cx + (n - 2.5) * 22, cy - Math.sin((n / 5) * Math.PI) * 5, 26, 4.4);
    }
  });
}

/** Collines où d'autres lotissements s'étendent à perte de vue. */
function createHills(scale: number): Layer {
  const width = 1100;
  const lights: Point[] = [];
  const painting = paint(width, BASE, scale, (ctx) => {
    const back = domes(width, BASE - 62, [[160, 260, 52], [560, 300, 66], [930, 240, 44]]);
    hill(ctx, '#5a5c96', width, back);
    const front = relief(width, BASE - 50, [[2, 12, 0.6], [5, 5, 2]]);
    hill(ctx, '#404b84', width, front);
    const random = seeded(19);
    for (let i = 0; i < 190; i++) {
      const x = 4 + random() * (width - 8);
      const y = front(x) + 4 + random() * 34;
      if (i % 9 === 0) lights.push([x, y]);
      else disc(ctx, fade(LAMP, 0.45 + random() * 0.4), x, y, 0.6 + random() * 0.6);
    }
    mist(ctx, width, BASE - 70, BASE, 0.5, HAZE);
  });
  return {
    ...painting,
    depth: 0.04,
    chimneys: [],
    animate(ctx, time, isVisible) {
      lights.forEach(([x, y], i) => {
        if (isVisible(x)) disc(ctx, fade(LAMP_LIGHT, 0.45 + Math.sin(time * 1.7 + i * 2) * 0.35), x, y, 1.1);
      });
    },
  };
}

interface House {
  x: number;
  width: number;
  /** Murs jusqu'à la gouttière. */
  height: number;
  wall: string;
  shade: string;
  roof: string;
  roofLight: string;
}

/** Fenêtre à guillotine, éclairée par une lampe ou par la télévision. */
function sash(ctx: Context, x: number, y: number, width: number, height: number, light: string | undefined, shutter: string): void {
  if (light) halo(ctx, light, x + width / 2, y + height / 2, width * 1.7, 0.4);
  for (const side of [-1, 1]) box(ctx, shutter, side < 0 ? x - width * 0.36 : x + width * 1.06, y - 1, width * 0.3, height + 2);
  box(ctx, TRIM, x - 1.6, y - 1.6, width + 3.2, height + 3.2);
  box(ctx, light ?? '#26345f', x, y, width, height);
  if (light) box(ctx, fade('#ffffff', 0.35), x, y, width, height * 0.3);
  else shape(ctx, fade('#8fa6dc', 0.35), [[x, y + height * 0.7], [x + width * 0.7, y], [x + width, y], [x, y + height]]);
  box(ctx, TRIM, x + width / 2 - 0.6, y, 1.2, height);
  box(ctx, TRIM, x, y + height / 2 - 0.6, width, 1.2);
  box(ctx, TRIM_SHADE, x - 2.4, y + height + 1.4, width + 4.8, 1.8);
}

/** Pignon à deux pans, avec son débord. */
function gable(ctx: Context, { wall, roof, roofLight }: House, left: number, right: number, eave: number, rise: number): void {
  const middle = (left + right) / 2;
  shape(ctx, wall, [[left, eave + 1], [middle, eave - rise], [right, eave + 1]]);
  shape(ctx, roof, [[left - 8, eave + 5], [middle, eave - rise - 5], [right + 8, eave + 5], [right + 3, eave + 7], [middle, eave - rise + 3], [left - 3, eave + 7]]);
  stroke(ctx, roofLight, 1, [[left - 8, eave + 4.6], [middle, eave - rise - 5]]);
}

function siding(ctx: Context, color: string, x: number, y: number, width: number, height: number): void {
  for (let line = y + 5; line < y + height; line += 5) box(ctx, color, x, line, width, 0.9);
}

/** Rangée du fond : toits en ombres chinoises, poteaux et fils qui pendent. */
function createBlock(scale: number): Layer {
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(27);
    const ground = relief(width, BASE - 24, [[3, 3, 1]]);
    for (let x = 30; x < width; x += 74) roundTree(ctx, random, x, BASE - 26, 46 + random() * 26, '#2c3a72', '#36467f', '#232f60');
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 119;
      const w = 74 + hash(i) * 16;
      const top = BASE - 62 - hash(i + 9) * 10;
      const color = ['#333f78', '#3a4681', '#2f3a70'][i % 3]!;
      box(ctx, color, x, top, w, BASE - top);
      shape(ctx, '#27315f', [[x - 6, top + 2], [x + w * 0.24, top - 24], [x + w * 0.8, top - 24], [x + w + 6, top + 2]]);
      if (i % 2) box(ctx, '#27315f', x + w * 0.66, top - 36, 8, 16);
      for (let n = 0; n < 3; n++) {
        const lit = hash(i * 7 + n) > 0.42;
        const wx = x + 9 + n * (w - 22) * 0.44;
        if (lit) halo(ctx, LAMP, wx + 4, top + 17, 15, 0.4);
        box(ctx, lit ? (hash(i + n * 5) > 0.75 ? SCREEN : LAMP) : '#222c58', wx, top + 11, 9, 12);
        box(ctx, color, wx + 4, top + 11, 1, 12);
      }
    }
    hill(ctx, '#2a3a68', width, ground);
    // Poteaux électriques, fils tendus d'un bord à l'autre
    for (let x = 60; x < width; x += 216) {
      stroke(ctx, NIGHT, 2.6, [[x, BASE - 10], [x, BASE - 140]]);
      for (const [y, half] of [[-134, 15], [-124, 11]] as const) stroke(ctx, NIGHT, 2, [[x - half, BASE + y], [x + half, BASE + y]]);
      box(ctx, NIGHT, x + 3, BASE - 118, 7, 11);
    }
    ctx.strokeStyle = NIGHT;
    ctx.lineWidth = 0.8;
    for (let x = 60 - 216; x < width; x += 216) for (const [dx, y] of [[-14, -135], [14, -135], [0, -125]] as const) {
      ctx.beginPath();
      ctx.moveTo(x + dx, BASE + y);
      ctx.quadraticCurveTo(x + dx + 108, BASE + y + 22, x + dx + 216, BASE + y);
      ctx.stroke();
    }
    mist(ctx, width, BASE - 80, BASE, 0.55, HAZE);
  });
  return { ...painting, depth: 0.16, chimneys: [[14 + 119 + 60, BASE - 104], [14 + 5 * 119 + 58, BASE - 104]] };
}

const HOUSES: readonly House[] = [
  { x: 40, width: 208, height: 78, wall: '#8f9cc9', shade: '#7482b4', roof: '#2b3563', roofLight: '#5a6aa3' },
  { x: 420, width: 196, height: 84, wall: '#a88c9f', shade: '#8d7189', roof: '#38294f', roofLight: '#735a86' },
  { x: 780, width: 220, height: 76, wall: '#7fa0ab', shade: '#64858f', roof: '#263f55', roofLight: '#557a92' },
];
const STREET = 1130;
/** Cuisine où quelqu'un attend. */
const KITCHEN = { x: 806, y: BASE - 78, width: 58, height: 36 };
const FLAG: Point = [246, BASE - 74];
const SPRINKLER = 700;

/** Pavillon : garage, perron à colonnes, deux pignons et tout ce qu'il faut de volets. */
function drawHouse(ctx: Context, house: House, index: number): void {
  const { x, width, height, wall, shade, roof, roofLight } = house;
  const top = BASE - 16 - height;
  const garage = width * 0.42;
  box(ctx, '#6b4f63', x + width * 0.66, top - 54, 13, 40);
  box(ctx, '#8b6a7a', x + width * 0.66 - 2, top - 57, 17, 5);
  // Toit principal, bardeaux compris
  shape(ctx, roof, [[x - 9, top + 5], [x + 26, top - 42], [x + width - 26, top - 42], [x + width + 9, top + 5]]);
  for (let row = 1; row < 6; row++) stroke(ctx, fade(roofLight, 0.35), 0.8, [[x - 9 + row * 5.8 + 3, top + 5 - row * 7.8], [x + width + 6 - row * 5.8, top + 5 - row * 7.8]]);
  stroke(ctx, roofLight, 1.6, [[x + 26, top - 42], [x + width - 26, top - 42]]);
  box(ctx, wall, x, top, width, height + 4);
  siding(ctx, shade, x, top, width, height);
  box(ctx, TRIM, x - 6, top + 2, width + 12, 3);
  // Aile du garage, en avant
  const left = index % 2 ? x + width - garage : x;
  box(ctx, fade(INK, 0.25), left - 4, top + 8, garage + 8, height - 4);
  box(ctx, wall, left, top + 6, garage, height - 2);
  siding(ctx, shade, left, top + 6, garage, height - 2);
  gable(ctx, house, left, left + garage, top + 5, 34);
  disc(ctx, TRIM, left + garage / 2, top - 9, 7);
  disc(ctx, '#26345f', left + garage / 2, top - 9, 5);
  const door = { x: left + 11, y: BASE - 60, width: garage - 22, height: 46 };
  box(ctx, TRIM_SHADE, door.x - 3, door.y - 3, door.width + 6, door.height + 3);
  box(ctx, TRIM, door.x, door.y, door.width, door.height);
  for (let row = 0; row < 4; row++) for (let n = 0; n < 4; n++) {
    const w = door.width / 4;
    box(ctx, row ? '#adb9de' : '#33427a', door.x + n * w + 2, door.y + row * 11.4 + 2, w - 4, 8);
  }
  for (const side of [-1, 1]) {
    const lx = left + garage / 2 + side * (garage / 2 - 5);
    halo(ctx, LAMP, lx, BASE - 56, 24, 0.7);
    box(ctx, INK, lx - 2, BASE - 60, 4, 7);
    box(ctx, LAMP_LIGHT, lx - 1, BASE - 59, 2, 5);
  }
  // Perron
  const porch = index % 2 ? x + 8 : x + garage + 10;
  const depth = width - garage - 18;
  const entry = porch + depth * (index % 2 ? 0.64 : 0.78);
  halo(ctx, LAMP, entry, BASE - 62, 46, 0.6);
  box(ctx, TRIM, entry - 11, BASE - 63, 22, 49);
  box(ctx, ['#a33b46', '#2f5f73', '#a33b46'][index]!, entry - 8.6, BASE - 60, 17.2, 46);
  for (const y of [-55, -36]) box(ctx, fade(INK, 0.25), entry - 6, BASE + y, 12, 15);
  disc(ctx, LAMP_LIGHT, entry + 6, BASE - 37, 1.1);
  shape(ctx, roof, [[porch - 6, BASE - 78], [porch + 6, BASE - 90], [porch + depth - 4, BASE - 90], [porch + depth + 8, BASE - 78]]);
  box(ctx, TRIM, porch - 5, BASE - 79, depth + 12, 3.6);
  for (let n = 0; n < 4; n++) box(ctx, TRIM, porch + 1 + (n * (depth - 4)) / 3, BASE - 76, 3.4, 60);
  box(ctx, TRIM_SHADE, porch - 5, BASE - 18, depth + 12, 6);
  box(ctx, TRIM, porch - 5, BASE - 18, depth + 12, 1.6);
}

function shrub(ctx: Context, x: number, y: number, size: number): void {
  for (const [color, dy, r] of [[LEAF, 0, 1], [LEAF_LIGHT, -0.24, 0.62]] as const) {
    for (let i = 0; i < 6; i++) disc(ctx, color, x + (i - 2.5) * size * 0.42, y - size * (0.4 - dy) - Math.sin((i / 5) * Math.PI) * size * 0.32, size * 0.42 * r);
  }
}

/** Voiture familiale garée devant le garage. */
function wagon(ctx: Context, x: number, y: number): void {
  shape(ctx, '#7f4a5c', [[x, y - 9], [x + 3, y - 21], [x + 22, y - 24], [x + 34, y - 38], [x + 78, y - 38], [x + 92, y - 22], [x + 95, y - 8]]);
  shape(ctx, '#a96a78', [[x + 3, y - 21], [x + 22, y - 24], [x + 92, y - 22], [x + 93, y - 19], [x + 3, y - 18]]);
  shape(ctx, '#2a3767', [[x + 27, y - 24], [x + 37, y - 35], [x + 53, y - 35], [x + 53, y - 24]]);
  shape(ctx, '#2a3767', [[x + 57, y - 24], [x + 57, y - 35], [x + 76, y - 35], [x + 86, y - 24]]);
  shape(ctx, fade('#9fb4e6', 0.45), [[x + 30, y - 25], [x + 39, y - 35], [x + 44, y - 35], [x + 35, y - 25]]);
  box(ctx, '#5a3247', x, y - 11, 95, 4);
  for (const dx of [19, 75]) {
    disc(ctx, INK, x + dx, y - 7, 8);
    disc(ctx, TRIM_SHADE, x + dx, y - 7, 3.8);
  }
  ellipse(ctx, LAMP_LIGHT, x + 3.4, y - 16, 1.8, 2.4);
  box(ctx, RED, x + 91, y - 18, 3, 5);
}

/** Les pavillons, tous pareils ou presque, et leurs pelouses tondues au cordeau. */
function createHouses(scale: number): Layer {
  const painting = paint(STREET, BASE, scale, (ctx) => {
    const random = seeded(35);
    for (const [x, size] of [[14, 104], [330, 124], [690, 116], [1062, 128]] as const) roundTree(ctx, random, x < 40 ? 352 : x, BASE - 16, size, LEAF, LEAF_LIGHT, '#2b2646');
    HOUSES.forEach((house, i) => drawHouse(ctx, house, i));
    const [first, second, third] = HOUSES as [House, House, House];
    // Étages et salons
    sash(ctx, first.x + 104, BASE - 74, 17, 28, LAMP, '#3b4a86');
    sash(ctx, first.x + 134, BASE - 74, 17, 28, LAMP, '#3b4a86');
    sash(ctx, second.x + 20, BASE - 74, 17, 28, undefined, '#5b4666');
    sash(ctx, third.x + 112, BASE - 74, 17, 28, undefined, '#3f6070');
    // Cuisine ouverte sur la rue : un pichet de thé glacé et une assiette de cookies
    const { x, y, width, height } = KITCHEN;
    box(ctx, third.wall, x - 18, y - 6, width + 36, 68);
    siding(ctx, third.shade, x - 18, y - 6, width + 36, 68);
    halo(ctx, LAMP, x + width / 2, y + height / 2, 74, 0.55);
    box(ctx, TRIM, x - 3, y - 3, width + 6, height + 6);
    box(ctx, vertical(ctx, y, y + height, '#ffd9b4', '#f0a877'), x, y, width, height);
    box(ctx, '#c4805f', x, y + 3, 16, 14);
    box(ctx, '#c4805f', x + 42, y + 3, 16, 14);
    stroke(ctx, INK, 0.9, [[x + 29, y], [x + 29, y + 7]]);
    shape(ctx, RED, [[x + 23, y + 12], [x + 26, y + 7], [x + 32, y + 7], [x + 35, y + 12]]);
    box(ctx, '#8d5a55', x, y + height - 7, width, 7);
    shape(ctx, '#c9713f', [[x + 11, y + height - 19], [x + 19, y + height - 19], [x + 18, y + height - 7], [x + 12, y + height - 7]]);
    stroke(ctx, TRIM, 1.2, [[x + 19, y + height - 17], [x + 22, y + height - 14], [x + 18.6, y + height - 10]]);
    ellipse(ctx, TRIM, x + 42, y + height - 7, 10, 2);
    for (let i = 0; i < 6; i++) ellipse(ctx, i % 2 ? '#a5673f' : '#8a5233', x + 36 + (i % 3) * 5.4 + (i > 2 ? 2 : 0), y + height - 9 - (i > 2 ? 2.4 : 0), 3, 1.5);
    // Pelouses, allées et bordures
    hill(ctx, LAWN, STREET, () => BASE - 15);
    for (let i = 0; i < 15; i++) box(ctx, fade(LAWN_LIGHT, 0.35), i * 76, BASE - 15, 38, 15);
    HOUSES.forEach((house, i) => {
      const garage = house.width * 0.42;
      const left = i % 2 ? house.x + house.width - garage : house.x;
      shape(ctx, '#6f7aa8', [[left + 9, BASE - 15], [left + garage - 9, BASE - 15], [left + garage + 6, BASE], [left - 6, BASE]]);
      const start = i % 2 ? house.x + 12 : house.x + garage + 14;
      for (let n = 0; n < 4; n++) shrub(ctx, start + n * 19 + (n > 1 && !(i % 2) ? 28 : 0), BASE - 13, 11);
    });
    wagon(ctx, 516, BASE - 1);
    // Panier de basket et poubelles sorties
    stroke(ctx, INK, 3, [[300, BASE - 4], [300, BASE - 92], [290, BASE - 98]]);
    box(ctx, TRIM, 272, BASE - 116, 26, 24);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(279, BASE - 106, 11, 9);
    stroke(ctx, RED, 1.8, [[277, BASE - 95], [291, BASE - 95]]);
    for (let i = 0; i < 4; i++) stroke(ctx, fade('#ffffff', 0.6), 0.7, [[278 + i * 4, BASE - 94], [280 + i * 2.6, BASE - 85]]);
    mist(ctx, STREET, BASE - 60, BASE, 0.28, HAZE);
  });
  return {
    ...painting,
    depth: 0.4,
    chimneys: [[HOUSES[0]!.x + 208 * 0.66 + 6, BASE - 154]],
    animate(ctx, time, isVisible) {
      // Télé qui change de plan, seule lumière du salon
      if (isVisible(470)) {
        const cut = hash(Math.floor(time * 2.3));
        const x = 440 + 34;
        box(ctx, TRIM, x - 1.6, BASE - 75.6, 20.2, 31.2);
        box(ctx, '#4a64a8', x, BASE - 74, 17, 28);
        halo(ctx, cut > 0.6 ? '#ffc7d8' : SCREEN, x + 8.5, BASE - 58, 34, 0.35 + cut * 0.4);
        box(ctx, fade(cut > 0.6 ? '#ffe3ea' : '#dff0ff', 0.35 + cut * 0.5), x, BASE - 74, 17, 28);
        ellipse(ctx, INK, x + 8.5, BASE - 50, 4, 4.6);
        box(ctx, INK, x + 2.5, BASE - 48, 12, 2.4);
        box(ctx, TRIM, x, BASE - 60.6, 17, 1.2);
      }
      // Drapeau du perron
      if (isVisible(FLAG[0])) {
        const [fx, fy] = FLAG;
        stroke(ctx, TRIM, 1.6, [[fx - 6, fy + 16], [fx + 16, fy - 14]]);
        const wave = (t: number) => Math.sin(time * 2.4 - t * 4) * 2 * t;
        for (let row = 0; row < 7; row++) {
          const y = fy - 13 + row * 2.6;
          shape(ctx, row % 2 ? '#e8ecfa' : RED, [0, 0.5, 1].map((t): Point => [fx + 16 + t * 28, y + wave(t)]).concat([1, 0.5, 0].map((t): Point => [fx + 16 + t * 28, y + 2.7 + wave(t)])));
        }
        shape(ctx, '#2f468f', [[fx + 16, fy - 13], [fx + 28, fy - 13 + wave(0.43)], [fx + 28, fy - 2.6 + wave(0.43)], [fx + 16, fy - 2.6]]);
        for (let i = 0; i < 6; i++) disc(ctx, '#ffffff', fx + 18.6 + (i % 3) * 3.4, fy - 10.4 + Math.floor(i / 3) * 4.6 + wave(0.2), 0.7);
      }
      // Arroseur automatique, qui n'attend personne
      if (isVisible(SPRINKLER)) {
        const turn = Math.sin(time * 1.3);
        for (let i = 0; i < 26; i++) {
          const t = (hash(i) + time * 1.4) % 1;
          const reach = (26 + hash(i + 40) * 26) * turn;
          disc(ctx, fade('#d6e8ff', 0.75 * (1 - t)), SPRINKLER + reach * t, BASE - 12 - Math.sin(t * Math.PI) * (20 + hash(i + 9) * 8), 0.9);
        }
        box(ctx, INK, SPRINKLER - 1.2, BASE - 14, 2.4, 6);
      }
    },
  };
}

const VERGE = 1240;
const LAMPS = [130, 540, 950] as const;
const LAMP_HEIGHT = 158;
/** Réverbère dont l'ampoule fatigue. */
const TIRED = 1;

function glow(lamp: number, time: number): number {
  if (lamp !== TIRED) return 1;
  return hash(Math.floor(time * 14)) > 0.9 || time % 6 < 0.16 ? 0.35 : 0.9;
}

/** Bord du trottoir : réverbères, clôtures blanches, boîtes aux lettres. */
function createVerge(scale: number): Layer {
  const painting = paint(VERGE, BASE, scale, (ctx) => {
    // Clôture blanche, par tronçons
    for (const [from, count] of [[186, 17], [640, 21], [1010, 15]] as const) {
      const length = count * 11;
      for (const y of [-27, -13]) box(ctx, TRIM_SHADE, from, BASE + y, length, 3);
      for (let i = 0; i < count; i++) {
        const x = from + i * 11 + 2;
        shape(ctx, TRIM, [[x, BASE], [x, BASE - 32], [x + 3.4, BASE - 37], [x + 6.8, BASE - 32], [x + 6.8, BASE]]);
        box(ctx, fade(NIGHT, 0.22), x + 4.8, BASE - 32, 2, 32);
      }
    }
    for (const [x, size] of [[178, 14], [404, 17], [630, 13], [886, 18], [1190, 16]] as const) shrub(ctx, x, BASE, size);
    signpost(ctx, 66, ['Prime Time'], { board: '#3f5a94', shade: '#1b2750', ink: '#f1f5ff' });
    // Surveillance des voisins
    stroke(ctx, TRIM_SHADE, 2.4, [[462, BASE], [462, BASE - 66]]);
    box(ctx, INK, 435, BASE - 88, 54, 30);
    box(ctx, TRIM, 436.6, BASE - 86.4, 50.8, 26.8);
    ellipse(ctx, INK, 462, BASE - 78, 9, 4.4);
    disc(ctx, TRIM, 462, BASE - 78, 2.8);
    disc(ctx, RED, 462, BASE - 78, 1.5);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = '600 9px "Barlow Condensed", sans-serif';
    ctx.fillText('ON VOUS VOIT', 462, BASE - 65);
    // Boîtes aux lettres, l'une débordant de courrier
    for (const [x, full] of [[366, false], [860, true]] as const) {
      stroke(ctx, '#5a4a63', 3.6, [[x, BASE], [x, BASE - 26]]);
      ctx.fillStyle = '#7f8ec4';
      ctx.beginPath();
      ctx.moveTo(x - 13, BASE - 26);
      ctx.lineTo(x - 13, BASE - 35);
      ctx.arc(x - 6, BASE - 35, 7, Math.PI, 0);
      ctx.lineTo(x + 14, BASE - 42);
      ctx.lineTo(x + 14, BASE - 26);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 6, BASE - 35, 7, Math.PI, 0);
      ctx.lineTo(x + 1, BASE - 26);
      ctx.lineTo(x - 13, BASE - 26);
      ctx.fillStyle = full ? INK : '#5c6ba4';
      ctx.fill();
      if (full) for (let i = 0; i < 4; i++) shape(ctx, i % 2 ? '#ffffff' : TRIM, [[x - 18 - i, BASE - 28 - i * 2.4], [x - 4, BASE - 30 - i * 2.4], [x - 4, BASE - 28 - i * 2.4], [x - 18 - i, BASE - 26 - i * 2.4]]);
      stroke(ctx, RED, 1.8, [[x + 9, BASE - 36], [x + 9, BASE - 48], [x + 14, BASE - 48]]);
    }
    // Bouche d'incendie
    box(ctx, RED, 596, BASE - 20, 11, 20);
    ellipse(ctx, RED, 601.5, BASE - 20, 5.5, 5);
    box(ctx, '#a82c38', 603.4, BASE - 20, 3.6, 20);
    box(ctx, RED, 592, BASE - 14, 19, 5);
    box(ctx, '#a82c38', 593.6, BASE - 3, 15.8, 3);
    // Poubelles du mardi, et le vélo laissé contre la clôture
    for (const [x, color] of [[1096, '#3a5a72'], [1118, '#44508a']] as const) {
      shape(ctx, color, [[x - 9, BASE - 31], [x + 9, BASE - 31], [x + 7, BASE], [x - 7, BASE]]);
      box(ctx, fade('#ffffff', 0.25), x - 10, BASE - 34, 20, 4);
      disc(ctx, INK, x + 5, BASE - 2.6, 2.6);
    }
    for (const x of LAMPS) {
      stroke(ctx, INK, 4.4, [[x, BASE], [x, BASE - LAMP_HEIGHT + 14]]);
      stroke(ctx, '#3c4a80', 1.2, [[x - 1, BASE - 20], [x - 1, BASE - LAMP_HEIGHT + 16]]);
      box(ctx, INK, x - 5, BASE - 18, 10, 18);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x, BASE - LAMP_HEIGHT + 16);
      ctx.quadraticCurveTo(x + 2, BASE - LAMP_HEIGHT - 4, x + 28, BASE - LAMP_HEIGHT);
      ctx.stroke();
      shape(ctx, INK, [[x + 22, BASE - LAMP_HEIGHT - 4], [x + 46, BASE - LAMP_HEIGHT - 1], [x + 48, BASE - LAMP_HEIGHT + 4], [x + 20, BASE - LAMP_HEIGHT + 4]]);
    }
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      LAMPS.forEach((lamp, n) => {
        const x = lamp + 34;
        if (![-70, 0, 70].some((dx) => isVisible(x + dx))) return;
        const top = BASE - LAMP_HEIGHT + 4;
        const power = glow(n, time);
        // Cône tamisé, puis sa flaque sur le trottoir
        for (const [half, alpha] of [[66, 0.13], [44, 0.14]] as const) shape(ctx, vertical(ctx, top, BASE, fade(LAMP, alpha * 2 * power), fade(LAMP, alpha * 0.25 * power)), [[x - 10, top], [x + 10, top], [x + half, BASE], [x - half, BASE]]);
        halo(ctx, LAMP, x, top + 2, 46, 0.75 * power);
        ellipse(ctx, fade(LAMP_LIGHT, 0.5 + power * 0.5), x, top + 0.6, 11, 2.2);
        // Papillons de nuit
        for (let i = 0; i < 5; i++) {
          const angle = time * (1.6 + hash(i + n) * 2) + i * 1.9;
          disc(ctx, fade('#fff1e2', 0.85), x + Math.cos(angle) * (9 + i * 3.6), top + 10 + Math.sin(angle * 1.7) * 9, 0.8);
        }
      });
    },
  };
}

/** Trottoir de béton, caniveau, puis la chaussée. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(83);
    box(ctx, vertical(ctx, 0, depth, '#36406b', '#262e55', '#171d3c'), 0, 0, width, depth);
    for (let i = 0; i < 500; i++) disc(ctx, fade(i % 3 ? '#4b5788' : '#121836', 0.5), 2 + random() * (width - 4), 28 + random() * (depth - 28), 0.6 + random());
    // Marquage de la chaussée, plaque d'égout
    for (let x = 20; x < width; x += 120) shape(ctx, fade('#c9d3f2', 0.75), [[x, 60], [x + 56, 60], [x + 53, 65], [x - 3, 65]]);
    ellipse(ctx, INK, 430, 46, 20, 4.4);
    ellipse(ctx, '#4a5688', 430, 45.4, 18, 3.6);
    for (let i = 0; i < 4; i++) stroke(ctx, INK, 0.8, [[417 + i * 8, 43.6], [419 + i * 8, 47.4]]);
    // Dalles et bordure
    box(ctx, '#7480ae', 0, 0, width, 15);
    box(ctx, '#a3aed6', 0, 0, width, 2.6);
    box(ctx, '#525e92', 0, 15, width, 9);
    box(ctx, '#8793c2', 0, 15, width, 1.8);
    box(ctx, INK, 0, 24, width, 2.2);
    for (let x = 0; x < width; x += 48) {
      stroke(ctx, fade(INK, 0.5), 1, [[x + 5, 1], [x + 1, 15]]);
      box(ctx, fade(INK, 0.35), x + 24, 15, 1, 9);
    }
    for (const x of [210, 700]) {
      box(ctx, INK, x, 17, 40, 7);
      for (let i = 0; i < 5; i++) box(ctx, '#7480ae', x + 5 + i * 7, 17, 2, 7);
    }
    brush(ctx, random, 70, [fade(INK, 0.13), fade('#c9d3f2', 0.08)], 0, 0, width - 34, 26, 0);
  });
}

/** Buissons et herbes noires, d'où l'on pourrait surveiller. */
function createForeground(scale: number): Layer {
  const width = 1460;
  const height = 74;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(57);
    for (const [x, count, size] of [[70, 9, 21], [540, 7, 17], [930, 10, 23], [1290, 6, 18]] as const) {
      for (let i = 0; i < count; i++) disc(ctx, '#0b1230', x + i * size * 0.62, height - 4 - Math.sin((i / (count - 1)) * Math.PI) * size * 0.9, size * (0.8 + random() * 0.3));
      for (let i = 0; i < count * 5; i++) ellipse(ctx, i % 4 ? '#0b1230' : '#18224a', x + random() * count * size * 0.62, height - 12 - random() * size * 1.7, 4.4, 2, random() * 3);
    }
    for (const x of [400, 1210]) for (let i = 0; i < 9; i++) shape(ctx, '#0b1230', [[x + i * 5, height], [x + i * 5 + (random() - 0.5) * 20, height - 16 - random() * 18], [x + i * 5 + 3, height]]);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une terrasse de bois peint ; haute, une cabane dans les arbres. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [12, width - 12]) {
        shape(ctx, '#33284f', [[x - 6, height], [x - 4, 8], [x + 4, 8], [x + 6, height]]);
        box(ctx, '#5d4a78', x - 4, 8, 2, height - 8);
      }
      for (let y = 22; y < height - 4; y += 11) box(ctx, '#7a628f', width / 2 - 9, y, 18, 3);
      for (const x of [width / 2 - 10, width / 2 + 8]) box(ctx, '#5d4a78', x, 8, 2.4, height - 8);
      for (const x of [12, width - 12]) for (const [dx, dy] of [[-8, 16], [7, 13], [0, 22]] as const) disc(ctx, dx > 0 ? LEAF_LIGHT : LEAF, x + dx, dy, 8);
    } else {
      box(ctx, fade(INK, 0.75), 4, 8, width - 8, height - 8);
      // Treillis croisé
      ctx.save();
      ctx.beginPath();
      ctx.rect(4, 8, width - 8, height - 8);
      ctx.clip();
      for (let x = -height; x < width + height; x += 11) for (const side of [-1, 1]) stroke(ctx, '#5f6ea6', 1.5, [[x, height], [x + side * height, 0]]);
      ctx.restore();
      for (const x of [4, width / 2, width - 4]) box(ctx, TRIM, x - 3, 8, 6, height - 8);
    }
    box(ctx, height > 60 ? '#6a5484' : TRIM_SHADE, 0, 0, width, 9);
    box(ctx, height > 60 ? '#a88cc0' : '#eaf0ff', 0, -0.6, width, 3);
    for (let x = 16; x < width; x += 16) box(ctx, fade(INK, 0.35), x, 2, 1, 7);
  });
}

/** Château d'eau du comté, son feu rouge pour les avions. */
function drawWaterTower(ctx: Context, x: number, groundY: number, time: number): void {
  const color = '#39457f';
  const y = groundY - 44;
  for (const dx of [-17, -6, 6, 17]) stroke(ctx, color, 2.2, [[x + dx * 1.35, y], [x + dx, y - 72]]);
  for (const dy of [-22, -46]) stroke(ctx, color, 1.2, [[x - 22, y + dy], [x + 22, y + dy]]);
  for (const side of [-1, 1]) stroke(ctx, color, 0.9, [[x - side * 21, y - 22], [x + side * 19, y - 46]]);
  shape(ctx, color, [[x - 25, y - 74], [x - 14, y - 64], [x + 14, y - 64], [x + 25, y - 74], [x + 25, y - 96], [x - 25, y - 96]]);
  shape(ctx, '#2c3769', [[x - 27, y - 95], [x, y - 112], [x + 27, y - 95]]);
  box(ctx, fade('#93a3dc', 0.4), x - 23, y - 95, 7, 20);
  const blink = Math.max(0, Math.sin(time * 2.2)) ** 3;
  halo(ctx, '#ff5a58', x, y - 114, 16, 0.3 + blink * 0.6);
  disc(ctx, '#ff7a70', x, y - 114, 1.6);
}

/** Lucioles et nappes de brume qui glissent sur les pelouses. */
function drawFireflies(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 80;
  const place = (drift: number) => (((drift % span) + span) % span) - 40;
  for (let i = 0; i < 22; i++) {
    const pulse = Math.max(0, Math.sin(time * (0.9 + hash(i) * 0.8) + i * 2.4));
    if (pulse < 0.05) continue;
    const x = place(hash(i + 11) * span + Math.sin(time * 0.6 + i) * 24 - camera * 0.7);
    const y = height - GROUND_DEPTH - 6 - hash(i + 31) * 74 + Math.sin(time * 1.1 + i * 2) * 7;
    halo(ctx, '#c9ff9a', x, y, 7, pulse * 0.6);
    disc(ctx, fade('#efffd8', pulse), x, y, 0.9);
  }
  for (let i = 0; i < 4; i++) {
    const x = place(hash(i + 70) * span + time * 5 - camera * 0.85);
    ellipse(ctx, fade('#a9b8ee', 0.08), x, height - GROUND_DEPTH - 8 - i * 3, 90, 7);
  }
}

/** Prime Time : banlieue américaine un soir trop tranquille, réverbères tamisés et rideaux qui bougent. */
export function createSuburb(scale: number): Decor {
  return {
    layers: [createHills, createBlock, createHouses, createVerge].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#a3aed6', '#6d79ab', '#d6def6'],
    snowy: false,
    sky: (width, height, horizon) => createNight(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawWaterTower,
    drawWeather: drawFireflies,
  };
}
