import { box, brush, disc, ellipse, fade, hash, mist, paint, RED, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { bistroTable, crust, drawGulls, facade, palm, parasol, skyPainting, water } from './props';

const HAZE = '#f4dcd2';
const INK = '#2a3040';
const BLUE = '#2f6fa3';
const WHITE = '#fbf5ea';
const TILE = '#cd7a58';
const WOOD = '#8b6a55';
const WOOD_DARK = '#54433f';
const WOOD_LIGHT = '#b8967a';
const LIMESTONE = '#e6d5bd';
const WALLS = ['#f0d2a8', '#e8b691', '#f3e2c8', '#dca284', '#ecc9b3'] as const;

function createGarrigue(scale: number): Layer {
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    hill(ctx, '#b3bccd', width, domes(width, BASE - 84, [[160, 260, 24], [560, 280, 34], [930, 260, 20]]));
    hill(ctx, '#a3b3bd', width, domes(width, BASE - 82, [[340, 240, 16], [760, 260, 20], [1040, 180, 14]]));
    mist(ctx, width, BASE - 120, BASE - 70, 0.6, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Sète, étagée sur le mont Saint-Clair, de l'autre côté de l'étang. */
function createSete(scale: number): Painting {
  return paint(600, 190, scale, (ctx) => {
    const random = seeded(13);
    const slope = (x: number) => {
      const t = Math.min(1, Math.abs(x - 320) / 270);
      return 190 - 92 * Math.cos((t * Math.PI) / 2) ** 1.25 - 5;
    };
    const points: Point[] = [];
    for (let x = 40; x <= 596; x += 6) points.push([x, slope(x)]);
    shape(ctx, vertical(ctx, 78, 190, '#7f9d8f', '#a3ab9f'), [[40, 190], ...points, [596, 190]]);
    for (let i = 0; i < 150; i++) {
      const x = 70 + random() * 500;
      disc(ctx, random() > 0.5 ? '#6f8f80' : '#8fae95', x, slope(x) + 2 + random() * 90, 2 + random() * 4);
    }
    // Maisons serrées, de plus en plus denses vers le port
    const houses: { x: number; y: number }[] = [];
    for (let i = 0; i < 210; i++) {
      const x = 74 + random() * 480;
      const depth = random() ** 0.6;
      houses.push({ x, y: slope(x) + 12 + depth * (176 - slope(x)) });
    }
    for (const { x, y } of houses.sort((a, b) => a.y - b.y)) {
      if (y > 188) continue;
      const w = 7 + random() * 9;
      const h = 6 + random() * 9;
      box(ctx, [WHITE, '#f3d7bb', '#efc3a7', '#f7e6cf'][Math.floor(random() * 4)]!, x, y - h, w, h);
      box(ctx, fade('#a68a92', 0.35), x + w * 0.74, y - h, w * 0.26, h);
      shape(ctx, '#d18a6b', [[x - 0.8, y - h + 0.6], [x + 1.6, y - h - 2.6], [x + w - 1.6, y - h - 2.6], [x + w + 0.8, y - h + 0.6]]);
      if (random() < 0.7) box(ctx, '#7f8aa0', x + w * 0.4, y - h + 2.4, 1.6, 2.4);
    }
    // Chapelle Notre-Dame-de-la-Salette, sa croix et l'antenne au sommet
    const top = slope(320);
    box(ctx, WHITE, 302, top - 9, 24, 13);
    shape(ctx, '#d18a6b', [[300, top - 9], [306, top - 14], [322, top - 14], [328, top - 9]]);
    box(ctx, WHITE, 325, top - 20, 7, 24);
    shape(ctx, '#d18a6b', [[324, top - 20], [328.5, top - 26], [333, top - 20]]);
    stroke(ctx, WHITE, 2.4, [[284, top + 2], [284, top - 24]]);
    stroke(ctx, WHITE, 2.4, [[277, top - 17], [291, top - 17]]);
    stroke(ctx, '#8b93a8', 1.6, [[360, top + 4], [360, top - 36]]);
    for (let i = 0; i < 5; i++) stroke(ctx, i % 2 ? RED : WHITE, 1.8, [[360, top - 6 - i * 6], [360, top - 11 - i * 6]]);
    // Clocher au milieu de la ville
    box(ctx, '#ead0b2', 210, 128, 12, 34);
    shape(ctx, '#c9a98c', [[208, 128], [216, 114], [224, 128]]);
    // Môle, phare et grues du port
    box(ctx, '#d8cbbb', 0, 181, 130, 9);
    shape(ctx, WHITE, [[17, 181], [19, 141], [27, 141], [29, 181]]);
    box(ctx, RED, 18.4, 141, 9.2, 4);
    box(ctx, INK, 19, 134, 8, 7);
    shape(ctx, RED, [[17, 134], [23, 127], [29, 134]]);
    for (const x of [62, 96]) {
      stroke(ctx, '#7f8aa0', 2.2, [[x - 6, 181], [x, 146], [x + 6, 181]]);
      stroke(ctx, '#7f8aa0', 2, [[x - 7, 152], [x, 145], [x + 25, 136]]);
      stroke(ctx, '#7f8aa0', 0.7, [[x + 24, 136], [x + 24, 160]]);
    }
    mist(ctx, 600, 110, 190, 0.35, HAZE);
  });
}

/** Barque de joutes : rameurs, musiciens et jouteur en blanc sur sa plateforme. */
function drawJoustBoat(ctx: Context, x: number, y: number, facing: 1 | -1, color: string, tilt: number, time: number): void {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.6 + facing) * 0.8);
  ctx.scale(facing, 1);
  shape(ctx, WHITE, [[-38, -8], [34, -8], [42, -12], [36, 2], [-32, 2]]);
  shape(ctx, color, [[-37, -5], [38, -6], [37, -2], [-34, -1.6]]);
  for (let i = 0; i < 6; i++) {
    const px = -20 + i * 9;
    const row = Math.sin(time * 2.6) * 4;
    stroke(ctx, WHITE, 2.8, [[px, -8], [px - 1, -13]]);
    disc(ctx, '#c98f70', px - 1, -15.4, 1.8);
    stroke(ctx, WOOD, 0.9, [[px, -11], [px + 5 + row, 3]]);
  }
  // La tintaine, à l'arrière et en hauteur
  stroke(ctx, color, 1.8, [[-26, -7], [-40, -28]]);
  stroke(ctx, color, 1.8, [[-14, -7], [-40, -28]]);
  stroke(ctx, WOOD_LIGHT, 2.8, [[-47, -28.6], [-31, -28.6]]);
  ctx.translate(-39, -29.6);
  ctx.rotate(-tilt);
  stroke(ctx, WHITE, 2.6, [[-4, 0], [0, -8], [5, 0]]);
  stroke(ctx, WHITE, 4, [[0, -8], [2, -17]]);
  disc(ctx, '#c98f70', 3, -20.6, 2.6);
  ellipse(ctx, WHITE, 3, -22.4, 4, 1.4);
  shape(ctx, color, [[4, -18], [10, -17], [10, -8], [4, -8]]);
  stroke(ctx, WOOD_LIGHT, 1.4, [[-3, -11], [44, -14]]);
  ctx.restore();
}

/** Étang de Thau : tables à huîtres, barques et joutes. */
function createLagoon(scale: number): Layer {
  const width = 1200;
  const shore = BASE - 88;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(28);
    water(ctx, random, width, shore, vertical(ctx, shore, BASE, '#c6dfe2', '#7fb9cb', '#5b9dbb'), '#fff6ea', '#3f86a8');
    // Tables conchylicoles : rails et cordes d'huîtres
    for (const [x, y, size] of [[60, 14, 0.7], [160, 16, 0.75], [270, 13, 0.7], [820, 14, 0.7], [920, 17, 0.8], [1040, 13, 0.7], [100, 32, 1.1], [980, 34, 1.15]] as const) {
      for (let row = 0; row < 3; row++) {
        const ry = shore + y + row * 4 * size;
        const rx = x + row * 5 * size;
        stroke(ctx, WOOD_DARK, 1.1 * size, [[rx, ry - 6 * size], [rx + 74 * size, ry - 6 * size]]);
        for (let i = 0; i < 8; i++) stroke(ctx, WOOD_DARK, 1.2 * size, [[rx + i * 10.4 * size, ry - 8 * size], [rx + i * 10.4 * size, ry + 2]]);
      }
    }
  });
  return {
    ...painting,
    depth: 0.14,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(560) || isVisible(680)) {
        const cycle = (time * 0.13) % 1;
        const gap = 46 + Math.abs(cycle - 0.5) * 150;
        const shock = Math.max(0, 1 - Math.abs(cycle - 0.5) * 14);
        drawJoustBoat(ctx, 612 - gap, shore + 40, 1, RED, shock * 0.35, time);
        drawJoustBoat(ctx, 612 + gap, shore + 40, -1, BLUE, shock * 0.2, time);
      }
      for (const [x, y, color] of [[400, 22, '#e07a5f'], [1130, 26, BLUE]] as const) {
        if (!isVisible(x)) continue;
        const bob = Math.sin(time * 1.2 + x);
        // Voile latine
        shape(ctx, WHITE, [[x - 2, shore + y - 42 + bob], [x + 20, shore + y - 8 + bob], [x - 14, shore + y - 6 + bob]]);
        stroke(ctx, WOOD_DARK, 1.4, [[x - 2, shore + y + bob], [x - 2, shore + y - 40 + bob]]);
        shape(ctx, color, [[x - 20, shore + y - 5 + bob], [x + 22, shore + y - 6 + bob], [x + 15, shore + y + 2 + bob], [x - 14, shore + y + 2 + bob]]);
      }
    },
  };
}

/** Quais de Mèze : façades ocre, clocher et mâts. */
function createHarbour(scale: number): Layer {
  const width = 1300;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(39);
    const quay = BASE - 26;
    let x = 60;
    let i = 0;
    const row = (end: number) => {
      while (x < end) {
        const w = 26 + random() * 20;
        facade(ctx, random, { x, y: quay, width: w, height: 40 + random() * 22, floors: 3, wall: WALLS[i++ % WALLS.length]!, roof: TILE, shutter: ['#6f9bb5', '#7ba08a', '#b5796a'][i % 3]!, glass: '#6b6f80' });
        x += w;
      }
    };
    // Clocher de Saint-Hilaire derrière les toits
    box(ctx, '#d9bf9c', 186, quay - 98, 26, 98);
    box(ctx, '#bfa285', 204, quay - 98, 8, 98);
    for (let n = 0; n < 4; n++) box(ctx, '#d9bf9c', 185 + n * 7.6, quay - 104, 5, 7);
    ellipse(ctx, INK, 197, quay - 82, 4, 6.4);
    row(400);
    x = 820;
    row(1090);
    box(ctx, LIMESTONE, 0, quay, width, 30);
    box(ctx, '#fff3e0', 0, quay, width, 2.4);
    for (let n = 0; n < 60; n++) box(ctx, fade('#b89f86', 0.4), random() * (width - 24), quay + 5 + random() * 18, 12 + random() * 12, 1);
    for (const px of [440, 780, 1130]) palm(ctx, random, px, quay + 3, 66, WOOD, '#4f8d63', '#7db06b');
    for (const [mx, h, color] of [[480, 74, BLUE], [540, 86, WHITE], [600, 66, '#e07a5f'], [662, 80, WHITE], [726, 70, BLUE], [1180, 78, WHITE], [1236, 68, '#e07a5f']] as const) {
      stroke(ctx, '#f3ede2', 1.7, [[mx, quay + 14], [mx, quay + 14 - h]]);
      stroke(ctx, fade(INK, 0.45), 0.6, [[mx, quay + 14 - h], [mx - 20, quay + 13]]);
      stroke(ctx, fade(INK, 0.45), 0.6, [[mx, quay + 14 - h], [mx + 20, quay + 13]]);
      stroke(ctx, BLUE, 2.6, [[mx + 1, quay + 2], [mx + 17, quay + 3]]);
      shape(ctx, color, [[mx - 24, quay + 9], [mx + 25, quay + 7], [mx + 17, quay + 22], [mx - 17, quay + 22]]);
      stroke(ctx, WHITE, 1.4, [[mx - 23, quay + 11], [mx + 23, quay + 10]]);
    }
    box(ctx, vertical(ctx, BASE - 8, BASE, '#7fb9cb', '#5b9dbb'), 0, BASE - 9, width, 9);
  });
  return { ...painting, depth: 0.34, chimneys: [] };
}

/** Flamant rose, qui pêche ou rêve sur une patte. */
function drawFlamingo(ctx: Context, x: number, y: number, size: number, seed: number, time: number): void {
  const feeding = Math.max(0, Math.sin(time * 0.5 + seed * 2)) ** 2;
  const pink = '#f49aa6';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(hash(seed) > 0.5 ? size : -size, size);
  stroke(ctx, '#d9707f', 1.2, [[1, -22], [1.6, -11], [0.6, 0]]);
  if (feeding > 0.1) stroke(ctx, '#d9707f', 1.2, [[4, -22], [6, -11], [5, 0]]);
  else stroke(ctx, '#d9707f', 1.2, [[4, -22], [8, -15], [2, -12]]);
  ellipse(ctx, pink, 3, -26, 9.4, 6, 0.16);
  ellipse(ctx, '#e8717f', 7, -25.6, 6.4, 3.8, 0.3);
  shape(ctx, INK, [[11, -25], [15, -22], [9, -22.6]]);
  const headX = -9 - feeding * 3;
  const headY = -47 + feeding * 40;
  ctx.strokeStyle = pink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-4, -27);
  ctx.bezierCurveTo(-15, -24 + feeding * 6, 0, -48 + feeding * 26, headX, headY);
  ctx.stroke();
  disc(ctx, pink, headX, headY, 2.7);
  shape(ctx, WHITE, [[headX - 1.6, headY - 1.4], [headX - 6.4, headY + 1.6], [headX - 2, headY + 2]]);
  shape(ctx, INK, [[headX - 4.6, headY + 0.4], [headX - 6.6, headY + 5], [headX - 3, headY + 2]]);
  disc(ctx, INK, headX - 0.4, headY - 0.6, 0.6);
  ctx.restore();
}

/** Bord d'étang : roseaux, salicornes et flamants. */
function createMarsh(scale: number): Layer {
  const width = 1280;
  const surface = relief(width, BASE - 9, [[3, 3, 0], [7, 1.4, 1]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(63);
    for (const center of [110, 480, 890, 1190]) {
      for (let i = 0; i < 46; i++) {
        const x = Math.max(6, Math.min(width - 8, center + (random() - 0.5) * 120));
        const h = 34 + random() * 34;
        const lean = (random() - 0.4) * 10;
        stroke(ctx, i % 3 ? '#7f9a62' : '#a9b274', 1.4, [[x, BASE], [x + lean, BASE - h]]);
        if (i % 3 === 0) ellipse(ctx, '#b58d78', x + lean, BASE - h - 5, 2, 7, lean * 0.03);
      }
    }
    hill(ctx, vertical(ctx, BASE - 14, BASE, '#a9b27a', '#8c9d63'), width, surface);
    brush(ctx, random, 90, [fade('#c9705f', 0.45), fade('#d3d39a', 0.5), fade('#6f8552', 0.4)], 0, BASE - 13, width - 34, 13, 0);
    for (const x of [300, 700, 1050]) {
      ellipse(ctx, '#9fcbd4', x, BASE - 4, 78, 4.6);
      ellipse(ctx, '#d6ebea', x - 12, BASE - 5, 44, 1.6);
    }
  });
  const flock = [[262, 1], [296, 5], [338, 9], [664, 3], [706, 12], [742, 17], [1028, 7], [1074, 21]] as const;
  return {
    ...painting,
    depth: 0.6,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, seed] of flock) if (isVisible(x)) drawFlamingo(ctx, x, BASE - 3 + (seed % 3), 0.96 + hash(seed + 4) * 0.2, seed, time);
    },
  };
}

function oysterCrate(ctx: Context, random: () => number, x: number, y: number): void {
  box(ctx, WOOD, x, y - 13, 34, 13);
  for (const dy of [12, 6]) box(ctx, WOOD_LIGHT, x, y - dy, 34, 4);
  for (let i = 0; i < 11; i++) {
    const ox = x + 3 + i * 2.9;
    const oy = y - 14 - random() * 3;
    ellipse(ctx, i % 2 ? '#7d8592' : '#a4a9ad', ox, oy, 3.4, 2.2, random() * 2);
    ellipse(ctx, '#e9ebe6', ox, oy - 0.4, 1.8, 1, random() * 2);
  }
}

/** Cabane de dégustation, plateau d'huîtres et bouteille bien fraîche. */
function oysterBar(ctx: Context, random: () => number, x: number): void {
  for (let i = 0; i < 9; i++) box(ctx, i % 2 ? '#7fb0c6' : '#92c0d2', x + i * 8, BASE - 58, 8, 60);
  box(ctx, INK, x + 8, BASE - 46, 56, 23);
  box(ctx, WOOD_LIGHT, x + 4, BASE - 24, 64, 4);
  shape(ctx, TILE, [[x - 6, BASE - 56], [x + 4, BASE - 70], [x + 68, BASE - 70], [x + 78, BASE - 56]]);
  for (let i = 0; i < 9; i++) stroke(ctx, '#e6a283', 1.2, [[x + 6 + i * 7.6, BASE - 69], [x + 1 + i * 9, BASE - 57]]);
  ellipse(ctx, '#d9dfe2', x + 24, BASE - 25, 12, 2.4);
  for (let i = 0; i < 6; i++) ellipse(ctx, i % 2 ? '#8b929c' : '#e9ebe6', x + 15 + i * 3.6, BASE - 26.4, 2.4, 1.4, 0.3);
  disc(ctx, '#f7e08a', x + 26, BASE - 28.4, 1.6);
  shape(ctx, '#4f8d63', [[x + 46, BASE - 24], [x + 46, BASE - 34], [x + 47.6, BASE - 41], [x + 50, BASE - 41], [x + 51.6, BASE - 34], [x + 51.6, BASE - 24]]);
  box(ctx, WHITE, x + 46, BASE - 32, 5.6, 5);
  box(ctx, WHITE, x + 12, BASE - 88, 48, 15);
  for (const px of [18, 54]) stroke(ctx, WOOD_DARK, 1.6, [[x + px, BASE - 74], [x + px, BASE - 69]]);
  ctx.fillStyle = BLUE;
  ctx.textAlign = 'center';
  ctx.font = '13px "Pirata One", serif';
  ctx.fillText('Huîtres', x + 36, BASE - 76.6);
  oysterCrate(ctx, random, x + 82, BASE + 1);
}

const OX_X = 960;

/** Le Bœuf de Mèze, l'animal totémique porté les jours de fête. */
function drawTotemOx(ctx: Context, x: number, time: number): void {
  const sway = Math.sin(time * 1.8);
  const cloth = '#7c4536';
  const light = '#9a5c48';
  // Les porteurs, dont on ne voit que les jambes
  for (let i = 0; i < 6; i++) {
    const px = x - 30 + i * 14;
    const step = Math.sin(time * 3.6 + i * 2) * 1.6;
    stroke(ctx, WHITE, 2.8, [[px, BASE - 14], [px + step, BASE - 2]]);
    stroke(ctx, RED, 2.6, [[px + step - 2.4, BASE - 0.8], [px + step + 1, BASE - 0.8]]);
  }
  ctx.save();
  ctx.translate(x, BASE - 12 + Math.abs(sway) * -1.4);
  ctx.rotate(sway * 0.02);
  shape(ctx, cloth, [[-42, 2], [-44, -40], [-34, -52], [-4, -56], [34, -52], [50, -44], [52, -16], [48, 2]]);
  shape(ctx, light, [[-42, -38], [-34, -51], [-4, -55], [34, -51], [44, -46], [10, -46], [-30, -42]]);
  for (let i = 0; i < 9; i++) stroke(ctx, fade('#4a2620', 0.5), 1.2, [[-34 + i * 10, -4], [-35 + i * 10, -32]]);
  for (let i = 0; i < 13; i++) disc(ctx, i % 2 ? RED : '#f3d9a0', -40 + i * 7.4, 1, 2.2);
  stroke(ctx, cloth, 2.6, [[51, -42], [58, -30], [56, -12 + sway * 2]]);
  disc(ctx, '#4a2620', 56, -10 + sway * 2, 3);
  ctx.translate(-42, -42);
  ctx.rotate(sway * 0.09);
  shape(ctx, cloth, [[8, -14], [-14, -20], [-30, -4], [-31, 6], [-22, 10], [4, 14]]);
  shape(ctx, light, [[-14, -19], [-29, -4], [-27, 1], [-10, -10]]);
  for (const side of [-1, 1]) {
    ctx.strokeStyle = side < 0 ? '#f3ead8' : '#d8cbb4';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-9, -18);
    ctx.quadraticCurveTo(-9 + side * 15, -21, -9 + side * 14, -35);
    ctx.stroke();
  }
  shape(ctx, '#e3b9a0', [[-30, -4], [-31, 6], [-22, 10], [-21, -1]]);
  for (const ny of [0, 4]) disc(ctx, INK, -28.4, ny, 1);
  disc(ctx, WHITE, -14, -9, 3);
  disc(ctx, INK, -15, -9, 1.5);
  shape(ctx, RED, [[-6, -20], [-1, -27], [4, -19]]);
  ctx.restore();
}

function createWaterfront(scale: number): Layer {
  const width = 1480;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(75);
    signpost(ctx, 110, ['Mèze', 'étang de Thau'], { board: '#8fb9cf', shade: '#4a6f8a', ink: INK });
    oysterCrate(ctx, random, 210, BASE + 1);
    oysterCrate(ctx, random, 218, BASE - 14);
    oysterBar(ctx, random, 360);
    parasol(ctx, 590, 78, 38, BLUE, WHITE, WOOD);
    bistroTable(ctx, 590, INK, WHITE, BLUE);
    // Pétanque
    for (const [dx, color] of [[0, '#9aa3b2'], [9, '#7d8696'], [23, '#9aa3b2']] as const) {
      disc(ctx, color, 730 + dx, BASE - 3, 3.6);
      disc(ctx, WHITE, 729 + dx, BASE - 4.4, 1);
    }
    disc(ctx, RED, 747, BASE - 1.6, 1.7);
    // Bittes d'amarrage et filets
    for (const x of [800, 1130, 1420]) {
      shape(ctx, INK, [[x - 5, BASE + 1], [x - 4, BASE - 10], [x - 7, BASE - 14], [x + 7, BASE - 14], [x + 4, BASE - 10], [x + 5, BASE + 1]]);
      stroke(ctx, '#d9c39a', 1.8, [[x - 5, BASE - 8], [x + 5, BASE - 7]]);
    }
    shape(ctx, fade(BLUE, 0.75), [[1190, BASE + 1], [1204, BASE - 20], [1226, BASE - 27], [1250, BASE - 16], [1264, BASE + 1]]);
    for (let i = 0; i < 8; i++) {
      stroke(ctx, fade('#dcecf2', 0.6), 0.7, [[1196 + i * 8, BASE], [1206 + i * 5, BASE - 20]]);
      if (i % 2) disc(ctx, '#e07a5f', 1198 + i * 8, BASE - 3 - i * 1.4, 2.8);
    }
    oysterCrate(ctx, random, 1320, BASE + 1);
    for (let i = 0; i < 36; i++) tuft(ctx, random, i % 2 ? '#8c9d63' : '#a9b27a', 10 + random() * (width - 20), BASE + 1, 4 + random() * 5);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(OX_X)) drawTotemOx(ctx, OX_X, time);
    },
  };
}

/** Quai de calcaire, moules accrochées et eau de l'étang au pied. */
function createGround(scale: number): Painting {
  const width = 980;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(88);
    box(ctx, '#a78f7e', 0, 0, width, depth);
    for (let row = 0; row < 4; row++) {
      for (let x = row % 2 ? -24 : 0; x < width; x += 49) {
        const left = Math.max(0, x);
        const w = Math.min(width, x + 49) - left - 1.4;
        box(ctx, ['#dcc8ae', '#d2bb9f', '#e4d3bb'][(row + Math.round(x / 49) + 9) % 3]!, left, 7 + row * 14, w, 12.6);
        box(ctx, fade('#fff5e4', 0.5), left, 7 + row * 14, w, 1.6);
      }
    }
    brush(ctx, random, 170, [fade('#fff5e4', 0.25), fade('#a58870', 0.3)], 0, 6, width - 34, 56, 0.02);
    box(ctx, vertical(ctx, 58, depth, '#63a5bd', '#2f6480'), 0, 60, width, depth - 60);
    for (let x = 4; x < width - 8; x += 7) {
      const y = 57 + random() * 6;
      ellipse(ctx, random() > 0.4 ? '#2c3346' : '#4b5570', x + random() * 4, y, 2, 3.6, random() - 0.5);
    }
    for (let i = 0; i < 40; i++) {
      const x = random() * (width - 30);
      const y = 65 + random() * 16;
      stroke(ctx, fade('#cfe8ec', 0.4), 1, [[x, y], [x + 8 + random() * 18, y]]);
    }
    for (const x of [120, 440, 790]) {
      ctx.strokeStyle = '#5b4a4a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, 34, 6, 0, Math.PI * 2);
      ctx.stroke();
      disc(ctx, '#5b4a4a', x, 27, 2.4);
    }
    shape(ctx, '#f7e9d2', [[0, 0], [width, 0], ...crust(random, width, 5, 1.8)]);
    box(ctx, '#fff6e6', 0, 0, width, 2);
  });
}

function createForeground(scale: number): Layer {
  const width = 1460;
  const height = 96;
  const shade = '#1f2836';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(97);
    const surface = relief(width, height - 14, [[2, 5, 0], [5, 4, 1]]);
    for (const center of [120, 420, 760, 1080, 1360]) {
      for (let i = 0; i < 30; i++) {
        const x = Math.max(8, Math.min(width - 8, center + (random() - 0.5) * 130));
        const lean = (random() - 0.4) * 14;
        const top = surface(x) - 18 - random() * 36;
        stroke(ctx, i % 5 ? shade : '#33435a', 1.7, [[x, height], [x + lean, top]]);
        if (i % 4 === 0) ellipse(ctx, i % 8 ? shade : '#4a3f49', x + lean, top - 5, 2.4, 7.4, lean * 0.02);
      }
    }
    const ridge: Point[] = [];
    for (let x = 0; x < width; x += 12) ridge.push([x, surface(x)]);
    shape(ctx, shade, [[0, height], ...ridge, [width, surface(width)], [width, height]]);
    for (let i = 0; i < 70; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, shade, x, surface(x) + 2, 8 + random() * 7);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un ponton chargé de casiers ; haute, une cabane de pêche sur pilotis. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    const tall = height > 60;
    for (const x of tall ? [8, width / 2, width - 8] : [8, width - 8]) {
      box(ctx, WOOD_DARK, x - 2.8, 4, 5.6, height);
      box(ctx, WOOD, x - 2, 4, 2, height);
      box(ctx, WHITE, x - 2.8, height - 12, 5.6, 4);
    }
    if (tall) {
      for (const [from, to] of [[8, width / 2], [width / 2, width - 8]] as const) {
        stroke(ctx, WOOD_DARK, 2, [[from, 12], [to, height - 16]]);
        stroke(ctx, WOOD_DARK, 2, [[to, 12], [from, height - 16]]);
      }
      // Filet qui sèche et bouées
      for (let x = 14; x < width * 0.46; x += 5) stroke(ctx, fade('#dcecf2', 0.75), 0.7, [[x, 9], [x + 3, 40]]);
      for (let y = 15; y < 40; y += 5) stroke(ctx, fade('#dcecf2', 0.75), 0.7, [[13, y], [width * 0.46, y]]);
      for (const x of [width * 0.62, width * 0.8]) {
        stroke(ctx, INK, 1, [[x, 8], [x, 20]]);
        disc(ctx, x > width * 0.7 ? BLUE : RED, x, 26, 6.4);
        box(ctx, WHITE, x - 6.2, 24.6, 12.4, 3);
      }
    } else {
      for (let x = 14; x + 34 < width - 8; x += 38) oysterCrate(ctx, random, x, height);
    }
    box(ctx, WOOD, 0, 0, width, 7);
    for (let x = 0; x < width; x += 9) box(ctx, x % 2 ? WOOD_LIGHT : '#c9a98c', x, 0, Math.min(8.2, width - x), 4.6);
    box(ctx, '#e3c8ab', 0, -0.6, width, 1.6);
  });
}

/** Mèze : l'étang de Thau, les joutes, les flamants et Sète en face. */
export function createMeze(scale: number): Decor {
  const sete = createSete(scale);
  return {
    layers: [createGarrigue, createLagoon, createHarbour, createMarsh, createWaterfront].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#f7e9d2', '#dcc8ae', '#cfe8ec'],
    snowy: false,
    birds: { body: '#fdf8ee', wing: '#a9b6c6', beak: '#e08a4f' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#6fa9d2', '#b3d0dc', '#fbdcc8'], { color: '#fff1dc', radius: 13, x: 0.24, y: 0.26 }, { color: '#fff7f0', alpha: 0.3 }, 17),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(sete.image, x - 300, groundY - 276, sete.width, sete.height),
    drawWeather: (ctx, view) => drawGulls(ctx, view, 11, '#ffffff'),
  };
}
