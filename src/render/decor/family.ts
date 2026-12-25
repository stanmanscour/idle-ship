import { box, brush, disc, ellipse, fade, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { hill, relief, roundTree, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { createNeighbourhood } from './neighbours';
import { parasol, skyPainting } from './props';

const HAZE = '#f2cdb2';
const INK = '#2a2530';
const WHITE = '#fdf8ee';
const ADOBE = '#e0a27e';
const ADOBE_SHADE = '#c1805f';
const MINT = '#a9d3c4';
const TEAL = '#3f8c8a';
const TEAL_DARK = '#2b6668';
const GRASS = '#7fae6d';
const GRASS_LIGHT = '#a3c987';
const GRASS_DARK = '#4f8258';
const PINK = '#f09aa0';
const PINK_SHADE = '#d2747f';
const STEEL = '#8d8b99';

/** Mesas du Nouveau-Mexique d'un côté, raffineries du New Jersey de l'autre. */
function createHorizon(scale: number): Layer {
  const width = 1200;
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const [x, w, h, color] of [[60, 250, 82, '#d99a8c'], [230, 180, 66, '#cf8d84'], [880, 260, 90, '#d99a8c'], [1010, 150, 70, '#cf8d84']] as const) {
      shape(ctx, color, [[x, BASE], [x + 18, BASE - h * 0.6], [x + 30, BASE - h], [x + w - 34, BASE - h], [x + w - 18, BASE - h * 0.55], [x + w, BASE]]);
      for (const t of [0.72, 0.86]) stroke(ctx, fade('#b56f6c', 0.5), 1.4, [[x + 24, BASE - h * t], [x + w - 26, BASE - h * t]]);
    }
    const mill = '#b99aa3';
    for (const [x, h, w] of [[470, 118, 7], [492, 104, 7], [560, 126, 8], [700, 110, 7], [742, 98, 6]] as const) {
      shape(ctx, mill, [[x - w, BASE], [x - w * 0.6, BASE - h], [x + w * 0.6, BASE - h], [x + w, BASE]]);
      for (const dy of [4, 14]) box(ctx, fade(RED, 0.5), x - w * 0.62, BASE - h + dy, w * 1.26, 4);
    }
    for (const [x, r] of [[600, 21], [650, 21]] as const) {
      disc(ctx, mill, x, BASE - 66, r);
      box(ctx, mill, x - 2, BASE - 66, 4, 40);
    }
    for (let x = 440; x < 780; x += 14) box(ctx, mill, x, BASE - 54 - hash(x) * 16, 12, 60);
    // Pont suspendu
    ctx.strokeStyle = mill;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(330, BASE - 62);
    ctx.quadraticCurveTo(385, BASE - 60, 410, BASE - 108);
    ctx.quadraticCurveTo(425, BASE - 66, 446, BASE - 62);
    ctx.stroke();
    box(ctx, mill, 408, BASE - 110, 4, 80);
    box(ctx, mill, 326, BASE - 62, 126, 3);
    mist(ctx, width, BASE - 100, BASE - 20, 0.75, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [[470, BASE - 118], [560, BASE - 126], [700, BASE - 110]] };
}

/** Grande antenne qui écoute le ciel, et les ondes qui lui répondent. */
function drawDish(ctx: Context, x: number, groundY: number, time: number): void {
  const y = groundY - 128;
  for (let i = 0; i < 4; i++) {
    const age = (time * 0.16 + i / 4) % 1;
    ctx.strokeStyle = fade('#ffffff', (1 - age) * 0.6);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x - 22, y - 22, 34 + age * 150, Math.PI * 1.03, Math.PI * 1.47);
    ctx.stroke();
  }
  shape(ctx, '#d3bcb7', [[x - 26, groundY], [x - 5, y + 14], [x + 9, y + 14], [x + 32, groundY]]);
  for (const t of [0.25, 0.5, 0.75]) stroke(ctx, '#b59a9a', 2, [[x - 26 + 21 * t, groundY - (groundY - y - 14) * t], [x + 32 - 23 * t, groundY - (groundY - y - 14) * t]]);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 4 + Math.sin(time * 0.2) * 0.05);
  ctx.fillStyle = '#cbb3b0';
  ctx.beginPath();
  ctx.moveTo(-54, -10);
  ctx.quadraticCurveTo(0, 50, 54, -10);
  ctx.fill();
  ellipse(ctx, '#f6e9df', 0, -10, 54, 14);
  ellipse(ctx, '#e4d0c7', 0, -8, 40, 9);
  for (const dx of [-34, 0, 34]) stroke(ctx, '#b59a9a', 1.6, [[dx, -8], [0, -50]]);
  disc(ctx, '#b59a9a', 0, -51, 4);
  disc(ctx, RED, 0, -55, 1.8 + Math.sin(time * 3) * 0.6);
  ctx.restore();
}

/** Maison du lotissement : la même que celle d'à côté. */
function house(ctx: Context, x: number, y: number, size: number, wall: string, wallShade: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  box(ctx, wall, 0, -50, 74, 54);
  box(ctx, wallShade, 60, -50, 14, 54);
  box(ctx, wall, 74, -36, 44, 40);
  box(ctx, wallShade, 74, -36, 5, 40);
  for (const [bx, by, w] of [[-2, -53, 78], [73, -39, 47]] as const) box(ctx, WHITE, bx, by, w, 4);
  // Poutres apparentes
  for (let i = 0; i < 6; i++) disc(ctx, '#7c5242', 7 + i * 10, -44, 1.6);
  for (const wx of [8, 40]) {
    box(ctx, WHITE, wx - 1.4, -37.4, 18.8, 16.8);
    box(ctx, '#7fb0b6', wx, -36, 16, 14);
    shape(ctx, fade('#ffffff', 0.5), [[wx, -26], [wx + 9, -36], [wx + 13, -36], [wx, -22]]);
    box(ctx, WHITE, wx + 7.4, -36, 1.2, 14);
  }
  box(ctx, TEAL, 28, -20, 11, 22);
  disc(ctx, WHITE, 36.6, -9, 0.9);
  box(ctx, WHITE, 82, -26, 32, 28);
  for (let i = 1; i < 5; i++) box(ctx, '#dccfc0', 82, -26 + i * 5.6, 32, 0.9);
  ctx.restore();
}

/** Colline de pavillons identiques, avec un habitant devant chaque porte. */
function createEstate(scale: number): Layer {
  const width = 1200;
  const surface = relief(width, BASE - 46, [[2, 8, 0.4], [3, 4, 2]]);
  const people = createNeighbourhood(Math.max(1, scale * 0.6), HAZE, 0.32);
  const painting = paint(width, BASE, scale, (ctx) => {
    hill(ctx, vertical(ctx, BASE - 60, BASE, '#b9c79a', '#a8bd8c'), width, surface);
    for (let i = 0; i < 15; i++) {
      const x = 6 + i * 80;
      house(ctx, x, surface(x + 28) + 4, 0.5, i % 2 ? '#ecc3a2' : '#efd3b4', i % 2 ? '#d5a486' : '#dab996');
      const tx = x + 68;
      stroke(ctx, '#9b7a66', 1.6, [[tx, surface(tx) + 4], [tx, surface(tx) - 12]]);
      disc(ctx, '#93b088', tx, surface(tx) - 16, 7);
    }
    mist(ctx, width, BASE - 90, BASE - 20, 0.4, HAZE);
  });
  return {
    ...painting,
    depth: 0.16,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (let i = 0; i < 15; i++) {
        const x = 22 + i * 80;
        if (isVisible(x)) people.draw(ctx, x, surface(x) + 10, 0.44, time);
        if (isVisible(x + 20)) people.draw(ctx, x + 20, surface(x + 20) + 12, 0.44, time);
      }
    },
  };
}

/** Charcuterie du quartier, son cochon sur le toit et ses jambons en vitrine. */
function porkStore(ctx: Context, x: number, y: number): void {
  const width = 190;
  box(ctx, WHITE, x, y - 74, width, 78);
  for (let i = 0; i < 9; i++) box(ctx, fade('#dccfc0', 0.6), x, y - 74 + i * 8, width, 0.8);
  box(ctx, RED_DARK, x - 3, y - 98, width + 6, 27);
  box(ctx, RED, x - 3, y - 98, width + 6, 3);
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'center';
  ctx.font = '19px "Pirata One", serif';
  ctx.fillText('Charcuterie de la Famille', x + width / 2, y - 79, width - 10);
  for (const wx of [x + 10, x + 118]) {
    box(ctx, INK, wx - 2, y - 52, 66, 40);
    box(ctx, '#f7dcb8', wx, y - 50, 62, 36);
    for (let i = 0; i < 6; i++) {
      const hx = wx + 6 + i * 10;
      stroke(ctx, INK, 0.7, [[hx, y - 50], [hx, y - 43]]);
      if (i % 2) ellipse(ctx, '#a9483f', hx, y - 35, 3.4, 8);
      else for (let n = 0; n < 4; n++) ellipse(ctx, n % 2 ? '#c46455' : '#b2503f', hx + (n % 2 ? 1 : -1), y - 41 + n * 5, 2, 3);
    }
    box(ctx, '#dccfc0', wx, y - 20, 62, 6);
  }
  box(ctx, TEAL, x + 83, y - 48, 26, 50);
  box(ctx, '#7fb0b6', x + 87, y - 44, 18, 26);
  for (let i = 0; i < 16; i++) shape(ctx, i % 2 ? WHITE : RED, [[x + i * 12, y - 70], [x + (i + 1) * 12 - 0.2, y - 70], [x + (i + 1) * 12 - 0.2, y - 60], [x + i * 12, y - 60]]);
  // Le cochon du toit
  const px = x + width / 2;
  const py = y - 98;
  for (const dx of [-20, -11, 12, 21]) box(ctx, PINK_SHADE, px + dx - 3, py - 12, 6, 13);
  ellipse(ctx, PINK, px, py - 23, 31, 17);
  ellipse(ctx, PINK_SHADE, px + 3, py - 14, 25, 7);
  ellipse(ctx, '#f8bcbc', px - 2, py - 32, 20, 5);
  ellipse(ctx, PINK, px - 31, py - 28, 13, 12);
  ellipse(ctx, PINK_SHADE, px - 42, py - 25, 5, 6);
  for (const dy of [-27, -23]) disc(ctx, INK, px - 43.4, py + dy, 1.1);
  shape(ctx, PINK_SHADE, [[px - 34, py - 38], [px - 30, py - 48], [px - 23, py - 37]]);
  disc(ctx, INK, px - 34, py - 31, 1.5);
  ctx.strokeStyle = PINK_SHADE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(px + 30, py - 25);
  ctx.bezierCurveTo(px + 42, py - 36, px + 44, py - 18, px + 36, py - 24);
  ctx.stroke();
}

function createStreet(scale: number): Layer {
  const width = 1320;
  const y = BASE - 14;
  const people = createNeighbourhood(scale, HAZE, 0.14);
  const crowd = [30, 58, 86, 176, 204, 356, 384, 412, 440, 620, 646, 672, 698, 724, 880, 908, 936, 1060, 1088, 1116, 1210, 1238, 1266] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(17);
    box(ctx, vertical(ctx, BASE - 22, BASE, '#96b87d', GRASS), 0, BASE - 22, width, 22);
    for (const [x, wall, wallShade] of [[14, ADOBE, ADOBE_SHADE], [168, '#efcfae', '#d6b08d'], [322, ADOBE, ADOBE_SHADE], [840, '#efcfae', '#d6b08d'], [994, ADOBE, ADOBE_SHADE], [1158, '#efcfae', '#d6b08d']] as const) house(ctx, x, y, 1.18, wall, wallShade);
    porkStore(ctx, 580, y);
    for (const x of [490, 806]) roundTree(ctx, random, x, y + 2, 66, GRASS_DARK, GRASS, '#7a5a4b');
    box(ctx, '#d9cbbb', 0, BASE - 11, width, 11);
    for (let x = 0; x < width; x += 33) box(ctx, '#bfae9f', x, BASE - 11, 1, 11);
  });
  return {
    ...painting,
    depth: 0.34,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of crowd) if (isVisible(x)) people.draw(ctx, x, BASE - 5, 0.86, time);
    },
  };
}

const POOLS = [340, 1080] as const;

function drawDuck(ctx: Context, x: number, y: number, size: number, facing: 1 | -1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * facing, size);
  shape(ctx, '#8a6a58', [[-9, -4], [-13, -8], [-6, -7], [5, -7], [8, -3], [5, 1], [-6, 1]]);
  shape(ctx, '#d8c8b6', [[-7, -5.6], [2, -6.4], [3, -2], [-5, -1]]);
  stroke(ctx, WHITE, 3, [[6, -6], [6, -8]]);
  ellipse(ctx, TEAL_DARK, 7, -11, 3.4, 3.2);
  shape(ctx, '#e08a4f', [[9.6, -12], [14, -10.4], [9.6, -9.4]]);
  disc(ctx, WHITE, 8, -11.8, 0.6);
  ctx.restore();
}

function sedan(ctx: Context, x: number, y: number, color: string, light: string): void {
  ellipse(ctx, fade(INK, 0.25), x + 46, y, 52, 3);
  shape(ctx, color, [[x, y - 6], [x + 2, y - 17], [x + 20, y - 20], [x + 32, y - 32], [x + 62, y - 32], [x + 74, y - 20], [x + 92, y - 18], [x + 94, y - 6]]);
  shape(ctx, '#9cc2c6', [[x + 24, y - 20], [x + 34, y - 30], [x + 46, y - 30], [x + 46, y - 20]]);
  shape(ctx, '#9cc2c6', [[x + 49, y - 20], [x + 49, y - 30], [x + 61, y - 30], [x + 70, y - 20]]);
  stroke(ctx, light, 1.2, [[x + 3, y - 14], [x + 92, y - 14]]);
  for (const wx of [x + 20, x + 74]) {
    disc(ctx, INK, wx, y - 7, 8);
    disc(ctx, '#c9c6cf', wx, y - 7, 4);
  }
  box(ctx, WHITE, x, y - 15, 4, 4);
}

/** Piscines à canards, berlines noires et voisins sur la pelouse. */
function createGardens(scale: number): Layer {
  const width = 1420;
  const people = createNeighbourhood(scale, HAZE, 0.04);
  const crowd = [60, 92, 610, 642, 674, 706, 860, 892, 1290, 1322, 1354] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(43);
    box(ctx, vertical(ctx, BASE - 13, BASE, GRASS, '#6b9d63'), 0, BASE - 13, width, 13);
    brush(ctx, random, 110, [fade(GRASS_LIGHT, 0.6), fade(GRASS_DARK, 0.4)], 0, BASE - 13, width - 34, 13, 0);
    for (const x of POOLS) {
      box(ctx, WHITE, x - 92, BASE - 26, 184, 26);
      box(ctx, '#dccfc0', x - 92, BASE - 26, 184, 3);
      ellipse(ctx, '#4fb3bd', x, BASE - 26, 84, 7);
      ellipse(ctx, '#7dd0d3', x - 8, BASE - 27, 66, 4.4);
      for (const dx of [70, 80]) stroke(ctx, STEEL, 1.8, [[x + dx, BASE - 24], [x + dx, BASE - 42], [x + dx + 6, BASE - 42], [x + dx + 6, BASE - 20]]);
      for (let i = 0; i < 8; i++) box(ctx, i % 2 ? TEAL : MINT, x - 88 + i * 22.4, BASE - 17, 20, 9);
    }
    for (const x of [470, 1180]) {
      // Haie en boules, taillée au millimètre
      for (let i = 0; i < 4; i++) {
        disc(ctx, GRASS_DARK, x + i * 24, BASE - 14, 14);
        disc(ctx, '#6b9d63', x + i * 24 - 3, BASE - 18, 8.4);
      }
    }
    sedan(ctx, 740, BASE - 2, '#37333f', '#6d6878');
    for (const x of [570, 990]) {
      stroke(ctx, '#7a5a4b', 3, [[x, BASE], [x, BASE - 24]]);
      box(ctx, STEEL, x - 9, BASE - 34, 18, 11);
      shape(ctx, RED, [[x + 9, BASE - 33], [x + 15, BASE - 40], [x + 15, BASE - 34]]);
    }
  });
  return {
    ...painting,
    depth: 0.58,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of POOLS) {
        if (!isVisible(x - 70) && !isVisible(x) && !isVisible(x + 70)) continue;
        const drift = Math.sin(time * 0.3 + x) * 22;
        const facing = Math.cos(time * 0.3 + x) > 0 ? 1 : -1;
        drawDuck(ctx, x + drift, BASE - 27 + Math.sin(time * 2) * 0.6, 1.1, facing);
        for (let i = 1; i < 5; i++) drawDuck(ctx, x + drift - facing * (12 + i * 11), BASE - 26 + Math.sin(time * 2 + i) * 0.6, 0.5, facing);
      }
      for (const x of crowd) if (isVisible(x)) people.draw(ctx, x, BASE - 2, 1, time);
    },
  };
}

function cafeTable(ctx: Context, x: number): void {
  stroke(ctx, STEEL, 2.2, [[x, BASE], [x, BASE - 20]]);
  stroke(ctx, STEEL, 2.2, [[x - 9, BASE], [x + 9, BASE]]);
  box(ctx, WHITE, x - 17, BASE - 23, 34, 3.4);
  for (const side of [-1, 1]) {
    const cx = x + side * 28;
    box(ctx, RED_DARK, cx - 7, BASE - 15, 14, 3);
    for (const dx of [-6, 6]) stroke(ctx, STEEL, 1.6, [[cx + dx, BASE - 13], [cx + dx, BASE]]);
    stroke(ctx, RED_DARK, 2.4, [[cx + side * 6, BASE - 14], [cx + side * 8, BASE - 33]]);
  }
  // Expressos et cannoli
  for (const dx of [-11, 9]) {
    box(ctx, INK, x + dx, BASE - 27, 4.6, 4);
    ellipse(ctx, '#e4d6c6', x + dx + 2.2, BASE - 23.2, 4.4, 0.9);
  }
  for (let i = 0; i < 3; i++) {
    box(ctx, '#c98a5c', x - 3 + i * 3, BASE - 26, 2.4, 3);
    disc(ctx, WHITE, x - 1.8 + i * 3, BASE - 26.4, 1.2);
  }
}

function milkCrate(ctx: Context, x: number, y: number): void {
  for (let i = 0; i < 4; i++) {
    const cx = x + 2 + i * 7;
    box(ctx, WHITE, cx, y - 25, 6, 14);
    shape(ctx, '#dccfc0', [[cx, y - 25], [cx + 3, y - 30], [cx + 6, y - 25]]);
    box(ctx, TEAL, cx, y - 20, 6, 4);
  }
  box(ctx, TEAL_DARK, x, y - 14, 31, 14);
  for (let i = 0; i < 4; i++) box(ctx, TEAL, x + 2 + i * 7.2, y - 11, 5.4, 8);
}

const SPRINKLERS = [470, 1190] as const;

/** Le trottoir : tables de la charcuterie, étuis à violon et briques de lait. */
function createSidewalk(scale: number): Layer {
  const width = 1460;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(67);
    signpost(ctx, 130, ['La Famille', 'Nous t’attendions'], { board: WHITE, shade: TEAL_DARK, ink: RED_DARK });
    for (const x of [300, 390]) cafeTable(ctx, x);
    parasol(ctx, 345, 88, 52, RED_DARK, WHITE, STEEL);
    // Étui à violon, posé un peu trop en évidence
    for (const x of [570, 1300]) {
      shape(ctx, INK, [[x, BASE], [x - 2, BASE - 8], [x + 4, BASE - 13], [x + 13, BASE - 10], [x + 20, BASE - 14], [x + 29, BASE - 12], [x + 34, BASE - 8], [x + 60, BASE - 6], [x + 60, BASE]]);
      box(ctx, STEEL, x + 14, BASE - 7, 5, 2.4);
    }
    milkCrate(ctx, 690, BASE);
    milkCrate(ctx, 726, BASE);
    milkCrate(ctx, 708, BASE - 14);
    // Le fauteuil des confidences, et ses mouchoirs
    shape(ctx, TEAL_DARK, [[880, BASE - 5], [876, BASE - 42], [888, BASE - 48], [898, BASE - 23], [926, BASE - 23], [928, BASE - 5]]);
    shape(ctx, TEAL, [[892, BASE - 7], [891, BASE - 27], [899, BASE - 31], [929, BASE - 30], [934, BASE - 26], [932, BASE - 7]]);
    for (const x of [884, 924]) box(ctx, '#7a5a4b', x, BASE - 6, 4, 6);
    stroke(ctx, '#7a5a4b', 2.4, [[956, BASE], [956, BASE - 22]]);
    box(ctx, '#a97a5c', 944, BASE - 24, 24, 3);
    box(ctx, PINK, 948, BASE - 31, 13, 7);
    shape(ctx, WHITE, [[951, BASE - 31], [954, BASE - 38], [957, BASE - 33], [959, BASE - 31]]);
    cafeTable(ctx, 1080);
    for (let i = 0; i < 60; i++) tuft(ctx, random, i % 2 ? GRASS_DARK : GRASS, 10 + random() * (width - 20), BASE + 1, 3 + random() * 5);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of SPRINKLERS) {
        if (!isVisible(x)) continue;
        box(ctx, STEEL, x - 2, BASE - 7, 4, 7);
        for (let i = 0; i < 16; i++) {
          const age = (time * 0.9 + i / 16) % 1;
          const reach = Math.sin(time * 1.3 + i * 0.05) * 44;
          disc(ctx, fade('#ffffff', 0.85 - age * 0.6), x + reach * age, BASE - 7 - Math.sin(age * Math.PI) * 34, 1.2);
        }
      }
    },
  };
}

/** Gazon impeccable, et ce qu'on a enterré dessous. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(79);
    box(ctx, vertical(ctx, 0, depth, '#a8714f', '#7c4d3f', '#4b2f33'), 0, 0, width, depth);
    brush(ctx, random, 200, [fade('#c98f66', 0.3), fade('#5c3835', 0.35)], 0, 14, width - 34, depth, 0.05);
    for (let i = 0; i < 40; i++) ellipse(ctx, fade('#d8b394', 0.5), 6 + random() * (width - 12), 22 + random() * 56, 1.4 + random() * 2.6, 1 + random() * 1.6);
    // Mallette, pelle, revolver et souliers vernis
    box(ctx, '#3a2a2e', 120, 36, 46, 27);
    box(ctx, '#5d454a', 120, 47, 46, 1.6);
    stroke(ctx, '#3a2a2e', 2.6, [[136, 36], [136, 31], [150, 31], [150, 36]]);
    for (const x of [128, 154]) box(ctx, '#c9c6cf', x, 45, 4, 4);
    stroke(ctx, '#d0a27a', 3, [[330, 68], [386, 38]]);
    shape(ctx, STEEL, [[384, 33], [398, 24], [405, 34], [392, 45]]);
    shape(ctx, '#33303a', [[560, 42], [594, 38], [595, 44], [577, 47], [572, 60], [563, 59], [566, 49]]);
    for (const x of [770, 792]) {
      shape(ctx, '#1d1a22', [[x, 52], [x + 1, 42], [x + 8, 42], [x + 10, 47], [x + 19, 50], [x + 19, 54], [x, 54]]);
      stroke(ctx, '#77727f', 1, [[x + 11, 48.6], [x + 17, 50.6]]);
    }
    box(ctx, GRASS_DARK, 0, 0, width, 9);
    for (let x = 0; x < width; x += 6) shape(ctx, GRASS_DARK, [[x, 8], [x + 6, 8], [x + 3, 12 + hash(x) * 5]]);
    for (let i = 0; i < 12; i++) box(ctx, i % 2 ? GRASS : GRASS_LIGHT, i * 80, 0, 80, 5.4);
    box(ctx, '#c3dd9f', 0, 0, width, 1.4);
  });
}

/** Palissade blanche vue à contre-jour, et massifs ronds. */
function createForeground(scale: number): Layer {
  const width = 1480;
  const height = 88;
  const shade = '#2b3340';
  const painting = paint(width, height, scale, (ctx) => {
    for (const start of [90, 610, 1080]) {
      for (let i = 0; i < 13; i++) {
        const x = start + i * 17;
        shape(ctx, shade, [[x, height], [x, height - 40], [x + 5, height - 47], [x + 10, height - 40], [x + 10, height]]);
      }
      for (const dy of [32, 14]) box(ctx, shade, start - 6, height - dy, 230, 5);
    }
    for (const x of [30, 380, 470, 900, 990, 1400]) {
      disc(ctx, '#323c48', x, height - 8, 30);
      disc(ctx, shade, x + 26, height - 2, 24);
    }
    box(ctx, shade, 0, height - 8, width, 8);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un comptoir de charcutier ; haute, un portique d'autoroute. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [5, width - 12]) {
        box(ctx, STEEL, x, 6, 7, height);
        box(ctx, '#b5b3bf', x, 6, 2.2, height);
      }
      for (let x = 8; x < width - 12; x += 16) stroke(ctx, STEEL, 1.8, [[x, 10], [x + 8, 20], [x + 16, 10]]);
      box(ctx, STEEL, 4, 19, width - 8, 3);
      box(ctx, WHITE, width / 2 - 41, 25, 82, 34);
      box(ctx, '#2f7257', width / 2 - 39.4, 26.6, 78.8, 30.8);
      ctx.fillStyle = WHITE;
      ctx.textAlign = 'center';
      ctx.font = '600 12px "Barlow Condensed", sans-serif';
      ctx.fillText('NEW JERSEY', width / 2, 39);
      ctx.fillText('ALBUQUERQUE', width / 2, 52);
    } else {
      box(ctx, WHITE, 3, 4, width - 6, height);
      box(ctx, '#f7dcb8', 8, 13, width - 16, height - 22);
      for (let x = 14; x < width - 12; x += 13) {
        ellipse(ctx, '#a9483f', x, height - 13, 5.4, 3.6);
        ellipse(ctx, '#f0b0a0', x - 1, height - 14, 2.6, 1.6);
      }
      box(ctx, fade('#ffffff', 0.35), 8, 13, width - 16, 5);
      for (let x = 3; x < width - 6; x += 12) box(ctx, RED, x, height - 8, 6, 8);
    }
    box(ctx, RED_DARK, 0, 0, width, 10);
    box(ctx, WHITE, 0, -0.6, width, 3);
    for (let x = 6; x < width; x += 12) disc(ctx, WHITE, x, 6.4, 1.1);
  });
}

/** Canards qui s'en vont, et drones de livraison qui rendent service. */
function drawSkyTraffic(ctx: Context, { width, height, camera, time }: View): void {
  const across = (seed: number, speed: number, margin: number) => {
    const span = width + margin * 2;
    return ((((hash(seed) * span + time * speed - camera * 0.12) % span) + span) % span) - margin;
  };
  const lead = across(3, 26, 130);
  for (let i = 0; i < 7; i++) {
    const row = Math.ceil(i / 2);
    const x = lead - row * 15;
    const y = height * 0.2 + (i % 2 ? 1 : -1) * row * 7 + Math.sin(time + i) * 1.5;
    const flap = Math.sin(time * 9 + i) * 5;
    shape(ctx, '#6d5654', [[x - 6, y], [x + 3, y - 1.6], [x + 9, y - 0.6], [x + 3, y + 1.6]]);
    shape(ctx, '#8a6a68', [[x - 2, y], [x - 5, y - flap], [x + 2, y]]);
  }
  for (const [seed, altitude, cargo] of [[11, 0.33, '#f3e6d6'], [29, 0.15, RED]] as const) {
    const x = across(seed, 17 + seed * 0.3, 60);
    const y = height * altitude + Math.sin(time * 1.6 + seed) * 4;
    stroke(ctx, INK, 1.6, [[x - 13, y - 2], [x + 13, y - 2]]);
    for (const side of [-1, 1]) ellipse(ctx, fade('#ffffff', 0.7), x + side * 13, y - 4, 7 * Math.abs(Math.sin(time * 20 + side)) + 1, 1);
    box(ctx, '#f6e9df', x - 6, y - 4, 12, 5);
    disc(ctx, TEAL, x + 3.4, y - 1.4, 1.2);
    for (const side of [-1, 1]) stroke(ctx, STEEL, 0.7, [[x + side * 4, y + 1], [x + side * 5, y + 9]]);
    box(ctx, cargo, x - 7, y + 9, 14, 8);
    stroke(ctx, WHITE, 1, [[x, y + 9], [x, y + 17]] satisfies Point[]);
  }
}

/** La Famille : la banlieue des mafieux, le jour où tout le monde s'est mis à penser pareil. */
export function createFamily(scale: number): Decor {
  return {
    layers: [createHorizon, createEstate, createStreet, createGardens, createSidewalk].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [GRASS_LIGHT, GRASS, '#c98f66'],
    snowy: false,
    grass: ['#4f8258', '#7fae6d', '#a3c987'],
    birds: { body: '#7b6a68', wing: '#594b4b', beak: '#e08a4f' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#4f9ea3', '#8ec3b7', '#efd9b8', '#f5b698'], { color: '#fff1dc', radius: 15, x: 0.8, y: 0.44 }, { color: '#ffffff', alpha: 0.24 }, 47),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawDish,
    drawWeather: drawSkyTraffic,
  };
}
