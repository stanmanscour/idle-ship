import { box, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { createBar, type DrinkerPose } from './drinkers';
import { hill, relief, spruce } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { drawCampfire, GLOW } from './props';

const HAZE = '#7d4638';
const INK = '#2b1d24';
const WHITE = '#fff8f0';
const SNOW = '#eef4fb';
const SNOW_SHADE = '#a9bfdd';
const LOG = '#8a5038';
const LOG_LIGHT = '#a96a48';
const LOG_DARK = '#5a3129';
const PLANK = '#b57a52';
const RED = '#d8433b';
const BLUE = '#2f5f9f';

/** Ciel de fin d'après-midi, qu'on ne voit qu'à travers les vitres. */
function createDusk(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#39508f', '#7f7fb8', '#f0a890'), 0, 0, width, height);
    const random = seeded(4);
    for (let i = 0; i < 40; i++) disc(ctx, fade('#ffffff', 0.7), random() * width, random() * horizon * 0.5, 0.8);
  });
}

const SLOPE = { width: 900, top: 96, bottom: BASE - 20 };

/** La piste, vue de loin : elle descend en lacets, éclairée par ses projecteurs. */
function pisteX(center: number, t: number): number {
  return center + Math.sin(t * 7) * (10 + t * 46);
}

function createSlope(scale: number): Layer {
  const { width, top, bottom } = SLOPE;
  const pistes = [240, 690] as const;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(9);
    for (const [x, half, peak] of [[60, 170, 60], [240, 230, 18], [470, 190, 70], [690, 240, 26], [860, 160, 74]] as const) {
      for (const shift of [-width, 0, width]) {
        const cx = x + shift;
        shape(ctx, SNOW_SHADE, [[cx - half, BASE], [cx - half * 0.4, peak + 78], [cx, peak], [cx + half * 0.44, peak + 84], [cx + half, BASE]]);
        shape(ctx, '#c9d6ec', [[cx - half, BASE], [cx - half * 0.4, peak + 78], [cx, peak], [cx + half * 0.06, peak + 60], [cx - half * 0.1, peak + 110], [cx + half * 0.02, BASE]]);
        shape(ctx, '#6f82ac', [[cx + half * 0.12, peak + 40], [cx + half * 0.24, peak + 74], [cx + half * 0.12, peak + 96]]);
      }
    }
    hill(ctx, '#c3d1e8', width, relief(width, BASE - 60, [[2, 14, 1], [5, 5, 0]]));
    for (let i = 0; i < 90; i++) {
      const x = 12 + random() * (width - 24);
      const y = 130 + random() * (bottom - 120);
      const t = (y - top) / (bottom - top);
      if (pistes.some((center) => Math.abs(x - pisteX(center, t)) < 26 + t * 34)) continue;
      spruce(ctx, random, x, y, 13 + t * 26, '#3a5672', SNOW);
    }
    for (const center of pistes) {
      const left: Point[] = [];
      const right: Point[] = [];
      for (let t = 0; t <= 1.12; t += 0.04) {
        const half = 7 + t * 24;
        left.push([pisteX(center, t) - half, top + t * (bottom - top)]);
        right.unshift([pisteX(center, t) + half, top + t * (bottom - top)]);
      }
      shape(ctx, '#ffffff', [...left, ...right]);
      // Jalons et projecteurs
      for (let i = 2; i < left.length; i += 3) {
        const [x, y] = left[i]!;
        stroke(ctx, RED, 1.2, [[x, y], [x, y - 7]]);
        halo(ctx, GLOW, x, y - 10, 20, 0.5);
        disc(ctx, WHITE, x, y - 9, 1.2);
      }
    }
  });
  return {
    ...painting,
    depth: 0.03,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [p, center] of pistes.entries()) {
        for (let i = 0; i < 6; i++) {
          const t = (time * (0.05 + hash(i + p * 9) * 0.04) + hash(i + p * 20)) % 1;
          const x = pisteX(center, t) + Math.sin(time * 2.4 + i * 2) * (3 + t * 13);
          if (!isVisible(x)) continue;
          const y = SLOPE.top + t * (SLOPE.bottom - SLOPE.top);
          const size = 0.4 + t * 0.9;
          const lean = Math.cos(time * 2.4 + i * 2);
          const color = [RED, '#2f8f8a', '#7a57b0', BLUE, '#e8729a', '#e0733f'][i]!;
          for (const dy of [0, 2.4]) stroke(ctx, INK, 0.9 * size, [[x - 7 * size, y + dy * size], [x + 7 * size, y + (dy + lean) * size]]);
          stroke(ctx, color, 4.4 * size, [[x, y - 2 * size], [x - lean * 2.4 * size, y - 11 * size]]);
          disc(ctx, INK, x - lean * 3 * size, y - 15 * size, 2.7 * size);
          disc(ctx, fade('#ffffff', 0.8), x - lean * 9 * size, y, 2 * size);
        }
      }
    },
  };
}

const WINDOWS: readonly (readonly [x: number, width: number])[] = [[70, 300], [640, 250], [980, 170]];
const PANE = { top: 50, bottom: 192 };

function snowySill(ctx: Context, x: number, width: number): void {
  const points: Point[] = [[x, PANE.bottom]];
  for (let dx = 0; dx <= width; dx += 10) points.push([x + dx, PANE.bottom - 5 - Math.sin(dx * 0.06 + x) * 2.6 - (Math.abs(dx - width / 2) / width) * 15]);
  points.push([x + width, PANE.bottom]);
  shape(ctx, SNOW, points);
}

/** Mur de rondins, percé de grandes baies : tout ce qu'on voit au travers est dehors. */
function createLogWall(scale: number): Layer {
  const width = 1240;
  const painting = paint(width, BASE + 130, scale, (ctx) => {
    ctx.translate(0, 130);
    for (let y = -130; y < BASE; y += 17) {
      box(ctx, LOG, 0, y, width, 17);
      box(ctx, LOG_LIGHT, 0, y + 2, width, 3);
      box(ctx, LOG_DARK, 0, y + 14.6, width, 2.4);
    }
    const random = seeded(61);
    for (let i = 0; i < 60; i++) ellipse(ctx, fade(LOG_DARK, 0.5), random() * width, -120 + Math.floor(random() * 23) * 17 + 8, 3.6, 1.8);
    for (const [x, w] of WINDOWS) {
      box(ctx, LOG_DARK, x - 9, PANE.top - 9, w + 18, PANE.bottom - PANE.top + 18);
      box(ctx, PLANK, x - 6, PANE.top - 6, w + 12, PANE.bottom - PANE.top + 12);
      ctx.clearRect(x, PANE.top, w, PANE.bottom - PANE.top);
      // Buée et givre dans les coins : la piste se devine
      box(ctx, fade('#ffd9c0', 0.07), x, PANE.top, w, PANE.bottom - PANE.top);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, PANE.top, w, PANE.bottom - PANE.top);
      ctx.clip();
      for (const [cx, cy] of [[x, PANE.top], [x + w, PANE.top], [x, PANE.bottom], [x + w, PANE.bottom]] as const) halo(ctx, '#ffffff', cx, cy, 56, 0.6);
      ctx.restore();
      snowySill(ctx, x, w);
      const panes = Math.round(w / 82);
      for (let i = 1; i < panes; i++) box(ctx, PLANK, x + (w / panes) * i - 2, PANE.top, 4, PANE.bottom - PANE.top);
      box(ctx, PLANK, x - 12, PANE.bottom, w + 24, 6);
      // Rideaux vichy
      for (const side of [0, 1]) {
        const at = x + side * w;
        const inward = side ? -1 : 1;
        shape(ctx, RED, [[at - inward * 8, PANE.top - 8], [at + inward * 30, PANE.top - 8], [at + inward * 9, PANE.bottom - 42], [at + inward * 12, PANE.bottom + 4], [at - inward * 8, PANE.bottom + 4]]);
        for (let n = 0; n < 6; n++) stroke(ctx, fade(WHITE, 0.5), 2, [[at - inward * 8, PANE.top + n * 24], [at + inward * Math.max(8, 27 - n * 5), PANE.top + n * 24]]);
      }
      box(ctx, LOG_DARK, x - 16, PANE.top - 12, w + 32, 4);
    }
    // Skis croisés et trophée
    for (const x of [468, 1194]) {
      for (const side of [-1, 1]) {
        stroke(ctx, side < 0 ? RED : BLUE, 5, [[x - side * 26, 164], [x + side * 24, 62], [x + side * 31, 55]]);
        stroke(ctx, WHITE, 1, [[x - side * 20, 152], [x + side * 18, 74]]);
      }
      disc(ctx, WHITE, x, 114, 8);
      disc(ctx, RED, x, 114, 5);
    }
    shape(ctx, PLANK, [[546, 78], [584, 78], [590, 104], [565, 124], [540, 104]]);
    for (const side of [-1, 1]) {
      stroke(ctx, WHITE, 3, [[565 + side * 5, 86], [565 + side * 20, 68], [565 + side * 24, 48]]);
      stroke(ctx, WHITE, 2.4, [[565 + side * 18, 71], [565 + side * 34, 62]]);
    }
    ellipse(ctx, '#7a4a38', 565, 96, 9, 14);
    ellipse(ctx, INK, 565, 107, 4, 3);
    for (const side of [-1, 1]) disc(ctx, INK, 565 + side * 4, 93, 1.3);
    // Le trophée porte aussi le bonnet
    shape(ctx, RED, [[555, 86], [560, 76], [570, 76], [575, 86]]);
    disc(ctx, WHITE, 565, 75, 3);
    box(ctx, LOG_DARK, 0, BASE - 26, width, 26);
    mist(ctx, width, 150, BASE, 0.4, HAZE);
  });
  // Dépasse en hauteur : le mur monte jusqu'au plafond
  return { ...painting, depth: 0.1, chimneys: [] };
}

/** Le comptoir : fûts, tireuse, bouteilles et tabourets occupés. */
function createCounter(scale: number): Layer {
  const width = 1220;
  const bar = createBar(scale, HAZE, 0.22);
  const stools = Array.from({ length: 10 }, (_, i) => 126 + i * 46);
  const painting = paint(width, BASE, scale, (ctx) => {
    box(ctx, '#8f5a42', 0, BASE - 24, width, 24);
    // Étagère éclairée
    halo(ctx, GLOW, 330, BASE - 116, 150, 0.45);
    const shelf = BASE - 98;
    for (let i = 0; i < 26; i++) {
      const h = 13 + hash(i) * 8;
      const x = 214 + i * 9;
      box(ctx, ['#3f8f5a', '#c9643f', '#8fb0d0', '#a33c50'][Math.floor(hash(i * 3) * 4)]!, x, shelf - h, 5.6, h);
      box(ctx, WHITE, x + 1.6, shelf - h - 4, 2.4, 4);
    }
    box(ctx, LOG_DARK, 206, shelf, 246, 3.6);
    // Ardoise
    box(ctx, LOG_DARK, 92, BASE - 142, 88, 62);
    box(ctx, '#2f3b38', 95, BASE - 139, 82, 56);
    ctx.fillStyle = WHITE;
    ctx.textAlign = 'center';
    ctx.font = '15px "Pirata One", serif';
    ctx.fillText('Vin chaud', 136, BASE - 121);
    ctx.fillText('Génépi', 136, BASE - 105);
    ctx.fillText('Eau (non)', 136, BASE - 89);
    // Cheminée
    shape(ctx, '#8b7f86', [[820, BASE - 14], [826, BASE - 92], [846, BASE - 104], [852, BASE - 230], [928, BASE - 230], [934, BASE - 104], [954, BASE - 92], [960, BASE - 14]]);
    for (let i = 0; i < 46; i++) ellipse(ctx, i % 2 ? '#a3969a' : '#74686f', 836 + hash(i) * 108, BASE - 22 - hash(i + 50) * 190, 8 + hash(i + 9) * 5, 5.4);
    box(ctx, PLANK, 816, BASE - 100, 148, 8);
    shape(ctx, INK, [[850, BASE - 14], [850, BASE - 64], [868, BASE - 78], [912, BASE - 78], [930, BASE - 64], [930, BASE - 14]]);
    for (const [x, color] of [[836, RED], [872, '#3f8f5a'], [908, BLUE], [940, RED]] as const) shape(ctx, color, [[x - 5, BASE - 92], [x + 5, BASE - 92], [x + 5, BASE - 80], [x + 11, BASE - 74], [x + 4, BASE - 71], [x - 5, BASE - 76]]);
    mist(ctx, width, BASE - 60, BASE, 0.2, HAZE);
  });
  const counter = paint(500, 66, scale, (ctx) => {
    box(ctx, LOG_DARK, 6, 10, 488, 56);
    for (let x = 10; x < 490; x += 24) box(ctx, LOG, x, 16, 21, 50);
    box(ctx, PLANK, 0, 4, 500, 8);
    box(ctx, '#d79b6e', 0, 3, 500, 2);
  });
  return {
    ...painting,
    depth: 0.34,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(890)) drawCampfire(ctx, 890, BASE - 16, time);
      if (![90, 200, 330, 460, 590].some(isVisible)) return;
      // Le patron derrière, qui essuie
      bar.drinker(ctx, 3, 330 + Math.sin(time * 0.5) * 70, BASE - 44, 1, Math.sin(time * 0.5) > 0.6 ? 'cheers' : 'chat');
      ctx.drawImage(counter.image, 90, BASE - 80, counter.width, counter.height);
      for (const x of [250, 262, 274]) {
        box(ctx, '#d9c9c0', x, BASE - 95, 4, 18);
        box(ctx, x === 262 ? RED : INK, x - 1, BASE - 104, 6, 10);
      }
      stools.forEach((x, i) => {
        if (!isVisible(x)) return;
        stroke(ctx, INK, 2.4, [[x, BASE - 32], [x, BASE - 12]]);
        box(ctx, PLANK, x - 9, BASE - 34, 18, 4);
        const mood = Math.sin(time * 0.8 + i * 2.1);
        bar.drinker(ctx, i * 5 + 1, x, BASE - 17, 0.92, mood > 0.75 ? 'cheers' : mood > 0.2 ? 'drink' : 'chat', Math.sin(time * 1.3 + i) * 0.05);
      });
    },
  };
}

const FLASHER = 640;
const TABLES = [150, 420, 1010] as const;
const SHOTSKI = 820;

/** Il ouvre deux secondes sur sept. */
const isOpen = (time: number) => time % 7 > 4.6 && time % 7 < 6.8;

/** La salle : tables à fondue, planche à shots, et le monsieur en peignoir au milieu. */
function createRoom(scale: number): Layer {
  const width = 1280;
  const bar = createBar(scale, HAZE, 0.05);
  const table = paint(120, 60, scale, (ctx) => {
    box(ctx, PLANK, 4, 26, 112, 7);
    box(ctx, '#d79b6e', 4, 25, 112, 2);
    for (const x of [16, 98]) stroke(ctx, LOG_DARK, 4.6, [[x, 33], [x + (x < 50 ? -5 : 5), 59]]);
    // Fondue
    stroke(ctx, INK, 1.6, [[50, 25], [54, 19], [66, 19], [70, 25]]);
    shape(ctx, RED, [[46, 9], [74, 9], [70, 19], [50, 19]]);
    ellipse(ctx, '#ffd9b0', 60, 9, 14, 3);
    for (const [x, lean] of [[52, -8], [62, 5], [68, 10]] as const) stroke(ctx, '#d9c9c0', 1.2, [[x, 9], [x + lean, -1]]);
    for (const x of [22, 34, 88, 100]) {
      box(ctx, '#e08a45', x, 16, 6, 9);
      box(ctx, WHITE, x - 0.6, 14, 7.2, 3);
    }
  });
  const painting = paint(width, BASE, scale, (ctx) => {
    box(ctx, '#a0684a', 0, BASE - 12, width, 12);
    // Tapis en peau, sous la vedette
    ellipse(ctx, '#ead9d0', FLASHER, BASE - 4, 62, 5);
  });
  return {
    ...painting,
    depth: 0.62,
    chimneys: [],
    animate(ctx, time, isVisible) {
      TABLES.forEach((x, t) => {
        if (![-60, 0, 60].some((dx) => isVisible(x + dx))) return;
        for (let i = 0; i < 4; i++) {
          const toast = Math.sin(time * 0.9 + t * 2) > 0.7;
          const pose: DrinkerPose = toast ? 'cheers' : Math.sin(time * 1.1 + i * 2 + t) > 0.4 ? 'drink' : 'chat';
          bar.drinker(ctx, i + t * 3, x - 57 + i * 38, BASE - 6 - (toast ? Math.abs(Math.sin(time * 7)) * 3 : 0), 1.06, pose, Math.sin(time * 1.4 + i) * 0.05);
        }
        ctx.drawImage(table.image, x - 60, BASE - 60, table.width, table.height);
        for (let i = 0; i < 3; i++) {
          const age = (time * 0.4 + i / 3) % 1;
          ellipse(ctx, fade(WHITE, 0.3 * (1 - age)), x + Math.sin(time + i * 2) * 5, BASE - 58 - age * 30, 4 + age * 6, 3 + age * 4);
        }
      });
      // Quatre verres vissés sur un ski, tout le monde boit en même temps
      if ([-60, 0, 60].some((dx) => isVisible(SHOTSKI + dx))) {
        const lift = Math.max(0, Math.sin(time * 1.2));
        for (let i = 0; i < 4; i++) bar.drinker(ctx, i + 2, SHOTSKI - 54 + i * 36, BASE - 4, 1.06, 'drink', -lift * 0.05);
        const y = BASE - 33 - lift * 9;
        stroke(ctx, BLUE, 4.6, [[SHOTSKI - 82, y], [SHOTSKI + 78, y], [SHOTSKI + 88, y - 6]]);
        stroke(ctx, WHITE, 1, [[SHOTSKI - 74, y], [SHOTSKI + 70, y]]);
        for (let i = 0; i < 4; i++) box(ctx, fade('#c9f0e0', 0.95), SHOTSKI - 58 + i * 36, y - 9, 6, 7);
      }
      if ([-70, 0, 70].some((dx) => isVisible(FLASHER + dx))) {
        const open = isOpen(time);
        [-66, -40, 42, 68].forEach((dx, i) => {
          const hop = open ? Math.abs(Math.sin(time * 9 + i)) * 2.4 : 0;
          bar.drinker(ctx, i + 1, FLASHER + dx + (open ? Math.sign(dx) * 5 : 0), BASE - 4 - hop, 1.06, open ? (i === 3 ? 'cheers' : 'shocked') : i % 2 ? 'drink' : 'chat', open ? Math.sign(dx) * 0.1 : 0);
        });
        bar.flasher(ctx, FLASHER, BASE - 3, 1.24, open);
      }
    },
  };
}

/** Devant : râtelier à skis, bottes qui sèchent et saint-bernard. */
function createFront(scale: number): Layer {
  const width = 1380;
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const x of [90, 830]) {
      for (let i = 0; i < 6; i++) {
        const sx = x + i * 13;
        const color = [RED, BLUE, '#3f8f5a', '#e8729a', '#7a57b0', '#2f8f8a'][i]!;
        stroke(ctx, color, 4.6, [[sx, BASE - 3], [sx, BASE - 88 - (i % 3) * 8], [sx + 5, BASE - 97 - (i % 3) * 8]]);
        box(ctx, INK, sx - 2.6, BASE - 46, 5.2, 9);
      }
      for (const y of [BASE - 26, BASE - 66]) box(ctx, LOG_DARK, x - 9, y, 84, 5);
    }
    // Saint-bernard et son tonnelet
    for (const x of [470]) {
      ellipse(ctx, WHITE, x, BASE - 13, 33, 13);
      ellipse(ctx, '#a35f3c', x - 9, BASE - 18, 20, 9);
      ellipse(ctx, WHITE, x + 33, BASE - 21, 12, 11);
      ellipse(ctx, '#a35f3c', x + 26, BASE - 22, 5, 9, 0.3);
      ellipse(ctx, '#7a4630', x + 40, BASE - 26, 4, 5);
      ellipse(ctx, INK, x + 44, BASE - 19, 3, 2.2);
      stroke(ctx, INK, 1.1, [[x + 33, BASE - 24], [x + 37, BASE - 23]]);
      box(ctx, PLANK, x + 21, BASE - 10, 15, 9);
      for (const dx of [23, 32]) box(ctx, INK, x + dx, BASE - 10, 1.6, 9);
      for (const dx of [-16, 14]) ellipse(ctx, WHITE, x + dx, BASE - 3, 10, 4);
    }
    // Bottes et flaque de neige fondue
    ellipse(ctx, fade('#a9cfe8', 0.8), 1130, BASE - 1, 52, 3.4);
    for (let i = 0; i < 6; i++) {
      const x = 1090 + i * 15;
      shape(ctx, [RED, INK, BLUE][Math.floor(i / 2)]!, [[x, BASE - 1], [x - 1, BASE - 21], [x + 8, BASE - 21], [x + 9, BASE - 10], [x + 14, BASE - 7], [x + 14, BASE - 1]]);
      for (const y of [16, 11]) box(ctx, WHITE, x, BASE - y, 8, 1.4);
    }
    // Luge oubliée
    for (const x of [1270]) {
      for (const y of [0, 5]) box(ctx, PLANK, x, BASE - 17 - y, 74, 3);
      stroke(ctx, LOG_DARK, 3, [[x, BASE - 2], [x + 72, BASE - 2], [x + 84, BASE - 14], [x + 78, BASE - 22]]);
      for (const dx of [10, 58]) stroke(ctx, LOG_DARK, 2.4, [[x + dx, BASE - 2], [x + dx, BASE - 16]]);
    }
  });
  return { ...painting, depth: 1, chimneys: [] };
}

/** Plancher, neige tassée, et les marmottes qui essaient de dormir. */
function createGround(scale: number): Painting {
  const width = 900;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    box(ctx, vertical(ctx, 12, GROUND_DEPTH, '#cfdcf0', '#8ba3cc', '#5b709f'), 0, 0, width, GROUND_DEPTH);
    const random = seeded(3);
    for (let i = 0; i < 40; i++) ellipse(ctx, fade('#ffffff', 0.4), random() * width, 18 + random() * 60, 3 + random() * 9, 1.6 + random() * 2);
    for (const x of [250, 700]) {
      ellipse(ctx, '#4b3340', x, 52, 66, 25);
      ellipse(ctx, '#5f4048', x, 55, 58, 19);
      for (const dx of [-24, 20]) {
        ellipse(ctx, '#a9744f', x + dx, 60, 20, 11);
        disc(ctx, '#a9744f', x + dx + 15, 54, 8);
        disc(ctx, '#7a4c38', x + dx + 11, 47, 2.4);
        ellipse(ctx, '#e6c0a0', x + dx + 20, 56, 4.4, 3.4);
        disc(ctx, INK, x + dx + 23, 54.6, 1.3);
        stroke(ctx, INK, 1, [[x + dx + 14, 53], [x + dx + 18, 53]]);
        // Boules Quies
        disc(ctx, '#ff8fae', x + dx + 10, 50.6, 1.7);
      }
      ctx.fillStyle = WHITE;
      ctx.font = '13px "Pirata One", serif';
      ctx.fillText('Zzz', x + 44, 40);
    }
    // Fûts en réserve
    for (const x of [452, 486]) {
      ellipse(ctx, LOG_DARK, x, 52, 16, 18);
      ellipse(ctx, PLANK, x, 52, 13, 15);
      box(ctx, INK, x - 2, 56, 4, 6);
    }
    box(ctx, LOG_DARK, 0, 0, width, 13);
    for (let x = 0; x < width; x += 45) {
      box(ctx, (x / 45) % 2 ? PLANK : '#a56c47', x, 0, 44, 8);
      disc(ctx, LOG_DARK, x + 4, 4, 0.8);
    }
    box(ctx, '#dca27a', 0, -0.6, width, 2);
  });
}

function createForeground(scale: number): Layer {
  const width = 1400;
  const height = 70;
  const color = '#26171c';
  const painting = paint(width, height, scale, (ctx) => {
    for (const start of [150, 690, 1140]) {
      box(ctx, color, start - 40, height - 12, 180, 12);
      for (let i = 0; i < 4; i++) {
        const x = start - 20 + i * 38;
        box(ctx, color, x, height - 38, 18, 28);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.4;
        ctx.strokeRect(x + 18, height - 33, 8, 14);
        for (const dx of [2, 9, 16]) disc(ctx, color, x + dx, height - 39, 5);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, des caisses de bière ; haute, une mezzanine de chalet. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [4, width - 13]) {
        box(ctx, LOG_DARK, x, 4, 9, height);
        box(ctx, LOG_LIGHT, x + 1.6, 4, 2, height);
      }
      stroke(ctx, LOG, 5, [[10, 40], [34, 13]]);
      stroke(ctx, LOG, 5, [[width - 10, 40], [width - 34, 13]]);
      for (let x = 24; x < width - 20; x += 24) {
        shape(ctx, (x / 24) % 2 ? RED : WHITE, [[x - 9, 12], [x + 9, 12], [x, 27]]);
      }
      box(ctx, LOG, 0, 0, width, 12);
      box(ctx, LOG_LIGHT, 0, 3, width, 2);
    } else {
      const count = Math.max(1, Math.round(width / 44));
      const size = (width - 4) / count;
      for (let i = 0; i < count; i++) {
        const x = 2 + i * size;
        box(ctx, LOG_DARK, x, 0, size - 1, height);
        for (let y = 3; y < height - 4; y += 12) box(ctx, y % 24 === 3 ? PLANK : LOG_LIGHT, x + 2, y, size - 5, 9);
      }
    }
    box(ctx, '#e8b48c', 0, -1, width, 3.2);
  });
}

/** Télécabines qui montent derrière la vitre. */
function drawGondolas(ctx: Context, x: number, groundY: number, time: number): void {
  const at = (t: number): Point => [x - 330 + t * 660, groundY - 112 - t * 90];
  stroke(ctx, fade(INK, 0.7), 1.1, [at(0), at(1)]);
  for (let i = 0; i < 5; i++) {
    const [cx, cy] = at((time * 0.018 + i / 5) % 1);
    stroke(ctx, INK, 1, [[cx, cy], [cx, cy + 7]]);
    ctx.fillStyle = i % 2 ? RED : BLUE;
    ctx.beginPath();
    ctx.roundRect(cx - 9, cy + 7, 18, 15, 4);
    ctx.fill();
    box(ctx, '#ffe0c4', cx - 7, cy + 10, 14, 6);
  }
}

/** Suspensions en bois de cerf et poussière dorée du soir. */
function drawLamps(ctx: Context, { width, height, camera, time }: View): void {
  const gap = 210;
  const shift = camera * 0.5;
  for (let i = Math.floor(shift / gap) - 1; i * gap - shift < width + 100; i++) {
    const x = i * gap - shift + 60 + Math.sin(time * 0.8 + i) * 2;
    const y = height * 0.13;
    stroke(ctx, INK, 1.4, [[x, 0], [x, y]]);
    halo(ctx, GLOW, x, y + 6, 92, 0.42);
    shape(ctx, RED, [[x - 15, y + 7], [x - 6, y - 5], [x + 6, y - 5], [x + 15, y + 7]]);
    disc(ctx, '#ffe6cc', x, y + 8, 4);
  }
  const span = width + 20;
  for (let i = 0; i < 18; i++) {
    const drift = hash(i) * span - camera * 0.7 + Math.sin(time * 0.5 + i) * 14;
    disc(ctx, fade('#ffd9b8', 0.3 + Math.sin(time + i) * 0.2), (((drift % span) + span) % span) - 10, height * (0.2 + hash(i + 30) * 0.5) + Math.sin(time * 0.7 + i * 2) * 8, 1);
  }
}

/** Après-ski : dehors la piste, dedans ceux qui n'y retourneront pas. */
export function createSkiBar(scale: number): Decor {
  return {
    layers: [createSlope, createLogWall, createCounter, createRoom, createFront].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: SNOW,
    dust: [WHITE, SNOW_SHADE, '#dca27a'],
    snowy: false,
    sky: (width, height, horizon) => createDusk(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawGondolas,
    drawWeather: drawLamps,
  };
}

