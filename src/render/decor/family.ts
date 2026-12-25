import { box, brush, disc, ellipse, fade, hash, mist, paint, RED, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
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

/** Mesas du Nouveau-Mexique et montagnes roses au loin. */
function createHorizon(scale: number): Layer {
  const width = 1200;
  const painting = paint(width, BASE, scale, (ctx) => {
    const crest: Point[] = [[330, 60], [380, 84], [420, 78], [470, 112], [520, 98], [566, 126], [620, 106], [664, 118], [716, 88], [760, 96], [820, 62]];
    shape(ctx, '#c9949a', [[290, BASE], ...crest.map(([x, h]): Point => [x, BASE - h]), [866, BASE]]);
    shape(ctx, fade('#a97a8c', 0.6), [[470, BASE - 112], [520, BASE - 98], [506, BASE - 70], [530, BASE - 40], [480, BASE - 52], [486, BASE - 84]]);
    shape(ctx, fade('#a97a8c', 0.6), [[566, BASE - 126], [620, BASE - 106], [664, BASE - 118], [716, BASE - 88], [690, BASE - 60], [640, BASE - 78], [600, BASE - 48], [584, BASE - 92]]);
    for (const [x, w, h, color] of [[60, 250, 82, '#d99a8c'], [230, 180, 66, '#cf8d84'], [760, 170, 58, '#cf8d84'], [880, 260, 90, '#d99a8c'], [1010, 150, 70, '#cf8d84']] as const) {
      shape(ctx, color, [[x, BASE], [x + 18, BASE - h * 0.6], [x + 30, BASE - h], [x + w - 34, BASE - h], [x + w - 18, BASE - h * 0.55], [x + w, BASE]]);
      for (const t of [0.72, 0.86]) stroke(ctx, fade('#b56f6c', 0.5), 1.4, [[x + 24, BASE - h * t], [x + w - 26, BASE - h * t]]);
    }
    mist(ctx, width, BASE - 100, BASE - 20, 0.75, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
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

/** Le sourire de tout le monde. */
function smile(ctx: Context, x: number, y: number, size: number, color: string): void {
  disc(ctx, color, x, y, size);
  for (const side of [-1, 1]) ellipse(ctx, INK, x + side * size * 0.34, y - size * 0.2, size * 0.09, size * 0.15);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.6, y + size * 0.16);
  ctx.quadraticCurveTo(x, y + size, x + size * 0.6, y + size * 0.16);
  ctx.fill();
}

/** Supermarché réassorti pour une seule cliente, au millimètre. */
function supermarket(ctx: Context, x: number, y: number): void {
  const width = 190;
  box(ctx, WHITE, x, y - 74, width, 78);
  box(ctx, TEAL_DARK, x - 3, y - 98, width + 6, 27);
  box(ctx, MINT, x - 3, y - 98, width + 6, 3);
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'center';
  ctx.font = '19px "Pirata One", serif';
  ctx.fillText('Tout est pour toi', x + width / 2, y - 79, width - 10);
  for (const wx of [x + 10, x + 118]) {
    box(ctx, TEAL_DARK, wx - 2, y - 62, 66, 60);
    box(ctx, '#eafaf3', wx, y - 60, 62, 56);
    for (let shelf = 0; shelf < 4; shelf++) {
      const floor = y - 48 + shelf * 14;
      const color = [PINK, TEAL, '#e9a27a', '#8fb3d9'][shelf]!;
      for (let i = 0; i < 10; i++) box(ctx, color, wx + 2 + i * 6, floor - 8, 4.4, 8);
      box(ctx, '#b9cfc8', wx, floor, 62, 1.6);
    }
  }
  box(ctx, TEAL, x + 80, y - 52, 32, 54);
  for (const dx of [82, 97]) box(ctx, '#bfe3e0', x + dx, y - 49, 13, 49);
  for (const dx of [46, 144]) stroke(ctx, STEEL, 3, [[x + dx, y - 98], [x + width / 2, y - 118]]);
  smile(ctx, x + width / 2, y - 126, 27, '#ffb9a3');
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
    supermarket(ctx, 580, y);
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

/** Fourgon de livraison, blanc et serviable. */
function van(ctx: Context, x: number, y: number): void {
  ellipse(ctx, fade(INK, 0.25), x + 46, y, 52, 3);
  shape(ctx, WHITE, [[x, y - 6], [x + 1, y - 26], [x + 14, y - 45], [x + 92, y - 45], [x + 94, y - 6]]);
  shape(ctx, '#9cc2c6', [[x + 5, y - 26], [x + 16, y - 41], [x + 30, y - 41], [x + 30, y - 26]]);
  box(ctx, TEAL, x, y - 16, 94, 5);
  smile(ctx, x + 62, y - 29, 10, '#ffb9a3');
  for (const wx of [x + 20, x + 74]) {
    disc(ctx, INK, wx, y - 7, 8);
    disc(ctx, '#c9c6cf', wx, y - 7, 4);
  }
}

/** Piscines où l'on barbote en chœur, fourgon et voisins sur la pelouse. */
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
    van(ctx, 740, BASE - 2);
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
        // Baigneurs synchronisés, de l'eau jusqu'à la taille
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 92, BASE - 90, 184, 64);
        ctx.clip();
        for (const dx of [-48, -16, 16, 48]) people.draw(ctx, x + dx, BASE - 9 + Math.sin(time * 2) * 2.4, 0.9, time);
        ctx.restore();
        for (const dx of [-48, -16, 16, 48]) ellipse(ctx, '#bfeaea', x + dx, BASE - 26, 11 + Math.sin(time * 2) * 2, 1.6);
      }
      for (const x of crowd) if (isVisible(x)) people.draw(ctx, x, BASE - 2, 1, time);
    },
  };
}

/** Longue table commune : une nappe blanche et un verre de lait par personne. */
function milkTable(ctx: Context, x: number): void {
  for (const dx of [8, 96]) box(ctx, STEEL, x + dx, BASE - 20, 3, 20);
  box(ctx, WHITE, x, BASE - 25, 108, 5);
  for (let i = 0; i < 9; i++) shape(ctx, '#e6dccf', [[x + i * 12, BASE - 20], [x + 12 + i * 12, BASE - 20], [x + 6 + i * 12, BASE - 13]]);
  for (let i = 0; i < 7; i++) {
    box(ctx, '#cfe6e6', x + 8 + i * 14.6, BASE - 35, 5, 10);
    box(ctx, '#ffffff', x + 8.6 + i * 14.6, BASE - 32, 3.8, 6.6);
  }
}

/** Colis déposés par les drones avant même qu'on les demande. */
function parcels(ctx: Context, x: number): void {
  for (const [dx, y, w, h] of [[0, 0, 26, 18], [28, 0, 20, 14], [6, 18, 18, 13]] as const) {
    box(ctx, '#d3a27c', x + dx, BASE - y - h, w, h);
    box(ctx, '#e6bd98', x + dx, BASE - y - h, w, 3);
    box(ctx, TEAL, x + dx + w / 2 - 1.4, BASE - y - h, 2.8, h);
  }
}

/** Les romans d'amour d'une autrice qui préférerait qu'on la laisse tranquille. */
function novels(ctx: Context, x: number): void {
  box(ctx, '#a97a5c', x, BASE - 26, 70, 4);
  for (const dx of [4, 62]) box(ctx, '#7a5a4b', x + dx, BASE - 22, 4, 22);
  for (let i = 0; i < 4; i++) {
    const color = i % 2 ? '#8a5f9c' : PINK_SHADE;
    for (let n = 0; n < 3; n++) {
      box(ctx, color, x + 4 + i * 16, BASE - 30 - n * 4, 14, 3.6);
      box(ctx, WHITE, x + 5 + i * 16, BASE - 29 - n * 4, 12, 1);
    }
    box(ctx, color, x + 5 + i * 16, BASE - 53, 12, 15);
    disc(ctx, '#ffd6dc', x + 9.6 + i * 16, BASE - 46.6, 2);
    disc(ctx, '#ffd6dc', x + 12.4 + i * 16, BASE - 46.6, 2);
    shape(ctx, '#ffd6dc', [[x + 7.8 + i * 16, BASE - 46], [x + 14.2 + i * 16, BASE - 46], [x + 11 + i * 16, BASE - 41.6]]);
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

/** Le trottoir : table commune, colis, romans et briques de lait. */
function createSidewalk(scale: number): Layer {
  const width = 1460;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(67);
    signpost(ctx, 130, ['La Famille', 'Nous t’attendions'], { board: WHITE, shade: TEAL_DARK, ink: TEAL_DARK });
    parasol(ctx, 345, 88, 56, TEAL, WHITE, STEEL);
    milkTable(ctx, 291);
    for (const x of [566, 1300]) parcels(ctx, x);
    milkCrate(ctx, 690, BASE);
    milkCrate(ctx, 726, BASE);
    milkCrate(ctx, 708, BASE - 14);
    novels(ctx, 888);
    milkTable(ctx, 1030);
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

/** Gazon impeccable, et le message venu du ciel qui court dessous. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(79);
    box(ctx, vertical(ctx, 0, depth, '#a8714f', '#7c4d3f', '#4b2f33'), 0, 0, width, depth);
    brush(ctx, random, 200, [fade('#c98f66', 0.3), fade('#5c3835', 0.35)], 0, 14, width - 34, depth, 0.05);
    for (let i = 0; i < 40; i++) ellipse(ctx, fade('#d8b394', 0.5), 6 + random() * (width - 12), 22 + random() * 56, 1.4 + random() * 2.6, 1 + random() * 1.6);
    // Double brin, une boucle complète par motif
    const wave = (x: number, phase: number) => 50 + Math.sin((x / width) * Math.PI * 16 + phase) * 13;
    for (let x = 0; x < width; x += 10) stroke(ctx, fade(x % 20 ? PINK : MINT, 0.6), 2, [[x, wave(x, 0)], [x, wave(x, Math.PI)]]);
    for (const [phase, color] of [[0, MINT], [Math.PI, PINK]] as const) {
      const strand: Point[] = [];
      for (let x = 0; x <= width; x += 6) strand.push([x, wave(x, phase)]);
      stroke(ctx, color, 3.4, strand);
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

/** Basse, une palette de briques de lait ; haute, un portique d'autoroute. */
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
      ctx.fillText('ALBUQUERQUE', width / 2, 39);
      ctx.fillText('1 HABITANT', width / 2, 52);
    } else {
      box(ctx, '#cfe0dc', 3, 4, width - 6, height);
      const count = Math.floor((width - 10) / 13);
      const gap = (width - 8) / count;
      for (let y = height - 6; y > 24; y -= 22) {
        for (let i = 0; i < count; i++) {
          const x = 5 + i * gap;
          shape(ctx, '#e6dccf', [[x, y - 14], [x + 5, y - 19], [x + 10, y - 14]]);
          box(ctx, WHITE, x, y - 14, 10, 14);
          box(ctx, TEAL, x, y - 9, 10, 5);
        }
        box(ctx, TEAL_DARK, 3, y, width - 6, 2.4);
      }
    }
    box(ctx, TEAL_DARK, 0, 0, width, 10);
    box(ctx, WHITE, 0, -0.6, width, 3);
    for (let x = 6; x < width; x += 12) disc(ctx, WHITE, x, 6.4, 1.1);
  });
}

/** Montgolfières toutes pareilles, et drones de livraison qui rendent service. */
function drawSkyTraffic(ctx: Context, { width, height, camera, time }: View): void {
  const across = (seed: number, speed: number, margin: number) => {
    const span = width + margin * 2;
    return ((((hash(seed) * span + time * speed - camera * 0.12) % span) + span) % span) - margin;
  };
  for (const [seed, altitude, size] of [[3, 0.2, 1], [8, 0.34, 0.62], [17, 0.27, 0.8]] as const) {
    const x = across(seed, 5 * size, 70);
    const y = height * altitude + Math.sin(time * 0.5 + seed) * 5;
    for (const side of [-1, 1]) stroke(ctx, '#7a5a4b', 0.8, [[x + side * 12 * size, y + 20 * size], [x + side * 5 * size, y + 38 * size]]);
    shape(ctx, '#f08f7f', [[x - 22 * size, y + 8 * size], [x + 22 * size, y + 8 * size], [x + 7 * size, y + 31 * size], [x - 7 * size, y + 31 * size]]);
    smile(ctx, x, y, 24 * size, '#ffb9a3');
    box(ctx, '#a97a5c', x - 6 * size, y + 38 * size, 12 * size, 9 * size);
  }
  for (const [seed, altitude, cargo] of [[11, 0.33, '#f3e6d6'], [29, 0.15, MINT]] as const) {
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

/** La Famille : une banlieue d'Albuquerque, le jour où tout le monde s'est mis à penser pareil. */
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
