import { box, brush, disc, ellipse, fade, hash, mist, paint, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { crust, drawGulls, palm, parasol, skyPainting, water } from './props';

const HAZE = '#f3dcbf';
const INK = '#23303c';
const SAND = '#e9c08c';
const SAND_LIGHT = '#f6dbae';
const SAND_DARK = '#c3905f';
const MAJORELLE = '#2b57b8';
const WHITE = '#fbf3e6';
const TERRACOTTA = '#c8693f';
const TEAL = '#1f8f94';
const WOOD = '#8a5f43';

function createAtlas(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(7);
    for (const [color, base, step, seed] of [['#dcb8b0', 118, 26, 3], ['#cfa294', 96, 20, 9]] as const) {
      const points: Point[] = [];
      for (let x = 0; x <= width; x += step) points.push([x, BASE - base - (hash((x % width) + seed) - 0.5) * 34]);
      points[points.length - 1] = [width, points[0]![1]];
      shape(ctx, color, [[0, BASE], ...points, [width, BASE]]);
    }
    for (let i = 0; i < 40; i++) {
      const x = 20 + random() * (width - 60);
      stroke(ctx, fade('#f2dccb', 0.5), 1.2, [[x, BASE - 96 + random() * 20], [x + 8, BASE - 70 + random() * 20]]);
    }
    mist(ctx, width, BASE - 130, BASE - 60, 0.8, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Village blanc et bleu sur sa pointe rocheuse, minaret et remparts ocre. */
function createHeadland(scale: number): Painting {
  return paint(520, 230, scale, (ctx) => {
    const random = seeded(27);
    const top = (x: number) => 230 - 104 * Math.sin(Math.min(1, x / 330) * (Math.PI / 2)) ** 1.5 + (x > 330 ? ((x - 330) / 186) ** 5 * 104 : 0);
    const points: Point[] = [];
    for (let x = 4; x <= 516; x += 8) points.push([x, top(x) + (hash(x) - 0.5) * 5]);
    shape(ctx, vertical(ctx, 120, 230, '#d9925f', '#b5714f'), [[4, 230], ...points, [516, 230]]);
    for (let i = 0; i < 46; i++) {
      const x = 80 + random() * 410;
      const y = top(x) + 14 + random() * 70;
      stroke(ctx, fade(random() > 0.5 ? '#f0b880' : '#8f5643', 0.5), 1.6, [[x, y], [x + 6 + random() * 22, y + 3]]);
    }
    // Rempart crénelé
    const wall = (x: number, w: number, h: number) => {
      const y = top(x + w / 2) + 6;
      box(ctx, '#cf8a5c', x, y - h, w, h + 6);
      for (let i = 0; i < w - 3; i += 7) box(ctx, '#cf8a5c', x + i, y - h - 4, 4, 5);
    };
    wall(176, 60, 18);
    wall(400, 60, 18);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 11; i++) {
        const x = 212 + i * 21 + row * 6 + random() * 5;
        const w = 17 + random() * 10;
        const h = 15 + random() * 15;
        const y = top(x + w / 2) - (2 - row) * 13 + 10;
        box(ctx, row === 1 && i % 3 === 0 ? '#eed3b4' : WHITE, x, y - h, w, h + 8);
        box(ctx, fade('#b79d92', 0.45), x + w * 0.74, y - h, w * 0.26, h + 8);
        box(ctx, '#fffaf2', x - 0.8, y - h - 1.4, w + 1.6, 1.8);
        if (random() < 0.8) box(ctx, MAJORELLE, x + 3 + random() * (w - 11), y - h + 5, 3, 4.6);
        if (row === 2 && random() < 0.7) {
          box(ctx, MAJORELLE, x + w * 0.4, y - 5, 4.4, 9);
          disc(ctx, MAJORELLE, x + w * 0.4 + 2.2, y - 5, 2.2);
        }
      }
    }
    // Minaret carré
    const x = 330;
    const y = top(x) - 16;
    box(ctx, '#e7a873', x - 9, y - 70, 18, 76);
    box(ctx, '#c98455', x + 4, y - 70, 5, 76);
    for (const dy of [58, 42, 26]) {
      box(ctx, '#8f5643', x - 3, y - dy, 5, 8);
      disc(ctx, '#8f5643', x - 0.5, y - dy, 2.5);
    }
    box(ctx, TEAL, x - 9, y - 66, 18, 3);
    for (let i = 0; i < 4; i++) box(ctx, '#e7a873', x - 9 + i * 4.8, y - 74, 3.4, 5);
    box(ctx, '#e7a873', x - 5, y - 87, 10, 17);
    ellipse(ctx, WHITE, x, y - 88, 5, 5.4);
    stroke(ctx, SAND_DARK, 1.2, [[x, y - 92], [x, y - 101]]);
    for (const dy of [95, 98]) disc(ctx, SAND_DARK, x, y - dy, 1.4);
    for (const [px, size] of [[190, 44], [424, 50], [462, 38], [262, 36]] as const) palm(ctx, random, px, top(px) + 4, size, '#8a6350', '#5a8462', '#7da06a');
    mist(ctx, 520, 180, 230, 0.6, HAZE);
  });
}

interface Rider { x: number; y: number; size: number; seed: number; suit: string; board: string }
const RIDERS: Rider[] = [
  { x: 210, y: 22, size: 0.8, seed: 1, suit: '#2a3342', board: '#f0383c' },
  { x: 520, y: 30, size: 1, seed: 5, suit: '#1f6f8f', board: '#fff6e6' },
  { x: 850, y: 20, size: 0.72, seed: 9, suit: '#7a3b5a', board: '#ff9d6b' },
  { x: 1080, y: 34, size: 1.08, seed: 14, suit: '#2a3342', board: '#8fe0d6' },
];

/** Vague qui déroule, avec son surfeur sur la face. */
function drawSurfer(ctx: Context, shore: number, { x, y, size, seed, suit, board }: Rider, time: number): void {
  const cycle = (time * 0.09 + hash(seed)) % 1;
  const swell = Math.sin(cycle * Math.PI);
  if (swell < 0.04) return;
  const height = 27 * swell;
  ctx.save();
  ctx.translate(x + 70 - cycle * 140, shore + y);
  ctx.scale(size, size);
  ctx.globalAlpha = Math.min(1, swell * 3);
  shape(ctx, '#2a9aa6', [[-78, 4], [-52, -height * 0.35], [-26, -height * 0.85], [4, -height], [30, -height * 0.82], [58, -height * 0.3], [84, 4]]);
  shape(ctx, '#5cc4c0', [[-60, 2], [-34, -height * 0.55], [-8, -height * 0.9], [6, -height * 0.94], [-6, -height * 0.4], [-14, 3]]);
  // La lèvre qui casse derrière lui
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    const px = 6 + t * 74;
    const py = -height * Math.cos(t * 1.45) + Math.sin(time * 6 + i * 1.7) * 1.4;
    disc(ctx, i % 3 ? '#ffffff' : '#dff4f1', px, py + 2 + hash(i + seed) * height * 0.5 * t, 3 + hash(i) * 4.5 * swell);
  }
  for (let i = 0; i < 12; i++) ellipse(ctx, fade('#ffffff', 0.8), -70 + i * 14, 4 + Math.sin(time * 3 + i) * 0.8, 8, 1.6);
  const weave = Math.sin(time * 1.7 + seed);
  ctx.translate(-15 + weave * 9, -height * (0.42 + weave * 0.12));
  ctx.rotate(-0.34 + weave * 0.2);
  for (let i = 0; i < 6; i++) disc(ctx, fade('#ffffff', 0.7 - i * 0.1), 11 + i * 4, 1.5 + hash(i) * 2, 1.7);
  shape(ctx, board, [[-15, -1.6], [-11, 1.2], [10, 1.4], [13, 0], [9, -1]]);
  stroke(ctx, suit, 2.5, [[-5, -1], [-6, -6], [-1, -9]]);
  stroke(ctx, suit, 2.5, [[6, -1], [5, -6], [-1, -9]]);
  stroke(ctx, suit, 3.6, [[-1, -9], [-3, -16]]);
  stroke(ctx, '#a66a48', 1.6, [[-3, -15], [-10, -13 - weave * 3]]);
  stroke(ctx, '#a66a48', 1.6, [[-3, -15], [5, -17 + weave * 3]]);
  disc(ctx, '#a66a48', -4, -19, 2.4);
  ellipse(ctx, INK, -3, -20.2, 2.5, 1.6, 0.4);
  ctx.restore();
}

function createOcean(scale: number): Layer {
  const width = 1220;
  const shore = BASE - 88;
  const painting = paint(width, BASE, scale, (ctx) => {
    water(ctx, seeded(3), width, shore, vertical(ctx, shore, BASE, '#5fb9c4', '#3aa3b0', '#8fd6cc'), '#e8fbf6', '#23798c');
  });
  return {
    ...painting,
    depth: 0.14,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const rider of RIDERS) if (isVisible(rider.x)) drawSurfer(ctx, shore, rider, time);
      // Surfeurs allongés qui attendent la suivante
      for (const [x, y] of [[360, 40], [396, 44], [690, 38], [960, 46]] as const) {
        if (!isVisible(x)) continue;
        const bob = Math.sin(time * 1.4 + x) * 1.2;
        ellipse(ctx, '#fff6e6', x, shore + y + bob, 9, 1.4);
        stroke(ctx, INK, 2.8, [[x, shore + y - 1 + bob], [x + 1, shore + y - 8 + bob]]);
        disc(ctx, '#8a5a40', x + 1, shore + y - 10.4 + bob, 2.1);
      }
    },
  };
}

function blueBoat(ctx: Context, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.rotate(-0.05);
  shape(ctx, MAJORELLE, [[-38, -19], [-28, -2], [24, -2], [42, -23], [28, -15], [-28, -13]]);
  shape(ctx, '#1e3f8c', [[-32, -8], [-28, -2], [24, -2], [31, -9]]);
  stroke(ctx, WHITE, 1.6, [[-36, -17], [-28, -12.4], [28, -14.4], [41, -22]]);
  for (const px of [-14, 2, 16]) stroke(ctx, WOOD, 2, [[px, -13], [px + 5, -15]]);
  ellipse(ctx, TERRACOTTA, -18, -15, 8, 3);
  ctx.restore();
}

/** Dromadaire au repos, tapis sur la bosse. */
function drawCamel(ctx: Context, x: number, y: number, size: number, time: number): void {
  const coat = '#c99763';
  const shade = '#a97a4c';
  const nod = Math.sin(time * 0.8 + x) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ellipse(ctx, fade(INK, 0.18), 0, 0, 24, 2.4);
  for (const [lx, color] of [[-9, shade], [14, shade], [-13, coat], [10, coat]] as const) {
    shape(ctx, color, [[lx - 2.2, -26], [lx + 2.6, -26], [lx + 1.3, -13], [lx + 1.4, 0], [lx - 2, 0], [lx - 1, -13]]);
  }
  shape(ctx, coat, [[-18, -34], [-9, -36], [-3, -45], [3, -48], [9, -44], [14, -36], [19, -33], [19, -26], [12, -22], [-12, -22], [-18, -27]]);
  stroke(ctx, shade, 1.6, [[19, -32], [22, -20]]);
  shape(ctx, TERRACOTTA, [[-8, -39], [-3, -46], [3, -49], [9, -45], [13, -38], [11, -26], [-7, -26]]);
  for (const [dy, color] of [[0, WHITE], [5, TEAL], [10, WHITE]] as const) stroke(ctx, color, 1.4, [[-7, -38 + dy], [12, -38 + dy]]);
  for (let i = 0; i < 6; i++) stroke(ctx, WHITE, 1, [[-6 + i * 3.4, -26], [-6 + i * 3.4, -22.6]]);
  ctx.strokeStyle = coat;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(-16, -31);
  ctx.bezierCurveTo(-28, -26, -25, -42, -28, -51 + nod);
  ctx.stroke();
  shape(ctx, coat, [[-25, -56 + nod], [-31, -56 + nod], [-39, -50 + nod], [-38, -46.4 + nod], [-31, -47 + nod], [-25, -49 + nod]]);
  shape(ctx, shade, [[-26, -56 + nod], [-24, -60 + nod], [-23.4, -55 + nod]]);
  disc(ctx, INK, -30.6, -53 + nod, 0.9);
  stroke(ctx, TERRACOTTA, 1.2, [[-34, -53 + nod], [-33, -47 + nod]]);
  ctx.restore();
}

/** Bord de l'eau : écume, barques bleues et dromadaires. */
function createShoreline(scale: number): Layer {
  const width = 1300;
  const surface = relief(width, BASE - 40, [[2, 5, 0], [5, 2, 1]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(35);
    hill(ctx, vertical(ctx, BASE - 48, BASE, '#c99f78', SAND), width, surface);
    brush(ctx, random, 130, [fade(SAND_LIGHT, 0.5), fade(SAND_DARK, 0.3)], 0, BASE - 38, width - 34, 38, -0.03);
    for (const [x, size] of [[170, 1], [262, 0.86], [900, 1.04]] as const) blueBoat(ctx, x, surface(x) + 15, size);
  });
  const camels = [[560, 0.92], [634, 0.84], [1130, 0.95]] as const;
  return {
    ...painting,
    depth: 0.34,
    chimneys: [],
    animate(ctx, time, isVisible) {
      const reach = Math.sin(time * 0.7) * 3;
      for (let x = 0; x < width; x += 13) if (isVisible(x)) ellipse(ctx, fade('#ffffff', 0.85), x + 6, surface(x) + 1 + reach + Math.sin(x * 0.09 + time) * 1.4, 9, 2.2);
      for (const [x, size] of camels) if (isVisible(x)) drawCamel(ctx, x, surface(x) + 22, size, time);
    },
  };
}

function board(ctx: Context, x: number, lean: number, color: string, stripe: string): void {
  ctx.save();
  ctx.translate(x, BASE + 2);
  ctx.rotate(lean);
  ellipse(ctx, color, 0, -32, 7, 33);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -32, 7, 33, 0, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, stripe, -8, -46, 16, 5);
  box(ctx, stripe, -8, -38, 16, 2);
  box(ctx, fade(INK, 0.12), 3, -66, 5, 68);
  ctx.restore();
  stroke(ctx, fade(INK, 0.4), 0.7, [[0, -64], [0, 0]]);
  ctx.restore();
}

/** Dunes, palmiers et école de surf. */
function createDunes(scale: number): Layer {
  const width = 1340;
  const surface = domes(width, BASE - 8, [[160, 200, 18], [600, 230, 22], [1060, 240, 16]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(54);
    for (const [x, size] of [[90, 104], [130, 84], [470, 96], [860, 110], [905, 88], [1270, 98]] as const) palm(ctx, random, x, surface(x) + 6, size, WOOD, '#2f7d5c', '#5ca863');
    // Cabane de l'école de surf
    const x = 610;
    const y = surface(x) + 6;
    box(ctx, '#d9b083', x - 34, y - 40, 68, 42);
    for (let i = 0; i < 11; i++) stroke(ctx, fade(WOOD, 0.45), 1, [[x - 31 + i * 6.2, y - 39], [x - 31 + i * 6.2, y]]);
    box(ctx, INK, x - 25, y - 30, 32, 17);
    box(ctx, WOOD, x - 28, y - 14, 38, 3);
    box(ctx, MAJORELLE, x + 15, y - 30, 14, 31);
    for (let i = 0; i < 20; i++) shape(ctx, i % 2 ? '#c79a5d' : '#ddb679', [[x - 42 + i * 4.2, y - 34 + random() * 4], [x - 38 + i * 3.8, y - 52], [x - 34 + i * 4, y - 36 + random() * 4]]);
    box(ctx, WHITE, x - 31, y - 66, 62, 14);
    box(ctx, TEAL, x - 31, y - 53, 62, 1.6);
    ctx.fillStyle = MAJORELLE;
    ctx.textAlign = 'center';
    ctx.font = '12px "Pirata One", serif';
    ctx.fillText('École de surf', x, y - 55.6);
    hill(ctx, vertical(ctx, BASE - 30, BASE, SAND_LIGHT, SAND), width, surface);
    brush(ctx, random, 150, [fade('#fff0cf', 0.5), fade(SAND_DARK, 0.28)], 0, BASE - 28, width - 34, 28, -0.05);
    for (let i = 0; i < 34; i++) {
      const tx = 12 + random() * (width - 24);
      tuft(ctx, random, i % 2 ? '#7f9a5f' : '#5f8457', tx, surface(tx) + 2, 11);
    }
  });
  return { ...painting, depth: 0.58, chimneys: [] };
}

/** Plateau de thé à la menthe sur un tapis berbère. */
function teaRug(ctx: Context, x: number): void {
  shape(ctx, '#a83a35', [[x - 48, BASE + 1], [x - 40, BASE - 7], [x + 40, BASE - 7], [x + 48, BASE + 1]]);
  for (let i = 0; i < 7; i++) shape(ctx, i % 2 ? WHITE : '#23303c', [[x - 36 + i * 12, BASE - 1], [x - 31 + i * 11.6, BASE - 5], [x - 25 + i * 12, BASE - 1]]);
  for (const [px, color] of [[-32, TEAL], [32, TERRACOTTA]] as const) {
    ellipse(ctx, color, x + px, BASE - 9, 11, 5.4);
    ellipse(ctx, fade('#ffffff', 0.25), x + px - 2, BASE - 11, 7, 2.4);
  }
  box(ctx, WOOD, x - 13, BASE - 13, 26, 2.4);
  for (const side of [-1, 1]) stroke(ctx, WOOD, 1.8, [[x + side * 11, BASE - 12], [x + side * 8, BASE - 3]]);
  shape(ctx, '#d9dfe6', [[x - 8, BASE - 14], [x - 9, BASE - 20], [x - 5, BASE - 26], [x - 1, BASE - 26], [x + 3, BASE - 20], [x + 2, BASE - 14]]);
  shape(ctx, '#b5bfca', [[x - 5, BASE - 26], [x - 3, BASE - 31], [x - 1, BASE - 26]]);
  stroke(ctx, '#d9dfe6', 1.6, [[x - 8, BASE - 18], [x - 13, BASE - 23], [x - 14, BASE - 25]]);
  for (const gx of [6, 10]) {
    box(ctx, fade('#ffffff', 0.7), x + gx, BASE - 19, 3, 5);
    box(ctx, '#7fae5b', x + gx, BASE - 17, 3, 3);
  }
}

function tagine(ctx: Context, x: number, color: string): void {
  shape(ctx, color, [[x - 10, BASE - 5], [x - 3, BASE - 11], [x - 1.4, BASE - 20], [x + 1.4, BASE - 20], [x + 3, BASE - 11], [x + 10, BASE - 5]]);
  shape(ctx, TERRACOTTA, [[x - 11, BASE - 5], [x + 11, BASE - 5], [x + 8, BASE + 1], [x - 8, BASE + 1]]);
  disc(ctx, color, x, BASE - 21, 2);
  for (const dx of [-4, 0, 4]) disc(ctx, WHITE, x + dx, BASE - 8, 0.9);
}

function createBeach(scale: number): Layer {
  const width = 1440;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(68);
    signpost(ctx, 130, ['Plage', 'du Maroc'], { board: '#4f7fc9', shade: '#23407f', ink: WHITE });
    board(ctx, 300, -0.06, '#fff6e6', '#f0383c');
    board(ctx, 324, 0.05, '#8fe0d6', '#fff6e6');
    board(ctx, 348, 0.14, '#ff9d6b', '#23303c');
    parasol(ctx, 520, 78, 40, MAJORELLE, WHITE, WOOD);
    teaRug(ctx, 540);
    tagine(ctx, 690, TEAL);
    tagine(ctx, 718, MAJORELLE);
    board(ctx, 830, 0.1, '#f0383c', '#fff6e6');
    parasol(ctx, 980, 74, 38, TERRACOTTA, WHITE, WOOD);
    teaRug(ctx, 1000);
    board(ctx, 1170, -0.1, '#fff6e6', TEAL);
    board(ctx, 1194, 0.02, '#f7c7c0', MAJORELLE);
    tagine(ctx, 1300, '#a83a35');
    for (let i = 0; i < 26; i++) {
      const x = 10 + random() * (width - 20);
      if (i % 3) tuft(ctx, random, '#7f9a5f', x, BASE + 1, 5 + random() * 5);
      else ellipse(ctx, '#fff1e0', x, BASE - 1, 2.6, 1.6);
    }
  });
  return { ...painting, depth: 1, chimneys: [] };
}

function createGround(scale: number): Painting {
  const width = 1000;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(82);
    box(ctx, vertical(ctx, 0, depth, SAND, '#cf9460', '#955c43', '#5d3a38'), 0, 0, width, depth);
    brush(ctx, random, 300, [fade('#f2cd97', 0.3), fade('#a56a48', 0.35)], 0, 8, width - 34, depth, 0.03);
    for (let layer = 0; layer < 4; layer++) {
      const line = relief(width, 22 + layer * 15, [[2 + layer, 3, layer], [5, 1.4, layer * 2]]);
      const points: Point[] = [];
      for (let x = 0; x <= width; x += 10) points.push([x, line(x)]);
      stroke(ctx, fade(layer % 2 ? '#7a4a3b' : '#f6dbae', 0.35), 1.6, points);
    }
    // Coquillages, ammonites et amphores
    for (const [x, y, r] of [[120, 40, 9], [470, 52, 11], [770, 38, 8]] as const) {
      disc(ctx, '#e9d3b4', x, y, r);
      ctx.strokeStyle = '#a5775a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let t = 0; t < 26; t++) ctx.lineTo(x + Math.cos(t * 0.6) * r * (t / 27), y + Math.sin(t * 0.6) * r * (t / 27));
      ctx.stroke();
    }
    for (const x of [300, 640, 900]) {
      ctx.save();
      ctx.translate(x, 44);
      ctx.rotate(x);
      ellipse(ctx, MAJORELLE, 0, 0, 7, 12);
      box(ctx, MAJORELLE, -3, -18, 6, 8);
      box(ctx, WHITE, -6.4, -3, 12.8, 2.4);
      ctx.restore();
    }
    shape(ctx, SAND_LIGHT, [[0, 0], [width, 0], ...crust(random, width, 5, 8)]);
    shape(ctx, '#fff0cf', [[0, 0], [width, 0], ...crust(random, width, 1.6, 2.6)]);
    for (let i = 0; i < 90; i++) disc(ctx, fade(SAND_DARK, 0.6), 3 + random() * (width - 6), 2 + random() * 8, 0.6);
  });
}

/** Agaves et lanternes en contre-jour. */
function createForeground(scale: number): Layer {
  const width = 1460;
  const height = 96;
  const shade = '#2a1c26';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(95);
    const surface = relief(width, height - 18, [[2, 8, 0], [5, 4, 1]]);
    for (const [x, size] of [[140, 44], [470, 36], [800, 48], [1180, 40]] as const) {
      const y = surface(x) + 8;
      for (let i = 0; i < 11; i++) {
        const angle = -Math.PI * (0.06 + (i / 10) * 0.88);
        const reach = size * (0.8 + random() * 0.35);
        const nx = Math.cos(angle + Math.PI / 2) * 4;
        shape(ctx, i % 3 ? shade : '#3d2b33', [[x - nx, y], [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach], [x + nx, y]]);
      }
    }
    for (const x of [320, 980, 1360]) {
      const y = surface(x) + 4;
      disc(ctx, fade('#ffb56b', 0.2), x, y - 16, 20);
      shape(ctx, shade, [[x - 9, y], [x - 9, y - 22], [x, y - 33], [x + 9, y - 22], [x + 9, y]]);
      for (const dx of [-5, 1]) box(ctx, '#ffb56b', x + dx, y - 20, 4, 14);
      stroke(ctx, shade, 1.6, [[x, y - 32], [x, y - 38]]);
    }
    const ridge: Point[] = [];
    for (let x = 0; x < width; x += 12) ridge.push([x, surface(x)]);
    shape(ctx, shade, [[0, height], ...ridge, [width, surface(width)], [width, height]]);
    for (let i = 0; i < 60; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, shade, x, surface(x) + 2, 8 + random() * 8);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une pile de tapis sur tréteaux ; haute, une terrasse de zelliges sur poteaux bleus. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    const posts = [8, width / 2, width - 8];
    if (height > 60) {
      for (const x of posts) {
        box(ctx, '#1e3f8c', x - 3, 6, 6, height);
        box(ctx, '#4f7fc9', x - 3, 6, 2, height);
      }
      for (let i = 1; i < posts.length; i++) {
        const left = posts[i - 1]! + 3;
        const right = posts[i]! - 3;
        const middle = (left + right) / 2;
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.moveTo(left, 40);
        ctx.quadraticCurveTo(left + 2, 18, middle, 15);
        ctx.quadraticCurveTo(right - 2, 18, right, 40);
        ctx.lineTo(right, 8);
        ctx.lineTo(left, 8);
        ctx.fill();
        stroke(ctx, WOOD, 1, [[middle, 14], [middle, 30]]);
        shape(ctx, '#ffd9a0', [[middle - 4, 30], [middle + 4, 30], [middle + 3, 39], [middle, 42], [middle - 3, 39]]);
      }
      for (let x = 0; x < width - 1; x += 8) {
        box(ctx, (x / 8) % 2 ? TEAL : WHITE, x, 2, Math.min(8, width - x), 7);
        shape(ctx, (x / 8) % 2 ? WHITE : MAJORELLE, [[x + 4, 2.6], [x + 7, 5.5], [x + 4, 8.4], [x + 1, 5.5]]);
      }
      box(ctx, SAND_LIGHT, 0, -0.6, width, 3);
      return;
    }
    for (const x of [10, width - 10]) for (const side of [-1, 1]) stroke(ctx, WOOD, 3, [[x, height - 20], [x + side * 7, height]]);
    box(ctx, WOOD, 2, height - 22, width - 4, 4);
    const colors = ['#a83a35', TEAL, TERRACOTTA, MAJORELLE, '#8a3f5c', WHITE];
    const layers = 5;
    const thick = (height - 21) / layers;
    for (let i = 0; i < layers; i++) {
      const y = height - 22 - (i + 1) * thick;
      const inset = i === layers - 1 ? 0 : random() * 5;
      box(ctx, colors[i % colors.length]!, inset, y, width - inset * 2, thick + 0.3);
      for (let x = inset + 5; x < width - inset - 6; x += 11) shape(ctx, i % 2 ? '#23303c' : WHITE, [[x, y + thick * 0.8], [x + 3, y + thick * 0.25], [x + 6, y + thick * 0.8]]);
      for (const side of [inset - 1.6, width - inset + 1.6]) stroke(ctx, WHITE, 0.9, [[side, y + 1], [side, y + thick - 1]]);
    }
  });
}

/** La plage marocaine : village blanc sur la pointe, vagues qui déroulent et thé à la menthe. */
export function createMorocco(scale: number): Decor {
  const headland = createHeadland(scale);
  return {
    layers: [createAtlas, createOcean, createShoreline, createDunes, createBeach].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [SAND_LIGHT, SAND, '#fff0cf'],
    snowy: false,
    birds: { body: '#fdf8ee', wing: '#a9b6c6', beak: '#e08a4f' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#3b97c4', '#86c6d3', '#fbe3bd'], { color: '#fff4dc', radius: 14, x: 0.28, y: 0.27 }, { color: '#ffffff', alpha: 0.26 }, 11),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(headland.image, x - 270, groundY - 272, headland.width, headland.height),
    drawWeather: (ctx, view) => drawGulls(ctx, view, 8, '#ffffff'),
  };
}
