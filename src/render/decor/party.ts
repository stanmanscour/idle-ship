import { bubble, drawBubble } from '../bubbles';
import { box, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { createGuests, GUEST_COUNT, type Pose } from './guests';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { GLOW } from './props';

const HAZE = '#6a3a78';
const INK = '#1d1428';
const WHITE = '#fff6ee';
const WALL = '#5d3170';
const WALL_LIGHT = '#7b4488';
const WALL_DARK = '#40204f';
const WOOD = '#9a5f4a';
const WOOD_LIGHT = '#c58463';
const WOOD_DARK = '#5e3440';
const LEAF = '#3f9f7f';
const LEAF_DARK = '#28695f';
const NIGHT = '#130a24';
const RAINBOW = ['#f0383c', '#ff8f45', '#f7d65a', '#3fae68', '#3f7fe0', '#8f4fc4'] as const;
const TRANS = ['#6fc8f0', '#f5a9c0', '#ffffff', '#f5a9c0', '#6fc8f0'] as const;
const LESBIAN = ['#d64a2f', '#ff9a5c', '#ffffff', '#d870a8', '#a33070'] as const;
const BI = ['#d62f7a', '#d62f7a', '#9a5fa8', '#3f55c0', '#3f55c0'] as const;
const LIGHTS = ['#ff5fa8', '#6fc8f0', '#a57bff', '#ff9a5c', '#5fe0b0'] as const;
/** Battements par seconde de la musique. */
const BEAT = 2;

const beat = (time: number, offset = 0) => Math.abs(Math.sin((time * BEAT + offset) * Math.PI));

function pride(ctx: Context, x: number, y: number, width: number, height: number, stripes: readonly string[]): void {
  stripes.forEach((color, i) => box(ctx, color, x, y + (height / stripes.length) * i, width, height / stripes.length + 0.3));
  for (const dx of [0, width]) disc(ctx, WHITE, x + dx, y + 1, 1.6);
}

function pottedPlant(ctx: Context, x: number, y: number, size: number): void {
  for (let i = 0; i < 9; i++) {
    const angle = Math.PI * (1.12 + i * 0.095);
    const reach = size * (0.7 + (i % 3) * 0.2);
    const tip: Point = [x + Math.cos(angle) * reach, y - size * 0.34 + Math.sin(angle) * reach];
    stroke(ctx, LEAF_DARK, 1.4, [[x, y - size * 0.3], tip]);
    ellipse(ctx, i % 2 ? LEAF : LEAF_DARK, tip[0], tip[1], size * 0.2, size * 0.1, angle);
  }
  shape(ctx, '#e98a6b', [[x - size * 0.24, y - size * 0.34], [x + size * 0.24, y - size * 0.34], [x + size * 0.17, y], [x - size * 0.17, y]]);
}

/** Pénombre violette du salon, plafond mouluré. */
function createRoom(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, WALL_DARK, WALL, '#a4567f'), 0, 0, width, height);
    box(ctx, '#351a45', 0, 0, width, horizon * 0.06);
    box(ctx, WALL_LIGHT, 0, horizon * 0.06, width, 3);
    box(ctx, fade(WALL_LIGHT, 0.5), 0, horizon * 0.06 + 7, width, 1.4);
  });
}

function cityWindow(ctx: Context, random: () => number, x: number): void {
  box(ctx, WHITE, x - 4, 58, 108, 168);
  box(ctx, vertical(ctx, 62, 222, '#141a45', '#3d3578', '#a85a80'), x, 62, 100, 160);
  for (let i = 0; i < 12; i++) disc(ctx, fade('#ffffff', 0.8), x + 5 + random() * 90, 66 + random() * 50, 0.7);
  for (let i = 0; i < 5; i++) {
    const h = 34 + random() * 34;
    box(ctx, i % 2 ? '#2a2458' : '#332a66', x + i * 20, 222 - h, 20, h);
    for (let n = 0; n < 7; n++) if (random() > 0.45) box(ctx, '#ffc79a', x + 3 + i * 20 + (n % 2) * 9, 228 - h + Math.floor(n / 2) * 9, 4, 5);
  }
  for (const dx of [32, 65]) box(ctx, WHITE, x + dx, 62, 3, 160);
  box(ctx, WHITE, x, 116, 100, 3);
  for (const side of [-1, 1]) shape(ctx, '#c44f78', [[x + 50 + side * 50, 52], [x + 50 + side * 66, 52], [x + 50 + side * 68, 236], [x + 50 + side * 56, 236], [x + 50 + side * 44, 130]]);
  box(ctx, WOOD_LIGHT, x - 22, 49, 144, 4);
}

/** Mur du fond : fenêtres sur la ville, drapeaux et cadres. */
function createWall(scale: number): Layer {
  const width = 1120;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(18);
    for (let x = 0; x < width; x += 140) {
      ctx.strokeStyle = fade(WALL_LIGHT, 0.7);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x + 8, 44, 124, 196);
    }
    for (const x of [170, 730]) cityWindow(ctx, random, x);
    pride(ctx, 326, 64, 86, 54, RAINBOW);
    pride(ctx, 452, 74, 72, 44, TRANS);
    pride(ctx, 890, 66, 78, 48, LESBIAN);
    pride(ctx, 1010, 78, 68, 42, BI);
    for (const [x, y, w, h, color] of [[60, 76, 44, 58, '#e98a6b'], [340, 140, 34, 42, '#6fc8f0'], [390, 146, 44, 34, '#f5a9c0'], [600, 72, 50, 64, '#a57bff'], [660, 92, 30, 38, '#5fe0b0']] as const) {
      box(ctx, INK, x - 2.4, y - 2.4, w + 4.8, h + 4.8);
      box(ctx, WHITE, x, y, w, h);
      box(ctx, color, x + 4, y + 4, w - 8, h - 8);
      disc(ctx, fade(WHITE, 0.8), x + w / 2, y + h * 0.42, w * 0.16);
      shape(ctx, fade(WHITE, 0.8), [[x + w * 0.22, y + h - 4], [x + w * 0.5, y + h * 0.56], [x + w * 0.78, y + h - 4]]);
    }
    box(ctx, WALL_DARK, 0, BASE - 26, width, 26);
    mist(ctx, width, 100, BASE, 0.4, HAZE);
  });
  return { ...painting, depth: 0.06, chimneys: [] };
}

/** Danseurs : une pose par temps, avec un petit rebond. */
function dance(time: number, index: number): { pose: Pose; hop: number; tilt: number } {
  const count = Math.floor(time * BEAT + hash(index) * 2);
  return { pose: hash(index + 11) < 0.25 ? 'chat' : count % 2 ? 'left' : 'right', hop: beat(time, hash(index) * 0.3) * 5, tilt: Math.sin(time * BEAT * Math.PI + index) * 0.07 };
}

/** Coin cuisine, platines et bibliothèque, avec la foule qui danse devant. */
function createDanceFloor(scale: number): Layer {
  const width = 1240;
  const guests = createGuests(scale, HAZE, 0.3);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(31);
    box(ctx, '#7d4a58', 0, BASE - 26, width, 26);
    // Bibliothèque, disques et plantes
    for (const x of [40, 860]) {
      box(ctx, WOOD_DARK, x, BASE - 150, 130, 126);
      for (let shelf = 0; shelf < 4; shelf++) {
        const floor = BASE - 122 + shelf * 31;
        box(ctx, WOOD, x + 3, floor, 124, 3);
        for (let dx = 6; dx < 112; dx += 4 + random() * 3) box(ctx, [...LIGHTS, WHITE][Math.floor(random() * 6)]!, x + dx, floor - 13 - random() * 9, 3.4, 22);
      }
      box(ctx, WOOD, x - 3, BASE - 153, 136, 5);
      pottedPlant(ctx, x + 32, BASE - 153, 30);
      pottedPlant(ctx, x + 100, BASE - 153, 24);
    }
    // Bar improvisé dans la cuisine
    box(ctx, WOOD_LIGHT, 322, BASE - 68, 206, 6);
    box(ctx, '#4b2a5c', 328, BASE - 62, 194, 40);
    for (let i = 0; i < 15; i++) {
      const x = 334 + i * 12.6;
      const h = 14 + random() * 14;
      box(ctx, ['#3fae68', '#c44f78', '#6fc8f0', '#ff9a5c'][i % 4]!, x, BASE - 68 - h, 6, h);
      box(ctx, WHITE, x + 1.6, BASE - 73 - h, 2.8, 6);
    }
    // Platines
    box(ctx, INK, 640, BASE - 66, 120, 42);
    for (const x of [668, 732]) {
      ellipse(ctx, '#4a3a5e', x, BASE - 68, 22, 5);
      ellipse(ctx, '#ff5fa8', x, BASE - 68, 6, 1.6);
    }
    for (const x of [600, 772]) {
      box(ctx, '#2a1d38', x, BASE - 112, 32, 88);
      for (const [dy, r] of [[-92, 9], [-58, 13]] as const) {
        disc(ctx, '#4a3a5e', x + 16, BASE + dy, r);
        disc(ctx, INK, x + 16, BASE + dy, r * 0.45);
      }
    }
    // Montagne de manteaux
    for (let i = 0; i < 22; i++) ellipse(ctx, ['#3f6fb0', '#c44f78', '#2f2640', '#35b39a', '#e98a6b'][i % 5]!, 1086 + (i % 7) * 14 + random() * 10, BASE - 26 - Math.floor(i / 7) * 13, 20, 9, (random() - 0.5) * 0.8);
    mist(ctx, width, BASE - 120, BASE, 0.35, HAZE);
  });
  const crowd = Array.from({ length: 36 }, (_, i) => 16 + i * 34.4);
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(700)) guests(ctx, 4, 700, BASE - 34, 0.9, Math.floor(time * BEAT) % 4 === 3 ? 'right' : 'chat');
      crowd.forEach((x, i) => {
        if (!isVisible(x)) return;
        const { pose, hop, tilt } = dance(time, i);
        guests(ctx, Math.floor(hash(i + 5) * GUEST_COUNT), x, BASE - 14 - hop + (i % 2) * 6, 0.86, pose, tilt);
      });
    },
  };
}

const LOUNGE = { width: 1300, depth: 0.6, lamps: [540, 1160] } as const;
const FRONT = { width: 1360, depth: 1, candles: [250, 1060] } as const;

/** Canapé, tapis et lampes : ceux qui refont le monde. */
function createLounge(scale: number): Layer {
  const width = LOUNGE.width;
  const guests = createGuests(scale, HAZE, 0.12);
  const sofas = [150, 830] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    box(ctx, '#8d5662', 0, BASE - 12, width, 12);
    for (const x of LOUNGE.lamps) {
      stroke(ctx, INK, 2.4, [[x, BASE - 4], [x, BASE - 96]]);
      ellipse(ctx, INK, x, BASE - 4, 13, 3);
      halo(ctx, GLOW, x, BASE - 98, 74, 0.6);
      shape(ctx, '#ffd9b8', [[x - 18, BASE - 90], [x - 11, BASE - 114], [x + 11, BASE - 114], [x + 18, BASE - 90]]);
    }
    pottedPlant(ctx, 470, BASE - 4, 66);
    pottedPlant(ctx, 1240, BASE - 4, 58);
  });
  const front = paint(190, 50, scale, (ctx) => {
    ctx.fillStyle = '#c44f78';
    ctx.beginPath();
    ctx.roundRect(8, 14, 174, 28, 7);
    ctx.fill();
    for (const x of [0, 164]) {
      ctx.fillStyle = '#a33c66';
      ctx.beginPath();
      ctx.roundRect(x, 6, 26, 38, 9);
      ctx.fill();
    }
    box(ctx, '#d9688d', 28, 15, 134, 5);
    for (const x of [16, 168]) box(ctx, INK, x, 43, 6, 6);
  });
  const back = paint(190, 60, scale, (ctx) => {
    ctx.fillStyle = '#a33c66';
    ctx.beginPath();
    ctx.roundRect(10, 2, 170, 56, 12);
    ctx.fill();
  });
  return {
    ...painting,
    depth: LOUNGE.depth,
    chimneys: [],
    animate(ctx, time, isVisible) {
      sofas.forEach((left, s) => {
        if (![0, 60, 120, 190].some((dx) => isVisible(left + dx))) return;
        ctx.drawImage(back.image, left, BASE - 66, back.width, back.height);
        for (let i = 0; i < 4; i++) {
          const nod = Math.sin(time * 2.2 + i * 1.7 + s) * 1.2;
          guests(ctx, i * 2 + s, left + 38 + i * 38, BASE - 4 + nod, 1, Math.sin(time * 0.6 + i * 2) > 0.8 ? 'right' : 'chat', (i % 2 ? -1 : 1) * 0.07);
        }
        ctx.drawImage(front.image, left, BASE - 48, front.width, front.height);
      });
      for (const [i, x] of [640, 690, 740, 1070].entries()) {
        if (!isVisible(x)) continue;
        const { pose, hop, tilt } = dance(time, i + 70);
        guests(ctx, i * 2 + 1, x, BASE - 4 - hop, 1, pose, tilt);
      }
    },
  };
}

const WHISPERER = 420;
const WHISPER_REACH = 460;

/** Devant : table basse, chat de la maison, et les deux qui commentent. */
function createFront(scale: number): Layer {
  const width = FRONT.width;
  const guests = createGuests(scale, HAZE, 0);
  const whisper = bubble(["elle n'a pas", "l'air queer"]);
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const x of [150, 960]) {
      box(ctx, WOOD_LIGHT, x, BASE - 22, 104, 5);
      for (const dx of [8, 90]) stroke(ctx, WOOD_DARK, 3, [[x + dx, BASE - 17], [x + dx + (dx < 50 ? -4 : 4), BASE]]);
      for (let i = 0; i < 5; i++) shape(ctx, LIGHTS[i]!, [[x + 10 + i * 17, BASE - 32], [x + 18 + i * 17, BASE - 32], [x + 16.4 + i * 17, BASE - 22], [x + 11.6 + i * 17, BASE - 22]]);
      ellipse(ctx, WHITE, x + 96, BASE - 23, 7, 2);
      for (let i = 0; i < 5; i++) disc(ctx, '#e9a25f', x + 91 + i * 2.4, BASE - 25 - (i % 2) * 2, 1.7);
    }
    for (const x of FRONT.candles) {
      box(ctx, WHITE, x - 9, BASE - 31, 4, 9);
      shape(ctx, GLOW, [[x - 9, BASE - 32], [x - 7, BASE - 38], [x - 5, BASE - 32]]);
    }
    // Paillasson et chaussures en tas
    box(ctx, '#7a5fe0', 590, BASE - 3, 90, 4);
    for (let i = 0; i < 8; i++) {
      const x = 596 + i * 10;
      shape(ctx, i % 2 ? INK : '#e8503f', [[x, BASE - 3], [x, BASE - 14 - (i % 3) * 4], [x + 5, BASE - 14 - (i % 3) * 4], [x + 6, BASE - 8], [x + 12, BASE - 6], [x + 12, BASE - 3]]);
    }
    // Chat, imperturbable
    ellipse(ctx, INK, 1200, BASE - 7, 15, 7);
    disc(ctx, INK, 1213, BASE - 14, 6);
    for (const dx of [-3, 3]) shape(ctx, INK, [[1213 + dx - 2.4, BASE - 18], [1213 + dx, BASE - 25], [1213 + dx + 2.4, BASE - 18]]);
    for (const dx of [-2, 2.4]) disc(ctx, '#5fe0b0', 1213 + dx, BASE - 14.6, 1);
  });
  let since = 0;
  let lastHeard = -1;
  return {
    ...painting,
    depth: FRONT.depth,
    chimneys: [],
    animate(ctx, time, isVisible, heroX) {
      for (const [i, x] of [40, 90, 780, 830, 1290].entries()) {
        if (!isVisible(x)) continue;
        const { pose, hop, tilt } = dance(time, i + 30);
        guests(ctx, i * 2, x, BASE - 1 - hop, 1.04, pose, tilt);
      }
      const near = WHISPERER - heroX < WHISPER_REACH && heroX - WHISPERER < 120;
      if (!isVisible(WHISPERER)) return;
      guests(ctx, 5, WHISPERER, BASE - 1, 1.04, near ? 'whisper' : 'chat', near ? 0.09 : 0.02);
      guests(ctx, 3, WHISPERER + 22, BASE - 1, 1.04, 'chat', near ? -0.08 : 0);
      if (!near) return;
      // Un nouveau passage : la bulle se rouvre
      if (time - lastHeard > 0.5) since = time;
      lastHeard = time;
      drawBubble(ctx, whisper, WHISPERER + 4, BASE - 57, 0.72, time - since);
    },
  };
}

/** Parquet, plancher, et le voisin du dessous avec son balai. */
function createGround(scale: number): Painting {
  const width = 900;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    box(ctx, vertical(ctx, 12, GROUND_DEPTH, '#33284f', '#4a3a6b'), 0, 0, width, GROUND_DEPTH);
    for (let x = 0; x < width; x += 30) box(ctx, fade('#5d4a82', 0.5), x, 14, 12, GROUND_DEPTH);
    for (const x of [230, 680]) {
      // Lampe de chevet, lit, bonnet de nuit et balai
      halo(ctx, GLOW, x - 60, 56, 40, 0.7);
      shape(ctx, '#ffd9b8', [[x - 70, 60], [x - 65, 48], [x - 55, 48], [x - 50, 60]]);
      box(ctx, WOOD_DARK, x - 61, 60, 2, 24);
      box(ctx, WOOD, x - 36, 58, 130, 26);
      box(ctx, WHITE, x - 30, 52, 30, 12);
      box(ctx, '#7a9fd0', x + 2, 56, 92, 28);
      shape(ctx, '#d8cfe6', [[x - 10, 58], [x - 8, 42], [x + 10, 42], [x + 14, 58]]);
      stroke(ctx, WOOD_LIGHT, 2, [[x + 14, 62], [x + 34, 20]]);
      shape(ctx, '#e0a868', [[x + 28, 13], [x + 42, 18], [x + 36, 25], [x + 29, 22]]);
      stroke(ctx, '#d8cfe6', 4, [[x + 8, 46], [x + 24, 42]]);
      disc(ctx, '#edc4a4', x + 25, 41, 2.6);
      disc(ctx, '#edc4a4', x, 35, 6);
      shape(ctx, '#c44f78', [[x - 6.4, 32], [x - 2, 26], [x - 15, 27], [x - 4, 23], [x + 6.4, 32]]);
      disc(ctx, WHITE, x - 15.4, 27.4, 2);
      for (const dx of [-0.6, 3.4]) disc(ctx, INK, x + dx, 35, 0.8);
      stroke(ctx, INK, 0.9, [[x - 0.6, 39], [x + 2, 38], [x + 4, 39]]);
      for (const [dx, dy] of [[46, 22], [50, 30], [22, 16]] as const) stroke(ctx, WHITE, 1.2, [[x + dx, dy], [x + dx + (dx > 40 ? 5 : -5), dy + 1]]);
    }
    box(ctx, '#6b3f4a', 0, 0, width, 13);
    for (let x = 0; x < width; x += 36) {
      box(ctx, (x / 36) % 2 ? WOOD : '#a96a52', x, 0, 36, 8);
      box(ctx, WOOD_DARK, x, 0, 1, 8);
    }
    box(ctx, '#e0a487', 0, -0.6, width, 2);
    box(ctx, INK, 0, 12, width, 1.4);
  });
}

function createForeground(scale: number): Layer {
  const width = 1400;
  const height = 70;
  const color = '#170f22';
  const painting = paint(width, height, scale, (ctx) => {
    for (const start of [120, 640, 1120]) {
      box(ctx, color, start - 30, height - 14, 190, 14);
      for (let i = 0; i < 8; i++) {
        const x = start - 14 + i * 21;
        const h = 16 + hash(i + start) * 18;
        box(ctx, color, x, height - 14 - h, 9, h);
        if (i % 2) box(ctx, color, x + 2.6, height - 24 - h, 3.8, 12);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une enceinte couchée ; haute, une mezzanine et sa guirlande. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [4, width - 11]) box(ctx, WOOD, x, 6, 7, height);
      for (let y = 26; y < height; y += 15) box(ctx, WOOD_LIGHT, width - 34, y, 24, 3);
      box(ctx, WOOD, width - 36, 8, 3, height);
      box(ctx, WOOD, 0, 0, width, 11);
      RAINBOW.forEach((color, i) => box(ctx, color, 4, 11 + i * 2.4, width - 40, 2.5));
      for (let x = 10; x < width - 40; x += 13) {
        halo(ctx, GLOW, x, 31, 9, 0.7);
        disc(ctx, '#ffe6cc', x, 31, 2);
      }
    } else {
      box(ctx, '#2a1d38', 2, 2, width - 4, height);
      box(ctx, '#3d2c50', 6, 8, width - 12, height - 14);
      const count = Math.max(2, Math.floor(width / 34));
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) / count) * width;
        disc(ctx, LIGHTS[i % LIGHTS.length]!, x, height / 2 + 2, 13);
        disc(ctx, INK, x, height / 2 + 2, 11.4);
        disc(ctx, '#5b4675', x, height / 2 + 2, 5);
      }
    }
    box(ctx, height > 60 ? '#e0a487' : '#ff5fa8', 0, -0.6, width, 2.8);
  });
}

/** Boule à facettes au plafond, sous la banderole. */
function drawDiscoBall(ctx: Context, x: number, groundY: number, time: number): void {
  const y = groundY - 196;
  const pulse = beat(time);
  stroke(ctx, WHITE, 1, [[x, y - 90], [x, y - 24]]);
  halo(ctx, '#ffffff', x, y, 74 + pulse * 12, 0.45);
  disc(ctx, '#7f86b8', x, y, 24);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.clip();
  for (let row = 0; row < 9; row++) {
    const dy = -21.4 + row * 5.35;
    const half = Math.sqrt(Math.max(0, 24 * 24 - dy * dy));
    for (let i = 0; i < 12; i++) {
      const turn = ((i / 12 + time * 0.06) % 1) * Math.PI;
      const left = x - Math.cos(turn) * half;
      const span = Math.sin(turn) * half * 0.23;
      const shine = hash(Math.floor(time * 3) + i * 7 + row * 31);
      box(ctx, shine > 0.8 ? '#ffffff' : shine > 0.55 ? LIGHTS[(i + row) % 5]! : '#a9b2dc', left, y + dy - 2.2, span, 4.4);
    }
  }
  ctx.restore();
  disc(ctx, fade('#ffffff', 0.8), x - 8, y - 9, 2.6);
}

/** Fanions qui épellent ce qu'on fête. */
function drawBanner(ctx: Context, x: number, y: number, time: number): void {
  const letters = [...'ANNIVERSAIRE'];
  ctx.font = '20px "Pirata One", serif';
  ctx.textAlign = 'center';
  letters.forEach((letter, i) => {
    const t = i - (letters.length - 1) / 2;
    const px = x + t * 24;
    const py = y - t * t * 0.8 + Math.sin(time * 1.6 + i) * 1.2;
    stroke(ctx, WHITE, 1, [[px - 12, py - 0.6 + t * 0.8], [px + 12, py - 0.6 - t * 0.8]]);
    shape(ctx, RAINBOW[i % RAINBOW.length]!, [[px - 10.5, py], [px + 10.5, py], [px + 10.5, py + 21], [px, py + 28], [px - 10.5, py + 21]]);
    ctx.fillStyle = i % RAINBOW.length === 2 ? INK : WHITE;
    ctx.fillText(letter, px, py + 18);
  });
}

/** Taches de lumière qui tournent, faisceaux et guirlande du plafond. */
function drawLights(ctx: Context, { width, height, camera, time }: View): void {
  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(time * 0.7 + i * 1.9);
    const top: Point = [width * (0.14 + i * 0.25), 0];
    const reach = top[0] + sway * 120;
    ctx.fillStyle = vertical(ctx, 0, height * 0.74, fade(LIGHTS[i]!, 0.13), fade(LIGHTS[i]!, 0));
    ctx.beginPath();
    ctx.moveTo(top[0] - 4, 0);
    ctx.lineTo(top[0] + 4, 0);
    ctx.lineTo(reach + 44, height * 0.74);
    ctx.lineTo(reach - 44, height * 0.74);
    ctx.fill();
  }
  const span = width + 30;
  for (let i = 0; i < 46; i++) {
    const drift = hash(i) * span + time * (16 + hash(i + 8) * 14) - camera * 0.2;
    const x = (((drift % span) + span) % span) - 15;
    const y = (0.12 + hash(i + 30) * 0.6) * height;
    ellipse(ctx, fade(LIGHTS[i % 5]!, 0.17 + Math.sin(time * 2 + i) * 0.08), x, y, 4.4, 3, 0.4);
  }
  for (let i = Math.floor((camera * 0.3) / 26) - 1; i * 26 - camera * 0.3 < width + 26; i++) {
    const x = i * 26 - camera * 0.3;
    const y = 15 + Math.sin(i * 0.9) * 5;
    const color = LIGHTS[((i % 5) + 5) % 5]!;
    const lit = (Math.floor(time * BEAT) + i) % 2 === 0 ? 1 : 0.45;
    halo(ctx, color, x, y, 13, 0.45 * lit);
    disc(ctx, fade(color, 0.5 + lit * 0.5), x, y, 2.6);
  }
}

/** Abscisses à l'écran d'un objet qui se répète avec son plan. */
function* onScreen(x: number, width: number, depth: number, { width: screen, camera }: View, margin: number): Generator<number> {
  const shift = (((x - camera * depth) % width) + width) % width;
  for (let at = shift > width - margin ? shift - width : shift; at < screen + margin; at += width) yield at;
}

/** Lumière tamisée : la pièce s'assombrit, il ne reste que les lampes et les bougies. */
function drawDimness(ctx: Context, view: View, groundY: number): void {
  const { width, height, time } = view;
  box(ctx, fade(NIGHT, 0.42), 0, 0, width, height);
  for (const lamp of LOUNGE.lamps) for (const x of onScreen(lamp, LOUNGE.width, LOUNGE.depth, view, 130)) halo(ctx, GLOW, x, groundY - 96, 125, 0.5);
  FRONT.candles.forEach((candle, i) => {
    for (const x of onScreen(candle - 7, FRONT.width, FRONT.depth, view, 70)) halo(ctx, GLOW, x, groundY - 34, 62 + Math.sin(time * 9 + i) * 3, 0.6);
  });
}

/** Soirée : un appart plein à craquer, des drapeaux aux murs, et un voisin qui n'en peut plus. */
export function createParty(scale: number): Decor {
  return {
    layers: [createWall, createDanceFloor, createLounge, createFront].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#ff5fa8', '#6fc8f0', '#ffffff'],
    snowy: false,
    sky: (width, height, horizon) => createRoom(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark(ctx, x, groundY, time) {
      drawBanner(ctx, x + 12, groundY - 158, time);
      drawDiscoBall(ctx, x + 12, groundY, time);
    },
    drawVeil: drawDimness,
    drawWeather: drawLights,
  };
}
