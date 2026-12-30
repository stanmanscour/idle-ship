import type { ColossusKind } from '../game/world';
import { along, HORN, INK, limb, STEEL, type Curve } from './colossi/anatomy';
import { drawGorilla, drawGreatBlackbird, drawMoose, drawOyster, drawSnake } from './colossi/beasts';
import { drawCrowd, drawCupid, drawHost, drawNavi, drawPresident, drawSister, drawSnowboarder } from './colossi/people';
import { drawCake, drawCalendar, drawDie, drawJail, drawMouth, drawSpeaker, drawStopwatch, drawTornado, drawWave } from './colossi/things';
import { box, disc, fade, hash, RED, RED_DARK, RED_LIGHT, seeded, shape, SNOW, snowCap, stroke, type Context, type Point } from './paint';

const SCALE = '#a67d40';
const SCALE_LIGHT = '#d3aa60';
const SCALE_DARK = '#684a30';
const MEMBRANE = '#8a5148';
const MEMBRANE_DARK = '#5f3740';

function dragonWing(ctx: Context, x: number, y: number, flap: number, size: number, skin: string, bone: string): void {
  const s = (px: number, py: number): Point => [x + px * size, y + (py + flap * px * 0.12) * size];
  const wrist = s(12, -72);
  const tips = [s(44, -98), s(82, -70), s(92, -30), s(66, -2)];
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(...wrist);
  ctx.lineTo(...tips[0]!);
  for (let i = 1; i < tips.length; i++) {
    const [px, py] = tips[i - 1]!;
    const [qx, qy] = tips[i]!;
    ctx.quadraticCurveTo((px + qx) / 2 - 13 * size, (py + qy) / 2 + 9 * size, qx, qy);
  }
  ctx.quadraticCurveTo(x + 34 * size, y - 8 * size, x + 8, y + 10);
  ctx.closePath();
  ctx.fill();
  for (const tip of tips) stroke(ctx, bone, 2 * size, [wrist, [(wrist[0] + tip[0]) / 2 + 3, (wrist[1] + tip[1]) / 2 - 3], tip]);
  stroke(ctx, bone, 5 * size, [[x, y], s(-4, -38), wrist]);
  shape(ctx, HORN, [wrist, [wrist[0] - 7 * size, wrist[1] - 11 * size], [wrist[0] + 4 * size, wrist[1] - 3 * size]]);
}

function dragonLeg(ctx: Context, color: string, x: number, y: number): void {
  limb(ctx, color, [[x, y], [x - 12, y + 16], [x + 12, y + 30], [x + 1, -7]], 13, 5);
  shape(ctx, color, [[x - 5, -9], [x + 7, -9], [x + 8, 0], [x - 14, 0], [x - 12, -4]]);
  for (const claw of [-13, -7, -1]) shape(ctx, HORN, [[x + claw, -4], [x + claw + 3, -1], [x + claw - 5, 1]]);
}

/** Dragonne aux écailles d'ocre, crachant un feu rouge par bouffées. */
function drawDragon(ctx: Context, time: number): void {
  const breath = Math.sin(time * 1.6);
  const flap = Math.sin(time * 2.1);
  const blast = Math.max(0, Math.sin(time * 1.15) - 0.35) / 0.65;
  dragonWing(ctx, 14, -78, flap, 0.86, MEMBRANE_DARK, SCALE_DARK);
  dragonLeg(ctx, SCALE_DARK, 38, -44);
  dragonLeg(ctx, SCALE_DARK, -18, -44);

  const tail: Curve = [[46, -56], [92, -52], [70, 0], [98, -14 + flap * 3]];
  limb(ctx, SCALE, tail, 18, 1.6);
  const body: Curve = [[-22, -66], [0, -80 - breath], [28, -76 - breath], [50, -56]];
  limb(ctx, SCALE, body, 24, 21);
  const neck: Curve = [[-26, -70], [-70, -84], [-22, -128], [-58, -134 + breath * 2]];
  limb(ctx, SCALE, neck, 20, 8);
  limb(ctx, SCALE_LIGHT, body, 13, 10, [-2, -9]);
  limb(ctx, SCALE_LIGHT, neck, 10, 3.5, [3, -5]);
  for (let i = 0; i <= 9; i++) {
    const [x, y] = along(neck, i / 9);
    const r = 19 - i * 1.25;
    stroke(ctx, SCALE_DARK, 1.2, [[x - r * 0.95, y + r * 0.1], [x - r * 0.4, y + r * 0.62]]);
  }
  for (let i = 0; i < 70; i++) {
    const [x, y] = along(body, hash(i));
    const dy = (hash(i + 80) - 0.4) * 34;
    stroke(ctx, fade(SCALE_DARK, 0.65), 0.9, [[x - 2.4, y + dy], [x, y + dy + 1.8], [x + 2.4, y + dy]]);
  }
  // Crête dorsale
  for (const [curve, radius, count] of [[neck, [18, 8], 9], [body, [23, 21], 7], [tail, [17, 3], 9]] as const) {
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const [x, y] = along(curve, t);
      const r = radius[0] + (radius[1] - radius[0]) * t;
      const side = curve === neck ? 0.7 : 0.1;
      shape(ctx, SCALE_DARK, [[x + r * side - 3, y - r * 0.85], [x + r * side + 5, y - r * 0.9 - 8], [x + r * side + 4, y - r * 0.75]]);
    }
  }
  dragonLeg(ctx, SCALE, 48, -46);
  dragonLeg(ctx, SCALE, -8, -46);
  dragonWing(ctx, 4, -84, flap, 1, MEMBRANE, SCALE);

  ctx.save();
  ctx.translate(-58, -134 + breath * 2);
  const jaw = 3 + blast * 9;
  if (blast > 0) {
    for (let i = 0; i < 34; i++) {
      const age = (hash(i) + time * 1.9) % 1;
      const reach = age * 62 * (0.4 + blast * 0.6);
      const y = 5 + age * 5 + (hash(i + 50) - 0.5) * age * 34;
      const size = (2 + age * 9) * blast;
      shape(ctx, i % 4 === 0 ? RED_LIGHT : i % 4 === 1 ? RED_DARK : RED, [[-25 - reach, y - size * 0.5], [-20 - reach + size * 1.6, y], [-25 - reach, y + size * 0.6], [-29 - reach - size, y]]);
    }
  }
  for (const [x, y, dx, dy] of [[8, -6, 27, -15], [9, -2, 25, -4], [7, 3, 19, 6]] as const) {
    shape(ctx, HORN, [[x, y - 2.4], [x + dx * 0.6, y + dy * 0.45 - 2], [x + dx, y + dy], [x + dx * 0.5, y + dy * 0.5 + 2.4], [x, y + 3]]);
  }
  shape(ctx, SCALE_DARK, [[6, 4], [-8, 5 + jaw * 0.5], [-27, 4 + jaw], [-26, 7 + jaw], [-8, 10 + jaw * 0.5], [6, 10]]);
  shape(ctx, SCALE, [[11, -7], [2, -12], [-8, -10], [-15, -5], [-27, -4], [-31, 0], [-29, 4], [-12, 5], [8, 8]]);
  shape(ctx, SCALE_LIGHT, [[8, -7], [2, -11], [-8, -9], [-15, -4], [-27, -3], [-14, -1.6], [-4, -4]]);
  for (let i = 0; i < 6; i++) shape(ctx, SNOW, [[-27 + i * 3.4, 3.6], [-24.6 + i * 3.4, 3.8], [-26 + i * 3.4, 7.4]]);
  disc(ctx, INK, -28, -0.8, 0.9);
  disc(ctx, INK, -7, -4.6, 2.7);
  disc(ctx, RED, -7.3, -4.6, 1.8);
  box(ctx, INK, -7.7, -6.2, 0.8, 3.2);
  ctx.restore();
}

/** Cyclope qui brandit un poteau électrique arraché. */
function drawCyclops(ctx: Context, time: number): void {
  const skin = '#8d7d92';
  const light = '#b3a2b2';
  const dark = '#5f5268';
  const breath = Math.sin(time * 1.8) * 1.4;
  const swing = Math.sin(time * 1.5) * 0.16;

  for (const [x, color] of [[20, dark], [-16, skin]] as const) {
    limb(ctx, color, [[x * 0.9, -62], [x - 6, -42], [x + 7, -30], [x, -8]], 15, 10);
    shape(ctx, color, [[x - 10, -12], [x + 11, -12], [x + 13, 0], [x - 20, 0], [x - 19, -6]]);
    for (const toe of [-18, -12, -6]) disc(ctx, light, x + toe, -2.4, 2.4);
  }
  // Bras arrière et massue
  ctx.save();
  ctx.translate(26, -112);
  ctx.rotate(swing);
  limb(ctx, dark, [[0, 0], [20, 8], [30, -10], [22, -26]], 13, 8);
  ctx.translate(22, -28);
  ctx.rotate(0.35);
  shape(ctx, '#3f5376', [[-4, 30], [-5, -62], [5, -62], [4, 30]]);
  for (const y of [-54, -42]) {
    box(ctx, '#3f5376', -20, y, 40, 4);
    for (const x of [-18, -10, 8, 16]) box(ctx, '#2a3b5c', x, y - 5, 3, 5);
  }
  stroke(ctx, '#2a3b5c', 1, [[-18, -58], [-26, -34], [-22, -14 + swing * 30]]);
  stroke(ctx, '#2a3b5c', 1, [[18, -46], [27, -22], [21, 2 - swing * 30]]);
  disc(ctx, dark, 0, 0, 9);
  ctx.restore();

  shape(ctx, skin, [[-34, -116 - breath], [-14, -128 - breath], [18, -128 - breath], [36, -114 - breath], [33, -84], [27, -56], [-25, -56], [-33, -82]]);
  shape(ctx, light, [[-34, -116 - breath], [-14, -128 - breath], [2, -127 - breath], [-6, -102], [-28, -98]]);
  shape(ctx, dark, [[18, -126 - breath], [36, -114 - breath], [33, -84], [27, -56], [12, -56], [20, -90]]);
  stroke(ctx, dark, 1.4, [[-24, -97], [-12, -93], [0, -98], [11, -93]]);
  for (const y of [-84, -74]) stroke(ctx, dark, 1, [[-14, y], [-4, y + 2.4], [7, y]]);
  // Bandoulière cloutée et pagne de fourrure
  shape(ctx, '#2b2433', [[-31, -113], [-22, -119], [28, -66], [25, -57]]);
  for (let i = 0; i < 7; i++) disc(ctx, SNOW, -23 + i * 7.6, -112 + i * 7.6, 1.5);
  const fur: Point[] = [[-28, -66], [30, -66]];
  for (let i = 0; i <= 12; i++) fur.push([31 - i * 5, i % 2 ? -36 - hash(i) * 6 : -46]);
  shape(ctx, '#3b3140', fur);
  for (let i = 0; i < 9; i++) stroke(ctx, '#5a4c5e', 1, [[-22 + i * 6, -62], [-23 + i * 6, -50]]);

  // Tête enfoncée dans les épaules
  ctx.save();
  ctx.translate(-9, -134 - breath);
  shape(ctx, skin, [[-17, -8], [-9, -20], [9, -20], [18, -8], [17, 9], [6, 17], [-12, 16], [-18, 5]]);
  shape(ctx, dark, [[9, -20], [18, -8], [17, 9], [6, 17], [8, 0]]);
  shape(ctx, dark, [[16, -5], [24, -8], [22, 3], [16, 5]]);
  shape(ctx, HORN, [[-3, -18], [1, -34], [7, -18]]);
  disc(ctx, dark, -5, -4, 9);
  disc(ctx, SNOW, -5.4, -4, 7.4);
  disc(ctx, RED, -7.4 + Math.sin(time * 0.9), -3.4, 4);
  disc(ctx, INK, -8 + Math.sin(time * 0.9), -3.4, 1.9);
  shape(ctx, dark, [[-15, -11], [5, -13], [5, -9], [-14, -7.4]]);
  shape(ctx, INK, [[-14, 8], [5, 7], [3, 12], [-11, 12.6]]);
  for (const x of [-12, -4, 2]) shape(ctx, HORN, [[x, 12], [x + 3, 12], [x + 1.4, 6]]);
  ctx.restore();

  limb(ctx, skin, [[-30, -110 - breath], [-46, -92], [-44, -74], [-34 + swing * 20, -62]], 12, 8);
  disc(ctx, light, -34 + swing * 20, -60, 9);
  for (let i = 0; i < 4; i++) stroke(ctx, dark, 1, [[-41 + i * 4 + swing * 20, -57], [-41 + i * 4 + swing * 20, -52.4]]);
}

/** Mur de briques qui se déchausse à mesure qu'on le frappe. `damage` va de 0 à 1. */
function drawWall(ctx: Context, damage: number, snowy: boolean): void {
  const rows = 15;
  const brick = { width: 16, height: 8 };
  shape(ctx, '#4a2832', [[32, 0], [32, -120], [42, -114], [42, 0]]);
  box(ctx, '#5b3a40', -32, -120, 64, 120);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < 5; col++) {
      const id = row * 5 + col;
      const left = Math.max(-32, -32 + col * brick.width - (row % 2 ? 8 : 0));
      const right = Math.min(32, -32 + (col + 1) * brick.width - (row % 2 ? 8 : 0));
      if (right <= left) continue;
      const y = -(row + 1) * brick.height;
      if (hash(id + 3) < damage * 0.55) {
        box(ctx, '#2a1a24', left, y, right - left, brick.height);
        continue;
      }
      box(ctx, ['#a4524a', '#93453f', '#b1604f', '#87403f'][Math.floor(hash(id) * 4)]!, left + 0.6, y + 0.6, right - left - 1.2, brick.height - 1.2);
      box(ctx, fade('#e0a08c', 0.4), left + 0.6, y + 0.6, right - left - 1.2, 1);
    }
  }
  // Visage impassible, tagué à la bombe
  for (const x of [-14, 8]) disc(ctx, SNOW, x, -78, 3.4);
  stroke(ctx, SNOW, 2.6, [[-16, -60], [-4, -61], [11, -60]]);
  if (snowy) snowCap(ctx, seeded(6), -33, -120, 75, 7);
}

/** Livre grand ouvert dont chaque page est blanche. Les coups d'épée y laissent les seules traces d'encre. */
function drawBook(ctx: Context, time: number, damage: number): void {
  const paper = '#fffaf0';
  const edge = '#d9cdbd';
  const cover = '#27326b';
  const breath = Math.sin(time * 1.5) * 2;
  const top = -126 - breath;
  // Couverture, dos et tranche
  shape(ctx, '#19214a', [[-68, -12], [-72, top - 2], [-4, top + 12], [0, -2]]);
  shape(ctx, cover, [[68, -12], [72, top - 2], [4, top + 12], [0, -2]]);
  box(ctx, '#19214a', -5, top + 10, 10, -top - 10);
  for (const side of [-1, 1]) {
    shape(ctx, STEEL, [[side * 71, top - 2], [side * 60, top], [side * 71, top + 12]]);
    shape(ctx, STEEL, [[side * 68, -12], [side * 57, -10], [side * 69, -24]]);
    for (let i = 4; i >= 0; i--) {
      const reach = side * (57 + i * 2.2);
      shape(ctx, i % 2 ? edge : '#efe5d6', [[0, -8 + i * 0.6], [side * 26, -20 + i], [reach, -17 + i], [reach * 1.03, top + 5 + i], [side * 28, top + 1 + i], [0, top + 16]]);
    }
    // La page, bombée et vide
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(side * 24, -27, side * 56, -18);
    ctx.lineTo(side * 58, top + 4);
    ctx.quadraticCurveTo(side * 26, top - 6, 0, top + 16);
    ctx.fill();
  }
  shape(ctx, fade('#b9a9b4', 0.55), [[0, -9], [-15, -19], [-16, top + 6], [0, top + 16]]);
  shape(ctx, fade('#b9a9b4', 0.3), [[0, -9], [9, -15], [10, top + 9], [0, top + 16]]);
  // Une page se soulève, cherche ses mots et retombe
  const turn = (time * 0.32) % 1;
  if (turn < 0.55) {
    const swing = Math.cos((turn / 0.55) * Math.PI);
    const lift = Math.sin((turn / 0.55) * Math.PI) * 14;
    shape(ctx, swing > 0 ? '#ffffff' : '#f1e8da', [[0, -9], [swing * 30, -23 - lift * 0.5], [swing * 56, -18 - lift], [swing * 58, top + 4 - lift], [swing * 28, top - 2 - lift * 0.5], [0, top + 16]]);
    stroke(ctx, edge, 0.8, [[swing * 56, -18 - lift], [swing * 58, top + 4 - lift]]);
  }
  // Marque-page qui pend
  const sway = Math.sin(time * 2) * 4;
  shape(ctx, RED, [[-3, top + 14], [3, top + 14], [6 + sway, -30], [2 + sway, -36], [-2 + sway, -28]]);
  for (let i = 0; i < 16; i++) {
    if (i / 16 >= damage) break;
    const side = i % 2 ? 1 : -1;
    const x = side * (12 + hash(i + 5) * 38);
    const y = -34 - hash(i + 31) * 78;
    const r = 2.4 + hash(i + 12) * 4.4;
    disc(ctx, cover, x, y, r);
    for (let k = 0; k < 4; k++) disc(ctx, cover, x + Math.cos(k * 1.7 + i) * r * 1.8, y + Math.sin(k * 1.7 + i) * r * 1.6, r * 0.24);
    if (i % 3 === 0) box(ctx, cover, x - 0.8, y, 1.6, r + 9);
  }
}

/** `damage` va de 0 à 1, de l'arrivée à la chute. */
export type DrawColossus = (ctx: Context, time: number, damage: number, snowy: boolean) => void;

const DRAWINGS: Record<ColossusKind, DrawColossus> = {
  sister: drawSister,
  president: drawPresident,
  moose: drawMoose,
  gorilla: drawGorilla,
  wall: (ctx, _time, damage, snowy) => drawWall(ctx, damage, snowy),
  speaker: drawSpeaker,
  mouth: drawMouth,
  die: drawDie,
  calendar: drawCalendar,
  wave: drawWave,
  cupid: drawCupid,
  book: drawBook,
  cyclops: drawCyclops,
  dragon: drawDragon,
  oyster: drawOyster,
  snake: drawSnake,
  navi: drawNavi,
  blackbird: drawGreatBlackbird,
  crowd: drawCrowd,
  tornado: drawTornado,
  snowboarder: drawSnowboarder,
  stopwatch: drawStopwatch,
  cake: drawCake,
  host: drawHost,
  jail: drawJail,
};

export function drawColossus(ctx: Context, kind: ColossusKind, time: number, damage: number, snowy: boolean): void {
  DRAWINGS[kind](ctx, time, damage, snowy);
}

export const COLOSSUS_NAMES: Record<ColossusKind, string> = {
  sister: 'La grande sœur',
  president: 'Macron',
  moose: 'L’orignal',
  gorilla: 'Le gorille',
  wall: 'Cosplay mur',
  speaker: 'L’enceinte',
  mouth: 'La bouche',
  die: 'Dé vingt',
  calendar: '2026',
  wave: 'La vague',
  cupid: 'Cupidon',
  book: 'La page blanche',
  cyclops: 'Cyclope',
  dragon: 'Syrax',
  oyster: 'L’huître',
  snake: 'Le serpent',
  navi: 'Le Na’vi',
  blackbird: 'Le grand merle',
  crowd: 'Nous',
  tornado: 'Le furvent',
  snowboarder: 'Le snowboardeur',
  stopwatch: 'Le chrono',
  cake: 'La pièce montée',
  host: 'Chris Hansen',
  jail: 'La petite prison',
};
