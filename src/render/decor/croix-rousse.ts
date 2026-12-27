import { box, brush, disc, ellipse, fade, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, roundTree, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { crust, drawGulls, facade, skyPainting, water } from './props';

const HAZE = '#d6e3e8';
const INK = '#26303f';
const IRON = '#33475a';
const STONE = '#eadcc4';
const GLASS = '#6f8598';
const TILE = '#c2694f';
const TILE_DARK = '#a5553f';
const LEAF = '#6f9a5e';
const LEAF_LIGHT = '#95b973';
const WOOD = '#8a5f43';
const WOOD_LIGHT = '#b58259';
const WALLS = ['#edc9a0', '#e5a98a', '#f0dcb8', '#d99a7c', '#e9b9a4', '#f3e2c6', '#dcb184'] as const;
/** Fils de soie des canuts. */
const SILKS = ['#d8485a', '#3f9aa6', '#8f6bb0', '#f1e6d6', '#5f8fce', '#e58aa0'] as const;
const LANDMARK = { width: 760, height: 262 };

/** Monts d'Or, au loin derrière les toits. */
function createHills(scale: number): Layer {
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    hill(ctx, '#b4cdd6', width, domes(width, BASE - 58, [[180, 260, 58], [620, 300, 74], [960, 200, 46]]));
    hill(ctx, '#a3c2c4', width, domes(width, BASE - 40, [[60, 220, 36], [430, 240, 44], [860, 260, 52]]));
    mist(ctx, width, BASE - 100, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Immeuble de canuts : très haut, sans volets, percé de grandes fenêtres serrées pour les métiers à tisser. */
function weaverHouse(ctx: Context, random: () => number, x: number, y: number, width: number, height: number, wall: string): void {
  const top = y - height;
  box(ctx, TILE_DARK, x + width * 0.25, top - 9, 3, 6);
  shape(ctx, random() < 0.5 ? TILE : TILE_DARK, [[x - 1, top + 0.8], [x + 3, top - 5], [x + width - 3, top - 5], [x + width + 1, top + 0.8]]);
  box(ctx, wall, x, top, width, height);
  box(ctx, fade('#7a5a5e', 0.2), x + width * 0.82, top, width * 0.18, height);
  const columns = Math.max(2, Math.round(width / 6.4));
  const floors = Math.max(3, Math.round(height / 9));
  for (let floor = 0; floor < floors; floor++) {
    for (let column = 0; column < columns; column++) {
      const wx = x + (width * (column + 0.5)) / columns - 1.3;
      const wy = top + 2.6 + (floor * (height - 3)) / floors;
      box(ctx, random() < 0.12 ? '#fff3d8' : GLASS, wx, wy, 2.6, 5);
    }
  }
}

/** Le Gros Caillou, posé sur son esplanade. */
function boulder(ctx: Context, x: number, y: number): void {
  box(ctx, '#cdbda6', x - 13, y - 4, 26, 6);
  shape(ctx, '#9aa1a3', [[x - 11, y - 4], [x - 13, y - 11], [x - 8, y - 18], [x + 1, y - 20], [x + 10, y - 16], [x + 13, y - 9], [x + 10, y - 4]]);
  shape(ctx, '#c1c7c5', [[x - 13, y - 11], [x - 8, y - 18], [x + 1, y - 20], [x + 3, y - 15], [x - 5, y - 11]]);
}

/** La colline qui travaille : ses rangées d'immeubles accrochées à la pente, la montée en escalier, l'église et le Gros Caillou. */
function createHill(scale: number): Painting {
  const { width, height } = LANDMARK;
  return paint(width, height, scale, (ctx) => {
    const random = seeded(69);
    const middle = width / 2;
    const slope = (x: number) => height - 176 * Math.cos(Math.min(1, Math.abs(x - middle) / middle) * (Math.PI / 2)) ** 0.62;
    const points: Point[] = [];
    for (let x = 2; x <= width - 2; x += 6) points.push([x, slope(x)]);
    shape(ctx, vertical(ctx, 80, height, '#8fb08a', '#a9bf9e'), [[2, height], ...points, [width - 2, height]]);

    // Dôme de l'église Saint-Bruno, qui dépasse du plateau
    const church = 214;
    const ground = slope(church) + 4;
    box(ctx, STONE, church - 20, ground - 30, 40, 34);
    shape(ctx, TILE, [[church - 23, ground - 30], [church, ground - 40], [church + 23, ground - 30]]);
    box(ctx, '#f3e8d4', church - 11, ground - 48, 22, 12);
    for (const dx of [-7, 0, 7]) box(ctx, GLASS, church + dx - 1.2, ground - 46, 2.4, 7);
    ctx.fillStyle = '#8397a3';
    ctx.beginPath();
    ctx.arc(church, ground - 48, 11.5, Math.PI, 0);
    ctx.fill();
    box(ctx, STONE, church - 2.4, ground - 66, 4.8, 8);
    stroke(ctx, IRON, 0.9, [[church, ground - 66], [church, ground - 74]]);
    stroke(ctx, IRON, 0.9, [[church - 2.4, ground - 71.4], [church + 2.4, ground - 71.4]]);

    // Du plateau vers la Saône, chaque rangée masque le pied de la précédente
    const rows = 7;
    for (let row = 0; row < rows; row++) {
      const drop = row * 25;
      for (let x = 34 + random() * 18; x < width - 60; ) {
        const w = 15 + random() * 17;
        const foot = slope(x + w / 2) + 12 + drop;
        const h = 28 + random() * 19;
        const stairs = Math.abs(x + w / 2 - middle - 46 + row * 7) < 17;
        const square = row === 0 && Math.abs(x + w / 2 - 470) < 40;
        if (foot > height + 14) { x += w; continue; }
        if (stairs || square || random() < 0.13) {
          if (!square) for (let i = 0; i < 4; i++) disc(ctx, i % 2 ? LEAF : LEAF_LIGHT, x + random() * w, foot - 4 - random() * 9, 4 + random() * 4);
        } else weaverHouse(ctx, random, x, foot, w, h, WALLS[Math.floor(random() * WALLS.length)]!);
        x += w + (random() < 0.2 ? 3 : 0.4);
      }
    }
    // Montée en escalier, qui zigzague entre les immeubles
    for (let step = 0; step < 46; step++) {
      const y = 102 + step * 3.5;
      const x = middle + 46 - ((y - 90) / 25) * 7 + Math.sin(step * 0.42) * 3;
      box(ctx, step % 2 ? '#d9cbb5' : '#f1e7d6', x - 7, y, 14, 3.6);
    }
    const plateau = slope(470) + 8;
    box(ctx, '#d9cbb5', 432, plateau - 1, 76, 9);
    for (let x = 434; x < 508; x += 5) stroke(ctx, IRON, 0.6, [[x, plateau], [x, plateau - 5]]);
    stroke(ctx, IRON, 0.8, [[432, plateau - 5], [508, plateau - 5]]);
    boulder(ctx, 470, plateau);
    for (const x of [440, 500]) for (let i = 0; i < 4; i++) disc(ctx, i % 2 ? LEAF : LEAF_LIGHT, x + (i - 1.5) * 3, plateau - 12 - (i % 3) * 4, 5.4);
    mist(ctx, width, 150, height, 0.55, HAZE);
  });
}

/** Quai Saint-Vincent, sur l'autre rive : façades colorées et leur reflet dans la Saône. */
function createFarQuay(scale: number): Layer {
  const width = 1160;
  const shore = BASE - 46;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(24);
    let x = 0;
    for (let i = 0; x < width; i++) {
      const w = Math.min(26 + random() * 22, width - x);
      facade(ctx, random, { x, y: shore - 6, width: w, height: 36 + random() * 16, floors: 4, wall: WALLS[(i * 3) % WALLS.length]!, roof: i % 2 ? TILE : TILE_DARK, shutter: ['#7f9a9c', '#a77f6a', '#8a9a78'][i % 3]!, glass: GLASS });
      x += w;
    }
    for (let i = 0; i < 17; i++) for (let j = 0; j < 4; j++) disc(ctx, j % 2 ? LEAF_LIGHT : LEAF, 24 + i * 68 + j * 5, shore - 12 - (j % 3) * 4, 6);
    box(ctx, '#c9b79c', 0, shore - 6, width, 8);
    box(ctx, '#e3d5bd', 0, shore - 6, width, 1.6);
    mist(ctx, width, BASE - 120, shore, 0.3, HAZE);
    water(ctx, random, width, shore + 2, vertical(ctx, shore, BASE, '#86b7bb', '#5f9aa3'), '#dff0ea', '#4a8590');
  });
  return { ...painting, depth: 0.18, chimneys: [] };
}

const BRIDGE = { left: 120, right: 420 };
const BOAT_TRACK = 1000;

/** La passerelle Saint-Vincent, rouge et légère, et une péniche qui descend la Saône. */
function createRiver(scale: number): Layer {
  const width = 1300;
  const painting = paint(width, BASE, scale, (ctx) => {
    const { left, right } = BRIDGE;
    const deck = BASE - 50;
    for (const x of [left, right]) {
      box(ctx, '#d9cab0', x - 7, BASE - 82, 14, 84);
      box(ctx, '#bfae93', x + 2, BASE - 82, 5, 84);
      box(ctx, STONE, x - 9, BASE - 85, 18, 4);
    }
    const sag = (x: number) => deck - 4 - 28 * ((2 * (x - left)) / (right - left) - 1) ** 2;
    const cable: Point[] = [];
    for (let x = left; x <= right; x += 6) cable.push([x, sag(x)]);
    for (let x = left + 12; x < right; x += 12) stroke(ctx, RED_DARK, 0.7, [[x, sag(x)], [x, deck]]);
    stroke(ctx, RED, 1.8, cable);
    box(ctx, RED_DARK, left - 46, deck, right - left + 92, 4);
    box(ctx, RED, left - 46, deck, right - left + 92, 1.5);
    for (const x of [left, right]) stroke(ctx, RED, 1.4, [[x, sag(x)], [x + (x === left ? -46 : 46), deck]]);
  });
  return {
    ...painting,
    depth: 0.34,
    chimneys: [],
    animate(ctx, time, isVisible) {
      const x = 500 + (time * 9) % (BOAT_TRACK - 300);
      if (isVisible(x - 50) || isVisible(x + 50)) drawBarge(ctx, x, BASE - 14 + Math.sin(time * 1.3) * 0.8, time);
    },
  };
}

/** Péniche habitée, jardinières sur le toit et linge au vent. */
function drawBarge(ctx: Context, x: number, y: number, time: number): void {
  shape(ctx, fade('#dff0ea', 0.5), [[x - 62, y + 4], [x + 54, y + 4], [x + 48, y + 6.4], [x - 54, y + 6.4]]);
  shape(ctx, INK, [[x - 50, y - 9], [x + 46, y - 9], [x + 56, y - 13], [x + 50, y + 4], [x - 46, y + 4]]);
  stroke(ctx, RED, 1.6, [[x - 50, y - 7], [x + 53, y - 7.6]]);
  box(ctx, '#f3e8d4', x - 38, y - 20, 60, 11);
  box(ctx, '#3f8a8e', x - 40, y - 22, 64, 3);
  for (let i = 0; i < 6; i++) disc(ctx, GLASS, x - 32 + i * 9.6, y - 14.5, 2.3);
  for (const dx of [-32, -8, 14]) for (let i = 0; i < 4; i++) disc(ctx, i % 3 ? LEAF : '#d8485a', x + dx + i * 2.6, y - 24 - (i % 2) * 2, 2.4);
  stroke(ctx, IRON, 1, [[x + 26, y - 10], [x + 26, y - 30]]);
  stroke(ctx, IRON, 0.6, [[x + 26, y - 30], [x + 46, y - 14]]);
  for (let i = 0; i < 3; i++) {
    const cx = x + 30 + i * 5;
    const cy = y - 26.6 + i * 4;
    const flap = Math.sin(time * 4 + i) * 1.4;
    shape(ctx, SILKS[i]!, [[cx, cy], [cx + 4, cy + 3], [cx + 4 + flap, cy + 9], [cx + flap, cy + 7]]);
  }
}

/** Le mur des Canuts : une façade peinte en trompe-l'œil, avec sa grande volée de marches. */
function muralWall(ctx: Context, random: () => number, x: number): void {
  const y = BASE - 8;
  const top = y - 106;
  box(ctx, '#d5c2a6', x - 4, top - 4, 158, 112);
  box(ctx, '#a9cfe0', x, top, 150, 106);
  ellipse(ctx, '#e3f1f4', x + 66, top + 13, 17, 4);
  ellipse(ctx, '#e3f1f4', x + 80, top + 9, 12, 4);
  for (const [dx, w, h, wall] of [[0, 30, 88, '#edc9a0'], [30, 23, 74, '#d99a7c'], [97, 24, 80, '#f0dcb8'], [121, 29, 94, '#e5a98a']] as const) {
    weaverHouse(ctx, random, x + dx, y, w, h, wall);
  }
  for (let step = 0; step < 15; step++) {
    const half = 7 + (step / 14) * 15;
    box(ctx, step % 2 ? '#cbb795' : '#f3e7cf', x + 75 - half, y - 60 + step * 4, half * 2, 4.1);
  }
  // Passants peints, plus vrais que nature
  for (const [dx, dy, coat] of [[68, 40, '#3f8a8e'], [82, 26, '#8f6bb0'], [66, 10, '#d8485a']] as const) {
    shape(ctx, coat, [[x + dx - 2.4, y - dy], [x + dx - 1.6, y - dy - 9], [x + dx + 1.6, y - dy - 9], [x + dx + 2.4, y - dy]]);
    disc(ctx, '#c99476', x + dx, y - dy - 11, 1.9);
  }
}

/** Place de quartier : la fresque, les platanes et les étals du marché. */
function createNeighbourhood(scale: number): Layer {
  const width = 1380;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(37);
    box(ctx, vertical(ctx, BASE - 12, BASE, '#d9c8ab', '#c4ae8d'), 0, BASE - 12, width, 12);
    box(ctx, '#efe3cb', 0, BASE - 12, width, 1.6);
    muralWall(ctx, random, 180);
    for (const x of [90, 380, 850, 1180, 1290]) roundTree(ctx, random, x, BASE - 2, 82, LEAF, LEAF_LIGHT, '#a08e78');
    for (const [x, color] of [[640, '#3f8a8e'], [706, RED], [980, '#5f8f5a'], [1046, '#d99a7c']] as const) marketStall(ctx, random, x, color);
  });
  return { ...painting, depth: 0.56, chimneys: [] };
}

function marketStall(ctx: Context, random: () => number, x: number, color: string): void {
  const y = BASE - 3;
  for (const dx of [-25, 25]) stroke(ctx, IRON, 1.5, [[x + dx, y], [x + dx, y - 38]]);
  box(ctx, WOOD, x - 27, y - 15, 54, 9);
  box(ctx, WOOD_LIGHT, x - 27, y - 15, 54, 2);
  for (let i = 0; i < 16; i++) disc(ctx, ['#d8485a', '#e58a4f', '#6f9a5e', '#8f6bb0'][Math.floor(i / 4)]!, x - 24 + i * 3.2, y - 16.6 - random() * 2.4, 2.2);
  for (let i = 0; i < 8; i++) shape(ctx, i % 2 ? '#f7efe0' : color, [[x - 24 + i * 6, y - 45], [x - 18 + i * 6, y - 45], [x - 14.4 + i * 7.2 - 7.2, y - 34], [x - 28.8 + i * 7.2, y - 34]]);
}

const LOOM_X = 900;
/** Enseigne et vitrine de l'atelier, où un canut travaille. */
function workshop(ctx: Context, x: number): void {
  box(ctx, '#d99a7c', x - 60, BASE - 100, 120, 102);
  box(ctx, '#eadcc4', x - 60, BASE - 101, 120, 3);
  box(ctx, '#24505a', x - 54, BASE - 92, 108, 16);
  ctx.fillStyle = '#fff3e0';
  ctx.textAlign = 'center';
  ctx.font = '13px "Pirata One", serif';
  ctx.fillText('Soierie des Canuts', x, BASE - 80);
  box(ctx, '#24505a', x - 54, BASE - 74, 108, 76);
  box(ctx, '#fbe9c8', x - 50, BASE - 70, 76, 60);
  box(ctx, '#173840', x + 31, BASE - 70, 19, 72);
  box(ctx, '#fbe9c8', x + 34, BASE - 66, 13, 34);
  disc(ctx, '#e0c9a0', x + 34.6, BASE - 26, 1.2);
  // Métier à tisser : bâti et chaîne tendue
  for (const dx of [-42, 14]) box(ctx, WOOD, x + dx, BASE - 66, 4, 56);
  box(ctx, WOOD, x - 44, BASE - 66, 64, 5);
  box(ctx, WOOD_LIGHT, x - 44, BASE - 66, 64, 1.6);
  box(ctx, WOOD, x - 42, BASE - 30, 60, 4);
}

/** Le bistanclaque-pan du métier : lisses qui montent et descendent, navette qui file. */
function drawLoom(ctx: Context, x: number, time: number): void {
  const beat = Math.sin(time * 5);
  for (let i = 0; i < 17; i++) {
    const dx = -36 + i * 3;
    stroke(ctx, SILKS[i % SILKS.length]!, 0.9, [[x + dx, BASE - 61], [x + dx, BASE - 44 + (i % 2 ? beat : -beat) * 3], [x + dx, BASE - 30]]);
  }
  box(ctx, WOOD_LIGHT, x - 38, BASE - 46 + beat * 3, 52, 2);
  box(ctx, WOOD_LIGHT, x - 38, BASE - 42 - beat * 3, 52, 2);
  shape(ctx, RED, [[x - 38, BASE - 26], [x + 14, BASE - 26], [x + 14, BASE - 14], [x - 38, BASE - 14]]);
  for (let i = 0; i < 6; i++) disc(ctx, '#f1e6d6', x - 33 + i * 8.6, BASE - 20, 1.7);
  const shuttle = x - 12 + Math.sin(time * 2.5) * 21;
  shape(ctx, INK, [[shuttle - 6, BASE - 33], [shuttle, BASE - 35], [shuttle + 6, BASE - 33], [shuttle, BASE - 31]]);
}

function lantern(ctx: Context, x: number): void {
  stroke(ctx, IRON, 2.4, [[x, BASE], [x, BASE - 78]]);
  shape(ctx, IRON, [[x - 5, BASE], [x - 2.2, BASE - 14], [x + 2.2, BASE - 14], [x + 5, BASE]]);
  shape(ctx, '#f7f3e6', [[x - 4, BASE - 79], [x + 4, BASE - 79], [x + 5.4, BASE - 90], [x - 5.4, BASE - 90]]);
  shape(ctx, IRON, [[x - 6.4, BASE - 90], [x, BASE - 96], [x + 6.4, BASE - 90]]);
}

/** Boîte de bouquiniste, ouverte sur le parapet. */
function bookBox(ctx: Context, random: () => number, x: number): void {
  for (const dx of [4, 52]) box(ctx, IRON, x + dx, BASE - 18, 2.4, 19);
  shape(ctx, '#2f6b5a', [[x - 2, BASE - 36], [x + 60, BASE - 36], [x + 64, BASE - 49], [x + 2, BASE - 49]]);
  box(ctx, '#24505a', x, BASE - 24, 58, 8);
  for (let dx = 2; dx < 54; ) {
    const w = 2.4 + random() * 2.4;
    const h = 8 + random() * 4;
    box(ctx, SILKS[Math.floor(random() * SILKS.length)]!, x + dx, BASE - 24 - h, w, h);
    dx += w + 0.4;
  }
}

/** Le quai, côté Presqu'île. */
function createQuay(scale: number): Layer {
  const width = 1440;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(82);
    lantern(ctx, 50);
    signpost(ctx, 190, ['Croix-Rousse'], { board: '#c79b70', shade: '#7a5a48', ink: INK });
    bookBox(ctx, random, 330);
    bookBox(ctx, random, 402);
    lantern(ctx, 510);
    // Bouche du métro C, la ligne qui grimpe
    box(ctx, IRON, 634, BASE - 18, 58, 2);
    for (let x = 634; x <= 692; x += 7) stroke(ctx, IRON, 1.2, [[x, BASE], [x, BASE - 17]]);
    stroke(ctx, IRON, 2, [[628, BASE], [628, BASE - 52]]);
    disc(ctx, '#e58a4f', 628, BASE - 60, 10);
    ctx.fillStyle = '#fffaf0';
    ctx.textAlign = 'center';
    ctx.font = '600 15px "Barlow Condensed", sans-serif';
    ctx.fillText('C', 628, BASE - 54.8);
    workshop(ctx, LOOM_X);
    lantern(ctx, 1040);
    bookBox(ctx, random, 1130);
    for (const x of [1290, 1330]) {
      // Tonneau et pot de fleurs
      shape(ctx, WOOD, [[x - 9, BASE], [x - 11, BASE - 12], [x - 9, BASE - 24], [x + 9, BASE - 24], [x + 11, BASE - 12], [x + 9, BASE]]);
      for (const y of [6, 18]) stroke(ctx, IRON, 1.4, [[x - 10.4, BASE - y], [x + 10.4, BASE - y]]);
      for (let i = 0; i < 9; i++) disc(ctx, i % 3 ? LEAF : '#d8485a', x - 8 + i * 2, BASE - 27 - random() * 7, 3.2);
    }
    for (let i = 0; i < 22; i++) tuft(ctx, random, '#7f9a66', 10 + random() * (width - 20), BASE + 1, 3 + random() * 3);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(LOOM_X - 40) || isVisible(LOOM_X + 20)) drawLoom(ctx, LOOM_X, time);
    },
  };
}

/** Pierres dorées du quai, traversées par les fils de soie que les canuts tissent sous la ville. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(91);
    box(ctx, vertical(ctx, 0, depth, '#c9ae86', '#a58562', '#745a4c'), 0, 0, width, depth);
    for (let row = 0; row < 7; row++) {
      for (let x = row % 2 ? 0 : -20; x < width; x += 40) {
        if (x < 0 || x + 38 > width) continue;
        box(ctx, fade(random() > 0.5 ? '#e3cba2' : '#7d6350', 0.28), x + 1, 12 + row * 10.5, 38, 9);
      }
    }
    SILKS.forEach((color, i) => {
      const points: Point[] = [];
      for (let x = 0; x <= width; x += 8) points.push([x, 46 + i * 4 + Math.sin((x / width) * Math.PI * 8 + i * 0.5) * 9]);
      stroke(ctx, fade('#4b3a35', 0.35), 3, points.map(([x, y]): Point => [x, y + 1.6]));
      stroke(ctx, color, 2.2, points);
    });
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 160;
      box(ctx, '#ead0a4', x - 9, 36, 18, 40);
      for (const [j, color] of SILKS.slice(0, 5).entries()) box(ctx, color, x - 10.4, 42 + j * 5.6, 20.8, 5);
      for (const y of [34, 73]) box(ctx, WOOD, x - 13, y, 26, 5);
    }
    shape(ctx, '#d8c19a', [[0, 0], [width, 0], ...crust(random, width, 6, 6)]);
    shape(ctx, '#f0dfbe', [[0, 0], [width, 0], ...crust(random, width, 2.4, 3)]);
    brush(ctx, random, 60, [fade('#fff6e0', 0.4), fade('#b89a70', 0.4)], 0, 0, width - 34, 7, 0);
  });
}

/** Toits et mitres de cheminées, en contre-jour. */
function createForeground(scale: number): Layer {
  const width = 1440;
  const height = 96;
  const shade = '#22303c';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(12);
    for (let x = 0; x < width; ) {
      const w = Math.min(110 + random() * 90, width - x);
      const h = 14 + random() * 14;
      shape(ctx, shade, [[x, height], [x, height - h * 0.5], [x + w * 0.2, height - h], [x + w * 0.8, height - h], [x + w, height - h * 0.5], [x + w, height]]);
      const cx = x + w * (0.3 + random() * 0.3);
      box(ctx, shade, cx, height - h - 15, 26, 17);
      for (let i = 0; i < 3; i++) box(ctx, i === 1 ? '#3a4a57' : shade, cx + 2.4 + i * 8, height - h - 23, 5, 9);
      x += w;
    }
    // Un chat qui surveille la Saône
    shape(ctx, shade, [[700, height - 14], [702, height - 34], [706, height - 40], [706, height - 48], [709, height - 45], [713, height - 45], [716, height - 48], [716, height - 38], [713, height - 34], [718, height - 14]]);
    stroke(ctx, shade, 3, [[702, height - 16], [692, height - 18], [689, height - 28]]);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un étal de soieries ; haute, un métier Jacquard et sa chaîne de fils. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const tall = height > 60;
    for (const x of tall ? [4, width / 2 - 2.5, width - 9] : [3, width - 8]) box(ctx, WOOD, x, 4, 5, height - 4);
    if (tall) {
      for (let x = 13; x < width - 10; x += 4) {
        if (Math.abs(x - width / 2) < 5) continue;
        stroke(ctx, SILKS[Math.round(x / 4) % SILKS.length]!, 0.9, [[x, 6], [x, height * 0.62]]);
      }
      box(ctx, WOOD_LIGHT, 4, height * 0.3, width - 8, 3);
      box(ctx, WOOD, 4, height * 0.62, width - 8, 5);
    } else {
      for (let x = 11, i = 0; x + 11 < width - 9; x += 13, i++) {
        // Rouleaux de soie
        box(ctx, SILKS[i % SILKS.length]!, x, height - 20, 11, 20);
        box(ctx, fade('#ffffff', 0.25), x + 2, height - 20, 2, 20);
        ellipse(ctx, '#f1e6d6', x + 5.5, height - 20, 5.5, 2);
      }
    }
    box(ctx, WOOD, 0, 0, width, 7);
    box(ctx, WOOD_LIGHT, 0, -0.6, width, 3);
  });
}

/** Lyon au matin : la Croix-Rousse vue des quais de Saône, ses immeubles de canuts et le Gros Caillou. */
export function createCroixRousse(scale: number): Decor {
  const heights = createHill(scale);
  return {
    layers: [createHills, createFarQuay, createRiver, createNeighbourhood, createQuay].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#f0dfbe', '#d8c19a', '#e3cba2'],
    snowy: false,
    birds: { body: '#8d9bab', wing: '#66788a', beak: '#d99a7c' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#5fa3cf', '#9ccbe0', '#e4eadb', '#fbe6c8'], { color: '#fff4dc', radius: 13, x: 0.2, y: 0.36 }, { color: '#ffffff', alpha: 0.55 }, 5),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(heights.image, x - LANDMARK.width / 2, groundY - LANDMARK.height - 40, heights.width, heights.height),
    drawWeather(ctx, view) {
      drawGulls(ctx, view, 6, '#ffffff');
      // Brins de soie portés par le vent
      const { width, height, camera, time } = view;
      for (let i = 0; i < 12; i++) {
        const near = 0.5 + hash(i) * 0.7;
        const drift = hash(i + 300) * width + time * 16 * near - camera * near * 0.6;
        const x = ((drift % (width + 40)) + width + 40) % (width + 40) - 20;
        const y = hash(i + 80) * height * 0.7 + Math.sin(time * 1.1 + i) * 12;
        ctx.strokeStyle = fade(SILKS[i % SILKS.length]!, 0.75);
        ctx.lineWidth = 1.1 * near;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 6, y - 5 * Math.sin(time * 2 + i), x + 11, y + 6 * Math.sin(time * 2 + i), x + 18, y);
        ctx.stroke();
      }
    },
  };
}
