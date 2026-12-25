import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, tuft, vertical, type Context, type Painting, type Point } from '../paint';
import { createHorde, HORDE_REACH } from './horde';
import { hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#e2c3ab';
const INK = '#2a2530';
const BONE = '#f3e4d2';
const RUST = '#b5583c';
const RUST_DARK = '#7d3b35';
const SAND = '#cf8f6a';
const SAND_LIGHT = '#e6b48f';
const SAND_DARK = '#a3634e';
const WOOD = '#8a5f4a';
const WOOD_DARK = '#5d3f38';
const TEAL = '#5f8f94';
const TEAL_LIGHT = '#a9d3cd';
const SIGN = { board: '#a8765a', shade: WOOD_DARK, ink: BONE };

/** Force de la rafale, de 0 à 1 : une accalmie, puis le furvent. */
function gust(time: number): number {
  return Math.max(0, Math.sin(time * 0.42 - 0.6)) ** 3;
}

/** Tours que les pales ont faits : elles accélèrent sans à-coup avec la rafale. */
function spin(time: number): number {
  return time * 1.4 - Math.cos(time * 0.42 - 0.6) * 1.6;
}

/** Ciel balayé : de longues traînées, toutes couchées dans le même sens. */
function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    const random = seeded(34);
    box(ctx, vertical(ctx, 0, horizon, '#47737f', '#86aeb0', '#dccfb9', '#efc4a2'), 0, 0, width, height);
    halo(ctx, '#ffffff', width * 0.74, horizon * 0.42, 120, 0.6);
    disc(ctx, '#fff8ee', width * 0.74, horizon * 0.42, 15);
    for (let i = 0; i < 70; i++) {
      const x = random() * width;
      const y = random() * horizon * 0.86;
      const length = 60 + random() * 200;
      const thick = 1 + random() * 5;
      shape(ctx, fade(random() > 0.3 ? '#fff4e6' : '#3f6875', 0.1 + random() * 0.16), [[x - length, y + thick], [x, y - thick], [x + length * 0.2, y], [x, y + thick]]);
    }
  });
}

/** Roches que le vent a taillées, la proue vers l'amont. */
function fin(ctx: Context, x: number, y: number, width: number, height: number, color: string, light: string): void {
  shape(ctx, color, [[x - width * 0.6, y], [x - width * 0.42, y - height * 0.5], [x - width * 0.5, y - height * 0.86], [x + width * 0.1, y - height], [x + width * 0.52, y - height * 0.78], [x + width * 0.24, y - height * 0.5], [x + width * 0.5, y]]);
  shape(ctx, light, [[x + width * 0.1, y - height], [x + width * 0.52, y - height * 0.78], [x + width * 0.24, y - height * 0.5], [x + width * 0.5, y], [x + width * 0.26, y], [x + width * 0.06, y - height * 0.5]]);
  for (const t of [0.24, 0.4, 0.66, 0.8]) stroke(ctx, fade(color, 0.6), 1.2, [[x - width * 0.4, y - height * t + 3], [x + width * 0.36, y - height * t]]);
}

/** Très loin : la muraille de l'Extrême-Amont et les proues de pierre. */
function createFar(scale: number): Layer {
  const width = 1200;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(23);
    hill(ctx, '#a9b3ae', width, relief(width, BASE - 92, [[2, 26, 1], [5, 12, 0.4], [11, 5, 2]]));
    hill(ctx, '#c2b3a2', width, relief(width, BASE - 60, [[3, 14, 2.4], [7, 6, 1]]));
    for (const [x, w, h] of [[90, 70, 120], [180, 44, 84], [520, 90, 146], [630, 50, 90], [930, 64, 112], [1080, 84, 134]] as const) fin(ctx, x, BASE, w, h, '#a87f74', '#cfa48e');
    brush(ctx, random, 90, [fade(BONE, 0.2), fade('#8b6a68', 0.16)], 0, 80, width, 180, 0.02);
    mist(ctx, width, 110, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.06, chimneys: [] };
}

const TURBINES: readonly (readonly [x: number, height: number, blades: number])[] = [[120, 150, 3], [205, 112, 5], [560, 164, 3], [900, 128, 5], [985, 168, 3]];
const KITES: readonly (readonly [x: number, height: number, color: string])[] = [[372, 176, RUST], [430, 206, TEAL], [760, 188, BONE]];

/** Un village enterré derrière ses digues, ses éoliennes et ses cerfs-volants. */
function createVillage(scale: number): Layer {
  const width = 1180;
  const surface = relief(width, BASE - 32, [[2, 9, 0.8], [5, 5, 2]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(8);
    for (const [x, height] of TURBINES) shape(ctx, WOOD_DARK, [[x - 5, BASE - 20], [x - 1.6, BASE - height], [x + 1.6, BASE - height], [x + 5, BASE - 20]]);
    for (const center of [380, 760]) {
      for (let i = 0; i < 4; i++) {
        const x = center - 74 + i * 42;
        const y = surface(x) + 6;
        const r = 19 + random() * 7;
        // Maisons en goutte, dos au vent
        shape(ctx, i % 2 ? '#c98a68' : '#b87860', [[x + r, y], [x + r * 0.86, y - r * 0.8], [x + r * 0.2, y - r * 1.15], [x - r * 0.9, y - r * 0.5], [x - r * 1.7, y]]);
        shape(ctx, fade(BONE, 0.35), [[x + r, y], [x + r * 0.86, y - r * 0.8], [x + r * 0.2, y - r * 1.15], [x + r * 0.5, y - r * 0.6], [x + r * 0.7, y]]);
        disc(ctx, '#ffc79a', x - 2, y - r * 0.5, 3.4);
        stroke(ctx, WOOD_DARK, 1, [[x - 5.4, y - r * 0.5], [x + 1.4, y - r * 0.5]]);
      }
      // Digue
      shape(ctx, SAND_DARK, [[center + 92, BASE - 14], [center + 100, BASE - 72], [center + 113, BASE - 72], [center + 128, BASE - 14]]);
      for (let i = 0; i < 5; i++) stroke(ctx, RUST_DARK, 1, [[center + 97, BASE - 62 + i * 11], [center + 114 + i * 2, BASE - 62 + i * 11]]);
    }
    hill(ctx, vertical(ctx, BASE - 50, BASE, '#d49b78', '#c0805f'), width, surface);
    brush(ctx, random, 80, [fade(SAND_LIGHT, 0.4), fade(SAND_DARK, 0.25)], 0, BASE - 44, width, 40, 0.02);
    mist(ctx, width, BASE - 110, BASE, 0.4, HAZE);
  });
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, height, blades] of TURBINES) {
        if (!isVisible(x)) continue;
        const y = BASE - height;
        const length = height * 0.32;
        for (let i = 0; i < blades; i++) {
          const angle = spin(time) * (blades === 5 ? 1.5 : 1) + x + (i / blades) * Math.PI * 2;
          const tip: Point = [x + Math.cos(angle) * length, y + Math.sin(angle) * length];
          shape(ctx, blades === 5 ? '#c96f50' : BONE, [[x, y], [x + Math.cos(angle + 0.24) * length * 0.7, y + Math.sin(angle + 0.24) * length * 0.7], tip]);
        }
        disc(ctx, INK, x, y, 3);
      }
      const force = gust(time);
      KITES.forEach(([x, height, color], i) => {
        if (!isVisible(x)) return;
        // Tirés vers l'aval
        const kx = x - 54 - force * 26 + Math.sin(time * 1.3 + i) * 7;
        const ky = BASE - height + force * 16 + Math.sin(time * 2.1 + i * 2) * 6;
        ctx.strokeStyle = fade(INK, 0.45);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(x, BASE - 36);
        ctx.quadraticCurveTo(x - 8, ky + 60, kx, ky);
        ctx.stroke();
        shape(ctx, color, [[kx + 11, ky + 3], [kx - 2, ky - 11], [kx - 17, ky - 5], [kx - 3, ky + 9]]);
        for (let n = 1; n < 5; n++) disc(ctx, color, kx - 17 - n * 6, ky - 4 + Math.sin(time * 6 + n) * 2.4, 1.7);
      });
    },
  };
}

const HORDE_X = 460;

/** La Horde, serrée derrière son traceur, et les chrones qui dérivent. */
function createMarch(scale: number): Layer {
  const width = 1300;
  const drawHorde = createHorde(scale, HAZE);
  const surface = relief(width, BASE - 10, [[2, 4, 1], [5, 2, 0]]);
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(16);
    fin(ctx, 850, BASE, 66, 92, RUST_DARK, '#b8674f');
    fin(ctx, 912, BASE, 40, 54, RUST_DARK, '#b8674f');
    // Char à voile échoué
    stroke(ctx, WOOD_DARK, 3, [[1110, BASE - 16], [1098, BASE - 108]]);
    shape(ctx, BONE, [[1099, BASE - 106], [1050, BASE - 84], [1062, BASE - 36], [1108, BASE - 30]]);
    for (const t of [0.3, 0.6]) stroke(ctx, SAND_DARK, 1, [[1098 + t * 9, BASE - 106 + t * 74], [1054 + t * 7, BASE - 84 + t * 46]]);
    shape(ctx, WOOD, [[1050, BASE - 24], [1160, BASE - 26], [1146, BASE - 13], [1062, BASE - 12]]);
    for (const x of [1072, 1138]) {
      disc(ctx, WOOD_DARK, x, BASE - 9, 9);
      disc(ctx, SAND, x, BASE - 9, 5.4);
    }
    hill(ctx, vertical(ctx, BASE - 16, BASE, '#d09269', '#b8724f'), width, surface);
    for (let i = 0; i < 40; i++) {
      const x = random() * width;
      tuft(ctx, random, i % 2 ? '#a36b4c' : '#c79468', x, surface(x) + 2, 7 + random() * 6);
    }
  });
  const chrones = [[180, 104, 21, 0], [720, 128, 27, 2], [1010, 150, 17, 4]] as const;
  return {
    ...painting,
    depth: 0.6,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, height, radius, phase] of chrones) {
        if (isVisible(x)) drawChrone(ctx, x + Math.sin(time * 0.3 + phase) * 16, BASE - height + Math.sin(time * 0.8 + phase) * 7, radius, time + phase);
      }
      if ([-HORDE_REACH, 0, 70].some((dx) => isVisible(HORDE_X + dx))) drawHorde(ctx, HORDE_X, BASE + 1, time, gust(time));
    },
  };
}

/** Bulle de temps : une membrane nacrée où tournent des signes. */
function drawChrone(ctx: Context, x: number, y: number, radius: number, time: number): void {
  halo(ctx, TEAL_LIGHT, x, y, radius * 2, 0.6);
  const squash = 1 + Math.sin(time * 1.9) * 0.05;
  ellipse(ctx, fade('#3f7f8a', 0.72), x, y, radius * squash, radius / squash);
  ellipse(ctx, fade(TEAL_LIGHT, 0.55), x - radius * 0.16, y - radius * 0.16, radius * 0.74 * squash, (radius * 0.74) / squash);
  ctx.font = `${Math.round(radius * 0.6)}px "Pirata One", serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8ee';
  for (let i = 0; i < SIGNS.length; i++) {
    const angle = -time * 0.5 + (i / SIGNS.length) * Math.PI * 2;
    ctx.fillText(SIGNS[i]!, x + Math.cos(angle) * radius * 0.6, y + Math.sin(angle) * radius * 0.6 + radius * 0.18);
  }
  ellipse(ctx, fade('#ffffff', 0.8), x - radius * 0.42, y - radius * 0.52, radius * 0.2, radius * 0.1, -0.6);
}

/** Le vent se note avec de la ponctuation. */
const SIGNS = ['?', ',', '!', ';', ':', '\'', '.'] as const;

function bentTree(ctx: Context, x: number, size: number, bend: number): void {
  const lean = size * (0.62 + bend * 0.2);
  const top = BASE - size * (0.8 - bend * 0.12);
  ctx.strokeStyle = WOOD_DARK;
  ctx.lineWidth = size * 0.08;
  ctx.beginPath();
  ctx.moveTo(x, BASE + 2);
  ctx.quadraticCurveTo(x + size * 0.12, top + size * 0.1, x - lean * 0.6, top);
  ctx.stroke();
  for (const [dx, dy, r] of [[-0.3, 0.02, 0.17], [-0.62, -0.04, 0.2], [-0.95, 0, 0.17], [-1.3, 0.05, 0.11]] as const) {
    ellipse(ctx, '#7d6b4c', x + dx * lean, top + dy * size, size * r * 1.7, size * r * 0.6, -0.08);
    ellipse(ctx, '#a08a5e', x + dx * lean + 2, top + dy * size - size * r * 0.2, size * r * 1.3, size * r * 0.3, -0.08);
  }
}

const TREES: readonly (readonly [x: number, size: number])[] = [[250, 92], [905, 78], [1190, 98]];

/** Bord du chemin : bornes, stèles et arbres couchés. */
function createTrack(scale: number): Layer {
  const width = 1360;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(77);
    signpost(ctx, 1288, ['Extrême-Amont'], SIGN);
    // Stèle des hordes précédentes
    shape(ctx, '#9b7a6e', [[738, BASE + 2], [742, BASE - 66], [762, BASE - 76], [784, BASE - 64], [790, BASE + 2]]);
    shape(ctx, '#c4a08e', [[776, BASE - 68], [784, BASE - 64], [790, BASE + 2], [780, BASE + 2]]);
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = '17px "Pirata One", serif';
    ctx.fillText('33e', 761, BASE - 44);
    ctx.font = '12px "Pirata One", serif';
    ctx.fillText('Horde', 761, BASE - 31);
    ctx.font = '14px "Pirata One", serif';
    ctx.fillText(', ; . !', 761, BASE - 14);
    // Bornes : les pages se comptent à rebours
    for (const [x, page] of [[70, 521], [420, 520], [1050, 519]] as const) {
      shape(ctx, BONE, [[x - 13, BASE + 1], [x - 13, BASE - 20], [x - 7, BASE - 27], [x + 7, BASE - 27], [x + 13, BASE - 20], [x + 13, BASE + 1]]);
      shape(ctx, RUST, [[x - 13, BASE - 17], [x - 13, BASE - 20], [x - 7, BASE - 27], [x + 7, BASE - 27], [x + 13, BASE - 20], [x + 13, BASE - 17]]);
      ctx.fillStyle = INK;
      ctx.font = '13px "Pirata One", serif';
      ctx.fillText(String(page), x, BASE - 5);
    }
    for (let i = 0; i < 12; i++) {
      const x = random() * width;
      ellipse(ctx, i % 2 ? SAND_DARK : '#8f5b4c', x, BASE, 7 + random() * 9, 4 + random() * 4);
    }
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      const force = gust(time);
      TREES.forEach(([x, size], i) => {
        if (isVisible(x) || isVisible(x - size)) bentTree(ctx, x, size, force + Math.sin(time * 5 + i) * (0.05 + force * 0.12));
      });
    },
  };
}

/** Strates de sable, coquilles et ferraille des hordes passées. */
function createGround(scale: number): Painting {
  const width = 900;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(51);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, '#b06a4c', '#7a4540', '#4b3038'), 0, 0, width, GROUND_DEPTH);
    for (let band = 0; band < 6; band++) {
      const points: Point[] = [];
      for (let x = 0; x <= width; x += 10) points.push([x, 14 + band * 12 + Math.sin((x / width) * Math.PI * 2 * (2 + (band % 3)) + band) * 4]);
      stroke(ctx, fade(band % 2 ? SAND_LIGHT : '#3a2530', 0.34), 2.4, points);
    }
    for (const x of [150, 610]) {
      ctx.strokeStyle = fade(BONE, 0.8);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let a = 0.6; a < 15; a += 0.3) ctx.lineTo(x + Math.cos(a) * a * 1.15, 46 + Math.sin(a) * a * 1.15);
      ctx.stroke();
    }
    // Hélice ensevelie
    for (let i = 0; i < 3; i++) {
      const angle = 0.5 + (i / 3) * Math.PI * 2;
      shape(ctx, '#a8877a', [[380, 48], [380 + Math.cos(angle + 0.3) * 20, 48 + Math.sin(angle + 0.3) * 20], [380 + Math.cos(angle) * 30, 48 + Math.sin(angle) * 30]]);
    }
    disc(ctx, INK, 380, 48, 4);
    for (let i = 0; i < 26; i++) ellipse(ctx, fade('#2f2029', 0.4), random() * width, 22 + random() * 56, 2 + random() * 5, 1.6 + random() * 2);
    box(ctx, SAND, 0, 0, width, 6);
    // Rides laissées par le vent
    for (let x = 0; x < width; x += 18) shape(ctx, SAND_LIGHT, [[x, 1], [x + 13, -1.6], [x + 18, 1], [x + 10, 3]]);
  });
}

function createForeground(scale: number): Layer {
  const width = 1400;
  const height = 70;
  const color = '#33232b';
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(12);
    for (const start of [160, 700, 1130]) {
      shape(ctx, color, [[start - 90, height], [start - 40, height - 16], [start + 30, height - 30], [start + 62, height - 22], [start + 84, height]]);
      for (let i = 0; i < 15; i++) {
        const x = start - 54 + i * 8;
        const reach = 20 + random() * 24;
        shape(ctx, color, [[x, height - 8], [x - reach, height - 26 - random() * 18], [x + 3, height - 8]]);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une digue de pierre ; haute, un ponton sous voile. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(width + height);
    if (height > 60) {
      for (const x of [5, width / 2 - 3, width - 11]) box(ctx, WOOD_DARK, x, 4, 6, height);
      for (const x of [8, width / 2]) stroke(ctx, WOOD, 2.6, [[x, height - 6], [x + width / 2 - 8, 22]]);
      shape(ctx, BONE, [[width - 9, 14], [width * 0.6, 24], [width * 0.52, 58], [width - 9, 70]]);
      for (const t of [0.35, 0.7]) stroke(ctx, SAND_DARK, 1, [[width - 9, 14 + 56 * t], [width * (0.6 - t * 0.08), 24 + 34 * t]]);
      box(ctx, WOOD, 0, 0, width, 11);
      for (let x = 14; x < width; x += 22) box(ctx, WOOD_DARK, x, 0, 1.2, 11);
    } else {
      box(ctx, RUST_DARK, 1, 0, width - 2, height);
      for (let row = 0; row * 11 < height; row++) {
        for (let x = 2 - (row % 2) * 11; x < width - 2; x += 23) {
          const left = Math.max(2, x);
          box(ctx, random() > 0.5 ? '#a8705a' : '#94604f', left, row * 11 + 1, Math.min(x + 21.4, width - 2) - left, 9.4);
        }
      }
    }
    box(ctx, SAND_LIGHT, 0, -1, width, 3.4);
  });
}

/** Le vaisseau à voiles, toutes hélices dehors, qui remonte le vent. */
function createShip(scale: number): Painting {
  return paint(250, 170, scale, (ctx) => {
    for (const [x, h] of [[70, 118], [122, 140], [176, 112]] as const) stroke(ctx, WOOD_DARK, 3, [[x, 120], [x, 128 - h]]);
    for (const [x, y, w, h, color] of [[70, 24, 42, 70, RUST], [122, 4, 52, 58, BONE], [122, 60, 52, 38, RUST], [176, 28, 42, 66, BONE]] as const) {
      shape(ctx, color, [[x + 4, y], [x - w * 0.7, y + h * 0.2], [x - w, y + h * 0.62], [x - w * 0.6, y + h], [x + 4, y + h * 0.92]]);
      for (const t of [0.35, 0.65]) stroke(ctx, fade(INK, 0.22), 1, [[x + 4, y + h * t], [x - w * 0.86, y + h * (t + 0.08)]]);
    }
    shape(ctx, BONE, [[182, 26], [232, 104], [186, 108]]);
    stroke(ctx, WOOD_DARK, 2.6, [[198, 116], [244, 100]]);
    shape(ctx, WOOD, [[14, 104], [40, 116], [196, 116], [226, 108], [204, 142], [168, 156], [70, 156], [34, 142]]);
    shape(ctx, WOOD_DARK, [[34, 142], [204, 142], [168, 156], [70, 156]]);
    stroke(ctx, SAND_LIGHT, 2.4, [[24, 110], [40, 118], [196, 118], [222, 110]]);
    for (let x = 58; x < 190; x += 20) {
      disc(ctx, INK, x, 130, 4.2);
      disc(ctx, '#ffc79a', x, 130, 2.8);
    }
    mist(ctx, 250, -60, 170, 0.4, HAZE);
  });
}

function drawPropeller(ctx: Context, x: number, y: number, radius: number, turn: number): void {
  for (let i = 0; i < 4; i++) {
    const reach = Math.cos(turn + (i / 4) * Math.PI * 2) * radius;
    shape(ctx, '#c9a28c', [[x, y - 1.6], [x + 3, y + reach], [x - 3, y + reach], [x, y + 1.6]]);
  }
  disc(ctx, INK, x, y, 2.6);
}

/** Filets de vent, sable et signes emportés vers l'aval. */
function drawWind(ctx: Context, { width, height, camera, time }: View): void {
  const force = gust(time);
  const span = width + 260;
  const wrap = (x: number) => (((x % span) + span) % span) - 130;
  for (let i = 0; i < 26; i++) {
    const speed = 260 + hash(i) * 240;
    const x = wrap(hash(i + 20) * span - time * speed - camera * 0.7);
    const y = height * (0.08 + hash(i + 40) * 0.68);
    const length = 50 + hash(i + 60) * 80;
    const alpha = (0.14 + hash(i + 80) * 0.2) * (0.5 + force * 0.9);
    ctx.strokeStyle = fade('#fffaf2', Math.min(1, alpha));
    ctx.lineWidth = 0.8 + hash(i + 9) * 1.2;
    ctx.beginPath();
    ctx.moveTo(x + length, y);
    ctx.quadraticCurveTo(x + length * 0.5, y - 5, x, y + Math.sin(time * 2 + i) * 4);
    // Certains filets s'enroulent
    if (i % 5 === 0) ctx.arc(x, y - 8, 8, Math.PI * 0.5, Math.PI * 1.7);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = wrap(hash(i + 100) * span - time * (300 + hash(i) * 260) - camera);
    const y = height * (0.5 + hash(i + 140) * 0.27) + Math.sin(time * 3 + i) * 5;
    disc(ctx, fade('#fbe6cf', 0.35 + force * 0.5), x, y, 0.7 + hash(i + 3));
  }
  ctx.textAlign = 'center';
  for (let i = 0; i < 9; i++) {
    const x = wrap(hash(i + 200) * span - time * (120 + hash(i + 7) * 80) - camera * 0.8);
    const y = height * (0.2 + hash(i + 230) * 0.42) + Math.sin(time * 1.4 + i) * 14;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 1.8 + i) * 0.5);
    ctx.font = `${20 + (i % 3) * 6}px "Pirata One", serif`;
    ctx.fillStyle = fade('#fffaf2', 0.5 + force * 0.4);
    ctx.fillText(SIGNS[i % SIGNS.length]!, 0, 0);
    ctx.restore();
  }
  // Au plus fort de la rafale, l'air se charge de sable
  box(ctx, fade('#e9b48c', 0.16 * force), 0, 0, width, height);
}

/** La Horde du Contrevent : tout vient de face, et on avance quand même. */
export function createWindward(scale: number): Decor {
  const ship = createShip(scale);
  return {
    layers: [createFar, createVillage, createMarch, createTrack].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [SAND_LIGHT, SAND, BONE],
    snowy: false,
    grass: ['#9a6a4a', '#c08d62', '#d9ab7c'],
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark(ctx, x, groundY, time) {
      const force = gust(time);
      ctx.save();
      ctx.translate(x + 30 - force * 26 + Math.sin(time * 0.4) * 8, groundY - 180 + Math.sin(time * 0.9) * 5);
      ctx.rotate(Math.sin(time * 0.9 + 1) * 0.025 - force * 0.05);
      ctx.scale(0.8, 0.8);
      ctx.drawImage(ship.image, -125, -85, ship.width, ship.height);
      drawPropeller(ctx, -114, 36, 25, spin(time) * 5);
      drawPropeller(ctx, 98, 40, 15, spin(time) * 6);
      ctx.restore();
    },
    drawWeather: drawWind,
  };
}
