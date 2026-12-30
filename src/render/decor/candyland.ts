import { box, brush, disc, ellipse, fade, halo, hash, heart, mist, paint, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { domes, hill, relief, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { water } from './props';
import { drawTeddy, type Teddy } from './teddies';

const HAZE = '#ffd3e6';
const PINK = '#ff8fbb';
const PINK_LIGHT = '#ffc4dc';
const HOT = '#ff4f8b';
const ROSE = '#d94f86';
const LILAC = '#c7a3ee';
const LILAC_DARK = '#9673c9';
const MINT = '#a5e6d2';
const MINT_DARK = '#6cc3ae';
const SKY = '#a6d4fb';
const ICING = '#ffffff';
const ICING_SHADE = '#f0d5e8';
const BISCUIT = '#d99a75';
const BISCUIT_DARK = '#b97558';
const PLUM = '#8a4a86';
/** Aucun jaune : il reste réservé aux pièces. */
const SWEETS = [HOT, MINT, LILAC, SKY, ICING, PINK] as const;

const sweet = (n: number): string => SWEETS[((n % SWEETS.length) + SWEETS.length) % SWEETS.length]!;

/** Ciel de barbe à papa, arc-en-ciel et soleil en cœur. */
function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#a9bdf6', '#cfb6f3', '#f7b9df', '#ffd6e0'), 0, 0, width, height);
    const radius = Math.max(150, horizon * 0.92);
    ['#ff86a8', '#ffab9c', '#ffd2c2', '#a9e8cf', '#9ccdf8', '#c5a4f0'].forEach((color, i) => {
      ctx.strokeStyle = fade(color, 0.5);
      ctx.lineWidth = 8.4;
      ctx.beginPath();
      ctx.arc(width * 0.34, horizon + 26, radius - i * 8, Math.PI, 0);
      ctx.stroke();
    });
    const x = width * 0.72;
    const y = horizon * 0.27;
    halo(ctx, '#fff0f5', x, y, 130, 0.85);
    heart(ctx, fade('#ffffff', 0.35), x, y, 35);
    heart(ctx, '#fff3f6', x, y, 25);
    for (let i = 0; i < 8; i++) {
      const cx = hash(i + 3) * width;
      const cy = horizon * (0.1 + hash(i + 23) * 0.5);
      const size = 0.6 + hash(i + 43) * 0.7;
      if (i % 3 === 0) {
        heart(ctx, fade('#ffffff', 0.55), cx, cy, 17 * size, (hash(i) - 0.5) * 0.5);
        heart(ctx, fade('#ffffff', 0.35), cx + 24 * size, cy + 5, 10 * size, 0.25);
        continue;
      }
      for (let n = 0; n < 7; n++) disc(ctx, '#f8e6f8', cx + (n - 3) * 13 * size, cy - Math.sin((n / 6) * Math.PI) * 11 * size, (9 + hash(i * 7 + n) * 6) * size);
    }
  });
}

/** Glaces en boules, nappées de coulis, à perte de vue. */
function createSundaes(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(12);
    const back = domes(width, BASE - 58, [[120, 190, 84], [430, 210, 112], [760, 200, 78], [980, 170, 104]]);
    hill(ctx, '#e3b9ea', width, back);
    // Coulis qui dégouline des sommets
    for (const center of [120, 430, 760, 980]) {
      const points: Point[] = [];
      for (let dx = -66; dx <= 66; dx += 6) points.push([center + dx, back((center + dx + width) % width) - 1]);
      const drips: Point[] = [];
      for (let dx = 66; dx >= -66; dx -= 6) drips.push([center + dx, back((center + dx + width) % width) + 8 + (1 - Math.abs(dx) / 66) * 13 + (Math.round(dx / 6) % 2 ? 8 : 0)]);
      shape(ctx, '#f6a3cd', [...points, ...drips]);
      heart(ctx, HOT, center, back(center) - 8, 9);
    }
    const front = domes(width, BASE - 46, [[270, 180, 62], [600, 170, 72], [880, 170, 56], [20, 160, 52]]);
    hill(ctx, '#f5bcd9', width, front);
    for (let i = 0; i < 150; i++) {
      const x = 5 + random() * (width - 10);
      const y = front(x) + 5 + random() * 48;
      const angle = random() * Math.PI;
      stroke(ctx, fade(sweet(i), 0.75), 1.7, [[x - Math.cos(angle) * 2.2, y - Math.sin(angle) * 2.2], [x + Math.cos(angle) * 2.2, y + Math.sin(angle) * 2.2]]);
    }
    mist(ctx, width, BASE - 100, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.04, chimneys: [] };
}

/** Glaçage qui coule d'un bord, de `x` à `x + width`. */
function drip(ctx: Context, color: string, x: number, y: number, width: number, thickness: number, seed: number): void {
  box(ctx, color, x, y, width, thickness);
  const count = Math.max(2, Math.round(width / 9));
  const step = width / count;
  for (let i = 0; i < count; i++) {
    const length = thickness * (0.4 + hash(seed + i) * 1.5);
    const cx = x + step * (i + 0.5);
    box(ctx, color, cx - step * 0.34, y + thickness - 1, step * 0.68, length);
    disc(ctx, color, cx, y + thickness - 1 + length, step * 0.34);
  }
}

/** Fenêtre ronde à croisillons, éclairée de rose. */
function porthole(ctx: Context, x: number, y: number, radius: number): void {
  disc(ctx, ICING, x, y, radius + 1.6);
  heart(ctx, '#ff9cc0', x, y + radius * 0.08, radius * 0.86);
  heart(ctx, fade('#ffffff', 0.6), x - radius * 0.3, y - radius * 0.3, radius * 0.2);
}

interface Cottage { x: number; y: number; width: number; height: number; wall: string; shade: string; roof: string; tile: string }

/** Maison de pain d'épices, toit de guimauve et porte en cœur. */
function drawCottage(ctx: Context, { x, y, width, height, wall, shade, roof, tile }: Cottage): void {
  const top = y - height;
  const middle = x + width / 2;
  const rise = width * 0.52;
  box(ctx, sweet(Math.round(x)), x + width * 0.74, top - rise * 0.86, width * 0.11, rise * 0.7);
  box(ctx, ICING, x + width * 0.72, top - rise * 0.9, width * 0.15, 5);
  box(ctx, wall, x, top, width, height + 2);
  shape(ctx, wall, [[x, top + 1], [middle, top - rise], [x + width, top + 1]]);
  box(ctx, fade(shade, 0.55), x + width * 0.86, top, width * 0.14, height + 2);
  // Tuiles en dragées, un rang sur deux
  for (const side of [-1, 1]) for (let i = 0; i <= 7; i++) {
    const t = i / 7;
    disc(ctx, i % 2 ? roof : tile, middle + side * t * (width / 2 + 7), top - rise - 2 + t * (rise + 8), 6.6);
  }
  for (const side of [-1, 1]) stroke(ctx, ICING, 3.4, [[middle, top - rise - 7], [middle + side * (width / 2 + 9), top + 1]]);
  heart(ctx, HOT, middle, top - rise - 13, 8);
  porthole(ctx, middle, top - rise * 0.34, width * 0.09);
  // Zigzag de glaçage sous le toit
  const zigzag: Point[] = [];
  for (let i = 0; i <= 14; i++) zigzag.push([x + (width * i) / 14, top + (i % 2 ? 7 : 2)]);
  stroke(ctx, ICING, 1.8, zigzag);
  const door = width * 0.13;
  box(ctx, ICING, middle - door - 2, y - height * 0.56 - 2, door * 2 + 4, height * 0.56 + 2);
  ellipse(ctx, ICING, middle, y - height * 0.56, door + 2, door + 2);
  box(ctx, ROSE, middle - door, y - height * 0.56, door * 2, height * 0.56);
  ellipse(ctx, ROSE, middle, y - height * 0.56, door, door);
  heart(ctx, PINK_LIGHT, middle, y - height * 0.5, door * 0.5);
  disc(ctx, ICING, middle + door * 0.6, y - height * 0.22, 1.4);
  for (const side of [-1, 1]) {
    const wx = middle + side * width * 0.31;
    const w = width * 0.17;
    box(ctx, ICING, wx - w / 2 - 1.6, y - height * 0.66 - 1.6, w + 3.2, height * 0.32 + 3.2);
    box(ctx, '#ffb3cd', wx - w / 2, y - height * 0.66, w, height * 0.32);
    box(ctx, ICING, wx - 0.7, y - height * 0.66, 1.4, height * 0.32);
    box(ctx, ICING, wx - w / 2, y - height * 0.5, w, 1.4);
    drip(ctx, ICING, wx - w / 2 - 3, y - height * 0.3, w + 6, 3, x + side);
    for (let i = 0; i < 4; i++) disc(ctx, sweet(i + Math.round(x)), wx - w / 2 + 1 + (i * (w - 2)) / 3, y - height * 0.33, 2.2);
  }
  for (const side of [0, 1]) for (let i = 0; i < Math.floor(height / 8); i++) disc(ctx, sweet(i + side), x + side * width + (side ? -2.6 : 2.6), y - 4 - i * 8, 2.3);
}

const SAONE = 1080;
const SHORE = BASE - 48;
const ARCH = { left: 640, right: 850 };

/** Couple de cygnes, dont les cous dessinent un cœur. */
function swans(ctx: Context, x: number, y: number, time: number): void {
  const nod = Math.sin(time * 1.4) * 1.2;
  for (const side of [-1, 1]) {
    ellipse(ctx, fade('#ffffff', 0.35), x + side * 15, y + 3, 14, 1.6);
    shape(ctx, ICING, [[x + side * 5, y - 4], [x + side * 14, y - 9], [x + side * 29, y - 12], [x + side * 25, y - 1], [x + side * 9, y + 2]]);
    shape(ctx, ICING_SHADE, [[x + side * 12, y - 4], [x + side * 25, y - 9], [x + side * 22, y - 2]]);
    ctx.strokeStyle = ICING;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + side * 7, y - 2);
    ctx.bezierCurveTo(x + side * 1, y - 9, x + side * 17, y - 17, x + side * 9, y - 23 + nod);
    ctx.quadraticCurveTo(x + side * 4, y - 26 + nod, x + side * 2.4, y - 19 + nod);
    ctx.stroke();
    shape(ctx, HOT, [[x + side * 3.4, y - 20 + nod], [x + side * 0.4, y - 15.6 + nod], [x + side * 1, y - 19.4 + nod]]);
  }
}

/** Pédalo en cœur, où l'on ne pédale plus vraiment. */
function pedalo(ctx: Context, x: number, y: number, color: string, time: number): void {
  const bob = Math.sin(time * 1.6 + x) * 1.1;
  ellipse(ctx, fade('#ffffff', 0.4), x, y + 5, 30, 2.4);
  ctx.save();
  ctx.translate(x, y + bob);
  heart(ctx, color, 0, -17, 21);
  heart(ctx, fade('#ffffff', 0.35), 0, -17, 16);
  for (const [dx, tint] of [[-5, LILAC_DARK], [5, ROSE]] as const) {
    ellipse(ctx, tint, dx, -7, 5.4, 7);
    disc(ctx, '#f0bda6', dx * 0.72, -16, 4);
    ellipse(ctx, PLUM, dx * 0.86, -18, 4.2, 2.8);
  }
  shape(ctx, ICING, [[-27, -3], [27, -3], [21, 6], [-21, 6]]);
  box(ctx, color, -25, -3, 50, 2.4);
  ctx.restore();
}

/** La Saône, rose évidemment, et son quai de pain d'épices. */
function createSaone(scale: number): Layer {
  const painting = paint(SAONE, BASE, scale, (ctx) => {
    const random = seeded(48);
    const tints = [[PINK, ROSE], [MINT, MINT_DARK], [LILAC, LILAC_DARK], [SKY, '#76aee0'], ['#ffd0c0', '#e6a08f']] as const;
    for (let i = 0; i < 24; i++) {
      const w = 45;
      const x = i * w;
      const h = 42 + hash(i + 2) * 28;
      const top = SHORE - 5 - h;
      const [wall, shade] = tints[(i * 2) % tints.length]!;
      box(ctx, wall, x, top, w, h + 6);
      box(ctx, fade(shade, 0.35), x + w - 6, top, 6, h + 6);
      if (i % 3 === 1) {
        shape(ctx, shade, [[x, top + 1], [x + w / 2, top - 22], [x + w, top + 1]]);
        heart(ctx, HOT, x + w / 2, top - 25, 5);
      }
      drip(ctx, ICING, x, top - 2, w, 5, i * 11);
      for (let row = 0; row < Math.floor((h - 12) / 15); row++) for (const dx of [10, 27]) {
        box(ctx, ICING, x + dx - 1, top + 14 + row * 15, 9, 10);
        box(ctx, hash(i * 9 + row + dx) > 0.5 ? '#ffb3cd' : '#c58fc4', x + dx, top + 15 + row * 15, 7, 8);
      }
    }
    box(ctx, BISCUIT, 0, SHORE - 6, SAONE, 9);
    box(ctx, ICING, 0, SHORE - 6, SAONE, 2.4);
    mist(ctx, SAONE, BASE - 130, SHORE, 0.42, HAZE);
    water(ctx, random, SAONE, SHORE + 2, vertical(ctx, SHORE, BASE, '#f7b0d3', '#ea8dbf'), '#fff0f8', '#c96aa6');
    // Pont en sucre d'orge, couvert de cadenas
    const { left, right } = ARCH;
    const deck = (x: number) => SHORE - 16 - Math.sin(((x - left) / (right - left)) * Math.PI) * 30;
    for (let x = left; x < right; x += 7) shape(ctx, Math.round((x - left) / 7) % 2 ? HOT : ICING, [[x, deck(x)], [x + 7, deck(x + 7)], [x + 7, deck(x + 7) + 11], [x, deck(x) + 11]]);
    for (let x = left; x <= right; x += 14) stroke(ctx, ICING, 1.8, [[x, deck(x)], [x, deck(x) - 13]]);
    for (const dy of [-13, -7]) stroke(ctx, ICING, 1.6, Array.from({ length: 31 }, (_, i): Point => [left + i * 7, deck(left + i * 7) + dy]));
    for (let i = 0; i < 42; i++) {
      const x = left + 5 + random() * (right - left - 10);
      heart(ctx, sweet(i), x, deck(x) - 4 - random() * 8, 2.6, random() - 0.5);
    }
    for (const x of [left, right]) {
      box(ctx, PINK, x - 9, SHORE - 34, 18, 52);
      drip(ctx, ICING, x - 11, SHORE - 37, 22, 5, x);
      heart(ctx, HOT, x, SHORE - 44, 8);
    }
  });
  return {
    ...painting,
    depth: 0.18,
    chimneys: [],
    animate(ctx, time, isVisible) {
      const drift = (speed: number, from: number) => (from + time * speed) % SAONE;
      for (const [speed, from, color] of [[5, 90, HOT], [7, 520, LILAC]] as const) {
        const x = drift(speed, from);
        // À cheval sur le raccord, le pédalo se dessine des deux côtés
        for (const px of [x, x - SAONE]) if (isVisible(px)) pedalo(ctx, px, BASE - 20, color, time);
      }
      for (const x of [300, 960]) if (isVisible(x)) swans(ctx, x, BASE - 24, time + x);
    },
  };
}

function lollipop(ctx: Context, x: number, y: number, height: number, radius: number, color: string, light: string): void {
  stroke(ctx, ICING_SHADE, 3.6, [[x, y], [x, y - height]]);
  stroke(ctx, ICING, 1.6, [[x - 0.8, y], [x - 0.8, y - height]]);
  const cy = y - height - radius * 0.7;
  disc(ctx, color, x, cy, radius);
  ctx.strokeStyle = light;
  ctx.lineWidth = radius * 0.19;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const angle = i * 0.27;
    const r = (i / 60) * radius * 0.9;
    ctx.lineTo(x + Math.cos(angle) * r, cy + Math.sin(angle) * r);
  }
  ctx.stroke();
  ellipse(ctx, fade('#ffffff', 0.5), x - radius * 0.42, cy - radius * 0.5, radius * 0.24, radius * 0.13, -0.7);
}

function candyCane(ctx: Context, x: number, y: number, height: number, side: -1 | 1, color: string): void {
  const bend = height * 0.17;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - height + bend);
    ctx.arc(x + side * bend, y - height + bend, bend, side > 0 ? Math.PI : 0, side > 0 ? 0 : Math.PI, side < 0);
    ctx.lineTo(x + side * bend * 2, y - height + bend * 1.7);
    ctx.stroke();
  };
  ctx.save();
  ctx.lineWidth = height * 0.085;
  ctx.strokeStyle = ICING;
  trace();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = color;
  ctx.setLineDash([height * 0.07, height * 0.07]);
  trace();
  ctx.restore();
}

/** Arbre en barbe à papa, sur un tronc de réglisse rose. */
function flossTree(ctx: Context, random: () => number, x: number, y: number, size: number, color: string, light: string): void {
  stroke(ctx, ROSE, size * 0.09, [[x, y], [x, y - size * 0.6]]);
  heart(ctx, color, x, y - size * 0.82, size * 0.42);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    disc(ctx, color, x + Math.sin(angle) ** 3 * size * 0.4, y - size * 0.84 - (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle)) * size * 0.024, size * (0.07 + random() * 0.04));
  }
  for (let i = 0; i < 9; i++) disc(ctx, light, x - size * 0.14 + (random() - 0.5) * size * 0.34, y - size * 0.95 + (random() - 0.5) * size * 0.22, size * (0.05 + random() * 0.05));
}

const VILLAGE = 1180;
const VILLAGERS: readonly Teddy[] = [
  { x: 212, y: BASE - 5, size: 0.94, fur: '#8fc8f2', light: '#d8eefc', mood: 'wave' },
  { x: 500, y: BASE - 4, size: 1, fur: '#f59ac0', light: '#ffdcea', mood: 'hug' },
  { x: 529, y: BASE - 4, size: 0.96, fur: '#b795e6', light: '#e8dafa', mood: 'hug', side: -1 },
  { x: 842, y: BASE - 5, size: 0.98, fur: '#8fd9c2', light: '#dcf7ee', mood: 'offer' },
  { x: 1130, y: BASE - 5, size: 0.9, fur: '#f7ab9b', light: '#ffe2da', mood: 'wave', side: -1 },
];

/** Le bourg : pain d'épices, sucettes géantes et peluches qui s'adorent. */
function createVillage(scale: number): Layer {
  const painting = paint(VILLAGE, BASE, scale, (ctx) => {
    const random = seeded(66);
    const ground = relief(VILLAGE, BASE - 13, [[2, 3, 0], [5, 1.4, 1]]);
    for (const [x, size, tint] of [[30, 128, 0], [398, 142, 1], [610, 116, 2], [980, 136, 0], [1150, 112, 1]] as const) {
      const [color, light] = ([[PINK, PINK_LIGHT], [LILAC, '#e6d3fb'], [MINT, '#dcf8ef']] as const)[tint];
      flossTree(ctx, random, x < 60 ? x + 32 : Math.min(x, VILLAGE - 62), BASE - 10, size, color, light);
    }
    drawCottage(ctx, { x: 92, y: BASE - 10, width: 104, height: 62, wall: BISCUIT, shade: BISCUIT_DARK, roof: PINK, tile: ICING });
    drawCottage(ctx, { x: 268, y: BASE - 10, width: 92, height: 54, wall: '#e8b094', shade: BISCUIT_DARK, roof: MINT, tile: ICING });
    drawCottage(ctx, { x: 684, y: BASE - 10, width: 116, height: 68, wall: BISCUIT, shade: BISCUIT_DARK, roof: LILAC, tile: ICING });
    drawCottage(ctx, { x: 890, y: BASE - 10, width: 90, height: 52, wall: '#e8b094', shade: BISCUIT_DARK, roof: SKY, tile: HOT });
    hill(ctx, '#f9b4d3', VILLAGE, ground);
    for (let i = 0; i < 90; i++) heart(ctx, fade(i % 3 ? '#ffffff' : HOT, 0.55), 5 + random() * (VILLAGE - 10), BASE - 9 + random() * 8, 1.2 + random(), random() - 0.5);
    lollipop(ctx, 236, BASE - 8, 62, 19, HOT, ICING);
    lollipop(ctx, 590, BASE - 8, 74, 22, LILAC_DARK, '#f0e2ff');
    lollipop(ctx, 640, BASE - 8, 48, 15, MINT_DARK, ICING);
    lollipop(ctx, 1040, BASE - 8, 68, 20, HOT, PINK_LIGHT);
    mist(ctx, VILLAGE, BASE - 70, BASE, 0.18, HAZE);
  });
  return {
    ...painting,
    depth: 0.4,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const teddy of VILLAGERS) if (isVisible(teddy.x)) drawTeddy(ctx, teddy, time);
      // Les cheminées soufflent des cœurs
      for (const x of [92 + 104 * 0.8, 684 + 116 * 0.8]) {
        if (!isVisible(x)) continue;
        for (let i = 0; i < 5; i++) {
          const age = (time * 0.22 + i / 5) % 1;
          heart(ctx, fade(i % 2 ? HOT : '#ffffff', 0.85 * (1 - age)), x + Math.sin(age * 7 + i) * 7, BASE - 122 - age * 62, 3 + age * 5, Math.sin(age * 5 + i) * 0.3);
        }
      }
      if (isVisible(514)) for (let i = 0; i < 3; i++) {
        const age = (time * 0.4 + i / 3) % 1;
        heart(ctx, fade(HOT, 1 - age), 514 + Math.sin(age * 6 + i * 2) * 6, BASE - 50 - age * 32, 3.6);
      }
    },
  };
}

const LANE = 1260;
const BALLOONS: readonly Point[] = [[330, 112], [905, 126]];

/** Bord du chemin : sucres d'orge, barrières de guimauve, panneau du village. */
function createLane(scale: number): Layer {
  const painting = paint(LANE, BASE, scale, (ctx) => {
    const random = seeded(90);
    for (const [from, count] of [[196, 9], [676, 13], [1040, 10]] as const) {
      for (const y of [-25, -12]) box(ctx, ICING_SHADE, from, BASE + y, count * 14, 4);
      for (let i = 0; i < count; i++) {
        const x = from + i * 14 + 7;
        box(ctx, i % 2 ? PINK_LIGHT : ICING, x - 4, BASE - 29, 8, 29);
        heart(ctx, i % 2 ? HOT : PINK, x, BASE - 32, 5.6);
      }
    }
    signpost(ctx, 98, ['Cringe-Sur-Saône', 'Ville fleur bleue'], { board: PINK, shade: ROSE, ink: '#ffffff' });
    candyCane(ctx, 22, BASE, 92, 1, HOT);
    candyCane(ctx, 1222, BASE, 92, -1, HOT);
    candyCane(ctx, 620, BASE, 112, 1, MINT_DARK);
    lollipop(ctx, 392, BASE, 54, 17, LILAC_DARK, ICING);
    lollipop(ctx, 422, BASE, 36, 12, HOT, ICING);
    lollipop(ctx, 1012, BASE, 60, 18, MINT_DARK, ICING);
    // Banc à deux places, pas une de plus
    for (const x of [476, 534]) candyCane(ctx, x, BASE, 46, x < 500 ? 1 : -1, HOT);
    box(ctx, BISCUIT, 470, BASE - 18, 70, 5);
    box(ctx, ICING, 470, BASE - 19, 70, 2);
    heart(ctx, PINK, 505, BASE - 32, 12);
    heart(ctx, ICING, 505, BASE - 32, 8);
    // Oursons gélifiés
    for (let i = 0; i < 13; i++) {
      const x = 176 + i * 84;
      const color = [HOT, MINT_DARK, LILAC_DARK, '#ff8f80'][i % 4]!;
      const s = 0.8 + random() * 0.3;
      for (const dx of [-2.6, 2.6]) {
        disc(ctx, fade(color, 0.85), x + dx * s, BASE - 13.4 * s, 1.7 * s);
        ellipse(ctx, fade(color, 0.85), x + dx * s, BASE - 1.8, 2.1 * s, 2.2 * s);
      }
      ellipse(ctx, fade(color, 0.85), x, BASE - 5.6 * s, 4 * s, 4.6 * s);
      disc(ctx, fade(color, 0.85), x, BASE - 10.6 * s, 3.4 * s);
      disc(ctx, fade('#ffffff', 0.7), x - 1.2, BASE - 11.4 * s, 0.8);
    }
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [x, top] of BALLOONS) {
        if (!isVisible(x)) continue;
        [HOT, LILAC, PINK].forEach((color, i) => {
          const bx = x + (i - 1) * 19 + Math.sin(time * 0.9 + i) * 4;
          const by = BASE - top + (i === 1 ? -15 : 0) + Math.sin(time * 1.3 + i * 2) * 3;
          stroke(ctx, fade(PLUM, 0.6), 0.8, [[x, BASE - 4], [(x + bx) / 2 + 3, BASE - top * 0.5], [bx, by + 13]]);
          heart(ctx, color, bx, by, 14.5, (i - 1) * 0.12);
          heart(ctx, fade('#ffffff', 0.65), bx - 6, by - 6, 3);
        });
        heart(ctx, ROSE, x, BASE - 5, 6);
      }
    },
  };
}

/** Génoise nappée de glaçage rose et de vermicelles. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(31);
    box(ctx, vertical(ctx, 0, depth, '#e9ae8c', '#cc8571', '#a85f68'), 0, 0, width, depth);
    for (let i = 0; i < 420; i++) ellipse(ctx, fade(i % 2 ? '#f6cdb0' : '#a45c55', 0.45), 3 + random() * (width - 6), 22 + random() * (depth - 24), 0.8 + random() * 1.8, 0.6 + random());
    // Couche de confiture et crème
    box(ctx, ICING, 0, 48, width, 5);
    box(ctx, HOT, 0, 53, width, 6);
    box(ctx, fade('#ffffff', 0.35), 0, 53, width, 1.2);
    drip(ctx, '#e573a5', 0, 0, width, 15, 5);
    drip(ctx, '#ff9cc4', 0, 0, width, 12, 5);
    box(ctx, '#ffd3e5', 0, 0, width, 2.6);
    for (let i = 0; i < 210; i++) {
      const x = 5 + random() * (width - 10);
      const y = 4.4 + random() * 9;
      const angle = random() * Math.PI;
      if (i % 9 === 0) heart(ctx, ICING, x, y, 2.4, random() - 0.5);
      else stroke(ctx, [HOT, MINT, LILAC_DARK, SKY, ICING][i % 5]!, 1.5, [[x - Math.cos(angle) * 1.9, y - Math.sin(angle) * 1.3], [x + Math.cos(angle) * 1.9, y + Math.sin(angle) * 1.3]]);
    }
    brush(ctx, random, 40, [fade('#ffffff', 0.1)], 0, 20, width - 34, 50, 0);
  });
}

/** Guimauves et sucettes au tout premier plan. */
function createForeground(scale: number): Layer {
  const width = 1480;
  const height = 74;
  const painting = paint(width, height, scale, (ctx) => {
    const random = seeded(14);
    for (const [x, count] of [[60, 5], [560, 4], [1020, 6]] as const) {
      for (let i = 0; i < count; i++) {
        const cx = x + i * 27;
        const size = 15 + random() * 7;
        heart(ctx, i % 2 ? '#b0447f' : '#94396f', cx, height - size * 0.5, size, (random() - 0.5) * 0.5);
        heart(ctx, fade('#ffb0d2', 0.35), cx - size * 0.4, height - size * 0.9, size * 0.22);
      }
    }
    for (const x of [360, 860, 1330]) {
      stroke(ctx, '#94396f', 4, [[x, height], [x + 3, height - 38]]);
      disc(ctx, '#b0447f', x + 3, height - 48, 14);
      ctx.strokeStyle = fade('#ffb0d2', 0.45);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x + 3, height - 48, 8, 0.4, 5);
      ctx.stroke();
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un gâteau à étages ; haute, une gaufrette sur deux sucres d'orge. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [13, width - 13]) {
        box(ctx, ICING, x - 5, 8, 10, height - 8);
        for (let y = 10; y < height; y += 16) shape(ctx, HOT, [[x - 5, y + 7], [x + 5, y], [x + 5, y + 8], [x - 5, y + 15]]);
        box(ctx, fade('#ffffff', 0.45), x - 3.4, 8, 2, height - 8);
      }
      const garland = width - 40;
      for (let i = 0; i <= 6; i++) heart(ctx, i % 2 ? HOT : LILAC, 20 + (garland * i) / 6, 22 + Math.sin((i / 6) * Math.PI) * 14, 5);
    } else {
      const layers = ['#f3b795', ICING, PINK, ICING, '#f3b795', ICING, MINT];
      const step = (height - 6) / layers.length;
      layers.forEach((color, i) => box(ctx, color, 5, 6 + i * step, width - 10, step + 0.6));
      box(ctx, fade(PLUM, 0.18), width - 15, 6, 10, height - 6);
    }
    box(ctx, BISCUIT_DARK, 0, 1, width, 10);
    drip(ctx, '#e573a5', 1, 0, width - 2, 8, width);
    drip(ctx, '#ff9cc4', 1, 0, width - 2, 6, width);
    box(ctx, '#ffe2ee', 0, -0.6, width, 3);
    for (let i = 0; i < width / 9; i++) disc(ctx, sweet(i), 5 + i * 9, 5, 1.3);
  });
}

/** Château de sucre, dont le grand cœur bat au-dessus de la ville. */
function drawCastle(ctx: Context, x: number, groundY: number, time: number): void {
  const y = groundY - 44;
  const tower = (dx: number, width: number, height: number, wall: string, roof: string) => {
    const top = y - height;
    box(ctx, wall, x + dx - width / 2, top, width, height);
    box(ctx, fade(LILAC_DARK, 0.25), x + dx + width * 0.22, top, width * 0.28, height);
    drip(ctx, ICING, x + dx - width / 2 - 2, top - 2, width + 4, 4, dx);
    shape(ctx, roof, [[x + dx - width / 2 - 5, top - 1], [x + dx, top - width * 1.5], [x + dx + width / 2 + 5, top - 1]]);
    shape(ctx, fade('#ffffff', 0.35), [[x + dx - width / 2 - 2, top - 2], [x + dx, top - width * 1.5], [x + dx - width * 0.12, top - 2]]);
    heart(ctx, HOT, x + dx, top - width * 1.5 - 4, 5);
    heart(ctx, '#e88bb8', x + dx, top + 18, width * 0.17);
  };
  tower(-62, 26, 62, '#f3c3e6', PINK);
  tower(62, 26, 70, '#f3c3e6', PINK);
  tower(-34, 30, 88, '#fbd8ea', LILAC);
  tower(36, 30, 96, '#fbd8ea', LILAC);
  box(ctx, '#ffe6f0', x - 30, y - 82, 60, 82);
  drip(ctx, ICING, x - 32, y - 85, 64, 6, 3);
  box(ctx, ROSE, x - 11, y - 26, 22, 26);
  ellipse(ctx, ROSE, x, y - 26, 11, 10);
  const beat = Math.max(0, Math.sin(time * 3.2)) ** 4 * 0.09 + Math.max(0, Math.sin(time * 3.2 - 0.7)) ** 6 * 0.06;
  halo(ctx, '#ff9cc4', x, y - 116, 62, 0.5 + beat * 2);
  heart(ctx, ROSE, x, y - 114, 29 * (1 + beat));
  heart(ctx, HOT, x, y - 116, 27 * (1 + beat));
  heart(ctx, fade('#ffffff', 0.6), x - 12, y - 126, 6);
}

/** Cœurs qui montent, pétales et bulles de savon. */
function drawLove(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 80;
  const place = (drift: number) => (((drift % span) + span) % span) - 40;
  for (let i = 0; i < 26; i++) {
    const age = (time * (0.05 + hash(i) * 0.05) + hash(i + 50)) % 1;
    const x = place(hash(i + 11) * span + Math.sin(time * 0.8 + i) * 16 - camera * (0.5 + hash(i + 4) * 0.5));
    const y = height - 40 - age * (height - 20);
    heart(ctx, fade([HOT, '#ffffff', PINK, LILAC][i % 4]!, Math.sin(age * Math.PI) * 0.8), x, y, 3 + hash(i + 21) * 5, Math.sin(time * 1.2 + i) * 0.35);
  }
  for (let i = 0; i < 9; i++) {
    const age = (time * 0.06 + hash(i + 80)) % 1;
    const x = place(hash(i + 90) * span + time * 9 - camera * 0.8);
    const y = height - GROUND_DEPTH - age * height * 0.75;
    const r = 4 + hash(i + 95) * 5;
    ctx.strokeStyle = fade('#ffffff', 0.7 * Math.sin(age * Math.PI));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    disc(ctx, fade('#ffffff', 0.7 * Math.sin(age * Math.PI)), x - r * 0.4, y - r * 0.4, r * 0.2);
  }
}

/** Cringe-Sur-Saône : tout est en sucre, tout le monde s'aime, et c'est bien le problème. */
export function createCandyland(scale: number): Decor {
  return {
    layers: [createSundaes, createSaone, createVillage, createLane].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#ffffff', '#ffc4dc', '#ff8fbb'],
    snowy: false,
    grass: ['#ff9cc4', '#c7a3ee', '#ffd3e5'],
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawCastle,
    drawWeather: drawLove,
  };
}
