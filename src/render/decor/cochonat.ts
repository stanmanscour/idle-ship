import { box, brush, disc, fade, halo, hash, mist, paint, RED, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';
import { drawPig, herd, type Coat } from './pigs';

const HAZE = '#d5e4c3';
const INK = '#1c2f2a';
const WOOD = '#7d5f49';
const WOOD_LIGHT = '#a78465';
const WOOD_DARK = '#523c33';
const STRAW = '#d3ad68';
const STRAW_DARK = '#a98549';

const FAR_COAT: Coat = { base: '#dfa9a6', shade: '#c9938f', light: '#ecc2ba', ink: '#96706c' };
const MEADOW_COAT: Coat = { base: '#eb9ba6', shade: '#d07d8c', light: '#f7bfc2', ink: '#7d4753' };
const NEAR_COAT: Coat = { base: '#f590a4', shade: '#d66c85', light: '#ffc0c8', ink: '#6b3040' };

type Relief = (x: number) => number;

/** Collines qui se raccordent d'une copie à l'autre. */
function relief(width: number, base: number, waves: readonly (readonly [count: number, height: number, phase: number])[]): Relief {
  return (x) => base - waves.reduce((sum, [count, height, phase]) => sum + Math.sin((x / width) * Math.PI * 2 * count + phase) * height, 0);
}

function hill(ctx: Context, fill: string | CanvasGradient, width: number, surface: Relief): void {
  const points: Point[] = [];
  for (let x = 0; x <= width; x += 6) points.push([x, surface(x)]);
  shape(ctx, fill, [[0, BASE], ...points, [width, BASE]]);
}

function roundTree(ctx: Context, random: () => number, x: number, y: number, size: number, dark: string, light: string, trunk: string): void {
  shape(ctx, trunk, [[x - size * 0.07, y + 2], [x - size * 0.04, y - size * 0.6], [x + size * 0.04, y - size * 0.6], [x + size * 0.09, y + 2]]);
  for (const [color, shift, shrink] of [[dark, 0, 1], [light, -0.08, 0.72]] as const) {
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      disc(ctx, color, x + (Math.cos(angle) * 0.24 + shift) * size, y - size * (0.86 - shift) + Math.sin(angle) * size * 0.2, size * (0.17 + random() * 0.06) * shrink);
    }
    disc(ctx, color, x + shift * size, y - size * (0.86 - shift), size * 0.26 * shrink);
  }
}

function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#5b9ea6', '#8dc0b6', '#d3e2bf'), 0, 0, width, height);
    // Soleil en forme de groin
    const x = width * 0.3;
    const y = horizon * 0.27;
    halo(ctx, '#ffb3c1', x, y, 60, 0.5);
    disc(ctx, '#f590a4', x, y, 13);
    disc(ctx, '#ffb3c1', x - 0.8, y - 0.8, 11);
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#c4627b';
      ctx.beginPath();
      ctx.ellipse(x + side * 4, y, 1.9, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const random = seeded(21);
    for (let i = 0; i < 8; i++) {
      const cx = random() * width;
      const cy = horizon * (0.08 + random() * 0.42);
      const size = 0.6 + random() * 0.9;
      for (let n = 0; n < 6; n++) {
        ctx.fillStyle = fade('#f3f6e4', 0.42);
        ctx.beginPath();
        ctx.ellipse(cx + (n - 2.5) * 13 * size, cy - Math.sin((n / 5) * Math.PI) * 5 * size, 15 * size, 4.6 * size, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

/** Champs en damier et clochers au loin. */
function createFields(scale: number): Layer {
  const width = 1100;
  const back = relief(width, BASE - 82, [[2, 14, 0.4], [5, 6, 1]]);
  const front = relief(width, BASE - 58, [[3, 10, 2], [7, 4, 0]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(4);
    hill(ctx, '#a5c8ac', width, back);
    for (const x of [180, 640, 930]) {
      const y = back(x) + 3;
      shape(ctx, '#8fb3a0', [[x - 7, y], [x - 7, y - 32], [x, y - 62], [x + 7, y - 32], [x + 7, y]]);
      shape(ctx, '#8fb3a0', [[x + 6, y], [x + 6, y - 18], [x + 12, y - 25], [x + 34, y - 25], [x + 39, y - 17], [x + 39, y]]);
      stroke(ctx, '#8fb3a0', 1, [[x, y - 60], [x, y - 70]]);
    }
    for (let i = 0; i < 34; i++) {
      const x = 12 + random() * (width - 24);
      disc(ctx, '#92b89f', x, back(x), 3 + random() * 5);
    }
    hill(ctx, '#95bd99', width, front);
    // Parcelles et haies
    for (let i = 0; i < 26; i++) {
      const x = 20 + random() * (width - 130);
      const w = 40 + random() * 60;
      const y = front(x + w / 2) + 6 + random() * 30;
      shape(ctx, ['#a9c99a', '#c4d3a0', '#87b08e'][i % 3]!, [[x, y + 7], [x + w * 0.16, y], [x + w, y - 1], [x + w * 0.9, y + 8]]);
    }
    mist(ctx, width, BASE - 100, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** La colline-truie : si vaste qu'on la prend pour un relief, si elle ne respirait pas. */
function drawSleepingSow(ctx: Context, x: number, groundY: number, time: number): void {
  const breath = Math.sin(time * 0.8);
  const base = '#cf9d9f';
  const light = '#e2b8b3';
  const shade = '#b88689';
  ctx.save();
  ctx.translate(x + 30, groundY - 48);
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(-160, 60);
  ctx.bezierCurveTo(-120, -20, -70, -88 - breath * 5, 14, -92 - breath * 6);
  ctx.bezierCurveTo(100, -92 - breath * 5, 150, -30, 176, 60);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(-86, -34);
  ctx.bezierCurveTo(-50, -80 - breath * 5, 0, -88 - breath * 6, 40, -86 - breath * 5);
  ctx.bezierCurveTo(0, -74 - breath * 4, -50, -56, -86, -34);
  ctx.fill();
  ctx.strokeStyle = shade;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(144, -26);
  ctx.bezierCurveTo(170, -62, 184, -16, 160, -26);
  ctx.bezierCurveTo(150, -36, 172, -64, 186, -48);
  ctx.stroke();
  // Une forêt et une chapelle ont poussé sur son dos
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    disc(ctx, '#86a98f', 30 + t * 74, -92 - breath * 5.6 + t * t * 28, 5 + hash(i) * 5);
  }
  const chapel = -94 - breath * 6;
  shape(ctx, '#9c8f8c', [[-14, chapel + 6], [-14, chapel - 14], [-9, chapel - 30], [-4, chapel - 14], [-4, chapel - 9], [14, chapel - 9], [18, chapel - 2], [18, chapel + 6]]);
  // Tête posée au sol
  ctx.translate(-126, 14 + breath * 1.2);
  shape(ctx, shade, [[24, -34], [52, -76], [58, -26]]);
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(2, 4, 58, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(-8, -22, 30, 12, -0.2, 0, Math.PI * 2);
  ctx.fill();
  shape(ctx, shade, [[-14, -32], [0, -74], [30, -30], [10, -14]]);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.ellipse(-50, 14, 18, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(-55, 14, 14, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const y of [4, 21]) {
    ctx.fillStyle = '#96666f';
    ctx.beginPath();
    ctx.ellipse(-59, y, 4, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7f5560';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-20, -6, 9, 0.25, Math.PI - 0.25);
  ctx.stroke();
  // Souffle
  for (let i = 0; i < 6; i++) {
    const age = (time * 0.13 + i / 6) % 1;
    disc(ctx, fade('#f3f6e4', 0.4 * (1 - age)), -72 - age * 52, 12 - age * 26, 3 + age * 11);
  }
  ctx.restore();
}

function farm(ctx: Context, random: () => number, x: number, y: number, width: number, chimneys: Point[]): void {
  const height = width * 0.36;
  const eaves = y - height;
  const roof = width * 0.34;
  box(ctx, '#8b6f66', x + width * 0.74, eaves - roof - 6, 8, roof);
  chimneys.push([x + width * 0.74 + 4, eaves - roof - 7]);
  box(ctx, '#e0d6b8', x, eaves, width, height + 4);
  box(ctx, fade('#a99c86', 0.5), x + width * 0.8, eaves, width * 0.2, height + 4);
  for (let i = 0; i <= 5; i++) box(ctx, '#957c68', x + ((width - 2) * i) / 5, eaves, 2, height + 4);
  box(ctx, '#957c68', x, eaves + height * 0.48, width, 1.8);
  stroke(ctx, '#957c68', 1.5, [[x, eaves + height * 0.5], [x + width * 0.2, eaves]]);
  stroke(ctx, '#957c68', 1.5, [[x + width, eaves + height * 0.5], [x + width * 0.8, eaves]]);
  for (const at of [0.27, 0.47, 0.67]) {
    box(ctx, '#5f7f7c', x + width * at, eaves + height * 0.14, 8, 9);
    box(ctx, '#e0d6b8', x + width * at + 3.6, eaves + height * 0.14, 0.8, 9);
    box(ctx, '#e59aa6', x + width * at - 1, eaves + height * 0.14 + 9, 10, 2);
  }
  shape(ctx, '#7c6152', [[x + width * 0.43, y + 4], [x + width * 0.43, eaves + height * 0.62], [x + width * 0.57, eaves + height * 0.62], [x + width * 0.57, y + 4]]);
  shape(ctx, '#b98a5e', [[x - 8, eaves + 3], [x + width * 0.12, eaves - roof], [x + width * 0.88, eaves - roof], [x + width + 8, eaves + 3]]);
  shape(ctx, '#cda274', [[x - 8, eaves + 1], [x + width * 0.12, eaves - roof], [x + width * 0.6, eaves - roof], [x + width * 0.4, eaves + 1]]);
  for (let i = 0; i < 24; i++) {
    const sx = x + random() * width * 0.9;
    stroke(ctx, fade('#8f6a48', 0.55), 1, [[sx, eaves - random() * roof * 0.7], [sx - 2, eaves]]);
  }
}

/** Village de chaume, moulins et premiers troupeaux. */
function createHamlet(scale: number): Layer {
  const width = 1080;
  const chimneys: Point[] = [];
  const surface = relief(width, BASE - 48, [[2, 10, 1], [5, 4, 2]]);
  const mills = [{ x: 250, y: surface(250) }, { x: 810, y: surface(810) }];
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(18);
    for (let i = 0; i < 16; i++) {
      const x = 30 + random() * (width - 60);
      roundTree(ctx, random, x, surface(x) + 3, 34 + random() * 22, '#6f9d7c', '#85b08a', '#76695a');
    }
    for (const [x, w] of [[60, 104], [360, 122], [560, 88], [900, 112]] as const) farm(ctx, random, x, surface(x + w / 2) + 5, w, chimneys);
    for (const { x, y } of mills) {
      shape(ctx, '#d8cfb4', [[x - 17, y + 5], [x - 11, y - 62], [x + 11, y - 62], [x + 17, y + 5]]);
      shape(ctx, '#b3a78f', [[x + 5, y + 5], [x + 4, y - 62], [x + 11, y - 62], [x + 17, y + 5]]);
      shape(ctx, '#8b6f66', [[x - 14, y - 61], [x, y - 82], [x + 14, y - 61]]);
      box(ctx, '#5f7f7c', x - 6, y - 44, 6, 9);
      box(ctx, '#7c6152', x - 6, y - 14, 10, 19);
    }
    hill(ctx, vertical(ctx, BASE - 62, BASE, '#8cb888', '#a5c79c'), width, surface);
    brush(ctx, random, 130, [fade('#77a578', 0.4), fade('#b7d3a4', 0.5)], 0, BASE - 60, width - 34, 60, -0.05);
    mist(ctx, width, BASE - 70, BASE, 0.5, HAZE);
  });
  const pigs = herd(26, width, 100, 0.34, surface, 24);
  return {
    ...painting,
    depth: 0.2,
    chimneys,
    animate(ctx, time, isVisible) {
      for (const { x, y } of mills) {
        if (!isVisible(x)) continue;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(x - 2, y - 62);
          ctx.rotate(time * 0.5 + (i * Math.PI) / 2);
          stroke(ctx, '#7c6152', 1.6, [[0, 0], [0, -46]]);
          shape(ctx, i === 0 ? '#e59aa6' : '#efe8d0', [[1, -12], [10, -12], [10, -45], [1, -45]]);
          for (let bar = -20; bar > -45; bar -= 8) stroke(ctx, '#a99c86', 0.7, [[1, bar], [10, bar]]);
          ctx.restore();
        }
      }
      for (const pig of pigs) if (isVisible(pig.x)) drawPig(ctx, pig, FAR_COAT, time);
    },
  };
}

/** Grande prairie pleine de cochons, meules et pommiers. */
function createMeadow(scale: number): Layer {
  const width = 1280;
  const surface = relief(width, BASE - 40, [[2, 7, 0], [5, 4, 1.4]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(33);
    for (const [x, size] of [[90, 78], [430, 92], [760, 74], [1120, 88]] as const) {
      roundTree(ctx, random, x, surface(x) + 4, size, '#4f8462', '#659b70', '#665345');
      for (let i = 0; i < 9; i++) disc(ctx, '#e2707f', x + (random() - 0.5) * size * 0.66, surface(x) - size * (0.66 + random() * 0.38), 1.9);
    }
    hill(ctx, vertical(ctx, BASE - 54, BASE, '#76ab73', '#92bf85'), width, surface);
    brush(ctx, random, 240, [fade('#5c9464', 0.35), fade('#add096', 0.45)], 0, BASE - 52, width - 34, 52, -0.04);
    for (const x of [250, 590, 940]) {
      const y = surface(x) + 8;
      ctx.fillStyle = STRAW;
      ctx.beginPath();
      ctx.moveTo(x - 24, y);
      ctx.bezierCurveTo(x - 25, y - 34, x - 8, y - 46, x, y - 48);
      ctx.bezierCurveTo(x + 9, y - 46, x + 25, y - 32, x + 24, y);
      ctx.fill();
      for (let i = 0; i < 30; i++) {
        const sx = x + (random() - 0.5) * 36;
        const sy = y - random() * 32;
        stroke(ctx, i % 3 ? fade(STRAW_DARK, 0.7) : '#e8cb8e', 1, [[sx, sy], [sx + (sx - x) * 0.12, sy + 6]]);
      }
      stroke(ctx, WOOD, 1.8, [[x, y - 46], [x, y - 57]]);
    }
  });
  const pigs = herd(17, width, 300, 0.72, surface, 22);
  return {
    ...painting,
    depth: 0.42,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const pig of pigs) if (isVisible(pig.x)) drawPig(ctx, pig, MEADOW_COAT, time);
    },
  };
}

/** Enclos boueux au bord du chemin, avec les cochons les plus proches. */
function createPen(scale: number): Layer {
  const width = 1240;
  const surface = relief(width, BASE - 14, [[3, 4, 0], [8, 2, 1]]);
  const puddles = [190, 560, 980];
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(58);
    hill(ctx, vertical(ctx, BASE - 22, BASE, '#5d9463', '#6ea56c'), width, surface);
    brush(ctx, random, 220, [fade('#457a51', 0.4), fade('#8fbf7d', 0.45)], 0, BASE - 20, width - 34, 20, -0.04);
    for (const x of puddles) {
      ctx.fillStyle = '#6e5546';
      ctx.beginPath();
      ctx.ellipse(x, BASE - 5, 74, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8d6f5b';
      ctx.beginPath();
      ctx.ellipse(x - 8, BASE - 6.4, 50, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 40; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, '#457a51', x, surface(x) + 2, 7);
      if (i % 2) disc(ctx, ['#f7f3e3', '#f2a9b4'][i % 4 === 1 ? 0 : 1]!, x + 3, surface(x) - 5, 1.5);
    }
  });
  const pigs = herd(9, width, 500, 1.05, () => BASE - 7, 5);
  return {
    ...painting,
    depth: 0.68,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const pig of pigs) if (isVisible(pig.x)) drawPig(ctx, pig, NEAR_COAT, time);
    },
  };
}

function fence(ctx: Context, random: () => number, x: number, posts: number): void {
  for (const y of [22, 11]) {
    for (let i = 0; i < posts - 1; i++) {
      const tilt = (random() - 0.5) * 4;
      shape(ctx, WOOD, [[x + i * 34, BASE - y - 2 + tilt], [x + i * 34 + 36, BASE - y - 2], [x + i * 34 + 36, BASE - y + 2], [x + i * 34, BASE - y + 2 + tilt]]);
      stroke(ctx, WOOD_LIGHT, 0.8, [[x + i * 34, BASE - y - 1.6 + tilt], [x + i * 34 + 35, BASE - y - 1.6]]);
    }
  }
  for (let i = 0; i < posts; i++) {
    const px = x + i * 34;
    shape(ctx, WOOD_DARK, [[px - 2.6, BASE + 2], [px - 2.4, BASE - 30], [px + 0.4, BASE - 33], [px + 2.8, BASE - 29], [px + 3, BASE + 2]]);
    box(ctx, WOOD, px - 1.8, BASE - 29, 1.8, 30);
  }
}

/** Épouvantail à crête rouge, cousin de la capitale. */
function scarecrow(ctx: Context, random: () => number, x: number): void {
  stroke(ctx, WOOD_DARK, 3, [[x, BASE + 2], [x, BASE - 58]]);
  stroke(ctx, WOOD_DARK, 2.6, [[x - 23, BASE - 45], [x + 23, BASE - 47]]);
  shape(ctx, '#4d6b74', [[x - 20, BASE - 49], [x + 20, BASE - 51], [x + 21, BASE - 42], [x + 9, BASE - 41], [x + 11, BASE - 15], [x + 5, BASE - 19], [x, BASE - 13], [x - 5, BASE - 19], [x - 11, BASE - 14], [x - 9, BASE - 40], [x - 21, BASE - 40]]);
  box(ctx, '#c8707f', x + 1, BASE - 33, 7, 7);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) stroke(ctx, STRAW, 1, [[x + side * 20, BASE - 46], [x + side * (26 + random() * 5), BASE - 51 + i * 3]]);
  disc(ctx, '#d9c39a', x, BASE - 58, 8);
  for (const dx of [-3, 3]) {
    stroke(ctx, INK, 1, [[x + dx - 1.4, BASE - 61], [x + dx + 1.4, BASE - 58]]);
    stroke(ctx, INK, 1, [[x + dx + 1.4, BASE - 61], [x + dx - 1.4, BASE - 58]]);
  }
  stroke(ctx, INK, 0.9, [[x - 4, BASE - 54], [x, BASE - 53], [x + 4, BASE - 54]]);
  for (let i = 0; i < 6; i++) shape(ctx, RED, [[x - 6 + i * 2, BASE - 64], [x - 6 + i * 2.6, BASE - 77 + Math.abs(i - 2.5) * 1.8], [x - 3 + i * 2, BASE - 64]]);
}

function hayBale(ctx: Context, x: number, y: number): void {
  disc(ctx, STRAW_DARK, x, y - 13, 13);
  disc(ctx, STRAW, x - 1, y - 13.6, 11.6);
  ctx.strokeStyle = STRAW_DARK;
  ctx.lineWidth = 1.1;
  for (const radius of [9, 6, 3]) {
    ctx.beginPath();
    ctx.arc(x - 1, y - 13.6, radius, 0.4, Math.PI * 1.8);
    ctx.stroke();
  }
}

function sign(ctx: Context, x: number): void {
  stroke(ctx, WOOD_DARK, 3.4, [[x, BASE + 2], [x, BASE - 42]]);
  shape(ctx, WOOD_LIGHT, [[x - 32, BASE - 47], [x + 32, BASE - 49], [x + 33, BASE - 31], [x - 31, BASE - 30]]);
  shape(ctx, WOOD, [[x - 31, BASE - 32], [x + 33, BASE - 33], [x + 33, BASE - 31], [x - 31, BASE - 30]]);
  ctx.fillStyle = INK;
  ctx.font = '15px "Pirata One", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Cochonat', x + 0.6, BASE - 35);
}

function pitchfork(ctx: Context, x: number): void {
  stroke(ctx, WOOD_LIGHT, 2, [[x, BASE - 10], [x + 6, BASE - 50]]);
  stroke(ctx, '#66757a', 1.6, [[x - 5, BASE], [x - 4.4, BASE - 10], [x + 4.6, BASE - 9], [x + 4, BASE + 1]]);
  stroke(ctx, '#66757a', 1.6, [[x, BASE - 9.6], [x - 0.6, BASE + 1]]);
}

function milkChurn(ctx: Context, x: number): void {
  shape(ctx, '#8fa5a6', [[x - 8, BASE], [x - 8, BASE - 17], [x - 4, BASE - 23], [x - 4, BASE - 28], [x + 4, BASE - 28], [x + 4, BASE - 23], [x + 8, BASE - 17], [x + 8, BASE]]);
  shape(ctx, '#c1d0cc', [[x - 6, BASE - 1], [x - 6, BASE - 16], [x - 3, BASE - 21], [x - 2, BASE - 1]]);
  box(ctx, '#66757a', x - 5.6, BASE - 30, 11.2, 3);
}

function createVerge(scale: number): Layer {
  const width = 1400;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(71);
    fence(ctx, random, 40, 5);
    sign(ctx, 250);
    milkChurn(ctx, 330);
    milkChurn(ctx, 349);
    fence(ctx, random, 410, 4);
    scarecrow(ctx, random, 590);
    hayBale(ctx, 690, BASE + 1);
    hayBale(ctx, 717, BASE + 1);
    hayBale(ctx, 704, BASE - 21);
    pitchfork(ctx, 742);
    fence(ctx, random, 820, 6);
    milkChurn(ctx, 1040);
    hayBale(ctx, 1110, BASE + 1);
    pitchfork(ctx, 1132);
    fence(ctx, random, 1190, 5);
    for (let i = 0; i < 90; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, i % 3 ? '#3f7a4c' : '#5c9a56', x, BASE + 1, 6 + random() * 7);
      if (i % 5 === 0) {
        stroke(ctx, '#3f7a4c', 0.9, [[x, BASE], [x + 1, BASE - 12]]);
        for (let petal = 0; petal < 5; petal++) disc(ctx, i % 2 ? '#f7f3e3' : '#f2a9b4', x + 1 + Math.cos(petal * 1.26) * 1.9, BASE - 13 + Math.sin(petal * 1.26) * 1.9, 1.3);
        disc(ctx, STRAW, x + 1, BASE - 13, 1.1);
      }
    }
  });
  return { ...painting, depth: 1, chimneys: [] };
}

/** Terre grasse sous l'herbe, avec racines, navets et os oubliés. */
function createGround(scale: number): Painting {
  const width = 1000;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(26);
    box(ctx, vertical(ctx, 0, depth, '#7b5b48', '#5b4138', '#33262a'), 0, 0, width, depth);
    brush(ctx, random, 330, [fade('#96735a', 0.35), fade('#483430', 0.4), fade('#6c4e40', 0.5)], 0, 8, width - 34, depth, 0.12);
    for (let i = 0; i < 46; i++) {
      const x = 10 + random() * (width - 24);
      const y = 22 + random() * (depth - 26);
      const size = 2 + random() * 5;
      shape(ctx, '#8c7a70', [[x, y], [x + size * 0.4, y - size * 0.7], [x + size * 1.5, y - size * 0.6], [x + size * 2, y + size * 0.1], [x + size, y + size * 0.5]]);
      shape(ctx, '#ab998c', [[x + size * 0.3, y - size * 0.3], [x + size * 0.5, y - size * 0.6], [x + size * 1.4, y - size * 0.5], [x + size, y - size * 0.2]]);
    }
    for (const x of [90, 300, 330, 540, 760, 792, 930]) {
      const y = 20;
      shape(ctx, '#e8d9d6', [[x - 6, y], [x + 6, y], [x + 4, y + 9], [x, y + 19], [x - 4, y + 9]]);
      shape(ctx, '#c9738b', [[x - 6.4, y + 2], [x - 4, y - 4], [x + 4, y - 4], [x + 6.4, y + 2], [x + 5, y + 5], [x - 5, y + 5]]);
      for (const lean of [-5, 0, 5]) stroke(ctx, '#5c9a56', 1.6, [[x, y - 3], [x + lean * 0.6, 4]]);
    }
    for (const x of [190, 430, 655, 860]) {
      stroke(ctx, '#3f2d2a', 2.2, [[x, 8], [x + 5, 24], [x - 2, 40], [x + 4, 56]]);
      stroke(ctx, '#3f2d2a', 1.3, [[x + 3, 22], [x + 14, 32], [x + 18, 44]]);
      stroke(ctx, '#3f2d2a', 1.2, [[x, 36], [x - 11, 46]]);
    }
    const lower: Point[] = [];
    const middle: Point[] = [];
    for (let x = 0; x <= width; x += 5) {
      const seam = x === 0 || x === width;
      lower.push([x, seam ? 12 : 10 + random() ** 2 * 11]);
      middle.push([x, seam ? 7 : 5 + random() ** 2 * 6]);
    }
    shape(ctx, '#3f7a4c', [[0, 0], [width, 0], ...lower.reverse()]);
    shape(ctx, '#64a659', [[0, 0], [width, 0], ...middle.reverse()]);
    for (let x = 2; x < width - 4; x += 3) {
      const blade = 1.5 + random() * 4;
      shape(ctx, random() > 0.35 ? '#7fbd68' : '#64a659', [[x, 1], [x + (random() - 0.3) * 3, -blade], [x + 2.2, 1]]);
    }
  });
}

/** Blés, tournesols et herbes hautes en contre-jour. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const shade = '#14251f';
  const rim = '#264136';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(83);
    const surface = relief(width, height - 20, [[2, 8, 0], [5, 5, 2]]);
    for (let i = 0; i < 90; i++) {
      const x = 14 + random() * (width - 28);
      const top = surface(x) - 14 - random() * 16;
      stroke(ctx, shade, 1.3, [[x, height], [x + 2, top]]);
      for (let grain = 0; grain < 4; grain++) {
        for (const side of [-1, 1]) shape(ctx, shade, [[x + 2, top + grain * 3.4], [x + 2 + side * 3.2, top - 2.4 + grain * 3.4], [x + 2 + side * 1.4, top + 2 + grain * 3.4]]);
      }
    }
    for (const x of [230, 262, 700, 1090, 1130]) {
      const top = surface(x) - 38;
      stroke(ctx, shade, 2.4, [[x, height], [x - 2, top]]);
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2;
        shape(ctx, shade, [[x - 2 + Math.cos(angle - 0.2) * 6, top + Math.sin(angle - 0.2) * 6], [x - 2 + Math.cos(angle) * 13, top + Math.sin(angle) * 13], [x - 2 + Math.cos(angle + 0.2) * 6, top + Math.sin(angle + 0.2) * 6]]);
      }
      disc(ctx, rim, x - 2, top, 6);
      shape(ctx, shade, [[x - 1, top + 26], [x + 13, top + 17], [x + 8, top + 29]]);
    }
    const ridge: Point[] = [];
    for (let x = 0; x <= width; x += 12) ridge.push([x, surface(x)]);
    shape(ctx, shade, [[0, height], ...ridge, [width, height]]);
    for (let i = 0; i < 120; i++) {
      const x = 10 + random() * (width - 20);
      tuft(ctx, random, i % 4 ? shade : rim, x, surface(x) + (i % 4 ? 2 : 9), 9 + random() * 8);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, c'est une charrette de foin ; haute, un fenil sur pilotis. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      const posts = [7, width / 2, width - 7];
      for (const x of posts) {
        box(ctx, WOOD_DARK, x - 2.4, 6, 4.8, height);
        box(ctx, WOOD, x - 1.8, 6, 1.6, height);
      }
      posts.slice(1).forEach((x, i) => {
        stroke(ctx, WOOD_DARK, 2.2, [[posts[i]!, 34], [posts[i]! + 20, 8]]);
        stroke(ctx, WOOD_DARK, 2.2, [[x, 34], [x - 20, 8]]);
      });
      for (let y = 24; y < height; y += 11) stroke(ctx, WOOD_LIGHT, 1.6, [[width / 2 + 3, y], [width / 2 + 17, y]]);
      stroke(ctx, WOOD_LIGHT, 1.8, [[width / 2 + 17, 8], [width / 2 + 17, height]]);
    } else {
      for (const x of [18, width - 18]) {
        disc(ctx, WOOD_DARK, x, height - 14, 14);
        ctx.strokeStyle = WOOD_LIGHT;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x, height - 14, 11.4, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI + 0.3;
          stroke(ctx, WOOD_LIGHT, 1.6, [[x - Math.cos(angle) * 11, height - 14 - Math.sin(angle) * 11], [x + Math.cos(angle) * 11, height - 14 + Math.sin(angle) * 11]]);
        }
        disc(ctx, WOOD, x, height - 14, 3);
      }
      box(ctx, WOOD_DARK, 4, 8, width - 8, 13);
      for (const y of [9.4, 15.4]) box(ctx, WOOD, 4, y, width - 8, 4.4);
    }
    box(ctx, WOOD, 0, 2, width, 6);
    box(ctx, WOOD_LIGHT, 0, 2, width, 1.4);
    for (let x = 0; x < width; x += 2.4) {
      const hang = 2 + random() * 6;
      stroke(ctx, random() > 0.4 ? STRAW : '#e8cb8e', 1.3, [[x, -1.4 - random() * 1.6], [x + (random() - 0.5) * 4, hang]]);
    }
    box(ctx, '#e8cb8e', 0, -1.4, width, 2);
  });
}

/** Cochonat : une campagne de brume verte où tout ce qui est rose grogne. */
export function createCochonat(scale: number): Decor {
  return {
    layers: [createFields, createHamlet, createMeadow, createPen, createVerge].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#7fbd68', '#8d6f5b', '#e8cb8e'],
    snowy: false,
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawSleepingSow,
    drawWeather(ctx, { width, height, camera, time }) {
      // Aigrettes de pissenlit portées par le vent
      for (let i = 0; i < 34; i++) {
        const near = 0.4 + hash(i) * 0.8;
        const drift = hash(i + 400) * width + time * 9 * near - camera * near * 0.8;
        const x = ((drift % width) + width) % width;
        const y = (hash(i + 200) * height + Math.sin(time * 0.7 + i) * 14) * 0.86;
        disc(ctx, fade('#fffdf0', 0.7), x, y, near * 0.9);
        for (const lean of [-1.8, 0, 1.8]) stroke(ctx, fade('#fffdf0', 0.45), 0.4, [[x, y], [x + lean * near, y - 3 * near]]);
      }
    },
  };
}
