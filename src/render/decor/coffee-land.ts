import { box, brush, disc, fade, halo, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, relief, roundTree, type Relief } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { drawCrownedCrane, drawLongHornCow, type Animal } from './highland-animals';

const HAZE = '#c4dcd6';
const INK = '#2a1c1a';
const EARTH = '#a9502f';
const EARTH_LIGHT = '#c86f45';
const EARTH_DARK = '#7a3626';
const LEAF = '#2f7d4a';
const LEAF_LIGHT = '#56a35a';
const LEAF_DARK = '#1f5a3c';
const WOOD = '#6e4a38';
const WOOD_LIGHT = '#96694c';
const WOOD_DARK = '#4a2f27';
const CREAM = '#f3e9d6';

function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#5fa3bd', '#a5cdce', '#f6dccb'), 0, 0, width, height);
    const x = width * 0.28;
    const y = horizon * 0.3;
    halo(ctx, '#fff3e2', x, y, 90, 0.7);
    disc(ctx, '#fff7ec', x, y, 13);
    const random = seeded(12);
    for (let i = 0; i < 9; i++) {
      const cx = random() * width;
      const cy = horizon * (0.06 + random() * 0.36);
      const size = 0.6 + random();
      for (let n = 0; n < 7; n++) {
        ctx.fillStyle = fade('#fff8f0', 0.36);
        ctx.beginPath();
        ctx.ellipse(cx + (n - 3) * 12 * size, cy - Math.sin((n / 6) * Math.PI) * 8 * size, 14 * size, 6 * size, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

/** Premières des mille collines, noyées dans la brume du matin. */
function createFarHills(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const rows = [
      { color: '#9cc3c7', surface: domes(width, BASE - 62, [[90, 150, 50], [330, 170, 66], [600, 150, 44], [830, 160, 62], [1040, 140, 40]]) },
      { color: '#86b5b2', surface: domes(width, BASE - 46, [[200, 150, 46], [450, 140, 36], [720, 170, 52], [980, 150, 46]]) },
      { color: '#72a79b', surface: domes(width, BASE - 26, [[60, 130, 40], [320, 150, 46], [560, 130, 34], [860, 160, 48]]) },
    ];
    for (const { color, surface } of rows) {
      hill(ctx, color, width, surface);
      mist(ctx, width, BASE - 100, BASE, 0.4, HAZE);
    }
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Chaîne des Virunga : cône parfait, pic déchiqueté et cratère, au-dessus des nuages. */
function createVolcanoes(scale: number): Painting {
  return paint(460, 230, scale, (ctx) => {
    const random = seeded(44);
    const volcano = (color: string, light: string, points: Point[], ridge: Point[]) => {
      shape(ctx, color, points);
      shape(ctx, light, ridge);
    };
    volcano('#7aa3b4', '#8fb5c1', [[0, 230], [44, 150], [92, 92], [106, 86], [122, 93], [134, 88], [178, 150], [236, 230]], [[0, 230], [44, 150], [92, 92], [106, 86], [100, 120], [74, 170], [50, 230]]);
    volcano('#6c97aa', '#83abb9', [[250, 230], [306, 130], [326, 84], [338, 90], [346, 52], [356, 40], [362, 62], [372, 58], [384, 104], [410, 150], [460, 230]], [[250, 230], [306, 130], [326, 84], [338, 90], [346, 52], [350, 96], [330, 150], [306, 230]]);
    volcano('#5a879b', '#739fae', [[70, 230], [142, 128], [194, 52], [214, 26], [226, 20], [240, 24], [262, 54], [316, 130], [390, 230]], [[70, 230], [142, 128], [194, 52], [214, 26], [226, 20], [216, 70], [186, 140], [150, 230]]);
    // Coulées anciennes et forêt d'altitude
    for (let i = 0; i < 26; i++) {
      const x = 150 + random() * 160;
      const y = 80 + Math.abs(x - 228) * 1.1 + random() * 60;
      stroke(ctx, fade('#4a7689', 0.45), 1.4, [[x, y], [x + (x - 228) * 0.16, y + 16 + random() * 20]]);
    }
    shape(ctx, '#e6f0f0', [[205, 38], [214, 26], [226, 20], [240, 24], [250, 38], [241, 35], [235, 44], [227, 34], [219, 45], [213, 35]]);
    mist(ctx, 460, 90, 230, 0.8, HAZE);
  });
}

function drawVolcanoes(ctx: Context, volcanoes: Painting, x: number, groundY: number, time: number): void {
  ctx.drawImage(volcanoes.image, x - 226, groundY - 242, volcanoes.width, volcanoes.height);
  // Mer de nuages accrochée aux flancs
  for (let i = 0; i < 22; i++) {
    const drift = ((hash(i) * 520 + time * (2 + hash(i + 40) * 4)) % 520) - 260;
    const edge = Math.min(1, (260 - Math.abs(drift)) / 60);
    const y = groundY - 112 - hash(i + 80) * 36;
    ctx.fillStyle = fade('#fbf6ee', 0.3 * edge);
    ctx.beginPath();
    ctx.ellipse(x + drift, y, 26 + hash(i + 20) * 26, 5 + hash(i + 60) * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Trois pirogues attelées par de longues perches, comme les pêcheurs du lac Kivu. */
function drawBoats(ctx: Context, x: number, y: number, time: number): void {
  ctx.save();
  ctx.translate(x + Math.sin(time * 0.12 + x) * 26, y + Math.sin(time * 1.3 + x) * 0.7);
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#5d4a44';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(side * 5, -3);
    ctx.quadraticCurveTo(side * 22, -13, side * 42, -10);
    ctx.stroke();
  }
  for (const [bx, by, size] of [[-17, -2.6, 0.8], [0, 0, 1], [18, -2.2, 0.8]] as const) {
    shape(ctx, '#4d3a37', [[bx - 13 * size, by - 4.4 * size], [bx - 8 * size, by - 1.6], [bx + 8 * size, by - 1.6], [bx + 13 * size, by - 4.4 * size], [bx + 8 * size, by + 2], [bx - 8 * size, by + 2]]);
    for (const px of [-4, 3]) {
      stroke(ctx, px > 0 ? '#b8493d' : '#3f6d86', 2, [[bx + px * size, by - 2], [bx + px * size, by - 6]]);
      disc(ctx, INK, bx + px * size, by - 8, 1.2);
    }
  }
  ctx.restore();
}

/** Lac Kivu, ses îles et ses pêcheurs. */
function createLake(scale: number): Layer {
  const width = 1160;
  const shore = BASE - 84;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(9);
    const islands = domes(width, shore + 2, [[150, 90, 26], [520, 70, 18], [600, 60, 24], [930, 110, 30]]);
    const points: Point[] = [];
    for (let x = 0; x <= width; x += 5) points.push([x, islands(x)]);
    shape(ctx, '#5d9a83', [[0, shore + 3], ...points, [width, shore + 3]]);
    for (let i = 0; i < 46; i++) {
      const x = 20 + random() * (width - 40);
      if (islands(x) < shore - 5) disc(ctx, random() > 0.5 ? '#4f8b77' : '#6dab8c', x, islands(x) + 1, 2 + random() * 3);
    }
    box(ctx, vertical(ctx, shore, BASE, '#b9dbdc', '#6fb0bb', '#4c95a6'), 0, shore, width, BASE - shore);
    for (let i = 0; i < 150; i++) {
      const y = shore + 2 + random() ** 1.5 * 78;
      const x = random() * (width - 40);
      stroke(ctx, fade(random() > 0.4 ? '#e8f5f0' : '#3f8496', 0.4), 0.8, [[x, y], [x + 8 + random() * 24, y]]);
    }
  });
  return {
    ...painting,
    depth: 0.12,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, y] of [[330, shore + 15], [760, shore + 11], [1060, shore + 19]] as const) if (isVisible(x)) drawBoats(ctx, x, y, time);
    },
  };
}

/** Cultures en terrasses : la même pente, répétée en marches de plus en plus plates. */
function terraces(ctx: Context, width: number, surface: Relief, colors: readonly string[], edge: string): void {
  const steps = 11;
  for (let step = 0; step < steps; step++) {
    const t = step / steps;
    const level: Relief = (x) => surface(x) + (BASE - surface(x)) * t + Math.sin(x * 0.045 + step * 2) * 1.4 * t;
    hill(ctx, edge, width, level);
    hill(ctx, colors[step % colors.length]!, width, (x) => level(x) + 1.3);
  }
}

function bananaPlant(ctx: Context, random: () => number, x: number, y: number, size: number, dark: string, light: string): void {
  shape(ctx, '#7f8f5c', [[x - size * 0.06, y + 2], [x - size * 0.035, y - size * 0.5], [x + size * 0.035, y - size * 0.5], [x + size * 0.07, y + 2]]);
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const reach = size * (0.28 + random() * 0.3);
    const rise = size * (0.62 + (1 - i / 8) * 0.5);
    const tip = rise - size * (0.12 + (i / 8) * 0.4);
    ctx.fillStyle = i % 3 ? dark : light;
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.46);
    ctx.quadraticCurveTo(x + side * reach * 0.4, y - rise - size * 0.12, x + side * reach, y - tip);
    ctx.quadraticCurveTo(x + side * reach * 0.34, y - rise + size * 0.12, x, y - size * 0.46);
    ctx.fill();
    stroke(ctx, fade(light, 0.8), 0.7, [[x, y - size * 0.47], [x + side * reach * 0.45, y - rise + size * 0.02], [x + side * reach * 0.94, y - tip]]);
  }
}

function eucalyptus(ctx: Context, random: () => number, x: number, y: number, size: number): void {
  stroke(ctx, '#b9a893', size * 0.035, [[x, y + 2], [x + size * 0.03, y - size * 0.5], [x, y - size]]);
  for (let i = 0; i < 10; i++) {
    const height = size * (0.52 + i * 0.05);
    ctx.fillStyle = i % 3 ? '#5b9079' : '#76a88c';
    ctx.beginPath();
    ctx.ellipse(x + (random() - 0.5) * size * 0.26, y - height, size * (0.12 - i * 0.006), size * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function house(ctx: Context, x: number, y: number, width: number, wall: string, chimneys: Point[]): void {
  const height = width * 0.38;
  box(ctx, wall, x, y - height, width, height + 5);
  box(ctx, fade(EARTH_DARK, 0.3), x + width * 0.72, y - height, width * 0.28, height + 5);
  box(ctx, EARTH_DARK, x, y - 1.5, width, 7);
  shape(ctx, '#a55842', [[x - 4, y - height + 1.5], [x + width * 0.14, y - height - width * 0.24], [x + width * 0.9, y - height - width * 0.24], [x + width + 4, y - height + 1.5]]);
  shape(ctx, '#c4735a', [[x - 4, y - height], [x + width * 0.14, y - height - width * 0.24], [x + width * 0.6, y - height - width * 0.24], [x + width * 0.52, y - height]]);
  box(ctx, '#3f6d86', x + width * 0.42, y - height * 0.7, width * 0.14, height * 0.7);
  for (const at of [0.16, 0.72]) {
    box(ctx, CREAM, x + width * at - 0.8, y - height * 0.72, width * 0.15 + 1.6, height * 0.36 + 1.6);
    box(ctx, '#33505c', x + width * at, y - height * 0.7, width * 0.15, height * 0.36);
  }
  chimneys.push([x + width * 0.82, y - height - width * 0.24]);
}

/** Collines cultivées en terrasses, maisons ocre et routes de terre rouge. */
function createTerraces(scale: number): Layer {
  const width = 1300;
  const chimneys: Point[] = [];
  const back = domes(width, BASE - 20, [[120, 170, 78], [700, 180, 88], [1220, 130, 40]]);
  const front = domes(width, BASE - 10, [[290, 150, 48], [880, 170, 56], [1140, 150, 40], [20, 130, 34]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(61);
    for (const [x, size] of [[96, 34], [112, 42], [130, 36], [690, 40], [708, 48], [728, 38]] as const) eucalyptus(ctx, random, x, back(x) + 2, size);
    terraces(ctx, width, back, ['#7fb67a', '#93c283', '#6ca873', '#a6cb8c'], '#588f66');
    mist(ctx, width, BASE - 100, BASE, 0.45, HAZE);
    for (const [x, size] of [[210, 34], [232, 40], [386, 32], [800, 36], [960, 42], [984, 34], [1190, 34]] as const) bananaPlant(ctx, random, x, front(x) + 3, size, '#4e9460', '#7db873');
    house(ctx, 270, front(290) + 7, 44, '#d9a184', chimneys);
    house(ctx, 850, front(872) + 7, 48, '#e0b79a', chimneys);
    house(ctx, 1120, front(1140) + 7, 40, '#cf8f70', chimneys);
    // Théiers en rangs serrés au premier plan
    terraces(ctx, width, front, ['#62a862', '#77b86c', '#549a5b'], '#3d7f51');
    // Routes de terre rouge qui serpentent
    for (const x of [330, 905]) {
      const y = front(x);
      ctx.strokeStyle = '#bd6a48';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.bezierCurveTo(x + 70, y + 16, x - 90, y + 24, x + 10, y + 34);
      ctx.bezierCurveTo(x + 60, y + 42, x - 40, y + 50, x + 40, BASE + 4);
      ctx.stroke();
    }
    mist(ctx, width, BASE - 50, BASE, 0.25, HAZE);
  });
  return { ...painting, depth: 0.3, chimneys };
}

/** Caféier chargé de cerises rouges. */
function coffeeShrub(ctx: Context, random: () => number, x: number, y: number, size: number): void {
  stroke(ctx, WOOD_DARK, size * 0.06, [[x, y + 2], [x, y - size * 0.7]]);
  for (let tier = 0; tier < 6; tier++) {
    const height = y - size * (0.16 + tier * 0.15);
    const reach = size * (0.46 - tier * 0.055);
    for (const side of [-1, 1]) {
      const endX = x + side * reach;
      const endY = height - size * 0.02 + random() * size * 0.06;
      stroke(ctx, LEAF_DARK, 1, [[x, height - size * 0.08], [endX, endY]]);
      for (let i = 1; i <= 4; i++) {
        const t = i / 4;
        const lx = x + side * reach * t;
        const ly = height - size * 0.08 * (1 - t);
        for (const up of [-1, 1]) {
          ctx.fillStyle = random() > 0.55 ? LEAF : random() > 0.4 ? LEAF_LIGHT : LEAF_DARK;
          ctx.beginPath();
          ctx.ellipse(lx, ly + up * size * 0.045, size * 0.1, size * 0.042, side * up * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (let i = 0; i < 3; i++) disc(ctx, random() > 0.25 ? RED : '#e88a4a', x + side * reach * (0.24 + i * 0.26), height + size * 0.015, size * 0.032);
    }
  }
  disc(ctx, LEAF_LIGHT, x, y - size * 0.98, size * 0.06);
}

/** Plantation de café, bananiers d'ombrage et vaches inyambo. */
function createPlantation(scale: number): Layer {
  const width = 1340;
  const surface = relief(width, BASE - 26, [[2, 6, 0.8], [5, 3, 0]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(77);
    for (const [x, size] of [[70, 84], [104, 70], [520, 88], [830, 76], [866, 92], [1250, 82]] as const) bananaPlant(ctx, random, x, surface(x) + 5, size, '#35814c', '#63aa5c');
    roundTree(ctx, random, 330, surface(330) + 5, 104, '#2f7450', '#4b9460', WOOD);
    roundTree(ctx, random, 1090, surface(1090) + 5, 96, '#2f7450', '#4b9460', WOOD);
    hill(ctx, vertical(ctx, BASE - 38, BASE, '#5fa558', '#4a8f4f'), width, surface);
    brush(ctx, random, 200, [fade('#3a7c48', 0.4), fade('#8cc474', 0.4), fade(EARTH_LIGHT, 0.3)], 0, BASE - 36, width - 34, 36, -0.03);
    for (let i = 0; i < 31; i++) {
      const x = 24 + i * 42 + random() * 8;
      if (i % 3 === 2 || (x > 170 && x < 300) || (x > 620 && x < 780) || (x > 960 && x < 1060)) continue;
      coffeeShrub(ctx, random, x, surface(x) + 9 + random() * 7, 32 + random() * 9);
    }
  });
  const cows: Animal[] = [[205, 1], [262, 6], [655, 11], [712, 4], [765, 17], [1005, 8]].map(([x, seed], i) => ({ x: x!, y: surface(x!) + 10 + (i % 3) * 4, size: 0.92, seed: seed! }));
  return {
    ...painting,
    depth: 0.56,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const cow of cows) if (isVisible(cow.x)) drawLongHornCow(ctx, cow, time);
    },
  };
}

function coffeeSack(ctx: Context, x: number, y: number, size: number): void {
  ctx.fillStyle = '#b48b62';
  ctx.beginPath();
  ctx.moveTo(x - 9 * size, y);
  ctx.bezierCurveTo(x - 13 * size, y - 10 * size, x - 10 * size, y - 20 * size, x - 6 * size, y - 21 * size);
  ctx.lineTo(x + 6 * size, y - 21 * size);
  ctx.bezierCurveTo(x + 10 * size, y - 20 * size, x + 13 * size, y - 10 * size, x + 9 * size, y);
  ctx.fill();
  ctx.fillStyle = '#cda679';
  ctx.beginPath();
  ctx.ellipse(x - 3 * size, y - 11 * size, 4.5 * size, 8 * size, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d2c20';
  ctx.beginPath();
  ctx.ellipse(x, y - 21 * size, 6.4 * size, 2.6 * size, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) disc(ctx, '#7b4a30', x + (i - 2) * 2.2 * size, y - (21.8 + (i % 2)) * size, 1.3 * size);
  ctx.save();
  ctx.translate(x + 1, y - 10 * size);
  ctx.rotate(0.5);
  ctx.fillStyle = '#6b3f2a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 2.6 * size, 3.8 * size, 0, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx, '#cda679', 0.8 * size, [[0, -3 * size], [0.6 * size, 0], [0, 3 * size]]);
  ctx.restore();
}

/** Panier tressé à couvercle pointu, l'agaseke. */
function wovenBasket(ctx: Context, x: number, size: number): void {
  const row = (t: number) => size * (0.42 + Math.sin(t * Math.PI * 0.8) * 0.16);
  for (let i = 0; i < 10; i++) {
    const w = row(i / 10);
    box(ctx, i % 4 === 1 ? RED_DARK : i % 4 === 3 ? '#5b3a2e' : CREAM, x - w, BASE - (i + 1) * size * 0.1, w * 2, size * 0.1 + 0.3);
  }
  shape(ctx, CREAM, [[x - size * 0.5, BASE - size], [x, BASE - size * 1.8], [x + size * 0.5, BASE - size]]);
  shape(ctx, RED_DARK, [[x - size * 0.34, BASE - size * 1.26], [x, BASE - size * 1.8], [x + size * 0.34, BASE - size * 1.26], [x, BASE - size * 1.42]]);
}

/** Vélo de bois chargé de café. */
function woodenBike(ctx: Context, x: number): void {
  for (const wx of [x - 21, x + 21]) {
    disc(ctx, WOOD_DARK, wx, BASE - 9, 9.4);
    disc(ctx, WOOD_LIGHT, wx, BASE - 9, 6.8);
    stroke(ctx, WOOD_DARK, 1.2, [[wx - 6, BASE - 9], [wx + 6, BASE - 9]]);
    stroke(ctx, WOOD_DARK, 1.2, [[wx, BASE - 15], [wx, BASE - 3]]);
  }
  shape(ctx, WOOD, [[x - 25, BASE - 13], [x + 16, BASE - 20], [x + 20, BASE - 15], [x - 22, BASE - 8]]);
  stroke(ctx, WOOD, 3.2, [[x + 21, BASE - 9], [x + 14, BASE - 35]]);
  stroke(ctx, WOOD_DARK, 2.4, [[x + 7, BASE - 38], [x + 19, BASE - 34]]);
  coffeeSack(ctx, x - 9, BASE - 15, 0.92);
}

function sign(ctx: Context, x: number): void {
  for (const px of [x - 38, x + 38]) stroke(ctx, WOOD_DARK, 3.4, [[px, BASE + 2], [px, BASE - 50]]);
  shape(ctx, WOOD_LIGHT, [[x - 50, BASE - 59], [x + 50, BASE - 61], [x + 51, BASE - 28], [x - 49, BASE - 27]]);
  shape(ctx, WOOD, [[x - 49, BASE - 29.6], [x + 51, BASE - 30.6], [x + 51, BASE - 28], [x - 49, BASE - 27]]);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '16px "Pirata One", serif';
  ctx.fillText('Pays du café', x, BASE - 46);
  ctx.font = '12.5px "Pirata One", serif';
  ctx.fillText('avec ma pote là', x, BASE - 34);
}

/** Table en terrasse, deux cafés servis : un pour toi, un pour ta pote. */
function coffeeTable(ctx: Context, x: number): void {
  stroke(ctx, WOOD_DARK, 2.2, [[x, BASE], [x, BASE - 84]]);
  shape(ctx, RED_DARK, [[x - 40, BASE - 70], [x - 22, BASE - 83], [x, BASE - 90], [x + 22, BASE - 83], [x + 40, BASE - 70]]);
  shape(ctx, CREAM, [[x - 24, BASE - 70], [x - 12, BASE - 84], [x, BASE - 90], [x - 6, BASE - 70]]);
  shape(ctx, CREAM, [[x + 24, BASE - 70], [x + 12, BASE - 84], [x, BASE - 90], [x + 6, BASE - 70]]);
  for (const side of [-1, 1]) {
    const cx = x + side * 27;
    stroke(ctx, WOOD, 2.4, [[cx + side * 6, BASE], [cx + side * 6, BASE - 31]]);
    stroke(ctx, WOOD, 2.4, [[cx - side * 6, BASE], [cx - side * 6, BASE - 14]]);
    stroke(ctx, WOOD_LIGHT, 2.8, [[cx - side * 7, BASE - 14.6], [cx + side * 6, BASE - 14.6]]);
    for (const y of [22, 28]) stroke(ctx, WOOD_LIGHT, 1.8, [[cx + side * 6, BASE - y], [cx + side * 5, BASE - y - 2]]);
  }
  shape(ctx, WOOD_LIGHT, [[x - 18, BASE - 23], [x + 18, BASE - 23], [x + 18, BASE - 20], [x - 18, BASE - 20]]);
  for (const side of [-1, 1]) {
    const cx = x + side * 10;
    shape(ctx, CREAM, [[cx - 3.4, BASE - 29], [cx + 3.4, BASE - 29], [cx + 2.6, BASE - 23], [cx - 2.6, BASE - 23]]);
    box(ctx, '#4d2c20', cx - 3, BASE - 29.2, 6, 1.2);
  }
}

const TABLE_X = 700;

function createVerge(scale: number): Layer {
  const width = 1500;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(90);
    for (const [x, size] of [[60, 46], [112, 52], [440, 48], [900, 50], [950, 44], [1300, 52], [1430, 46]] as const) coffeeShrub(ctx, random, x, BASE + 2, size);
    sign(ctx, 270);
    coffeeSack(ctx, 520, BASE + 1, 1);
    coffeeSack(ctx, 546, BASE + 1, 1.1);
    coffeeTable(ctx, TABLE_X);
    wovenBasket(ctx, 800, 17);
    wovenBasket(ctx, 826, 13);
    woodenBike(ctx, 1060);
    coffeeSack(ctx, 1190, BASE + 1, 1.1);
    wovenBasket(ctx, 1222, 15);
    for (let i = 0; i < 80; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, i % 3 ? '#35794a' : '#5fa558', x, BASE + 1, 5 + random() * 7);
      if (i % 6 === 0) {
        stroke(ctx, LEAF_DARK, 0.9, [[x, BASE], [x, BASE - 11]]);
        for (let petal = 0; petal < 5; petal++) disc(ctx, i % 4 ? '#e9709a' : CREAM, x + Math.cos(petal * 1.26) * 1.9, BASE - 12 + Math.sin(petal * 1.26) * 1.9, 1.4);
      }
    }
  });
  const cranes: Animal[] = [[180, 3], [380, 8], [975, 5], [1130, 12], [1370, 21]].map(([x, seed]) => ({ x: x!, y: BASE + 1, size: 0.95, seed: seed! }));
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const crane of cranes) if (isVisible(crane.x)) drawCrownedCrane(ctx, crane, time);
      if (!isVisible(TABLE_X)) return;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const age = (time * 0.4 + i / 6) % 1;
          disc(ctx, fade('#ffffff', 0.35 * (1 - age)), TABLE_X + side * 10 + Math.sin(age * 7 + i) * 1.6, BASE - 31 - age * 15, 0.8 + age * 1.8);
        }
      }
    },
  };
}

/** Terre rouge latéritique, racines et grains de café enfouis. */
function createGround(scale: number): Painting {
  const width = 1000;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(52);
    box(ctx, vertical(ctx, 0, depth, EARTH_LIGHT, EARTH, '#642c24', '#3a1f20'), 0, 0, width, depth);
    brush(ctx, random, 340, [fade('#db8355', 0.3), fade(EARTH_DARK, 0.4), fade('#8f4129', 0.5)], 0, 8, width - 34, depth, 0.08);
    for (let i = 0; i < 34; i++) {
      const x = 12 + random() * (width - 30);
      const y = 24 + random() * (depth - 30);
      const size = 2 + random() * 4;
      shape(ctx, '#d98f68', [[x, y], [x + size * 0.5, y - size * 0.7], [x + size * 1.6, y - size * 0.5], [x + size * 1.9, y + size * 0.2], [x + size, y + size * 0.5]]);
    }
    for (let i = 0; i < 26; i++) {
      ctx.save();
      ctx.translate(16 + i * 38 + random() * 14, 24 + random() * 40);
      ctx.rotate(random() * 3);
      ctx.fillStyle = '#4d2519';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      stroke(ctx, '#a9502f', 1, [[0, -4.4], [0.9, 0], [0, 4.4]]);
      ctx.restore();
    }
    for (const x of [150, 470, 720, 910]) {
      stroke(ctx, '#582a20', 2, [[x, 6], [x - 4, 22], [x + 3, 38], [x - 2, 54]]);
      stroke(ctx, '#582a20', 1.2, [[x - 3, 20], [x - 15, 31], [x - 18, 42]]);
      stroke(ctx, '#582a20', 1.2, [[x + 2, 34], [x + 13, 44]]);
    }
    const lower: Point[] = [];
    for (let x = 0; x <= width; x += 5) lower.push([x, x === 0 || x === width ? 7 : 4 + random() ** 2 * 8]);
    shape(ctx, '#4f944f', [[0, 0], [width, 0], ...lower.reverse()]);
    for (let x = 2; x < width - 4; x += 3) {
      const blade = 1.4 + random() * 3.6;
      shape(ctx, random() > 0.4 ? '#7cbc64' : '#5fa558', [[x, 2], [x + (random() - 0.3) * 3, -blade], [x + 2.2, 2]]);
    }
    box(ctx, '#6fb25f', 0, 0, width, 2);
  });
}

/** Feuilles de bananier et branches de caféier en contre-jour. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const shade = '#10261f';
  const rim = '#1f4634';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(101);
    const surface = relief(width, height - 18, [[2, 7, 1], [5, 5, 0]]);
    for (const [x, size] of [[150, 74], [640, 66], [1010, 78], [1360, 70]] as const) bananaPlant(ctx, random, x, height + 8, size, shade, rim);
    for (let i = 0; i < 26; i++) {
      const x = 40 + i * 55 + random() * 20;
      const y = surface(x) + 4;
      const lean = (random() - 0.5) * 22;
      stroke(ctx, shade, 1.8, [[x, height], [x + lean, y - 34]]);
      for (let leaf = 0; leaf < 6; leaf++) {
        const t = leaf / 6;
        for (const side of [-1, 1]) {
          ctx.fillStyle = shade;
          ctx.beginPath();
          ctx.ellipse(x + lean * t + side * 6 * (1.1 - t), y - 36 * t - side * 2, 7.5 * (1.15 - t * 0.6), 2.4, side * -0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        if (leaf % 2) disc(ctx, '#7c2229', x + lean * t + 2, y - 36 * t + 2, 1.8);
      }
    }
    const ridge: Point[] = [];
    for (let x = 0; x < width; x += 12) ridge.push([x, surface(x)]);
    shape(ctx, shade, [[0, height], ...ridge, [width, surface(width)], [width, height]]);
    for (let i = 0; i < 100; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, i % 4 ? shade : rim, x, surface(x) + (i % 4 ? 2 : 9), 7 + random() * 7);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Frise imigongo : losanges et zigzags noirs, blancs et rouges. */
function imigongo(ctx: Context, x: number, y: number, width: number, height: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  box(ctx, INK, x, y, width, height);
  const half = height * 0.62;
  for (let cx = x + half; cx < x + width + half; cx += half * 2) {
    const cy = y + height / 2;
    for (const [color, size] of [[CREAM, 1], [EARTH, 0.78], [INK, 0.54], [CREAM, 0.3]] as const) {
      shape(ctx, color, [[cx - half * size, cy], [cx, cy - height * 0.5 * size], [cx + half * size, cy], [cx, cy + height * 0.5 * size]]);
    }
  }
  ctx.restore();
}

/** Basse, c'est une table de séchage du café ; haute, l'abri de la station de lavage. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width * 3 + height);
    const tall = height > 60;
    const posts = tall ? [8, width / 2, width - 8] : [8, width * 0.36, width * 0.64, width - 8];
    for (const x of posts) {
      box(ctx, WOOD_DARK, x - 2.2, 6, 4.4, height);
      box(ctx, WOOD_LIGHT, x - 1.6, 6, 1.4, height);
    }
    if (tall) {
      for (const x of posts) for (const side of [-1, 1]) if (x + side * 18 > 0 && x + side * 18 < width) stroke(ctx, WOOD_DARK, 2, [[x, 36], [x + side * 18, 20]]);
      imigongo(ctx, 2, 8, width - 4, 14);
      for (const x of [width * 0.25, width * 0.75]) coffeeSack(ctx, x, height, 0.95);
    } else {
      for (let i = 1; i < posts.length; i++) stroke(ctx, WOOD_DARK, 1.4, [[posts[i - 1]!, height - 3], [posts[i]!, 12]]);
      box(ctx, WOOD_DARK, 2, 7, width - 4, 3);
    }
    box(ctx, WOOD, 0, 2, width, 6);
    box(ctx, WOOD_LIGHT, 0, 2, width, 1.6);
    // Café qui sèche : cerises rouges et grains en parche
    for (let x = 1.4; x < width - 1; x += 1.9) disc(ctx, random() > 0.45 ? RED_DARK : random() > 0.5 ? RED : '#e9cfa6', x, 0.6 - random() * 1.4, 1.5);
  });
}

/** Le Pays du café avec ma pote là : mille collines, des volcans et deux cafés servis. */
export function createCoffeeLand(scale: number): Decor {
  const volcanoes = createVolcanoes(scale);
  return {
    layers: [createFarHills, createLake, createTerraces, createPlantation, createVerge].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [EARTH_LIGHT, EARTH, '#7cbc64'],
    snowy: false,
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY, time) => drawVolcanoes(ctx, volcanoes, x, groundY, time),
    drawWeather(ctx, { width, height, camera, time }) {
      // Nappes de brume qui traversent les vallées
      for (let i = 0; i < 7; i++) {
        const span = width + 360;
        const drift = hash(i + 7) * span + time * (3 + hash(i) * 4) - camera * 0.35;
        const x = (((drift % span) + span) % span) - 180;
        ctx.fillStyle = fade('#f4faf5', 0.13);
        ctx.beginPath();
        ctx.ellipse(x, height - GROUND_DEPTH - 30 - hash(i + 30) * 80, 120, 9 + hash(i + 50) * 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Vol d'oiseaux au-dessus du lac
      for (let i = 0; i < 9; i++) {
        const x = (((time * 11 - camera * 0.04 + i * 9 + (i % 2) * 5) % (width + 160)) + width + 160) % (width + 160) - 60;
        const y = height * 0.24 + Math.abs(i - 4) * 5 + Math.sin(time * 0.8) * 5;
        const flap = Math.sin(time * 7 + i) * 2.2;
        stroke(ctx, '#33505c', 0.9, [[x - 4, y - flap], [x, y], [x + 4, y - flap]]);
      }
    },
  };
}
