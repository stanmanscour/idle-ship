import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { hill, relief, signpost, spruce } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { crust, drawCampfire, GLOW, skyPainting } from './props';

const HAZE = '#e9a9a0';
const NIGHT = '#101a40';
const PINE = '#2f5560';
const PINE_LIGHT = '#4f7f78';
const GRASS = '#5f8f62';
const GRASS_LIGHT = '#93b56f';
const GRASS_DARK = '#3d6b58';
const WOOD = '#9a6b52';
const WOOD_LIGHT = '#c4926d';
const WOOD_DARK = '#5e4140';
const ROCK = '#8a86a0';
const ROCK_LIGHT = '#b9b2c6';
const CANVAS = '#e8795a';
const CREAM = '#fff1e2';

/** Le soir tombe, la nuit s'installe, puis le ciel se rallume. En secondes. */
const DAY = { sunset: 5, night: 42, dawn: 118, length: 145 };
const STARS = 170;

/** 0 au coucher du soleil, 1 en pleine nuit. */
function darkness(age: number): number {
  const t = age % DAY.length;
  const rise = Math.min(1, Math.max(0, (t - DAY.sunset) / (DAY.night - DAY.sunset)));
  const fall = Math.min(1, Math.max(0, (t - DAY.dawn) / (DAY.length - DAY.dawn)));
  const night = rise * (1 - fall);
  return night * night * (3 - 2 * night);
}

/** Soleil qui descend, puis les étoiles, une par une. */
function drawHeavens(ctx: Context, { width, height, time }: View, horizon: number, night: number): void {
  const sunY = horizon * (0.42 + night * 0.75);
  halo(ctx, '#ffd9b0', width * 0.3, sunY, 150, 0.75 * (1 - night));
  disc(ctx, fade('#fff3e0', 1 - night * 0.6), width * 0.3, sunY, 17);
  box(ctx, vertical(ctx, 0, horizon, fade('#0b1236', 0.96 * night), fade('#1c2a63', 0.9 * night), fade('#7a4f86', 0.62 * night)), 0, 0, width, height);
  if (night < 0.12) return;
  // Voie lactée
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    ellipse(ctx, fade('#b9b4f0', 0.07 * night), width * (0.35 + t * 0.7), horizon * (0.62 - t * 0.6) + (hash(i) - 0.5) * 16, 58, 17, -0.5);
  }
  for (let i = 0; i < STARS; i++) {
    const shown = Math.min(1, Math.max(0, (night - 0.12 - hash(i + 30) * 0.75) * 8));
    if (shown === 0) continue;
    const twinkle = 0.7 + Math.sin(time * (1 + hash(i) * 2) + i) * 0.3;
    const size = 0.5 + hash(i + 60) ** 4 * 1.5;
    const x = hash(i + 90) * width;
    const y = hash(i + 140) ** 1.3 * horizon * 0.85;
    disc(ctx, fade(i % 9 ? '#ffffff' : '#ffd9c4', shown * twinkle), x, y, size);
    if (size > 1.4) for (const [dx, dy] of [[4.5, 0], [0, 4.5]] as const) stroke(ctx, fade('#ffffff', 0.4 * shown * twinkle), 0.5, [[x - dx, y - dy], [x + dx, y + dy]]);
  }
  // Croissant de lune
  const moonY = horizon * (0.9 - night * 0.68);
  halo(ctx, '#dfe4ff', width * 0.74, moonY, 60, 0.3 * night);
  ctx.fillStyle = fade('#f4f1ff', Math.min(1, night * 1.4));
  ctx.beginPath();
  ctx.arc(width * 0.74, moonY, 12, 0.6, Math.PI + 1.6);
  ctx.quadraticCurveTo(width * 0.74 - 2, moonY + 2, width * 0.74 + 12 * Math.cos(0.6), moonY + 12 * Math.sin(0.6));
  ctx.fill();
  // Étoile filante, toutes les neuf secondes
  const shot = (time % 9) / 0.7;
  if (night > 0.8 && shot < 1) {
    const from = hash(Math.floor(time / 9)) * width * 0.6 + width * 0.2;
    stroke(ctx, fade('#ffffff', 1 - shot), 1.3, [[from + shot * 110, 30 + shot * 42], [from + shot * 110 - 30, 30 + shot * 42 - 11.5]]);
  }
}

/** Montagne à facettes, un versant dans la lumière du soir. */
function peak(ctx: Context, random: () => number, x: number, width: number, height: number, lit: string, shade: string, snow: string): void {
  const top = BASE - height;
  const half = width / 2;
  const ridge: Point[] = [[x, top], [x + width * 0.03, top + height * 0.2], [x - width * 0.03, top + height * 0.42], [x + width * 0.05, top + height * 0.66], [x + width * 0.01, BASE]];
  shape(ctx, lit, [[x, top], [x - half * 0.3, top + height * 0.34], [x - half * 0.42, top + height * 0.38], [x - half, BASE], [x + width * 0.01, BASE], ...ridge.slice(1, -1).reverse()]);
  shape(ctx, shade, [...ridge, [x + half, BASE], [x + half * 0.5, top + height * 0.52], [x + half * 0.34, top + height * 0.46]]);
  shape(ctx, snow, [[x, top], [x + width * 0.03, top + height * 0.2], [x - width * 0.02, top + height * 0.33], [x - width * 0.06, top + height * 0.25], [x - width * 0.1, top + height * 0.4], [x - half * 0.3, top + height * 0.34]]);
  shape(ctx, fade(snow, 0.55), [[x, top], [x + half * 0.34, top + height * 0.46], [x + half * 0.2, top + height * 0.38], [x + half * 0.13, top + height * 0.42], [x + width * 0.03, top + height * 0.2]]);
  for (let i = 0; i < 4; i++) {
    const y = top + height * (0.5 + random() * 0.35);
    stroke(ctx, fade(snow, 0.5), 1.2, [[x - half * (0.1 + random() * 0.4), y], [x - half * (0.2 + random() * 0.4), y + 14]]);
  }
}

/** La même image, plongée dans la nuit. */
function nightfall({ image, width, height }: Painting, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    ctx.drawImage(image, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-atop';
    box(ctx, fade('#1b2658', 0.68), 0, 0, width, height);
  });
}

function drawNight(ctx: Context, painting: Painting, x: number, y: number, dark: number): void {
  if (dark === 0) return;
  ctx.globalAlpha = dark;
  ctx.drawImage(painting.image, x, y, painting.width, painting.height);
  ctx.globalAlpha = 1;
}

function createRange(scale: number, night: (time: number) => number): Layer {
  const width = 1200;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(21);
    for (const [x, w, h] of [[140, 270, 142], [400, 300, 168], [680, 260, 128], [960, 330, 160]] as const) peak(ctx, random, x, w, h, '#d99aa0', '#8f7ba6', '#ffe2d2');
    for (const [x, w, h] of [[270, 230, 96], [560, 250, 108], [830, 220, 92], [1070, 230, 100]] as const) peak(ctx, random, x, w, h, '#c08a9c', '#7c6e9c', '#f6cfc8');
    mist(ctx, width, 110, BASE, 0.7, HAZE);
  });
  const dimmed = nightfall(painting, scale);
  return { ...painting, depth: 0.05, chimneys: [], animate: (ctx, time) => drawNight(ctx, dimmed, 0, 0, night(time)) };
}

function createSummit(scale: number): Painting {
  return paint(460, BASE, scale, (ctx) => {
    const random = seeded(5);
    peak(ctx, random, 230, 430, 236, '#e29a92', '#80709f', '#fff0e2');
    mist(ctx, 460, 130, BASE, 0.75, HAZE);
  });
}

interface Mound { x: number; half: number; height: number }

/** Hauteur d'une croupe à l'abscisse `t`, de -1 à 1. */
const swell = (t: number) => Math.cos((Math.min(1, Math.abs(t)) * Math.PI) / 2) ** 1.35;

/** Croupe ronde posée sur `foot`, un flanc au soleil et l'autre dans l'ombre. */
function mound(ctx: Context, { x, half, height }: Mound, foot: number, light: string, dark: string, shade: string): void {
  const outline: Point[] = [];
  const shadow: Point[] = [];
  for (let i = -20; i <= 20; i++) {
    const t = i / 20;
    outline.push([x + t * half, foot - swell(t) * height]);
    if (t >= 0.05) shadow.push([x + t * half, foot - swell(t) * height]);
  }
  shape(ctx, vertical(ctx, foot - height, foot, light, dark), [...outline, [x + half, BASE], [x - half, BASE]]);
  // L'arête serpente du sommet jusqu'au creux
  shape(ctx, shade, [...shadow, [x + half * 0.62, foot], [x + half * 0.3, foot - height * 0.24], [x + half * 0.36, foot - height * 0.5], [x + half * 0.12, foot - height * 0.78]]);
}

/** Petits sapins blottis dans un creux. */
function copse(ctx: Context, random: () => number, x: number, y: number, count: number, size: number, colors: readonly [string, string]): void {
  for (let i = 0; i < count; i++) {
    const px = x + (i - count / 2) * size * 0.42 + random() * 4;
    const h = size * (0.7 + random() * 0.5);
    shape(ctx, colors[i % 2]!, [[px - h * 0.24, y + 2], [px, y - h], [px + h * 0.24, y + 2]]);
  }
}

/** Premiers vallons, bleutés, que la brume sépare. */
function createFoothills(scale: number): Layer {
  const width = 1160;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(33);
    for (const [x, half, height] of [[150, 148, 62], [410, 170, 78], [700, 160, 58], [980, 172, 74]] as const) mound(ctx, { x, half, height }, BASE - 62, '#a78bb0', '#a58fae', '#8d7aa6');
    mist(ctx, width, BASE - 116, BASE - 40, 0.6, HAZE);
    for (const [x, half, height] of [[270, 176, 54], [560, 166, 66], [850, 170, 50], [1040, 118, 40], [96, 94, 38]] as const) {
      mound(ctx, { x, half, height }, BASE - 50, '#8b8fa6', '#9a97ac', '#757a9c');
      copse(ctx, random, x - half * 0.62, BASE - 50 - swell(0.62) * height, 7, 17, ['#5f6c8c', '#6c7894']);
    }
    box(ctx, '#9a97ac', 0, BASE - 50, width, 50);
    mist(ctx, width, BASE - 90, BASE, 0.7, HAZE);
  });
  return { ...painting, depth: 0.12, chimneys: [] };
}

/** Vallons verts en enfilade, leur sentier en lacets et leurs moutons. */
function createVales(scale: number): Layer {
  const width = 1240;
  const foot = BASE - 44;
  const rear: readonly Mound[] = [{ x: 180, half: 178, height: 66 }, { x: 500, half: 190, height: 84 }, { x: 800, half: 170, height: 62 }, { x: 1070, half: 168, height: 78 }];
  const front: readonly Mound[] = [{ x: 130, half: 128, height: 32 }, { x: 345, half: 160, height: 50 }, { x: 660, half: 176, height: 44 }, { x: 940, half: 164, height: 52 }, { x: 1130, half: 108, height: 30 }];
  const on = ({ x, half, height }: Mound, t: number): Point => [x + t * half, foot - swell(t) * height];
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(58);
    for (const hump of rear) {
      mound(ctx, hump, foot, '#a9ab86', '#7f9684', fade('#5f7f80', 0.75));
      copse(ctx, random, ...on(hump, 0.55), 6, 20, ['#4c6a74', '#5a7a7e']);
      copse(ctx, random, ...on(hump, -0.7), 4, 16, ['#5a7a7e', '#6b8a88']);
    }
    mist(ctx, width, foot - 60, BASE, 0.5, HAZE);
    for (const hump of front) {
      mound(ctx, hump, foot, '#b7b77c', '#7b9c72', fade('#567f6e', 0.8));
      copse(ctx, random, ...on(hump, 0.7), 5, 24, [PINE, '#45707a']);
      // Sentier en lacets, de plus en plus fin
      const { x, half, height } = hump;
      if (height > 40) {
        const turns: Point[] = [[x - half * 0.34, foot + 6], [x - half * 0.08, foot - height * 0.2], [x - half * 0.3, foot - height * 0.42], [x - half * 0.06, foot - height * 0.64], [x - half * 0.14, foot - height * 0.86], [x - half * 0.03, foot - height * 0.98]];
        for (let i = 1; i < turns.length; i++) stroke(ctx, '#f0d3a8', 3.4 - i * 0.5, [turns[i - 1]!, turns[i]!]);
      }
    }
    box(ctx, '#7b9c72', 0, foot, width, BASE - foot);
    mist(ctx, width, foot - 16, BASE, 0.45, HAZE);
  });
  const sheep = front.flatMap((hump, i) => [-0.52, -0.42, 0.22].map((t, k): Point => {
    const [x, y] = on(hump, t);
    return [x, y + 8 + hash(i * 3 + k) * 6];
  }));
  return {
    ...painting,
    depth: 0.22,
    chimneys: [],
    animate(ctx, time, isVisible) {
      sheep.forEach(([home, y], i) => {
        const x = home + Math.sin(time * 0.16 + i) * 5;
        if (!isVisible(x)) return;
        const graze = Math.max(0, Math.sin(time * 0.6 + i * 2)) * 1.4;
        for (const dx of [-1.8, 1.6]) box(ctx, '#4a4560', x + dx, y, 0.9, 3);
        ellipse(ctx, CREAM, x, y - 1.2, 4, 2.7);
        disc(ctx, '#4a4560', x + 4, y - 2 + graze, 1.4);
      });
    },
  };
}

/** Lac d'altitude où se couche la lumière, et le refuge sur l'autre rive. */
function createLake(scale: number): Layer {
  const width = 1200;
  const shore = BASE - 62;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(47);
    // Rives vallonnées
    for (const [x, half, height] of [[130, 128, 44], [300, 124, 30], [690, 150, 48], [900, 140, 34], [1080, 118, 46]] as const) {
      mound(ctx, { x, half, height }, shore + 3, '#a3b06f', GRASS, fade(GRASS_DARK, 0.75));
      for (const t of [-0.5, -0.38, 0.6]) spruce(ctx, random, x + half * t, shore + 7 - swell(t) * height, 38 + random() * 24, PINE, '#64858c');
    }
    // Refuge
    box(ctx, WOOD, 452, shore - 24, 54, 28);
    for (let y = shore - 20; y < shore + 2; y += 5) box(ctx, WOOD_DARK, 452, y, 54, 1);
    shape(ctx, '#6f6684', [[444, shore - 22], [479, shore - 46], [514, shore - 22]]);
    box(ctx, '#6f6684', 494, shore - 48, 6, 14);
    for (const x of [460, 484]) {
      halo(ctx, GLOW, x + 6, shore - 11, 18, 0.7);
      box(ctx, '#ffdcb5', x, shore - 16, 12, 10);
      box(ctx, WOOD_DARK, x + 5.5, shore - 16, 1, 10);
    }
    box(ctx, GRASS_DARK, 0, shore + 2, width, 5);
    box(ctx, vertical(ctx, shore + 6, BASE, '#f0b7a0', '#b592ae', '#6f7ba6'), 0, shore + 6, width, BASE - shore);
    for (let i = 0; i < 90; i++) {
      const x = random() * (width - 70);
      const y = shore + 9 + random() * 48;
      box(ctx, fade(i % 3 ? '#ffe2d2' : '#5c6690', 0.35), x, y, 16 + random() * 46, 1.1);
    }
  });
  return { ...painting, depth: 0.34, chimneys: [[497, shore - 50]] };
}

function drawMarmot(ctx: Context, x: number, y: number, time: number, heroX: number): void {
  // Se dresse, puis plonge dans son trou au passage de l'héroïne
  const hidden = Math.max(0, 1 - Math.abs(heroX - x) / 46);
  const up = Math.min(1, Math.max(0, Math.sin(time * 0.7 + x) * 2 + 0.6)) * (1 - hidden);
  ellipse(ctx, '#4f3b38', x, y + 1, 11, 3);
  if (up < 0.05) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 14, y - 30, 28, 31);
  ctx.clip();
  ctx.translate(x, y + (1 - up) * 20);
  ellipse(ctx, '#a87955', 0, -7, 5.6, 9);
  ellipse(ctx, '#d9b08c', -1.6, -6, 3, 6.4);
  disc(ctx, '#a87955', -0.8, -17, 4.6);
  for (const dx of [-3.4, 2.4]) disc(ctx, '#7d5540', dx, -20.4, 1.4);
  disc(ctx, '#33262a', -2.6, -17.8, 0.8);
  disc(ctx, '#33262a', -5, -16.2, 0.9);
  ctx.restore();
}

/** Alpage : sapins, rochers, marmottes. */
function createPasture(scale: number): Layer {
  const width = 1280;
  // De vraies bosses et de vrais creux, où l'on aperçoit le lac
  const surface = relief(width, BASE - 36, [[3, 19, 1], [5, 8, 0.4]]);
  const burrows = [210, 470, 760, 1010] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(64);
    for (const x of [60, 92, 330, 366, 620, 860, 894, 1130, 1168, 1200]) spruce(ctx, random, x, surface(x) + 5, 86 + random() * 44, PINE, PINE_LIGHT);
    hill(ctx, vertical(ctx, BASE - 62, BASE, '#b5c077', GRASS_LIGHT, GRASS), width, surface);
    // Replis du terrain, parallèles à la crête
    for (const [drop, alpha] of [[11, 0.3], [24, 0.34], [38, 0.4]] as const) hill(ctx, fade(GRASS_DARK, alpha * 0.6), width, (x) => Math.min(BASE, surface(x) + drop + Math.sin((x / width) * Math.PI * 8 + drop) * 4));
    for (const [x, size] of [[150, 1], [560, 1.4], [700, 0.8], [1080, 1.2]] as const) {
      const y = surface(x) + 5;
      shape(ctx, ROCK, [[x - 16 * size, y], [x - 12 * size, y - 13 * size], [x - 1 * size, y - 19 * size], [x + 11 * size, y - 13 * size], [x + 17 * size, y]]);
      shape(ctx, ROCK_LIGHT, [[x - 12 * size, y - 13 * size], [x - 1 * size, y - 19 * size], [x + 3 * size, y - 11 * size], [x - 7 * size, y - 5 * size]]);
    }
    for (let i = 0; i < 70; i++) {
      const x = 8 + random() * (width - 16);
      disc(ctx, ['#f7f1ff', '#e6a3d0', '#8fa9f0'][i % 3]!, x, surface(x) + 3 + random() * 14, 1.5);
    }
  });
  return {
    ...painting,
    depth: 0.64,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const x of burrows) if (isVisible(x)) drawMarmot(ctx, x, surface(x) + 9, time, heroX);
    },
  };
}

function tent(ctx: Context, x: number): void {
  stroke(ctx, WOOD_DARK, 1, [[x - 60, BASE], [x - 36, BASE - 30]]);
  stroke(ctx, WOOD_DARK, 1, [[x + 74, BASE], [x + 48, BASE - 36]]);
  shape(ctx, '#b9543f', [[x - 4, BASE - 56], [x + 46, BASE - 48], [x + 64, BASE], [x + 34, BASE]]);
  shape(ctx, CANVAS, [[x - 4, BASE - 56], [x + 34, BASE], [x - 46, BASE]]);
  shape(ctx, '#ffd0a0', [[x - 4, BASE - 44], [x + 14, BASE], [x - 24, BASE]]);
  // Pan relevé, sac de couchage et lanterne
  shape(ctx, '#f39a78', [[x - 4, BASE - 46], [x - 10, BASE - 20], [x - 27, BASE], [x - 23, BASE]]);
  ellipse(ctx, '#5f7fae', x - 2, BASE - 4, 13, 4);
  ellipse(ctx, CREAM, x + 7, BASE - 6, 4, 3);
  disc(ctx, '#fffaf0', x - 4, BASE - 33, 2.6);
  stroke(ctx, CREAM, 1.1, [[x - 4, BASE - 56], [x + 46, BASE - 48]]);
}

function backpack(ctx: Context, x: number): void {
  shape(ctx, '#4f8a8b', [[x, BASE], [x - 1, BASE - 22], [x + 4, BASE - 29], [x + 16, BASE - 29], [x + 21, BASE - 22], [x + 20, BASE]]);
  shape(ctx, '#3b6d72', [[x + 2, BASE - 14], [x + 18, BASE - 14], [x + 18, BASE - 2], [x + 2, BASE - 2]]);
  box(ctx, CANVAS, x - 1, BASE - 36, 22, 7);
  for (const dx of [3, 15]) box(ctx, WOOD_DARK, x + dx, BASE - 37, 1.6, 12);
  stroke(ctx, ROCK_LIGHT, 1.4, [[x + 26, BASE], [x + 21, BASE - 44]]);
  stroke(ctx, ROCK_LIGHT, 1.4, [[x + 30, BASE], [x + 27, BASE - 44]]);
}

function logSeat(ctx: Context, x: number): void {
  box(ctx, WOOD, x, BASE - 13, 44, 13);
  box(ctx, WOOD_LIGHT, x, BASE - 13, 44, 3);
  ellipse(ctx, WOOD_DARK, x, BASE - 6.5, 3.4, 6.5);
  ellipse(ctx, WOOD_LIGHT, x, BASE - 6.5, 2.2, 4.8);
  // Tasse qui fume et paquet de guimauves
  box(ctx, CREAM, x + 16, BASE - 19, 6, 6);
  shape(ctx, '#e6a3d0', [[x + 28, BASE - 13], [x + 29, BASE - 22], [x + 38, BASE - 22], [x + 39, BASE - 13]]);
}

function cairn(ctx: Context, x: number): void {
  for (const [y, w, h] of [[4, 13, 5], [12, 10, 4.4], [19, 8, 4], [25.6, 5.4, 3.2], [31, 3.4, 2.4]] as const) {
    ellipse(ctx, ROCK, x, BASE - y, w, h);
    ellipse(ctx, ROCK_LIGHT, x - w * 0.15, BASE - y - h * 0.3, w * 0.7, h * 0.5);
  }
}

/** Balise de sentier blanche et rouge. */
function waymark(ctx: Context, x: number): void {
  box(ctx, WOOD, x - 3, BASE - 46, 6, 48);
  box(ctx, CREAM, x - 3, BASE - 40, 6, 5);
  box(ctx, '#d8504c', x - 3, BASE - 35, 6, 5);
}

const TRAIL_WIDTH = 1300;
const FIRES = [300, 955] as const;

function createTrail(scale: number): Layer {
  const painting = paint(TRAIL_WIDTH, BASE, scale, (ctx) => {
    const random = seeded(71);
    for (const fire of FIRES) {
      tent(ctx, fire - 96);
      logSeat(ctx, fire + 30);
      for (let i = 0; i < 7; i++) ellipse(ctx, i % 2 ? ROCK : ROCK_LIGHT, fire - 18 + i * 6, BASE - 1.6, 4, 3);
    }
    backpack(ctx, 392);
    signpost(ctx, 540, ['Randonnée', 'Refuge : encore 5 min'], { board: WOOD_LIGHT, shade: WOOD_DARK, ink: '#33262a' });
    cairn(ctx, 670);
    waymark(ctx, 742);
    backpack(ctx, 1048);
    cairn(ctx, 1130);
    waymark(ctx, 1200);
    for (let i = 0; i < 50; i++) tuft(ctx, random, i % 2 ? GRASS_DARK : GRASS, 10 + random() * (TRAIL_WIDTH - 20), BASE + 1, 5 + random() * 6);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of FIRES) if (isVisible(x)) drawCampfire(ctx, x, BASE, time);
    },
  };
}

/** Sentier d'herbe rase et de terre, sur la roche. */
function createGround(scale: number): Painting {
  const width = 1000;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(29);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, '#8a6a62', '#6a5464', '#4d4460'), 0, 0, width, GROUND_DEPTH);
    brush(ctx, random, 260, [fade('#a5806f', 0.35), fade('#54435a', 0.4)], 0, 8, width - 34, GROUND_DEPTH, 0.2);
    for (let i = 0; i < 46; i++) {
      const x = 14 + random() * (width - 40);
      const y = 22 + random() * 56;
      const size = 2 + random() * 6;
      shape(ctx, i % 2 ? '#8f869c' : '#776f8c', [[x, y + size * 0.5], [x + size * 0.4, y - size * 0.5], [x + size * 1.6, y - size * 0.4], [x + size * 2, y + size * 0.6]]);
    }
    shape(ctx, GRASS_DARK, [[0, 0], [width, 0], ...crust(random, width, 9, 10)]);
    shape(ctx, GRASS, [[0, 0], [width, 0], ...crust(random, width, 4, 6)]);
    box(ctx, GRASS_LIGHT, 0, -0.6, width, 2.6);
  });
}

function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const color = '#1f2c4a';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(38);
    const surface = (x: number) => height - 18 - Math.sin((x / width) * Math.PI * 4) * 9;
    for (const x of [180, 214, 640, 1050, 1090, 1360]) spruce(ctx, random, x, surface(x) + 8, 62 + random() * 18, color, '#2d3d60');
    for (let i = 0; i < 60; i++) {
      const x = 12 + random() * (width - 24);
      tuft(ctx, random, color, x, surface(x) + 3, 9 + random() * 12);
    }
    const ridge: Point[] = [];
    for (let x = 0; x <= width; x += 12) ridge.push([x, surface(x)]);
    shape(ctx, color, [[0, height], ...ridge, [width, height]]);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, des troncs couchés ; haute, une tour de guet. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      const posts = [4, width / 2 - 2.5, width - 9];
      posts.slice(1).forEach((x, i) => {
        for (let y = 10; y < height - 30; y += 50) {
          stroke(ctx, WOOD_DARK, 2, [[posts[i]! + 2.5, y], [x + 2.5, y + 44]]);
          stroke(ctx, WOOD_DARK, 2, [[x + 2.5, y], [posts[i]! + 2.5, y + 44]]);
        }
      });
      for (const x of posts) {
        box(ctx, WOOD_DARK, x, 4, 5, height);
        box(ctx, WOOD, x, 4, 2, height);
      }
      box(ctx, WOOD, 0, 0, width, 8);
      for (let x = 0; x < width; x += 14) box(ctx, WOOD_DARK, x, 1, 1, 7);
    } else {
      const rows = Math.max(1, Math.round(height / 17));
      const size = height / rows;
      for (let row = 0; row < rows; row++) {
        const y = row * size;
        box(ctx, row % 2 ? '#86594a' : WOOD, 4, y, width - 8, size);
        for (let i = 0; i < width / 9; i++) box(ctx, fade(WOOD_DARK, 0.5), 8 + random() * (width - 34), y + 3 + random() * (size - 5), 8 + random() * 14, 0.9);
        for (const x of [4, width - 4]) {
          ellipse(ctx, WOOD_DARK, x, y + size / 2, 4, size / 2);
          ellipse(ctx, WOOD_LIGHT, x, y + size / 2, 2.8, size / 2 - 1.6);
        }
      }
      for (let i = 0; i < width / 5; i++) ellipse(ctx, i % 2 ? GRASS : GRASS_LIGHT, 6 + random() * (width - 12), 1.6 + random() * 2, 5, 2.2);
    }
    box(ctx, height > 60 ? WOOD_LIGHT : GRASS_LIGHT, 0, -0.6, width, 2.6);
  });
}

/** Randonnée : le soir tombe sur les montagnes, les étoiles sortent, le feu crépite près de la tente. */
export function createHike(scale: number): Decor {
  const summit = createSummit(scale);
  const dimmedSummit = nightfall(summit, scale);
  let arrival: number | undefined;
  /** Chaque visite commence au coucher du soleil. */
  const night = (time: number) => darkness(time - (arrival ??= time));
  return {
    layers: [(size: number) => createRange(size, night), createFoothills, createVales, createLake, createPasture, createTrail].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [GRASS_LIGHT, '#c9a98f', '#a5806f'],
    snowy: false,
    grass: [GRASS_DARK, GRASS, GRASS_LIGHT],
    birds: { body: '#4a4560', wing: '#352f4a', beak: '#e08a4f' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#6b6fb5', '#c287b0', '#f5a48c', '#ffd3a1'], undefined, { color: '#ffd9cc', alpha: 0.2 }, 41),
    drawHeavens: (ctx, view, horizon) => drawHeavens(ctx, view, horizon, night(view.time)),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark(ctx, x, groundY, time) {
      ctx.drawImage(summit.image, x - 230, groundY - BASE, summit.width, summit.height);
      drawNight(ctx, dimmedSummit, x - 230, groundY - BASE, night(time));
    },
    drawVeil(ctx, { width, height, camera, time }, groundY) {
      const dark = night(time);
      if (dark === 0) return;
      const horizon = groundY - BASE;
      box(ctx, vertical(ctx, horizon + 60, groundY - 40, fade(NIGHT, 0), fade(NIGHT, 0.46 * dark), fade(NIGHT, 0.5 * dark)), 0, horizon + 60, width, groundY - 100 - horizon);
      box(ctx, fade(NIGHT, 0.5 * dark), 0, groundY - 40, width, height - groundY + 40);
      // Le feu et la tente éclairent les alentours
      for (const fire of FIRES) {
        for (let x = fire - (((camera % TRAIL_WIDTH) + TRAIL_WIDTH) % TRAIL_WIDTH); x < width + 160; x += TRAIL_WIDTH) {
          if (x < -160) continue;
          drawCampfire(ctx, x, groundY, time);
          halo(ctx, GLOW, x, groundY - 14, 135 + Math.sin(time * 8) * 5, 0.5 * dark);
          halo(ctx, GLOW, x - 100, groundY - 18, 62, 0.6 * dark);
        }
      }
    },
    drawWeather(ctx, { width, height, camera, time }) {
      // Lucioles
      const dark = night(time);
      const span = width + 40;
      for (let i = 0; i < 20; i++) {
        const drift = hash(i + 10) * span - camera * 0.95 + Math.sin(time * 0.6 + i) * 24;
        const x = (((drift % span) + span) % span) - 20;
        const y = height * (0.5 + hash(i + 50) * 0.24) + Math.sin(time * 0.9 + i * 2) * 12;
        const lit = dark * Math.max(0, Math.sin(time * 1.6 + i * 1.7));
        halo(ctx, '#d6f5a0', x, y, 9, 0.6 * lit);
        disc(ctx, fade('#f4ffd9', lit), x, y, 1.2);
      }
    },
  };
}
