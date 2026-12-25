import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, roundTree, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { bistroTable, crust, facade, skyPainting } from './props';

const HAZE = '#e3bcc6';
const INK = '#2b2138';
const LAMP = '#ffdca8';
const STONE = '#ecdcc8';
const IRON = '#3a3350';
const GRAVEL = '#b9604a';
const LIT = { share: 0.32, color: LAMP };
const WALLS = ['#e2a07c', '#e9bf95', '#d98873', '#efd0ac', '#cf9688', '#e6b17f'] as const;

function createRooftops(scale: number): Layer {
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(5);
    hill(ctx, '#b99ab8', width, domes(width, BASE - 36, [[200, 240, 42], [640, 260, 56], [980, 220, 38]]));
    for (let x = 6; x < width - 40; ) {
      const w = 18 + random() * 26;
      const h = 48 + random() * 26;
      box(ctx, '#a988ad', x, BASE - h, w, h);
      shape(ctx, '#9d7ca3', [[x - 1, BASE - h], [x + 4, BASE - h - 7], [x + w - 4, BASE - h - 7], [x + w + 1, BASE - h]]);
      for (let i = 0; i < 3; i++) if (random() < 0.4) box(ctx, fade(LAMP, 0.7), x + 4 + random() * (w - 8), BASE - h + 5 + random() * 20, 2, 3);
      x += w + 1;
    }
    mist(ctx, width, BASE - 90, BASE, 0.7, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Une des quatre tours de la basilique, couronnée comme un château. */
function basilicaTower(ctx: Context, x: number, y: number, width: number, height: number, light: string, shade: string): void {
  shape(ctx, light, [[x - width * 0.42, y], [x - width * 0.42, y - height], [x + width * 0.42, y - height], [x + width * 0.42, y]]);
  shape(ctx, shade, [[x + width * 0.12, y], [x + width * 0.12, y - height], [x + width * 0.42, y - height], [x + width * 0.42, y]]);
  shape(ctx, light, [[x - width * 0.42, y - height + 2], [x - width * 0.62, y - height - 5], [x + width * 0.62, y - height - 5], [x + width * 0.42, y - height + 2]]);
  for (let i = 0; i < 4; i++) box(ctx, i > 2 ? shade : light, x - width * 0.6 + i * width * 0.32, y - height - 10, width * 0.22, 6);
  for (const t of [0.24, 0.56]) box(ctx, fade(INK, 0.4), x - 1.3, y - height * (1 - t), 2.6, height * 0.17);
  stroke(ctx, shade, 0.8, [[x - width * 0.42, y - height * 0.5], [x + width * 0.42, y - height * 0.5]]);
}

/** Fourvière sur sa colline, avec la tour métallique et les immeubles accrochés à la pente. */
function createFourviere(scale: number): Painting {
  return paint(560, 250, scale, (ctx) => {
    const random = seeded(19);
    const slope = (x: number) => 250 - 128 * Math.cos(((x - 280) / 280) * (Math.PI / 2)) ** 0.8;
    const points: Point[] = [];
    for (let x = 4; x <= 556; x += 6) points.push([x, slope(x)]);
    shape(ctx, vertical(ctx, 120, 250, '#7f7f9c', '#a08ba8'), [[4, 250], ...points, [556, 250]]);
    for (let i = 0; i < 120; i++) {
      const x = 40 + random() * 480;
      disc(ctx, random() > 0.5 ? '#6d7893' : '#8788a1', x, slope(x) + 3 + random() ** 2 * 80, 3 + random() * 5);
    }
    for (let i = 0; i < 40; i++) {
      const x = 60 + random() * 430;
      const y = slope(x) + 34 + random() * 70;
      const w = 10 + random() * 12;
      const h = 9 + random() * 9;
      box(ctx, ['#dcb3a4', '#cf9f9c', '#e4c4b0'][i % 3]!, x, y - h, w, h);
      shape(ctx, '#a2707d', [[x - 1, y - h], [x + 2, y - h - 4], [x + w - 2, y - h - 4], [x + w + 1, y - h]]);
      if (random() < 0.6) box(ctx, LAMP, x + 3 + random() * (w - 7), y - h + 3, 2, 3);
    }
    const y = 126;
    const light = '#f6e6dc';
    const shade = '#cfb3bb';
    halo(ctx, LAMP, 290, y - 30, 90, 0.4);
    // Nef, abside et ses contreforts
    basilicaTower(ctx, 330, y, 15, 58, '#e6d1cc', '#bfa2b0');
    basilicaTower(ctx, 268, y, 15, 58, '#e6d1cc', '#bfa2b0');
    box(ctx, light, 262, y - 42, 74, 46);
    shape(ctx, '#a996ab', [[258, y - 42], [268, y - 55], [330, y - 55], [340, y - 42]]);
    for (let i = 0; i < 6; i++) {
      box(ctx, shade, 268 + i * 11.6, y - 38, 2.4, 38);
      box(ctx, LAMP, 273.6 + i * 11.6, y - 32, 3.4, 15);
      disc(ctx, LAMP, 275.3 + i * 11.6, y - 32, 1.7);
    }
    basilicaTower(ctx, 252, y + 2, 17, 66, light, shade);
    basilicaTower(ctx, 348, y + 2, 17, 66, light, shade);
    // Clocher de la chapelle et sa statue
    box(ctx, light, 222, y - 36, 12, 42);
    shape(ctx, shade, [[221, y - 36], [228, y - 48], [235, y - 36]]);
    disc(ctx, '#e8bd84', 228, y - 53, 1.6);
    stroke(ctx, '#e8bd84', 2.4, [[228, y - 51], [228, y - 47]]);
    // Tour métallique
    const tx = 416;
    const foot = slope(tx) + 4;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#6f6787';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(tx + side * 13, foot);
      ctx.quadraticCurveTo(tx + side * 4, foot - 40, tx + side * 1.4, foot - 92);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const t = i / 9;
      const half = 13 * (1 - t) ** 1.7 + 1.4;
      stroke(ctx, '#6f6787', 0.9, [[tx - half, foot - t * 92], [tx + half * 0.7, foot - t * 92 - 10]]);
      stroke(ctx, '#6f6787', 0.9, [[tx + half, foot - t * 92], [tx - half * 0.7, foot - t * 92 - 10]]);
    }
    box(ctx, '#6f6787', tx - 6, foot - 58, 12, 2.4);
    stroke(ctx, '#6f6787', 1.2, [[tx, foot - 90], [tx, foot - 112]]);
    disc(ctx, RED, tx, foot - 112, 1.4);
    mist(ctx, 560, 150, 250, 0.7, HAZE);
  });
}

/** Façades Renaissance du Vieux Lyon, serrées le long de la Saône. */
function createOldTown(scale: number): Layer {
  const width = 1120;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(23);
    let x = 0;
    let i = 0;
    while (x < width) {
      const w = Math.min(28 + random() * 24, width - x);
      facade(ctx, random, { x, y: BASE - 12, width: w, height: 48 + random() * 24, floors: 4, wall: WALLS[i++ % WALLS.length]!, roof: '#a3605a', shutter: ['#8b7690', '#7d8a8f', '#a1705f'][i % 3]!, glass: '#7a6480', lit: LIT });
      x += w;
    }
    mist(ctx, width, BASE - 80, BASE, 0.55, HAZE);
  });
  return { ...painting, depth: 0.18, chimneys: [] };
}

/** Immeuble de Bellecour : pierre claire, balcons filants et combles d'ardoise. */
function grandFacade(ctx: Context, random: () => number, x: number, width: number, height: number): void {
  const y = BASE - 8;
  const top = y - height;
  shape(ctx, '#6c6485', [[x, top], [x + 6, top - 17], [x + width - 6, top - 17], [x + width, top]]);
  box(ctx, '#857b9c', x + 6, top - 18, width - 12, 1.6);
  box(ctx, STONE, x, top, width, height + 10);
  const bays = Math.round(width / 17);
  for (let bay = 0; bay < bays; bay++) {
    const cx = x + (width * (bay + 0.5)) / bays;
    shape(ctx, STONE, [[cx - 4, top - 1], [cx - 4, top - 10], [cx, top - 13], [cx + 4, top - 10], [cx + 4, top - 1]]);
    box(ctx, random() < 0.4 ? LAMP : '#6b5878', cx - 2.2, top - 9, 4.4, 8);
    for (let floor = 0; floor < 3; floor++) {
      const wy = top + 5 + floor * ((height - 24) / 3);
      const wh = (height - 24) / 3 - 6;
      box(ctx, '#d5bfb0', cx - 4, wy - 1, 8, wh + 2);
      box(ctx, random() < 0.36 ? LAMP : '#6b5878', cx - 3, wy, 6, wh);
      box(ctx, '#d5bfb0', cx - 0.4, wy, 0.8, wh);
      // Lumignons du 8 décembre au bord des fenêtres
      for (const dx of [-2, 0, 2]) disc(ctx, '#fff3d6', cx + dx, wy + wh - 0.6, 0.7);
    }
  }
  for (const floor of [1, 2]) box(ctx, IRON, x + 3, top + floor * ((height - 24) / 3) + 1.4, width - 6, 1.4);
  box(ctx, '#cbb3a6', x, y - 19, width, 2);
  for (let bay = 0; bay < bays; bay++) {
    const left = x + (width * bay) / bays + 1.6;
    box(ctx, '#7a3b45', left, y - 16, width / bays - 3.2, 18);
    box(ctx, LAMP, left + 1.6, y - 13, width / bays - 6.4, 11);
  }
}

/** L'immeuble du cabinet, avec sa grande enseigne et sa lampe allumée. */
function cabinet(ctx: Context, random: () => number, x: number): void {
  const width = 150;
  const y = BASE - 8;
  grandFacade(ctx, random, x, width, 92);
  halo(ctx, LAMP, x + width / 2, y - 22, 70, 0.45);
  box(ctx, STONE, x + 4, y - 18, width - 8, 20);
  box(ctx, '#24483f', x + width / 2 - 9, y - 20, 18, 22);
  for (const dx of [-7, 1]) box(ctx, '#356055', x + width / 2 + dx, y - 17, 6, 15);
  disc(ctx, '#e8bd84', x + width / 2 + 0.2, y - 8, 1);
  for (const dx of [24, width - 48]) {
    box(ctx, '#7c6a63', x + dx - 1.4, y - 17, 26.8, 15);
    box(ctx, LAMP, x + dx, y - 15.6, 24, 12);
    // Un fauteuil et un ficus derrière la vitre
    shape(ctx, '#8b4a4d', [[x + dx + 4, y - 4], [x + dx + 4, y - 12], [x + dx + 7, y - 12], [x + dx + 8, y - 8], [x + dx + 13, y - 8], [x + dx + 13, y - 4]]);
    for (const [lx, ly] of [[18, 11], [20, 9], [17, 8.4]] as const) disc(ctx, '#3f7a5c', x + dx + lx, y - ly, 2);
    stroke(ctx, '#7c5a48', 1, [[x + dx + 18.4, y - 4], [x + dx + 18.4, y - 9]]);
  }
  // Enseigne sur le toit, au-dessus des arbres et des bulles
  for (const dx of [26, width - 26]) stroke(ctx, IRON, 2, [[x + dx, y - 104], [x + dx, y - 116]]);
  halo(ctx, LAMP, x + width / 2, y - 122, 80, 0.35);
  box(ctx, '#e8bd84', x + 3, y - 133, width - 6, 22);
  box(ctx, '#24483f', x + 4.6, y - 131.4, width - 9.2, 18.8);
  ctx.fillStyle = '#fff3e0';
  ctx.textAlign = 'center';
  ctx.font = '16px "Pirata One", serif';
  ctx.fillText('Cabinet de Mme Hoibian', x + width / 2, y - 116.6);
}

function createBellecour(scale: number): Layer {
  const width = 1260;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(31);
    grandFacade(ctx, random, 20, 120, 84);
    grandFacade(ctx, random, 140, 104, 92);
    cabinet(ctx, random, 244);
    grandFacade(ctx, random, 394, 90, 84);
    for (const x of [520, 556, 592, 628, 664]) roundTree(ctx, random, x, BASE - 6, 58, '#7a5f72', '#9a7580', INK);
    grandFacade(ctx, random, 706, 116, 90);
    grandFacade(ctx, random, 822, 134, 80);
    for (const x of [990, 1026, 1062, 1098]) roundTree(ctx, random, x, BASE - 6, 58, '#7a5f72', '#9a7580', INK);
    grandFacade(ctx, random, 1136, 104, 86);
    mist(ctx, width, BASE - 60, BASE, 0.25, HAZE);
  });
  return { ...painting, depth: 0.34, chimneys: [] };
}

/** Louis XIV à cheval, au milieu de la place. */
function horseStatue(ctx: Context, x: number): void {
  const bronze = '#3f5a58';
  const light = '#5f8079';
  box(ctx, '#d8c5b6', x - 27, BASE - 12, 54, 14);
  box(ctx, STONE, x - 20, BASE - 44, 40, 33);
  box(ctx, '#cbb3a6', x + 10, BASE - 44, 10, 33);
  box(ctx, '#d8c5b6', x - 23, BASE - 47, 46, 4);
  ctx.save();
  ctx.translate(x, BASE - 47);
  // Cheval au pas, antérieur levé
  for (const leg of [[[-13, -20], [-15, -10], [-13, 0]], [[-9, -20], [-9, -10], [-11, 0]], [[11, -20], [12, -10], [11, 0]], [[13, -21], [21, -17], [18, -10]]] as const) stroke(ctx, bronze, 3.4, leg);
  shape(ctx, bronze, [[-17, -28], [-10, -32], [8, -31], [14, -36], [18, -47], [22, -49], [29, -42], [28, -39], [23, -40], [20, -26], [12, -18], [-12, -18], [-17, -22]]);
  shape(ctx, light, [[-15, -28], [-9, -31], [8, -30], [6, -27], [-12, -26]]);
  stroke(ctx, bronze, 3, [[-17, -27], [-22, -20], [-20, -9]]);
  // Cavalier
  shape(ctx, bronze, [[-4, -30], [5, -30], [6, -46], [-3, -47]]);
  shape(ctx, light, [[-4, -30], [-1, -30], [0, -46], [-3, -47]]);
  stroke(ctx, bronze, 3.4, [[1, -31], [5, -20], [8, -16]]);
  stroke(ctx, bronze, 2.8, [[3, -44], [11, -40], [16, -42]]);
  disc(ctx, bronze, 2, -51, 3.4);
  shape(ctx, bronze, [[-2, -53], [-4, -45], [1, -46], [2, -54]]);
  shape(ctx, RED_DARK, [[-4, -46], [-14, -28], [-6, -29], [-2, -40]]);
  ctx.restore();
}

const WHEEL = { x: 980, radius: 62 };

/** Grande roue illuminée. */
function drawWheel(ctx: Context, time: number): void {
  const { radius } = WHEEL;
  const y = BASE - radius - 14;
  for (const side of [-1, 1]) stroke(ctx, '#f0e4ea', 2.4, [[WHEEL.x, y], [WHEEL.x + side * 28, BASE - 6]]);
  for (const [r, w] of [[radius, 1.8], [radius - 7, 1]] as const) {
    ctx.strokeStyle = '#f0e4ea';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(WHEEL.x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const cabins = 14;
  for (let i = 0; i < cabins; i++) {
    const angle = time * 0.16 + (i / cabins) * Math.PI * 2;
    const cx = WHEEL.x + Math.cos(angle) * radius;
    const cy = y + Math.sin(angle) * radius;
    stroke(ctx, fade('#f0e4ea', 0.7), 0.8, [[WHEEL.x, y], [cx, cy]]);
    disc(ctx, LAMP, WHEEL.x + Math.cos(angle + 0.22) * radius, y + Math.sin(angle + 0.22) * radius, 1.3);
    shape(ctx, i % 2 ? RED : '#f7ecf0', [[cx - 5, cy + 2], [cx + 5, cy + 2], [cx + 4, cy + 10], [cx - 4, cy + 10]]);
    shape(ctx, i % 2 ? RED_DARK : '#cdbcc9', [[cx - 5.6, cy + 2], [cx, cy - 1.6], [cx + 5.6, cy + 2]]);
  }
  disc(ctx, '#f0e4ea', WHEEL.x, y, 5);
}

/** La place : gravier rouge, statue équestre et grande roue. */
function createSquare(scale: number): Layer {
  const width = 1340;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(47);
    box(ctx, vertical(ctx, BASE - 12, BASE, '#d48a70', '#c26e56'), 0, BASE - 12, width, 12);
    brush(ctx, random, 110, [fade('#e8aa8c', 0.45), fade(GRAVEL, 0.5)], 0, BASE - 12, width - 34, 12, 0);
    horseStatue(ctx, 420);
    for (const x of [150, 200, 610, 660, 760, 1160, 1210, 1260]) roundTree(ctx, random, x, BASE - 2, 88, '#8a5550', '#b0705a', '#4a3645');
  });
  return {
    ...painting,
    depth: 0.56,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(WHEEL.x - WHEEL.radius) || isVisible(WHEEL.x + WHEEL.radius)) drawWheel(ctx, time);
    },
  };
}

function lampPost(ctx: Context, x: number): void {
  halo(ctx, LAMP, x, BASE - 84, 36, 0.55);
  stroke(ctx, IRON, 2.6, [[x, BASE], [x, BASE - 76]]);
  shape(ctx, IRON, [[x - 5, BASE], [x - 2.4, BASE - 14], [x + 2.4, BASE - 14], [x + 5, BASE]]);
  shape(ctx, '#fff3d6', [[x - 4, BASE - 77], [x + 4, BASE - 77], [x + 5.4, BASE - 88], [x - 5.4, BASE - 88]]);
  shape(ctx, IRON, [[x - 6.4, BASE - 88], [x, BASE - 94], [x + 6.4, BASE - 88]]);
}

function cityBike(ctx: Context, x: number): void {
  for (const wx of [x - 11, x + 11]) {
    ctx.strokeStyle = IRON;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(wx, BASE - 8, 7.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  stroke(ctx, RED, 2.8, [[x - 11, BASE - 8], [x - 5, BASE - 20], [x, BASE - 9], [x + 8, BASE - 21], [x + 11, BASE - 8]]);
  stroke(ctx, RED, 2.8, [[x - 11, BASE - 8], [x, BASE - 9]]);
  stroke(ctx, IRON, 2, [[x - 5, BASE - 20], [x - 6, BASE - 24]]);
  stroke(ctx, IRON, 2.2, [[x - 9, BASE - 24.6], [x - 3, BASE - 24.6]]);
  stroke(ctx, IRON, 1.8, [[x + 8, BASE - 21], [x + 7, BASE - 28], [x + 11, BASE - 28]]);
  shape(ctx, '#cfd3e4', [[x + 7, BASE - 25], [x + 16, BASE - 25], [x + 14, BASE - 18], [x + 9, BASE - 18]]);
}

const THEATRE_X = 1130;

/** Castelet de Guignol. */
function puppetTheatre(ctx: Context, x: number): void {
  box(ctx, '#7a2836', x - 24, BASE - 44, 48, 46);
  for (let i = 0; i < 6; i++) box(ctx, i % 2 ? '#a63a45' : '#f3e2d2', x - 24 + i * 8, BASE - 42, 8, 42);
  box(ctx, INK, x - 22, BASE - 74, 44, 30);
  for (const side of [-1, 1]) shape(ctx, RED_DARK, [[x + side * 23, BASE - 76], [x + side * 10, BASE - 76], [x + side * 16, BASE - 62], [x + side * 19, BASE - 44], [x + side * 23, BASE - 44]]);
  box(ctx, '#e8bd84', x - 26, BASE - 46, 52, 3);
  shape(ctx, '#24483f', [[x - 28, BASE - 76], [x - 22, BASE - 91], [x, BASE - 97], [x + 22, BASE - 91], [x + 28, BASE - 76]]);
  ctx.fillStyle = '#fff3e0';
  ctx.textAlign = 'center';
  ctx.font = '11px "Pirata One", serif';
  ctx.fillText('Guignol', x, BASE - 80.6);
}

/** Guignol donne du bâton au gendarme, encore. */
function drawPuppets(ctx: Context, x: number, time: number): void {
  const swing = Math.sin(time * 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 16, BASE - 76, 32, 30.5);
  ctx.clip();
  const left = x - 7;
  const bob = Math.abs(swing) * 2;
  shape(ctx, '#6b4a34', [[left - 5, BASE - 44], [left - 3, BASE - 58 - bob], [left + 3, BASE - 58 - bob], [left + 5, BASE - 44]]);
  disc(ctx, '#e6b99c', left, BASE - 61 - bob, 3.2);
  shape(ctx, INK, [[left - 4.4, BASE - 62.6 - bob], [left - 2, BASE - 66 - bob], [left + 3, BASE - 65 - bob], [left + 4.4, BASE - 62.6 - bob]]);
  stroke(ctx, '#d3a36c', 1.6, [[left + 3, BASE - 55 - bob], [left + 10 + swing * 2, BASE - 64 + swing * 6]]);
  const right = x + 9;
  const duck = Math.max(0, swing) * 3;
  shape(ctx, '#35507d', [[right - 5, BASE - 44], [right - 3, BASE - 57 + duck], [right + 3, BASE - 57 + duck], [right + 5, BASE - 44]]);
  disc(ctx, '#e6b99c', right, BASE - 60 + duck, 3.2);
  shape(ctx, '#22304f', [[right - 5, BASE - 62 + duck], [right, BASE - 67 + duck], [right + 5, BASE - 62 + duck]]);
  ctx.restore();
}

function createTerrace(scale: number): Layer {
  const width = 1420;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(58);
    lampPost(ctx, 60);
    signpost(ctx, 190, ['Lyon', 'place Bellecour'], { board: '#a47b66', shade: '#4f3a45', ink: INK });
    for (const x of [320, 352, 384]) cityBike(ctx, x);
    lampPost(ctx, 470);
    bistroTable(ctx, 590, IRON, '#f7ecec', RED);
    bistroTable(ctx, 680, IRON, '#f7ecec', RED);
    // Pot de beaujolais et praline
    for (const x of [588, 678]) {
      shape(ctx, '#7d2338', [[x - 2, BASE - 23], [x - 2, BASE - 31], [x - 0.8, BASE - 36], [x + 0.8, BASE - 36], [x + 2, BASE - 31], [x + 2, BASE - 23]]);
      ellipse(ctx, '#e46a83', x + 8, BASE - 24, 3.6, 1.8);
    }
    lampPost(ctx, 800);
    // Banc
    for (const x of [890, 930]) stroke(ctx, IRON, 2.4, [[x, BASE], [x, BASE - 14], [x + 4, BASE - 28]]);
    for (const [y, shift] of [[14, 0], [20, 2], [26, 3.6]] as const) stroke(ctx, '#7f5c4d', 2.8, [[884 + shift, BASE - y], [936 + shift, BASE - y]]);
    lampPost(ctx, 1030);
    puppetTheatre(ctx, THEATRE_X);
    lampPost(ctx, 1260);
    cityBike(ctx, 1330);
    for (let i = 0; i < 26; i++) tuft(ctx, random, '#7a5a52', 10 + random() * (width - 20), BASE + 1, 3 + random() * 3);
    for (let i = 0; i < 60; i++) ellipse(ctx, i % 2 ? '#c96b4c' : '#a8483f', 10 + random() * (width - 20), BASE - random() * 2, 2, 1, random() * 3);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(THEATRE_X)) drawPuppets(ctx, THEATRE_X, time);
    },
  };
}

/** Pavés au-dessus, traboules voûtées en dessous. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(66);
    box(ctx, vertical(ctx, 0, depth, '#8a6470', '#5d465c', '#35293f'), 0, 0, width, depth);
    for (let row = 0; row < 8; row++) {
      for (let x = row % 2 ? 0 : -15; x < width; x += 30) {
        if (x < 0 || x + 28 > width) continue;
        box(ctx, fade(random() > 0.5 ? '#a47d84' : '#4a384e', 0.22), x + 1, 13 + row * 9, 28, 7.6);
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 160;
      ctx.fillStyle = '#241b2f';
      ctx.beginPath();
      ctx.moveTo(x, depth);
      ctx.lineTo(x, 46);
      ctx.quadraticCurveTo(x + 32, 8, x + 64, 46);
      ctx.lineTo(x + 64, depth);
      ctx.fill();
      ctx.strokeStyle = '#b08d8e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, depth);
      ctx.lineTo(x, 46);
      ctx.quadraticCurveTo(x + 32, 8, x + 64, 46);
      ctx.lineTo(x + 64, depth);
      ctx.stroke();
      halo(ctx, LAMP, x + 32, 46, 30, 0.6);
      disc(ctx, '#fff3d6', x + 32, 44, 2.4);
      stroke(ctx, IRON, 1, [[x + 32, 28], [x + 32, 41]]);
    }
    shape(ctx, GRAVEL, [[0, 0], [width, 0], ...crust(random, width, 6, 7)]);
    shape(ctx, '#d98f73', [[0, 0], [width, 0], ...crust(random, width, 2.4, 4)]);
    for (let i = 0; i < 140; i++) disc(ctx, random() > 0.5 ? '#edb79b' : '#9c4a3c', 3 + random() * (width - 6), 1.5 + random() * 5, 0.5 + random() * 0.7);
  });
}

/** Garde-corps en fer forgé et géraniums, presque noirs. */
function createForeground(scale: number): Layer {
  const width = 1440;
  const height = 96;
  const shade = '#1d1628';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(73);
    box(ctx, shade, 0, height - 14, width, 14);
    box(ctx, shade, 0, height - 52, width, 3.4);
    for (let x = 12; x < width; x += 24) {
      stroke(ctx, shade, 2.2, [[x, height], [x, height - 50]]);
      ctx.strokeStyle = shade;
      ctx.lineWidth = 1.7;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + side * 6, height - 38, 5, 0, Math.PI * 1.6);
        ctx.stroke();
      }
    }
    for (const x of [180, 520, 610, 980, 1290]) {
      shape(ctx, shade, [[x - 28, height - 52], [x + 28, height - 52], [x + 24, height - 36], [x - 24, height - 36]]);
      for (let i = 0; i < 26; i++) {
        const px = x + (random() - 0.5) * 60;
        const py = height - 54 - random() * 14;
        disc(ctx, i % 4 ? shade : '#33253a', px, py, 3 + random() * 3);
        if (i % 5 === 0) disc(ctx, '#7d2338', px, py - 3, 2);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un étal de pralines ; haute, un kiosque de fer forgé. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    const tall = height > 60;
    const posts = tall ? [7, width / 2, width - 7] : [5, width - 5];
    for (const x of posts) box(ctx, IRON, x - 1.6, 4, 3.2, height);
    if (tall) {
      for (let i = 1; i < posts.length; i++) {
        const left = posts[i - 1]!;
        const right = posts[i]!;
        ctx.strokeStyle = IRON;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(left, 34);
        ctx.quadraticCurveTo((left + right) / 2, 4, right, 34);
        ctx.stroke();
        for (let x = left + 7; x < right - 3; x += 7) stroke(ctx, IRON, 1.1, [[x, height], [x, height - 22]]);
        stroke(ctx, IRON, 1.8, [[left, height - 22], [right, height - 22]]);
        disc(ctx, LAMP, (left + right) / 2, 26, 3);
      }
    } else {
      box(ctx, '#7f5c4d', 3, height - 19, width - 6, 19);
      box(ctx, '#a47b66', 3, height - 19, width - 6, 3);
      for (let x = 9; x < width - 6; x += 6) {
        disc(ctx, x % 4 > 2 ? '#e46a83' : RED, x, height - 21.4, 2.6);
        disc(ctx, '#f08ca0', x + 3, height - 24.4, 2.2);
      }
    }
    for (let x = 0; x < width; x += 10) {
      const w = Math.min(10, width - x);
      shape(ctx, (x / 10) % 2 ? '#f7ecec' : '#c23b46', [[x, 1], [x + w, 1], [x + w, 8], [x + w / 2, 11 + random()], [x, 8]]);
    }
    box(ctx, '#f7ecec', 0, -0.6, width, 3);
  });
}

/** Lyon au crépuscule : Bellecour, Fourvière et les lumignons aux fenêtres. */
export function createLyon(scale: number): Decor {
  const fourviere = createFourviere(scale);
  return {
    layers: [createRooftops, createOldTown, createBellecour, createSquare, createTerrace].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#d98f73', '#edb79b', '#e3bcc6'],
    snowy: false,
    birds: { body: '#8f86a3', wing: '#6c6485', beak: '#e0a088' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#5d5a93', '#a978a5', '#ea9f9c', '#f9cfae'], { color: '#ffe6cf', radius: 11, x: 0.27, y: 0.42 }, { color: '#f7c3bd', alpha: 0.28 }, 3),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(fourviere.image, x - 280, groundY - 266, fourviere.width, fourviere.height),
    drawWeather(ctx, { width, height, camera, time }) {
      // Lumignons qui montent dans l'air du soir
      for (let i = 0; i < 22; i++) {
        const near = 0.4 + hash(i) * 0.8;
        const x = hash(i + 400) * width + Math.sin(time * 0.6 + i) * 12 - camera * near * 0.5;
        const y = height - ((hash(i + 200) * height + time * 9 * near) % height);
        const px = ((x % width) + width) % width;
        const glow = 0.5 + Math.sin(time * 3 + i) * 0.2;
        disc(ctx, fade(LAMP, glow * 0.3), px, y, 3.6 * near);
        disc(ctx, fade('#fff3d6', glow), px, y, 1.2 * near);
      }
    },
  };
}
