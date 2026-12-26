import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, RED, RED_DARK, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { CALM } from '../motion';
import { hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { crust, drawCampfire, skyPainting, water } from './props';

const HAZE = '#c9b3b4';
const BASALT = '#3b3947';
const BASALT_LIGHT = '#5d5a6b';
const BASALT_DARK = '#262433';
const EMBER = '#ff9a6b';
const PALE = '#f1e4dc';
const SCALES = ['#7d4a58', '#4e6f74', '#7a7488', '#a86a55'] as const;

/** Dragon en vol, vu de profil et tourné vers la gauche. `beat` va de -1 (ailes basses) à 1. */
function flyingDragon(ctx: Context, x: number, y: number, size: number, color: string, beat: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const lift = beat * 20;
  const wing = (shift: number, reach: number): void => {
    const tip: Point = [14 + shift, -6 - lift * reach];
    shape(ctx, color, [[-6 + shift, -2], [-3 + shift, -4 - lift * 0.7 * reach], tip, [40 + shift, 2 - lift * 0.8 * reach], [26 + shift, 2 - lift * 0.3 * reach], [22 + shift, 4 - lift * 0.1], [12 + shift, 2], [8 + shift, 3]]);
  };
  ctx.globalAlpha *= 0.75;
  wing(4, 0.8);
  ctx.globalAlpha /= 0.75;
  shape(ctx, color, [[-34, -9], [-29, -12], [-24, -10], [-15, -4], [-4, -4], [10, -2], [26, 1], [46, -3], [27, 4], [8, 4], [-6, 4], [-16, 0], [-25, -6], [-31, -6]]);
  shape(ctx, color, [[-28, -11], [-22, -15], [-24, -9]]);
  shape(ctx, color, [[44, -3], [52, -8], [50, 0]]);
  wing(-2, 1);
  ctx.restore();
}

/** Trois dragons tournent autour de l'île, chacun à sa distance. */
function drawDragons(ctx: Context, { width, camera, time }: View, horizon: number): void {
  const pace = CALM ? 0 : time;
  for (let i = 0; i < 3; i++) {
    const span = width + 260;
    const near = [0.42, 0.62, 0.95][i]!;
    const drift = hash(i + 7) * span - pace * (10 + near * 16) - camera * 0.04 * near;
    const x = (((drift % span) + span) % span) - 130;
    const y = horizon * [0.44, 0.2, 0.32][i]! + Math.sin(pace * 0.5 + i * 2) * 8;
    flyingDragon(ctx, x, y, near, ['#8f8297', '#75677e', '#574c65'][i]!, CALM ? 0.6 : Math.sin(pace * (3.2 - near) + i));
  }
}

function createIsles(scale: number): Layer {
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(6);
    for (const [x, half, height] of [[150, 90, 70], [330, 50, 104], [560, 120, 58], [800, 60, 92], [950, 80, 50]] as const) {
      const points: Point[] = [[x - half, BASE]];
      for (let i = 1; i < 8; i++) points.push([x - half + (i / 8) * half * 2, BASE - 40 - height * Math.sin((i / 8) * Math.PI) ** 0.8 - random() * 12]);
      shape(ctx, '#9b8c9f', [...points, [x + half, BASE]]);
      shape(ctx, '#8c7d93', [[x, BASE], ...points.slice(5), [x + half, BASE]]);
    }
    water(ctx, random, width, BASE - 46, vertical(ctx, BASE - 46, BASE, '#a5a3ae', '#71818f'), '#e6d3cc', '#5b6c7c');
    mist(ctx, width, BASE - 100, BASE - 30, 0.7, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

/** Tour sculptée en dragon dressé : le corps fait le fût, la gueule regarde la mer. */
function dragonTower(ctx: Context, x: number, y: number, height: number, side: 1 | -1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * (height / 100), height / 100);
  shape(ctx, BASALT, [[-13, 2], [-10, -40], [-9, -74], [-14, -84], [-32, -80], [-33, -84], [-18, -96], [-8, -100], [4, -94], [10, -78], [10, -40], [15, 2]]);
  shape(ctx, BASALT_LIGHT, [[-13, 2], [-10, -40], [-9, -74], [-5, -72], [-5, -38], [-6, 2]]);
  shape(ctx, BASALT, [[-14, -83], [-28, -74], [-27, -71], [-9, -74]]);
  for (const [bx, by] of [[-4, -98], [3, -94], [8, -84]] as const) shape(ctx, BASALT_DARK, [[bx - 3, by + 3], [bx + 9, by - 9], [bx + 5, by + 5]]);
  for (const by of [-64, -48, -32, -16]) shape(ctx, BASALT_DARK, [[9, by - 6], [18, by - 5], [10, by + 5]]);
  disc(ctx, EMBER, -17, -88, 1.8);
  for (const by of [-56, -34, -14]) box(ctx, fade(EMBER, 0.85), 0, by, 2.6, 7);
  ctx.restore();
}

/** Le château au flanc du volcan. */
function createCastle(scale: number): Painting {
  return paint(600, 290, scale, (ctx) => {
    const random = seeded(17);
    // Volcan et sa fumée
    halo(ctx, EMBER, 330, 62, 76, 0.5);
    for (let i = 0; i < 16; i++) disc(ctx, fade('#8d7c8b', 0.3), 336 + i * 9 + random() * 14, 52 - Math.sqrt(i) * 9 - random() * 8, 11 + i * 1.1);
    shape(ctx, vertical(ctx, 60, 290, '#716678', '#8d7d8b'), [[60, 290], [150, 214], [226, 150], [282, 82], [306, 62], [330, 68], [352, 60], [380, 88], [436, 158], [510, 220], [580, 290]]);
    shape(ctx, '#645a6e', [[352, 60], [380, 88], [436, 158], [510, 220], [580, 290], [420, 290], [384, 200], [350, 120]]);
    stroke(ctx, EMBER, 3, [[326, 66], [322, 88], [334, 108], [326, 132]]);
    stroke(ctx, RED, 1.6, [[326, 132], [336, 150], [330, 166]]);
    // Promontoire noir
    shape(ctx, '#4b4657', [[90, 290], [120, 240], [150, 222], [186, 208], [380, 204], [420, 222], [456, 236], [486, 290]]);
    for (let i = 0; i < 26; i++) {
      const x = 126 + random() * 320;
      stroke(ctx, fade(i % 2 ? '#6d6678' : '#37333f', 0.6), 1.6, [[x, 226 + random() * 16], [x + 5, 262 + random() * 24]]);
    }
    // Remparts et corps de logis
    box(ctx, BASALT, 160, 182, 250, 34);
    box(ctx, BASALT_LIGHT, 160, 182, 250, 2);
    for (let x = 160; x < 408; x += 10) shape(ctx, BASALT, [[x, 183], [x + 3, 175], [x + 6, 183]]);
    box(ctx, BASALT_DARK, 250, 136, 72, 80);
    shape(ctx, BASALT, [[244, 138], [262, 112], [310, 112], [328, 138]]);
    for (let i = 0; i < 6; i++) box(ctx, fade(EMBER, 0.9), 257 + i * 10.6, 150, 3.4, 13);
    dragonTower(ctx, 200, 200, 104, 1);
    dragonTower(ctx, 372, 200, 96, -1);
    dragonTower(ctx, 286, 118, 78, 1);
    dragonTower(ctx, 158, 214, 66, 1);
    dragonTower(ctx, 412, 214, 62, -1);
    for (const x of [236, 336]) {
      shape(ctx, RED, [[x - 5, 184], [x + 5, 184], [x + 5, 208], [x, 203], [x - 5, 208]]);
      disc(ctx, BASALT_DARK, x, 192, 2);
    }
    mist(ctx, 600, 200, 290, 0.85, HAZE);
  });
}

function ship(ctx: Context, x: number, y: number, size: number, emblem: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, '#4a3a42', [[-26, -8], [-30, -14], [-20, -9], [20, -9], [31, -17], [24, 0], [-20, 0]]);
  stroke(ctx, '#4a3a42', 1.8, [[0, -8], [0, -52]]);
  shape(ctx, emblem ? RED_DARK : '#d8c8c4', [[-16, -46], [16, -46], [20, -30], [15, -14], [-15, -14], [-10, -30]]);
  shape(ctx, fade('#ffffff', 0.12), [[-16, -46], [-2, -46], [2, -30], [-1, -14], [-15, -14], [-10, -30]]);
  if (emblem) flyingDragon(ctx, 3, -29, 0.24, BASALT_DARK, 0.9);
  ctx.restore();
}

function createBay(scale: number): Layer {
  const width = 1180;
  return {
    ...paint(width, BASE, scale, (ctx) => {
      const random = seeded(24);
      water(ctx, random, width, BASE - 34, vertical(ctx, BASE - 34, BASE, '#78909a', '#4c6877'), '#dcd0cd', '#3c5464');
      ship(ctx, 190, BASE - 26, 0.8, true);
      ship(ctx, 270, BASE - 31, 0.5, false);
      ship(ctx, 610, BASE - 28, 0.7, false);
      ship(ctx, 880, BASE - 24, 0.95, true);
      ship(ctx, 990, BASE - 30, 0.55, true);
      mist(ctx, width, BASE - 50, BASE, 0.3, HAZE);
    }),
    depth: 0.16,
    chimneys: [],
  };
}

/** Falaises de basalte, en orgues, avec des grottes où l'on couve. */
function createCliffs(scale: number): Layer {
  const width = 1260;
  const caves = [330, 940] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(33);
    for (const [from, to, height] of [[60, 210, 62], [230, 440, 86], [620, 760, 54], [830, 1070, 96]] as const) {
      for (let x = from; x < to; x += 9) {
        const t = (x - from) / (to - from);
        const h = height * Math.sin(t * Math.PI) ** 0.45 * (0.8 + random() * 0.24) + 8;
        box(ctx, random() > 0.5 ? '#5f5869' : '#544e60', x, BASE - h, 10, h);
        box(ctx, '#7b7283', x, BASE - h, 10, 2);
        box(ctx, fade('#7b7283', 0.4), x, BASE - h, 2, h);
      }
    }
    for (const x of caves) {
      ellipse(ctx, '#211d2c', x, BASE - 14, 30, 30);
      for (const dx of [-14, 0, 13]) ellipse(ctx, '#8d5a62', x + dx, BASE - 5, 5, 7);
    }
    hill(ctx, '#6f7368', width, relief(width, BASE - 9, [[3, 3, 0], [7, 2, 1]]));
    for (let i = 0; i < 90; i++) tuft(ctx, random, i % 2 ? '#868a78' : '#5a5f58', 8 + random() * (width - 16), BASE - 4, 4 + random() * 5);
    mist(ctx, width, BASE - 60, BASE, 0.28, HAZE);
  });
  return {
    ...painting,
    depth: 0.36,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of caves) {
        if (!isVisible(x)) continue;
        halo(ctx, EMBER, x, BASE - 16, 26, 0.3 + Math.sin(time * 1.6) * 0.1);
        for (const dx of [-4, 5]) ellipse(ctx, fade('#ffd9b8', Math.sin(time * 0.8 + x) > -0.9 ? 0.95 : 0), x + dx, BASE - 24, 2.4, 1.1);
      }
    },
  };
}

const SLEEPER = 460;

/** Un dragon endormi en rond, gros comme une grange. */
function drawSleeper(ctx: Context, x: number, time: number): void {
  const breath = CALM ? 0 : Math.sin(time * 1.1) * 1.8;
  const [skin, light, dark] = ['#4e6f74', '#6f9292', '#38535b'];
  const y = BASE - 2;
  shape(ctx, dark, [[x + 40, y], [x + 88, y - 7], [x + 118, y - 2], [x + 132, y - 11], [x + 128, y + 1], [x + 84, y + 2]]);
  ellipse(ctx, skin, x + 14, y - 21, 58, 25 + breath);
  ellipse(ctx, light, x + 6, y - 28 - breath, 38, 11);
  shape(ctx, dark, [[x - 8, y - 40 - breath], [x + 20, y - 62 - breath], [x + 70, y - 24], [x + 78, y - 4], [x + 50, y - 12], [x + 36, y - 3], [x + 20, y - 14], [x + 2, y - 8]]);
  for (const [tx, ty] of [[50, -12], [36, -3], [20, -14]] as const) stroke(ctx, light, 1.4, [[x + 20, y - 62 - breath], [x + tx, y + ty]]);
  shape(ctx, skin, [[x - 34, y - 32], [x - 58, y - 22], [x - 66, y - 12], [x - 96, y - 7], [x - 98, y], [x - 60, y + 1], [x - 28, y - 2]]);
  shape(ctx, light, [[x - 66, y - 13], [x - 94, y - 8], [x - 92, y - 5], [x - 64, y - 7]]);
  shape(ctx, dark, [[x - 68, y - 12], [x - 48, y - 25], [x - 57, y - 10]]);
  shape(ctx, dark, [[x - 62, y - 8], [x - 40, y - 15], [x - 52, y - 5]]);
  stroke(ctx, BASALT_DARK, 1.4, [[x - 75, y - 8], [x - 69, y - 7]]);
  for (let i = 0; i < 7; i++) shape(ctx, dark, [[x - 44 + i * 9, y - 32 - Math.sin(((i + 1) / 8) * Math.PI) * 14 - breath], [x - 38 + i * 9, y - 44 - Math.sin(((i + 1) / 8) * Math.PI) * 14 - breath], [x - 35 + i * 9, y - 32 - Math.sin(((i + 1) / 8) * Math.PI) * 14 - breath]]);
  for (let i = 0; i < 3; i++) {
    const t = CALM ? 0.4 : (time * 0.24 + i / 3) % 1;
    disc(ctx, fade('#efe2de', 0.4 * (1 - t)), x - 100 - t * 14, y - 7 - t * 34, 2.5 + t * 6);
  }
}

function brazier(ctx: Context, x: number): void {
  for (const side of [-1, 1]) stroke(ctx, BASALT_DARK, 2.2, [[x + side * 7, BASE], [x + side * 3, BASE - 24]]);
  shape(ctx, BASALT_DARK, [[x - 11, BASE - 34], [x + 11, BASE - 34], [x + 6, BASE - 23], [x - 6, BASE - 23]]);
}

/** Chaussée de pierre noire, avec le grand dormeur. */
function createCauseway(scale: number): Layer {
  const width = 1340;
  const flames = [240, 640, 820, 1220] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(48);
    hill(ctx, '#5d6459', width, relief(width, BASE - 7, [[4, 2.4, 1]]));
    brush(ctx, random, 90, [fade('#828973', 0.5), fade('#454c49', 0.5)], 0, BASE - 9, width - 34, 9, 0);
    for (const [from, to] of [[690, 790], [870, 1180]] as const) {
      box(ctx, BASALT, from, BASE - 38, to - from, 40);
      box(ctx, BASALT_LIGHT, from, BASE - 38, to - from, 2.4);
      for (let row = 0; row < 4; row++) for (let x = from + (row % 2) * 9; x < to - 16; x += 18) box(ctx, fade(random() > 0.5 ? BASALT_LIGHT : BASALT_DARK, 0.35), x + 1, BASE - 34 + row * 9, 16, 7.4);
      for (let x = from + 4; x < to - 8; x += 16) shape(ctx, BASALT, [[x, BASE - 37], [x + 4, BASE - 48], [x + 9, BASE - 37]]);
    }
    dragonTower(ctx, 890, BASE, 104, 1);
    dragonTower(ctx, 1162, BASE, 104, -1);
    for (const x of flames) brazier(ctx, x);
  });
  return {
    ...painting,
    depth: 0.58,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(SLEEPER - 120) || isVisible(SLEEPER + 120)) drawSleeper(ctx, SLEEPER, time);
      for (const x of flames) {
        if (!isVisible(x)) continue;
        ctx.save();
        ctx.translate(x, BASE - 32);
        ctx.scale(0.62, 0.62);
        drawCampfire(ctx, 0, 0, time);
        ctx.restore();
      }
      for (const x of [930, 1026, 1122]) if (isVisible(x)) banner(ctx, x, BASE - 34, 92, time);
    },
  };
}

/** Bannière étroite au dragon, sur sa hampe. */
function banner(ctx: Context, x: number, y: number, height: number, time: number): void {
  const top = y - height;
  stroke(ctx, BASALT_DARK, 2.4, [[x, y], [x, top - 4]]);
  shape(ctx, PALE, [[x - 2, top - 4], [x, top - 11], [x + 2, top - 4]]);
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const sway = CALM ? 0 : Math.sin(time * 2.4 - t * 4 + x) * 4 * t;
    left.push([x + 1 + sway, top + t * height * 0.62]);
    right.push([x + 25 + sway, top + t * height * 0.62 + (i === 6 ? 7 : 0)]);
  }
  shape(ctx, RED, [...left, [x + 13 + left[6]![0] - x - 1, left[6]![1] - 7], ...right.reverse()]);
  flyingDragon(ctx, x + 12 + (left[2]![0] - x - 1), top + height * 0.26, 0.24, BASALT_DARK, 0.9);
}

/** Œuf à écailles, dans son nid de braises. */
function dragonEgg(ctx: Context, x: number, y: number, size: number, color: string): void {
  ellipse(ctx, color, x, y - size, size * 0.72, size);
  for (let row = 0; row < 4; row++) {
    const reach = [0.4, 0.6, 0.62, 0.45][row]!;
    for (let i = -1; i <= 1; i++) {
      const cx = x + i * reach * size * 0.72;
      const cy = y - size * (1.6 - row * 0.4);
      stroke(ctx, fade('#fff1e4', 0.42), size * 0.09, [[cx - size * 0.16, cy - size * 0.1], [cx, cy + size * 0.1], [cx + size * 0.16, cy - size * 0.1]]);
    }
  }
  ellipse(ctx, fade('#ffffff', 0.35), x - size * 0.26, y - size * 1.4, size * 0.13, size * 0.24);
}

function createPath(scale: number): Layer {
  const width = 1420;
  const nests = [330, 760, 1230] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(59);
    signpost(ctx, 150, ['Peyredragon'], { board: '#8b7d85', shade: BASALT, ink: BASALT_DARK });
    nests.forEach((x, n) => {
      for (let i = 0; i < 3; i++) dragonEgg(ctx, x - 13 + i * 13, BASE - 3, 10 + (i % 2) * 3, SCALES[(n + i) % SCALES.length]!);
      for (let i = 0; i < 13; i++) ellipse(ctx, i % 3 ? BASALT : BASALT_LIGHT, x - 28 + i * 4.7, BASE - 1 - random() * 2, 4.5, 3.4);
    });
    // Table de pierre où l'on prépare la guerre
    shape(ctx, BASALT_LIGHT, [[520, BASE - 26], [628, BASE - 26], [636, BASE - 20], [514, BASE - 20]]);
    for (const x of [532, 610]) box(ctx, BASALT, x, BASE - 20, 9, 22);
    for (const [x, color] of [[536, RED], [552, PALE], [574, RED], [592, PALE], [612, RED]] as const) {
      shape(ctx, color, [[x - 3, BASE - 26], [x - 1.4, BASE - 33], [x + 1.4, BASE - 33], [x + 3, BASE - 26]]);
      disc(ctx, color, x, BASE - 34, 2);
    }
    // Épées plantées
    for (const [x, lean] of [[930, -3], [952, 1], [975, 4]] as const) {
      stroke(ctx, '#c9c6d2', 2.6, [[x, BASE], [x + lean, BASE - 26]]);
      stroke(ctx, BASALT_DARK, 2.4, [[x + lean - 5, BASE - 26], [x + lean + 5, BASE - 26]]);
      stroke(ctx, RED_DARK, 2.6, [[x + lean, BASE - 27], [x + lean * 1.3, BASE - 34]]);
    }
    for (let i = 0; i < 70; i++) tuft(ctx, random, i % 2 ? '#737a68' : '#4f5752', 10 + random() * (width - 20), BASE + 1, 4 + random() * 6);
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of nests) if (isVisible(x)) halo(ctx, EMBER, x, BASE - 6, 34, 0.32 + (CALM ? 0 : Math.sin(time * 2 + x) * 0.12));
      for (const x of [440, 690, 1090, 1340]) if (isVisible(x)) banner(ctx, x, BASE, 84, time);
    },
  };
}

/** Roche volcanique, veinée de braise. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(67);
    box(ctx, vertical(ctx, 0, depth, '#4f4a59', '#35313f', '#211e2b'), 0, 0, width, depth);
    for (let x = 0; x < width; x += 24) {
      const h = 18 + random() * 40;
      box(ctx, fade(random() > 0.5 ? BASALT_LIGHT : '#1d1a26', 0.28), x + 1, 12, 22, h);
    }
    for (let i = 0; i < 7; i++) {
      const x = 50 + i * 130;
      const crack: Point[] = [[x, 24 + random() * 8]];
      for (let k = 1; k < 5; k++) crack.push([x + k * 9 + random() * 8 - 4, 24 + k * 13 + random() * 6]);
      halo(ctx, EMBER, x + 18, 50, 30, 0.35);
      stroke(ctx, RED, 2.6, crack);
      stroke(ctx, '#ffb58c', 0.9, crack);
    }
    // Crâne d'un très vieux dragon
    for (const x of [205, 725]) {
      shape(ctx, '#b9adb0', [[x, 60], [x + 34, 44], [x + 52, 42], [x + 70, 34], [x + 60, 48], [x + 74, 50], [x + 58, 58], [x + 40, 60], [x + 4, 66]]);
      disc(ctx, '#2a2633', x + 44, 50, 3.6);
      for (let i = 0; i < 5; i++) shape(ctx, '#d8cdcb', [[x + 6 + i * 6, 62], [x + 11 + i * 6, 61], [x + 8 + i * 6, 70]]);
    }
    shape(ctx, '#5a6256', [[0, 0], [width, 0], ...crust(random, width, 6, 7)]);
    shape(ctx, '#7d8570', [[0, 0], [width, 0], ...crust(random, width, 2.2, 4)]);
    for (let i = 0; i < 150; i++) tuft(ctx, random, i % 2 ? '#8f9780' : '#69725f', 4 + random() * (width - 8), 1.5, 2 + random() * 4);
  });
}

function createForeground(scale: number): Layer {
  const width = 1440;
  const height = 96;
  const shade = '#17141f';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(74);
    const points: Point[] = [[0, height], [0, height - 16]];
    for (let x = 18; x < width - 10; x += 18) points.push([x, height - 14 - random() ** 2 * 18]);
    shape(ctx, shade, [...points, [width, height - 16], [width, height]]);
    for (const x of [230, 700, 1180]) {
      for (let i = 0; i < 6; i++) shape(ctx, shade, [[x + i * 13 - 6, height - 10], [x + i * 15 - 12, height - 34 - Math.sin((i / 5) * Math.PI) * 26], [x + i * 13 + 7, height - 10]]);
    }
    for (let i = 0; i < 70; i++) tuft(ctx, random, shade, 8 + random() * (width - 16), height - 12, 10 + random() * 14);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un muret de basalte ; haute, un pont aux piles sculptées. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    const tall = height > 60;
    if (tall) {
      for (const [x, side] of [[14, 1], [width - 14, -1]] as const) {
        box(ctx, BASALT, x - 8, 8, 16, height);
        box(ctx, BASALT_LIGHT, x - 8 * side - (side > 0 ? 0 : 3), 8, 3, height);
        for (let y = 24; y < height - 8; y += 16) shape(ctx, BASALT_DARK, [[x + side * 7, y - 5], [x + side * 15, y - 4], [x + side * 7, y + 5]]);
      }
      ctx.fillStyle = BASALT;
      ctx.beginPath();
      ctx.moveTo(20, 8);
      ctx.lineTo(width - 20, 8);
      ctx.lineTo(width - 20, 36);
      ctx.quadraticCurveTo(width / 2, 2, 20, 36);
      ctx.fill();
    } else {
      box(ctx, BASALT, 4, 6, width - 8, height);
      for (let row = 0; row < 3; row++) for (let x = 6 + (row % 2) * 9; x < width - 22; x += 18) box(ctx, fade(random() > 0.5 ? BASALT_LIGHT : BASALT_DARK, 0.45), x, 12 + row * 11, 16, 9);
    }
    box(ctx, BASALT_LIGHT, 0, 0, width, 8);
    box(ctx, '#8b8797', 0, -0.6, width, 2.6);
    for (let x = 12; x < width - 8; x += 22) shape(ctx, RED, [[x - 5, 8], [x + 5, 8], [x, 15]]);
  });
}

/** Peyredragon : une île volcanique, son château sculpté et ses dragons en liberté. */
export function createDragonstone(scale: number): Decor {
  const castle = createCastle(scale);
  return {
    layers: [createIsles, createBay, createCliffs, createCauseway, createPath].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#7d8570', '#8b8797', '#5a6256'],
    snowy: false,
    grass: ['#69725f', '#8f9780'],
    birds: { body: '#4f4a59', wing: '#34303f', beak: '#c98a70' },
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#4f5a72', '#86808f', '#c79b95', '#edc3a8'], { color: '#ffe3cc', radius: 14, x: 0.2, y: 0.5 }, { color: '#b9a3aa', alpha: 0.34 }, 41),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY) => ctx.drawImage(castle.image, x - 300, groundY - 302, castle.width, castle.height),
    drawHeavens: drawDragons,
    drawWeather(ctx, { width, height, camera, time }) {
      // Cendres et braises portées par le vent
      const pace = CALM ? 0 : time;
      for (let i = 0; i < 34; i++) {
        const near = 0.4 + hash(i) * 0.9;
        const x = (((hash(i + 300) * width - pace * 16 * near - camera * near * 0.5) % width) + width) % width;
        const ember = i % 4 === 0;
        const rise = ember ? -1 : 1;
        const y = (((hash(i + 100) * height + rise * pace * 11 * near) % height) + height) % height;
        disc(ctx, ember ? fade(EMBER, 0.6 + Math.sin(time * 4 + i) * 0.3) : fade('#e8dcd9', 0.42), x + Math.sin(pace + i) * 6, y, (ember ? 1.3 : 1.6) * near);
      }
    },
  };
}
