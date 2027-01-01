import { box, disc, ellipse, fade, halo, hash, heart, RED, RED_DARK, RED_LIGHT, shape, stroke, vertical, type Context, type Point } from '../paint';
import { HORN, INK, limb, PAPER, STEEL } from './anatomy';

/** Éclair de fissure, tracé d'un point à l'autre en zigzag. */
function crack(ctx: Context, color: string, width: number, x: number, y: number, dx: number, dy: number, seed: number): void {
  const points: Point[] = [];
  for (let i = 0; i <= 4; i++) {
    const wobble = i % 4 ? (hash(seed + i) - 0.5) * 12 : 0;
    points.push([x + (dx * i) / 4 + wobble, y + (dy * i) / 4 - wobble * 0.4]);
  }
  stroke(ctx, color, width, points);
}

/** Enceinte de concert possédée : deux tweeters en guise d'yeux, un caisson plein de dents. */
export function drawSpeaker(ctx: Context, time: number, damage: number): void {
  const beat = Math.max(0, Math.sin(time * 6.4)) ** 3;
  const wood = '#2a2433';
  const edge = '#463c52';
  ctx.save();
  ctx.scale(1 + beat * 0.02, 1 + beat * 0.025);
  // Cornes et câbles
  for (const side of [-1, 1]) {
    limb(ctx, '#1b1722', [[side * 34, -136], [side * 48, -146], [side * 58, -158], [side * 50, -174]], 8, 1.4);
    limb(ctx, HORN, [[side * 36, -139], [side * 47, -147], [side * 55, -158], [side * 49, -172]], 4.4, 0.8);
  }
  limb(ctx, INK, [[44, -20], [66, -30], [58, -4], [74, -3]], 2.4, 2.4);
  shape(ctx, '#17131e', [[48, 0], [48, -140], [60, -132], [60, -4]]);
  box(ctx, wood, -48, -142, 96, 142);
  box(ctx, edge, -48, -142, 96, 4);
  box(ctx, edge, -48, -142, 4, 142);
  for (const [x, y] of [[-48, -142], [38, -142], [-48, -10], [38, -10]] as const) box(ctx, STEEL, x, y, 10, 10);
  for (const [x, y] of [[-43, -137], [43, -137], [-43, -5], [43, -5]] as const) disc(ctx, INK, x, y, 1.6);
  // Yeux
  for (const x of [-22, 20]) {
    disc(ctx, INK, x, -116, 16);
    disc(ctx, '#5a5066', x, -116, 13.4);
    disc(ctx, INK, x, -116, 10.6);
    halo(ctx, RED, x, -116, 20 + beat * 10, 0.5 + beat * 0.4);
    disc(ctx, RED, x - 2, -115, 5.4 + beat * 1.6);
    disc(ctx, '#ffd9cf', x - 3, -117, 1.7);
  }
  shape(ctx, wood, [[-40, -134], [-6, -124], [-6, -134]]);
  shape(ctx, wood, [[38, -134], [4, -124], [4, -134]]);
  // Gueule : la membrane avance à chaque battement
  const gape = 1 + beat * 0.08;
  disc(ctx, INK, 0, -52, 42);
  disc(ctx, '#5a5066', 0, -52, 38.6);
  disc(ctx, '#201a29', 0, -52, 35 * gape);
  disc(ctx, '#5c1622', 0, -50, 25 * gape);
  disc(ctx, RED_DARK, 0, -48, 15 * gape);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const reach = (19 + (i % 2) * 4) * (1 - beat * 0.16);
    shape(ctx, i % 5 ? HORN : PAPER, [[Math.cos(angle - 0.17) * 34, -52 + Math.sin(angle - 0.17) * 34], [Math.cos(angle) * reach, -52 + Math.sin(angle) * reach], [Math.cos(angle + 0.17) * 34, -52 + Math.sin(angle + 0.17) * 34]]);
  }
  for (let i = 0; i < 7; i++) {
    if (i / 7 >= damage) break;
    const x = -34 + hash(i + 4) * 66;
    crack(ctx, i % 2 ? RED : RED_LIGHT, 1.8, x, -130 + hash(i + 14) * 90, 14 - hash(i) * 28, 26, i * 7);
  }
  ctx.restore();
  // Ondes de choc
  for (let i = 0; i < 3; i++) {
    const t = (time * 1.02 + i / 3) % 1;
    ctx.strokeStyle = fade(RED_LIGHT, 0.6 * (1 - t));
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-20, -56, 44 + t * 40, Math.PI * 0.8, Math.PI * 1.2);
    ctx.stroke();
  }
}

/** Bouche géante en baskets, qui parle sans reprendre son souffle et postillonne. */
export function drawMouth(ctx: Context, time: number, damage: number): void {
  const lip = '#c94a5a';
  const light = '#ef8890';
  const dark = '#8e2b40';
  const open = 0.45 + 0.4 * Math.abs(Math.sin(time * 5.2)) + 0.15 * Math.sin(time * 13);
  const y = -76 + Math.sin(time * 2.6) * 2;
  const gap = 12 + open * 24;
  // Jambes et baskets
  for (const x of [22, -16]) {
    limb(ctx, '#c08a6d', [[x, y + 40], [x + 3, -26], [x - 3, -16], [x, -8]], 5.6, 4.6);
    shape(ctx, PAPER, [[x + 9, 0], [x + 8, -11], [x - 3, -11], [x - 17, -5], [x - 18, 0]]);
    box(ctx, RED, x - 18, -2.6, 27, 2.6);
  }
  ellipse(ctx, dark, 0, y, 66, gap + 22);
  // Gorge, langue et dents
  ellipse(ctx, '#3c0f1e', 0, y, 54, gap + 8);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, y, 54, gap + 8, 0, 0, Math.PI * 2);
  ctx.clip();
  const wag = Math.sin(time * 8) * 7;
  ellipse(ctx, '#e0667a', 4 + wag * 0.5, y + gap * 0.9, 34, 15 + open * 5);
  stroke(ctx, '#b84560', 2, [[-14 + wag, y + gap * 0.62], [6 + wag * 0.5, y + gap * 0.9]]);
  shape(ctx, '#e0667a', [[28, y - gap - 9], [36, y - gap - 9], [33, y - gap + 6], [31, y - gap + 6]]);
  for (let i = 0; i < 9; i++) {
    const x = -46 + i * 10.4;
    const lift = (x / 54) ** 2 * (gap + 6);
    const lost = hash(i + 3) < damage * 0.7;
    if (!lost) shape(ctx, i % 2 ? '#fffaf2' : '#efe6de', [[x, y - gap - 10], [x + 9.6, y - gap - 10], [x + 9, y - gap + 7 + lift * 0.5], [x + 0.8, y - gap + 7 + lift * 0.5]]);
    if (hash(i + 23) >= damage * 0.7) shape(ctx, i % 2 ? '#efe6de' : '#fffaf2', [[x, y + gap + 10], [x + 9.6, y + gap + 10], [x + 8.6, y + gap - 3 - lift * 0.5], [x + 1.2, y + gap - 3 - lift * 0.5]]);
  }
  ctx.restore();
  // Lèvres charnues
  limb(ctx, lip, [[-60, y], [-38, y + gap + 32], [38, y + gap + 32], [60, y]], 8, 8);
  limb(ctx, lip, [[-14, y + gap + 19], [-4, y + gap + 23], [6, y + gap + 23], [16, y + gap + 19]], 11, 11);
  limb(ctx, lip, [[-60, y], [-44, y - gap - 28], [-14, y - gap - 28], [0, y - gap - 13]], 8, 10);
  limb(ctx, lip, [[60, y], [44, y - gap - 28], [14, y - gap - 28], [0, y - gap - 13]], 8, 10);
  limb(ctx, light, [[-48, y - gap * 0.7 - 12], [-34, y - gap - 21], [-22, y - gap - 22], [-13, y - gap - 18]], 1.6, 2.8);
  limb(ctx, light, [[-34, y + gap + 14], [-16, y + gap + 24], [0, y + gap + 26], [14, y + gap + 24]], 1.8, 3.4);
  // Postillons
  for (let i = 0; i < 16; i++) {
    const t = (hash(i) + time * (0.9 + hash(i + 9) * 0.7)) % 1;
    const x = -48 - t * (46 + hash(i + 20) * 44);
    const drop = y - 12 + (hash(i + 40) - 0.5) * 50 * t + t * t * 46;
    const size = (1.4 + hash(i + 60) * 2.4) * (1 - t * 0.4);
    ellipse(ctx, fade('#dff1ff', 0.9 * (1 - t * 0.6)), x, drop, size * 1.5, size, -0.4 + t);
  }
}

/** Dé à vingt faces en équilibre sur une pointe, obstinément tombé sur le 1. */
export function drawDie(ctx: Context, time: number, damage: number): void {
  const hop = Math.abs(Math.sin(time * 2.4)) * 7;
  const radius = 66;
  ellipse(ctx, fade(INK, 0.3), 0, -1, 40 - hop, 4);
  ctx.save();
  ctx.translate(0, -radius - 3 - hop);
  ctx.rotate(Math.sin(time * 2.4) * 0.1);
  const outer = Array.from({ length: 6 }, (_, i): Point => [Math.cos(-Math.PI / 2 + (i * Math.PI) / 3) * radius, Math.sin(-Math.PI / 2 + (i * Math.PI) / 3) * radius]);
  const inner: Point[] = [[0, -38], [35, 21], [-35, 21]];
  const [top, upRight, downRight, bottom, downLeft, upLeft] = outer as [Point, Point, Point, Point, Point, Point];
  const [a, b, c] = inner as [Point, Point, Point];
  const faces: [string, Point[]][] = [
    ['#7b62d6', [top, upLeft, a]], ['#6a50c4', [top, upRight, a]], ['#5a43ae', [upRight, a, b]], ['#4c3798', [upRight, downRight, b]],
    ['#3d2b80', [downRight, bottom, b]], ['#47338f', [b, c, bottom]], ['#543fa6', [bottom, downLeft, c]], ['#6a52c2', [downLeft, upLeft, c]],
    ['#7a60d4', [upLeft, a, c]], ['#8a71e2', [a, b, c]],
  ];
  for (const [color, points] of faces) shape(ctx, color, points);
  for (const [, points] of faces) stroke(ctx, '#b7a6f7', 1.4, [...points, points[0]!]);
  stroke(ctx, INK, 3, [...outer, top]);
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'center';
  ctx.font = '44px "Pirata One", serif';
  ctx.fillText('1', -1, 17);
  ctx.font = '17px "Pirata One", serif';
  for (const [text, x, y, angle] of [['7', -37, -13, -1.05], ['13', 37, -13, 1.05], ['19', 0, 42, Math.PI]] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = fade(PAPER, 0.75);
    ctx.fillText(text, 0, 5);
    ctx.restore();
  }
  // Regard mauvais, de part et d'autre du 1
  for (const [x, lean] of [[-15, 1], [14, -1]] as const) {
    ellipse(ctx, PAPER, x, 7, 5, 3.6);
    disc(ctx, RED, x - 1.6, 7.4, 2.2);
    stroke(ctx, INK, 2.4, [[x - 6, 3 - lean * 2.4], [x + 6, 3 + lean * 2.4]]);
  }
  for (let i = 0; i < 8; i++) {
    if (i / 8 >= damage) break;
    const angle = hash(i + 2) * Math.PI * 2;
    crack(ctx, i % 2 ? INK : '#d9ceff', 2, Math.cos(angle) * 18, Math.sin(angle) * 18, Math.cos(angle) * 34, Math.sin(angle) * 34, i * 5);
  }
  ctx.restore();
}

/** Calendrier 2026 sans un seul rendez-vous. Les coups d'épée cochent les jours. */
export function drawCalendar(ctx: Context, time: number, damage: number): void {
  const sway = Math.sin(time * 1.3) * 0.02;
  const paper = '#f2f3f6';
  // Chevalet
  for (const [x, foot] of [[-34, -46], [34, 46]] as const) stroke(ctx, '#4b5568', 5, [[x, -40], [foot, 0]]);
  stroke(ctx, '#333c4d', 5, [[8, -60], [22, 0]]);
  ctx.save();
  ctx.translate(0, -78);
  ctx.rotate(sway);
  box(ctx, '#8d97a8', -54, -66, 114, 128);
  for (let i = 3; i >= 0; i--) box(ctx, i % 2 ? '#c5cbd6' : '#dde1e8', -56 + i * 1.4, -68 + i * 1.4, 112, 126);
  box(ctx, paper, -56, -68, 112, 126);
  box(ctx, RED, -56, -68, 112, 32);
  box(ctx, RED_DARK, -56, -39, 112, 3);
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'center';
  ctx.font = '31px "Pirata One", serif';
  ctx.fillText('2026', 0, -43);
  // Spirales
  for (let i = 0; i < 9; i++) {
    const x = -48 + i * 12;
    disc(ctx, '#7c1520', x, -62, 2.2);
    stroke(ctx, STEEL, 2.4, [[x, -62], [x + 1, -72], [x + 4, -72], [x + 4, -64]]);
  }
  for (let i = 0; i < 35; i++) {
    const x = -52 + (i % 7) * 15;
    const y = -30 + Math.floor(i / 7) * 17;
    box(ctx, '#ffffff', x, y, 13.6, 15.4);
    stroke(ctx, '#c3cad6', 0.8, [[x, y], [x + 13.6, y], [x + 13.6, y + 15.4], [x, y + 15.4], [x, y]]);
    if (hash(i + 8) < damage) {
      stroke(ctx, RED, 2.2, [[x + 3, y + 3], [x + 11, y + 12]]);
      stroke(ctx, RED, 2.2, [[x + 11, y + 3], [x + 3, y + 12]]);
    }
  }
  // Coin corné
  shape(ctx, '#8d97a8', [[56, 58], [38, 58], [56, 40]]);
  shape(ctx, '#d3d8e1', [[38, 58], [56, 40], [41, 43]]);
  ctx.restore();
  // Feuilles qui s'en vont, blanches elles aussi
  for (let i = 0; i < 4; i++) {
    const t = (time * 0.22 + i / 4) % 1;
    ctx.save();
    ctx.translate(52 + t * 50, -128 - Math.sin(t * Math.PI) * 26 + t * 110);
    ctx.rotate(t * 6 + i);
    ctx.scale(1, 0.4 + Math.abs(Math.cos(t * 9)) * 0.6);
    box(ctx, fade('#ffffff', 1 - t), -8, -9, 16, 18);
    box(ctx, fade(RED, 1 - t), -8, -9, 16, 4);
    ctx.restore();
  }
}

/** Rouleau d'Atlantique, la crête déjà au-dessus de l'héroïne. */
export function drawWave(ctx: Context, time: number, damage: number): void {
  const swell = Math.sin(time * 1.7) * 3;
  const top = -146 - swell + damage * 12;
  const foam = '#f4fbff';
  // Dos de la vague
  ctx.fillStyle = vertical(ctx, top, 0, '#6cc7cf', '#2b8fa8', '#17607f');
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.bezierCurveTo(-20, -8, 4, -34, 2, -72);
  ctx.bezierCurveTo(0, -104, -22, -122, -56, top + 40);
  ctx.bezierCurveTo(-52, top + 10, -18, top - 4, 12, top + 4);
  ctx.bezierCurveTo(52, top + 18, 62, -70, 86, 0);
  ctx.closePath();
  ctx.fill();
  // Creux dans l'ombre, puis filets d'eau aspirés vers la crête
  ctx.fillStyle = '#1b6f8c';
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.bezierCurveTo(-20, -8, 4, -34, 2, -72);
  ctx.bezierCurveTo(0, -104, -22, -122, -56, top + 40);
  ctx.bezierCurveTo(-24, -120, 12, -106, 16, -70);
  ctx.bezierCurveTo(18, -34, -4, -8, -30, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const shift = i * 9;
    ctx.strokeStyle = fade(i % 2 ? '#a5e4e4' : '#d8f7f4', 0.55);
    ctx.lineWidth = 2;
    ctx.setLineDash([26, 16]);
    ctx.lineDashOffset = time * 46 + i * 13;
    ctx.beginPath();
    ctx.moveTo(-6 + shift * 1.5, -2);
    ctx.bezierCurveTo(16 + shift * 0.9, -30, 22 + shift * 0.7, -64, 14 + shift * 0.5, -96);
    ctx.bezierCurveTo(8 + shift * 0.3, -122, -12, top + 20 - i, -36, top + 24 - i * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Crête d'écume qui retombe en doigts
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const x = -56 + t * 82;
    const y = top + 32 * (1 - t) ** 2.4 + Math.sin(i * 1.9 + time * 4) * 2 - 1 + t * t * 8;
    disc(ctx, i % 3 ? foam : '#cfeef2', x, y, 6.5 + hash(i) * 4.5 - t * 3);
  }
  for (let i = 0; i < 6; i++) {
    const x = -60 + i * 7.6;
    const drip = 15 + Math.sin(time * 3.4 + i * 1.7) * 5 - i * 1.6;
    limb(ctx, foam, [[x + 4, top + 28 - i * 3], [x, top + 36 - i * 3], [x - 3, top + 36 + drip * 0.5 - i * 3], [x + 2, top + 30 + drip - i * 3]], 5, 1.5);
  }
  // Un regard dans la paroi, assez content de lui
  for (const [x, w] of [[22, 6], [43, 7]] as const) {
    ellipse(ctx, foam, x, -94, w, 5);
    disc(ctx, '#0f3f58', x - 2.6, -93, 2.8);
    stroke(ctx, '#0f3f58', 2.6, [[x - w, -101 + (x > 30 ? 2 : -1)], [x + w, -101 + (x > 30 ? -2 : 3)]]);
  }
  stroke(ctx, '#0f3f58', 3, [[22, -76], [31, -71], [44, -74], [49, -80]]);
  // Bouillon au pied
  for (let i = 0; i < 20; i++) {
    const x = -64 + i * 7.8;
    disc(ctx, i % 3 ? foam : '#bfe6ec', x, -3 - Math.abs(Math.sin(time * 3 + i * 1.3)) * 6, 5 + hash(i + 7) * 5);
  }
  for (let i = 0; i < 16; i++) {
    const t = (hash(i) + time * 0.8) % 1;
    disc(ctx, fade(foam, 1 - t), -50 - t * 30 + hash(i + 5) * 40, top + 20 + t * t * 90 - Math.sin(t * Math.PI) * 24, 1 + hash(i + 30) * 2);
  }
}

/** Tornade au regard buté, qui a déjà emporté une partie du décor. */
export function drawTornado(ctx: Context, time: number, damage: number): void {
  const colors = ['#8f8a86', '#b5ada4', '#cfc6ba', '#a39b94'] as const;
  const bands = 22;
  const spin = time * 5;
  const reachAt = (t: number): number => (7 + t ** 1.25 * 60) * (1 - damage * 0.22);
  const middle = (t: number): number => Math.sin(time * 1.6 + t * 4) * 9 * (1 - t * 0.4) - t * 6;
  const debris = (front: boolean): void => {
    for (let i = 0; i < 11; i++) {
      const angle = spin * (0.5 + hash(i) * 0.3) + i * 1.9;
      if (Math.sin(angle) > 0 !== front) continue;
      const t = 0.2 + hash(i + 12) * 0.75;
      ctx.save();
      ctx.translate(middle(t) + Math.cos(angle) * (reachAt(t) + 12), -t * 150 + Math.sin(angle) * 8);
      ctx.rotate(angle * 2);
      const color = ['#6b5344', '#7d8b6a', RED_DARK, '#4e4a52'][i % 4]!;
      if (i % 3) box(ctx, color, -4, -1.6, 9, 3.2);
      else shape(ctx, color, [[-5, 3], [0, -5], [5, 3]]);
      ctx.restore();
    }
  };
  for (let i = 0; i < 12; i++) disc(ctx, fade('#cfc0a8', 0.6), Math.cos(i * 0.6 + spin) * (16 + i * 2), -3 - (i % 3) * 3, 5 + (i % 4) * 2);
  debris(false);
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    const y = -4 - t * 150;
    const reach = reachAt(t);
    const x = middle(t);
    ellipse(ctx, colors[i % colors.length]!, x, y, reach, 6 + t * 8, Math.sin(spin * 0.4 + i) * 0.05);
    ctx.strokeStyle = fade(i % 2 ? '#ffffff' : '#5c5752', 0.45);
    ctx.lineWidth = 1.6 + t;
    ctx.beginPath();
    const from = spin * 1.4 + i * 1.3;
    ctx.ellipse(x, y, reach * 0.93, 5 + t * 7, 0, from, from + 1.6);
    ctx.stroke();
  }
  // Regard et bouche ronde qui souffle
  const x = middle(0.7) - 10;
  for (const side of [-1, 1]) {
    ellipse(ctx, PAPER, x + side * 13, -112, 8, 6.4);
    disc(ctx, INK, x + side * 13 - 3, -111, 3.4);
    stroke(ctx, INK, 3.6, [[x + side * 13 - 9, -119 + side * 4], [x + side * 13 + 9, -119 - side * 4]]);
  }
  ellipse(ctx, INK, x - 5, -88, 6.4 + Math.sin(time * 6), 7.4);
  for (let i = 0; i < 5; i++) {
    const t = (time * 1.3 + i / 5) % 1;
    const wy = -90 + (i - 2) * 6;
    stroke(ctx, fade('#ffffff', 0.75 * (1 - t)), 2, [[x - 18 - t * 50, wy + (i - 2) * t * 8], [x - 36 - t * 58, wy + (i - 2) * t * 12]]);
  }
  debris(true);
}

/** Chronomètre en baskets, qui trépigne sur la ligne d'arrivée. */
export function drawStopwatch(ctx: Context, time: number, damage: number): void {
  const radius = 52;
  const jog = Math.sin(time * 8);
  const y = -86 + Math.abs(jog) * -3;
  for (const [x, side] of [[14, 1], [-14, -1]] as const) {
    const lift = Math.max(0, jog * side) * 14;
    limb(ctx, '#39435c', [[x, y + 46], [x - 6, -28 - lift * 0.6], [x + 4, -20 - lift], [x, -9 - lift]], 5, 4.4);
    shape(ctx, RED, [[x + 9, -lift], [x + 8, -12 - lift], [x - 4, -12 - lift], [x - 18, -5 - lift], [x - 18, -lift]]);
    box(ctx, PAPER, x - 18, -2.8 - lift, 27, 2.8);
  }
  for (const side of [1, -1] as const) {
    limb(ctx, '#39435c', [[side * 48, y + 8], [side * 66, y + 16], [side * 64, y + 2 + jog * side * 8], [side * 70, y - 6 + jog * side * 12]], 4.6, 4);
    disc(ctx, PAPER, side * 71, y - 9 + jog * side * 12, 6.6);
  }
  // Boutons et boîtier
  box(ctx, '#7d879c', -5, y - radius - 14, 10, 14);
  box(ctx, RED, -11, y - radius - 20 + Math.max(0, jog) * 3, 22, 8);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(0, y);
    ctx.rotate(side * 0.7);
    box(ctx, '#7d879c', -4, -radius - 9, 8, 10);
    ctx.restore();
  }
  disc(ctx, INK, 0, y, radius + 3);
  disc(ctx, STEEL, 0, y, radius);
  disc(ctx, '#8d99b3', 1.6, y + 2, radius - 5);
  disc(ctx, '#fffdf6', 0, y, radius - 7);
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const from = i % 5 ? 41 : 37;
    stroke(ctx, i % 5 ? '#9aa3b5' : INK, i % 5 ? 0.9 : 2.2, [[Math.cos(angle) * from, y + Math.sin(angle) * from], [Math.cos(angle) * 43.4, y + Math.sin(angle) * 43.4]]);
  }
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '600 11px "Barlow Condensed", sans-serif';
  for (const [text, tx, ty] of [['60', 0, -27], ['15', 30, 4], ['30', 0, 35], ['45', -30, 4]] as const) ctx.fillText(text, tx, y + ty);
  // Visage sévère
  for (const [x, lean] of [[-14, 1], [10, -1]] as const) {
    ellipse(ctx, PAPER, x, y - 8, 7, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    disc(ctx, INK, x - 2.6, y - 7.4, 2.9);
    stroke(ctx, INK, 3, [[x - 8, y - 16 - lean * 2.6], [x + 7, y - 16 + lean * 2.6]]);
  }
  stroke(ctx, INK, 2.8, [[-13, y + 17], [-3, y + 13], [9, y + 17]]);
  // Trotteuse
  const angle = Math.floor(time * 6) * 0.105 - Math.PI / 2;
  stroke(ctx, RED, 2.6, [[-Math.cos(angle) * 10, y - Math.sin(angle) * 10], [Math.cos(angle) * 40, y + Math.sin(angle) * 40]]);
  disc(ctx, RED, 0, y, 4);
  for (let i = 0; i < 6; i++) {
    if (i / 6 >= damage) break;
    const turn = hash(i + 3) * Math.PI * 2;
    crack(ctx, '#5f6d88', 1.8, Math.cos(turn) * 8, y + Math.sin(turn) * 8, Math.cos(turn) * 32, Math.sin(turn) * 32, i * 11);
  }
  shape(ctx, fade('#ffffff', 0.6), [[-36, y - 14], [-22, y - 34], [-14, y - 39], [-30, y - 10]]);
}

/** Pièce montée posée sur une charlotte aux fraises. Chaque coup d'épée emporte une part. */
export function drawCake(ctx: Context, time: number, damage: number): void {
  const wobble = Math.sin(time * 2.2);
  const cream = '#fff4ea';
  const shade = '#e8cfc6';
  const pink = '#f29bb0';
  ellipse(ctx, '#8d9ac0', 0, -3, 66, 6);
  ellipse(ctx, '#dbe4f6', 0, -5, 64, 5);
  // Étage du bas : biscuits à la cuiller et ruban
  box(ctx, '#e2b98a', -54, -48, 108, 43);
  for (let i = 0; i < 12; i++) {
    const x = -49.5 + i * 9;
    limb(ctx, i % 2 ? '#e8c496' : '#d9a974', [[x, -48], [x, -36], [x, -20], [x, -9]], 5, 5);
    stroke(ctx, fade('#fff7e8', 0.7), 1.4, [[x - 2, -46], [x - 2, -12]]);
  }
  box(ctx, RED, -56, -31, 112, 7);
  shape(ctx, RED, [[-30, -28], [-44, -38], [-46, -20]]);
  shape(ctx, RED_DARK, [[-30, -28], [-16, -38], [-14, -20]]);
  disc(ctx, RED_LIGHT, -30, -28, 4);
  for (let i = 0; i < 11; i++) {
    const x = -48 + i * 9.6;
    shape(ctx, i % 2 ? '#e0374a' : '#f0566a', [[x - 5, -50], [x + 5, -50], [x + 3, -58], [x - 3, -58]]);
    for (const dx of [-1.6, 1.6]) disc(ctx, '#ffd9c8', x + dx, -53, 0.6);
  }
  // Étage du milieu et son visage
  ctx.save();
  ctx.translate(wobble * 1.2, 0);
  box(ctx, pink, -40, -100, 80, 46);
  box(ctx, fade('#b54c6c', 0.35), 24, -100, 16, 46);
  ellipse(ctx, cream, 0, -100, 40, 5);
  for (let i = 0; i < 9; i++) limb(ctx, cream, [[-36 + i * 9, -99], [-36 + i * 9, -95], [-36 + i * 9, -92], [-36 + i * 9, -91 + (i % 3) * 4]], 4.8, 3.6);
  for (const x of [-20, 4]) {
    ellipse(ctx, PAPER, x, -77, 6.4, 7);
    disc(ctx, INK, x - 2, -76, 3.6);
    disc(ctx, PAPER, x - 3.2, -78, 1.2);
  }
  for (const x of [-30, 14]) ellipse(ctx, fade('#e0506e', 0.6), x, -67, 5, 3);
  shape(ctx, '#7c2038', [[-18, -67], [2, -67], [-2, -59], [-8, -57], [-14, -59]]);
  shape(ctx, '#f0788e', [[-13, -60], [-3, -60], [-8, -57]]);
  // Étage du haut
  ctx.translate(wobble * 1.6, 0);
  box(ctx, cream, -25, -132, 50, 30);
  box(ctx, shade, 14, -132, 11, 30);
  ellipse(ctx, '#ffffff', 0, -132, 25, 4);
  for (let i = 0; i < 6; i++) disc(ctx, i % 2 ? pink : '#8fc7c0', -20 + i * 8, -112 - (i % 2) * 9, 2.6);
  for (let i = 0; i < 6; i++) disc(ctx, '#ffffff', -22 + i * 8.8, -104, 4.6);
  // Bougies
  for (let i = 0; i < 5; i++) {
    const x = -18 + i * 9;
    const flicker = Math.sin(time * 11 + i * 2);
    box(ctx, i % 2 ? '#8fc7c0' : RED, x - 1.8, -148, 3.6, 16);
    if (i / 5 < damage - 0.1) {
      stroke(ctx, fade('#dfe4ee', 0.7), 1.6, [[x, -150], [x + 2, -156], [x - 1, -162]]);
      continue;
    }
    halo(ctx, '#ffb27a', x, -153, 13, 0.6);
    shape(ctx, '#ff9a5c', [[x - 2.6, -151], [x + flicker, -160 - flicker], [x + 2.6, -151], [x, -148.6]]);
    disc(ctx, '#fff1e2', x, -151.4, 1.3);
  }
  ctx.restore();
  // Parts disparues
  for (let i = 0; i < 5; i++) {
    if (i / 5 >= damage) break;
    const [x, y] = ([[40, -78], [-52, -14], [46, -24], [24, -118], [-36, -92]] as const)[i]!;
    disc(ctx, '#f6dcb4', x, y, 9);
    disc(ctx, '#e8bd8a', x + 1.6, y + 1.6, 6);
    for (let k = 0; k < 4; k++) disc(ctx, '#f6dcb4', x - 10 + k * 7, y + 12 + hash(i + k) * 5, 1.3);
  }
}

/** Petite prison pour deux : cadenas en cœur, et derrière les barreaux un couple qui trouve ça charmant. */
export function drawJail(ctx: Context, time: number, damage: number): void {
  const stone = '#8f86a8';
  const light = '#b5adca';
  const dark = '#655c80';
  const iron = '#39324f';
  const pink = '#ff7fae';
  const hop = Math.abs(Math.sin(time * 2.6)) * 2.4;
  ctx.save();
  ctx.translate(0, -hop);
  // Boulet, au bout de sa chaîne
  for (let i = 0; i < 6; i++) ellipse(ctx, i % 2 ? iron : STEEL, 44 + i * 5, -7 + Math.sin((i / 5) * Math.PI) * 4 + hop * (i / 5), 3.2, 2);
  disc(ctx, iron, 80, -11 + hop, 11);
  heart(ctx, pink, 79, -12 + hop, 5);
  // Murs, puis pierres une à une
  box(ctx, dark, -42, -84, 84, 84);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 6; col++) {
    const left = Math.max(-42, -42 + col * 17 - (row % 2 ? 8 : 0));
    const right = Math.min(42, -42 + (col + 1) * 17 - (row % 2 ? 8 : 0));
    if (right <= left) continue;
    const id = row * 6 + col;
    if (hash(id + 7) < damage * 0.4) continue;
    box(ctx, [stone, '#9b92b4', '#857b9f'][Math.floor(hash(id) * 3)]!, left + 0.7, -84 + row * 10.5 + 0.7, right - left - 1.4, 9.1);
    box(ctx, fade('#ffffff', 0.25), left + 0.7, -84 + row * 10.5 + 0.7, right - left - 1.4, 1.2);
  }
  // Tourelles et créneaux
  for (const side of [-1, 1]) {
    box(ctx, stone, side * 40 - 11, -100, 22, 100);
    box(ctx, light, side * 40 - 11, -100, 5, 100);
    box(ctx, dark, side * 40 + 6, -100, 5, 100);
    for (const y of [-72, -48, -24]) box(ctx, fade(dark, 0.7), side * 40 - 11, y, 22, 1.4);
    shape(ctx, pink, [[side * 40 - 15, -99], [side * 40, -122], [side * 40 + 15, -99]]);
    shape(ctx, '#ffb3cd', [[side * 40 - 15, -99], [side * 40, -122], [side * 40 - 4, -99]]);
    heart(ctx, RED, side * 40, -126, 5);
    box(ctx, iron, side * 40 - 2.4, -92, 4.8, 12);
  }
  for (let i = 0; i < 4; i++) box(ctx, i % 2 ? stone : light, -27 + i * 14.6, -93, 10, 10);
  // Cellule éclairée de rose
  box(ctx, light, -27, -75, 54, 40);
  box(ctx, '#4a2647', -24, -72, 48, 34);
  halo(ctx, pink, 0, -54, 30, 0.6);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-24, -72, 48, 34);
  ctx.clip();
  const lean = Math.sin(time * 1.7) * 1.4;
  for (const [side, skin, hair, shirt] of [[-1, '#f0bda6', '#6b3a3a', '#8fd0c0'], [1, '#b97d62', '#2d2238', '#e8658f']] as const) {
    const x = side * 9 - lean * side;
    ellipse(ctx, shirt, x + side, -37, 9, 11);
    disc(ctx, hair, x + side * 0.8, -57.6, 8.4);
    ellipse(ctx, skin, x, -54.6, 6.8, 7.4);
    for (const dx of [-3.4, 2.2]) heart(ctx, RED, x + dx + 0.4, -56, 2.2);
    stroke(ctx, INK, 1.1, [[x - 2.6, -51.6], [x, -50.2], [x + 2.6, -51.6]]);
  }
  ctx.restore();
  // Barreaux, que les coups finissent par tordre
  for (let i = 0; i < 6; i++) {
    const x = -20 + i * 8;
    const bend = damage * (i < 3 ? -1 : 1) * (5 - Math.abs(i - 2.5)) * 1.6;
    ctx.strokeStyle = iron;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(x, -73);
    ctx.quadraticCurveTo(x + bend, -55, x, -37);
    ctx.stroke();
    ctx.strokeStyle = fade(STEEL, 0.7);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  // Porte ferrée, cadenas en cœur
  box(ctx, dark, -16, -31, 32, 31);
  box(ctx, '#7a4a63', -13.6, -28.6, 27.2, 28.6);
  for (const x of [-5, 4]) box(ctx, fade(INK, 0.35), x, -28.6, 1.2, 28.6);
  for (const y of [-25, -7]) box(ctx, iron, -14, y, 28, 3.4);
  const swing = Math.sin(time * 3.4) * 0.16;
  ctx.save();
  ctx.translate(0, -21);
  ctx.rotate(swing);
  ctx.strokeStyle = STEEL;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 2, 5, Math.PI, 0);
  ctx.stroke();
  heart(ctx, RED_DARK, 0, 9.6, 9.6);
  heart(ctx, RED, 0, 9, 8.8);
  heart(ctx, fade('#ffffff', 0.6), -3.6, 5.6, 1.9);
  disc(ctx, INK, 0, 8, 1.8);
  shape(ctx, INK, [[-1, 8], [1, 8], [1.8, 13], [-1.8, 13]]);
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    if (i / 5 >= damage) break;
    crack(ctx, INK, 1.6, -36 + i * 17, -82 + (i % 2) * 40, (hash(i) - 0.5) * 22, 28, i * 9);
  }
  for (let i = 0; i < 4; i++) {
    const age = (time * 0.4 + i / 4) % 1;
    heart(ctx, fade(pink, 1 - age), -14 + i * 9 + Math.sin(age * 6 + i) * 4, -92 - age * 42, 3 + hash(i) * 2.4);
  }
  ctx.restore();
}
