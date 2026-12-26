import { box, disc, ellipse, fade, halo, hash, RED, RED_DARK, RED_LIGHT, shape, stroke, vertical, type Context, type Point } from '../paint';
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
