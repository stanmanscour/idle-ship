import { bareTree, box, brush, crack, disc, fade, mist, paint, RED, seeded, shape, snowCap, SNOW, SNOW_SHADE, stroke, tuft, vertical, type Context, type Point } from '../paint';
import { LAYER_HEIGHT as BASE, type Layer } from './layer';

function factory(ctx: Context, random: () => number, color: string, x: number, size: number, chimneys: Point[]): void {
  const s = (value: number) => value * size;
  const roof = BASE - s(52);
  box(ctx, color, x, roof, s(92), s(52));
  box(ctx, color, x + s(12), roof - s(14), s(42), s(15));
  box(ctx, color, x + s(60), roof - s(7), s(20), s(8));
  // Toits en dents de scie
  for (let i = 0; i < 3; i++) shape(ctx, color, [[x + s(92 + i * 16), BASE], [x + s(92 + i * 16), roof + s(12)], [x + s(108 + i * 16), roof + s(22)], [x + s(108 + i * 16), BASE]]);
  for (const [dx, height, w] of [[18, 62 + random() * 14, 7], [34, 76 + random() * 16, 8]] as const) {
    const top = roof - s(height);
    shape(ctx, color, [[x + s(dx), roof], [x + s(dx + 1), top], [x + s(dx + w - 1), top], [x + s(dx + w), roof]]);
    box(ctx, color, x + s(dx) - s(0.5), top + s(5), s(w + 1), s(1.5));
    chimneys.push([x + s(dx + w / 2), top]);
  }
  // Tuyaux et passerelles
  stroke(ctx, color, s(2.4), [[x - s(16), BASE - s(10)], [x - s(16), roof + s(14)], [x - s(4), roof + s(14)], [x + s(4), roof + s(8)]]);
  stroke(ctx, color, s(0.8), [[x + s(54), roof - s(20)], [x + s(92), roof - s(20)], [x + s(92), roof]]);
  for (let i = 0; i < 6; i++) stroke(ctx, color, s(0.7), [[x + s(56 + i * 7), roof - s(20)], [x + s(56 + i * 7), roof]]);
}

function spire(ctx: Context, color: string, x: number, top: number, width: number): void {
  const shoulder = top + width * 2.6;
  shape(ctx, color, [[x - width / 2, BASE], [x - width / 2, shoulder], [x, top], [x + width / 2, shoulder], [x + width / 2, BASE]]);
  for (const side of [-1, 1]) {
    const px = x + (side * width) / 2;
    shape(ctx, color, [[px - width * 0.13, BASE], [px - width * 0.13, shoulder], [px, shoulder - width * 0.8], [px + width * 0.13, shoulder], [px + width * 0.13, BASE]]);
  }
  stroke(ctx, color, Math.max(0.6, width / 18), [[x, top + 2], [x, top - width * 0.45]]);
  stroke(ctx, color, Math.max(0.6, width / 18), [[x - width * 0.12, top - width * 0.25], [x + width * 0.12, top - width * 0.25]]);
}

/** Usines et flèches gothiques confondues dans le brouillard. */
export function createHorizon(scale: number): Layer {
  const chimneys: Point[] = [];
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(14);
    const color = '#6283b8';
    const ridge: Point[] = [[0, BASE]];
    for (let x = 0; x <= width; x += 10) {
      const turn = (x / width) * Math.PI * 2;
      ridge.push([x, BASE - 52 - Math.sin(turn * 2) * 14 - Math.sin(turn * 5 + 1) * 6]);
    }
    shape(ctx, '#7394c8', [...ridge, [width, BASE]]);
    factory(ctx, random, color, 60, 1.05, chimneys);
    for (const [x, top, w] of [[270, 122, 13], [292, 96, 17], [316, 128, 12]] as const) spire(ctx, color, x, top, w);
    // Tour de refroidissement
    shape(ctx, color, [[420, BASE], [430, 110], [434, 92], [452, 92], [456, 110], [468, BASE]]);
    factory(ctx, random, color, 540, 0.85, chimneys);
    for (const [x, top, w] of [[742, 118, 14], [764, 134, 11]] as const) spire(ctx, color, x, top, w);
    factory(ctx, random, color, 880, 1.15, chimneys);
    mist(ctx, width, 110, BASE, 0.85);
  });
  return { ...painting, depth: 0.05, chimneys };
}

/** Cathédrale éventrée d'où sort le Panache. `x` est le centre de la brèche. */
export function drawBrokenCathedral(ctx: Context, x: number, ground: number): void {
  ctx.save();
  ctx.translate(x, ground - BASE);
  const stone = vertical(ctx, 90, BASE, '#4f6d9f', '#7898cb');
  const color = '#5674a7';
  spire(ctx, color, -62, 92, 20);
  spire(ctx, color, 72, 118, 17);
  shape(ctx, stone, [
    [-74, BASE], [-74, 172], [-52, 160], [-44, 172], [-38, 166], [-31, 186], [-22, 182], [-15, 200], [-4, 194], [6, 204],
    [16, 194], [24, 198], [33, 178], [40, 184], [48, 164], [66, 172], [84, 178], [84, BASE],
  ]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const foot = side * (92 + i * 15);
      box(ctx, color, foot - 2.5, 204 + i * 9, 5, 70);
      stroke(ctx, color, 2.2, [[foot, 206 + i * 9], [foot - side * 9, 194 + i * 9], [foot - side * 18, 189 + i * 9]]);
    }
  }
  // Lancettes rougies par l'incendie intérieur
  for (const wx of [-62, 72]) {
    ctx.fillStyle = fade(RED, 0.75);
    ctx.beginPath();
    ctx.moveTo(wx - 3, 184);
    ctx.lineTo(wx - 3, 162);
    ctx.quadraticCurveTo(wx - 2.5, 156, wx, 153);
    ctx.quadraticCurveTo(wx + 2.5, 156, wx + 3, 162);
    ctx.lineTo(wx + 3, 184);
    ctx.fill();
    box(ctx, color, wx - 0.5, 152, 1, 33);
  }
  ctx.restore();
}

function house(ctx: Context, random: () => number, x: number, width: number, height: number, chimneys: Point[]): void {
  const eaves = BASE - height;
  const roof = width * 0.17 + 7;
  const wall = '#6a83b0';
  const beam = '#566e9b';
  for (const at of [0.28, 0.72]) {
    const cx = x + width * at;
    box(ctx, '#4d638d', cx, eaves - roof - 7, 7, roof);
    box(ctx, '#4d638d', cx - 1, eaves - roof - 8, 9, 2);
    snowCap(ctx, random, cx - 1, eaves - roof - 8, 9, 2.5);
    if (at < 0.5) chimneys.push([cx + 3.5, eaves - roof - 9]);
  }
  box(ctx, wall, x, eaves, width, height);
  box(ctx, fade('#4d638d', 0.45), x + width * 0.8, eaves, width * 0.2, height);
  // Colombages
  for (let i = 0; i <= 6; i++) box(ctx, beam, x + ((width - 1.6) * i) / 6, eaves, 1.6, height);
  box(ctx, beam, x, eaves + height * 0.52, width, 1.6);
  stroke(ctx, beam, 1.2, [[x, eaves + height * 0.5], [x + width / 6, eaves + 2]]);
  stroke(ctx, beam, 1.2, [[x + width, eaves + height * 0.5], [x + (width * 5) / 6, eaves + 2]]);
  for (let i = 0; i < 6; i++) {
    if (random() < 0.25) continue;
    const wx = x + (width * (i + 0.5)) / 6 - 3;
    const lit = random() < 0.1;
    box(ctx, lit ? RED : '#3f5580', wx, eaves + 6, 6, 9);
    box(ctx, wall, wx + 2.7, eaves + 6, 0.7, 9);
    box(ctx, wall, wx, eaves + 10, 6, 0.7);
    box(ctx, SNOW_SHADE, wx - 0.8, eaves + 15, 7.6, 1.1);
  }
  shape(ctx, SNOW_SHADE, [[x - 5, eaves + 2], [x + width * 0.1, eaves - roof], [x + width * 0.9, eaves - roof], [x + width + 5, eaves + 2]]);
  shape(ctx, SNOW, [[x - 5, eaves + 0.5], [x + width * 0.1, eaves - roof], [x + width * 0.9, eaves - roof], [x + width * 0.78, eaves - roof * 0.3], [x + width * 0.4, eaves - roof * 0.45], [x + width * 0.2, eaves - 1]]);
  for (let i = 0; i < 5; i++) shape(ctx, '#7f98c5', [[x + random() * width * 0.8 + 4, eaves - 3 - random() * roof * 0.5], [x + random() * width * 0.8 + 12, eaves - 4], [x + random() * width * 0.8 + 6, eaves - 1]]);
  box(ctx, '#566e9b', x - 4, eaves + 1.5, width + 8, 1.4);
}

export function createVillage(scale: number): Layer {
  const chimneys: Point[] = [];
  const width = 1080;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(52);
    for (const x of [28, 262, 505, 730, 1010]) bareTree(ctx, random, '#5f79a8', x, BASE - 20, 26);
    for (const [x, w, h] of [[50, 104, 66], [172, 72, 54], [300, 118, 72], [452, 78, 56], [560, 96, 62], [672, 64, 52], [770, 122, 70], [918, 78, 58]] as const) {
      house(ctx, random, x, w, h, chimneys);
    }
    mist(ctx, width, BASE - 70, BASE, 0.8);
  });
  return { ...painting, depth: 0.2, chimneys };
}

/** Palissade de pieux, poteaux et câbles. */
export function createPalisade(scale: number): Layer {
  const width = 1280;
  const span = width / 4;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(8);
    const wood = '#465b80';
    const poles = [60, 60 + span, 60 + span * 2, 60 + span * 3];
    for (const [arm, sag] of [[-13, 16], [13, 20], [-9, 25]] as const) {
      for (let i = -1; i < 4; i++) {
        const from = 60 + span * i + arm;
        ctx.strokeStyle = '#435779';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(from, BASE - 158);
        ctx.quadraticCurveTo(from + span / 2, BASE - 158 + sag * 2, from + span, BASE - 158);
        ctx.stroke();
      }
    }
    poles.forEach((x, i) => {
      shape(ctx, '#3f5376', [[x - 2.6, BASE], [x - 1.9, BASE - 170], [x + 1.9, BASE - 170], [x + 2.6, BASE]]);
      if (i % 2) stroke(ctx, '#3f5376', 3, [[x - 24, BASE], [x - 1, BASE - 140]]);
      for (const y of [158, 146]) {
        box(ctx, '#3f5376', x - 15, BASE - y, 30, 2.6);
        snowCap(ctx, random, x - 15, BASE - y, 30, 1.8);
        for (const dx of [-13, -8, 8, 13]) box(ctx, '#354767', x + dx - 1, BASE - y - 4, 2, 4);
      }
    });
    for (const x of [235, 700, 1130]) bareTree(ctx, random, '#44597e', x, BASE - 30, 44);
    for (let x = 0; x < width - 4; ) {
      const w = 8 + random() * 5;
      const fallen = Math.sin((x / width) * Math.PI * 6) > 0.86;
      const height = fallen ? 16 + random() * 22 : 58 + random() * 7;
      const top = BASE - height;
      shape(ctx, vertical(ctx, top, BASE, wood, '#5f79a7'), [[x, BASE], [x + 0.4, top + 5], [x + w / 2, top - 3], [x + w - 0.6, top + 4], [x + w - 0.4, BASE]]);
      box(ctx, fade('#2f4162', 0.5), x + w - 1.8, top + 5, 1.4, height);
      if (random() > 0.5) box(ctx, fade('#2f4162', 0.35), x + 2 + random() * 4, top + 10 + random() * 20, 0.8, 14 + random() * 14);
      shape(ctx, SNOW, [[x + 0.2, top + 5.5], [x + w / 2, top - 4], [x + w - 0.4, top + 4.5], [x + w * 0.65, top + 2.8 + random() * 2], [x + w * 0.35, top + 3.6]]);
      x += w;
    }
    box(ctx, '#3f5376', 0, BASE - 40, width, 2.4);
    mist(ctx, width, BASE - 50, BASE, 0.6);
  });
  return { ...painting, depth: 0.42, chimneys: [] };
}

function ruinedArch(ctx: Context, random: () => number, x: number, size: number, broken: boolean): void {
  const s = (value: number) => value * size;
  const stone = vertical(ctx, BASE - s(80), BASE, '#40547a', '#556d99');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(x, BASE);
  ctx.lineTo(x, BASE - s(46));
  ctx.quadraticCurveTo(x + s(2), BASE - s(70), x + s(26), BASE - s(84));
  if (broken) {
    ctx.lineTo(x + s(31), BASE - s(76));
    ctx.lineTo(x + s(27), BASE - s(70));
  } else {
    ctx.quadraticCurveTo(x + s(50), BASE - s(70), x + s(52), BASE - s(46));
    ctx.lineTo(x + s(52), BASE);
    ctx.lineTo(x + s(43), BASE);
    ctx.lineTo(x + s(43), BASE - s(44));
    ctx.quadraticCurveTo(x + s(42), BASE - s(62), x + s(26), BASE - s(72));
  }
  ctx.quadraticCurveTo(x + s(10), BASE - s(62), x + s(9), BASE - s(44));
  ctx.lineTo(x + s(9), BASE);
  ctx.fill();
  if (broken) {
    shape(ctx, stone, [[x + s(43), BASE], [x + s(43), BASE - s(30)], [x + s(46), BASE - s(36)], [x + s(49), BASE - s(31)], [x + s(52), BASE - s(38)], [x + s(52), BASE]]);
    snowCap(ctx, random, x + s(43), BASE - s(33), s(9), 3);
  }
  for (const y of [14, 30]) for (const dx of broken ? [0] : [0, 43]) box(ctx, fade('#2c3c5a', 0.6), x + s(dx), BASE - s(y), s(9), 0.9);
  stroke(ctx, SNOW, 2.4, [[x + s(1), BASE - s(53)], [x + s(6), BASE - s(66)], [x + s(14), BASE - s(76)], [x + s(25), BASE - s(84.5)]]);
}

/** Congères, gravats et arcs brisés, veinés de rouge. */
export function createDrifts(scale: number): Layer {
  const width = 1240;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(29);
    ruinedArch(ctx, random, 150, 1.1, true);
    ruinedArch(ctx, random, 196, 0.9, false);
    ruinedArch(ctx, random, 700, 1.2, false);
    ruinedArch(ctx, random, 1010, 1, true);
    const surface = (x: number) => {
      const turn = (x / width) * Math.PI * 2;
      return BASE - 20 - Math.sin(turn * 3) * 10 - Math.sin(turn * 8 + 1) * 4 - Math.sin(turn * 21) * 1.3;
    };
    const top: Point[] = [];
    for (let x = 0; x <= width; x += 5) top.push([x, surface(x)]);
    shape(ctx, vertical(ctx, BASE - 38, BASE, '#b4caee', '#8ba7d6'), [[0, BASE], ...top, [width, BASE]]);
    brush(ctx, random, 260, [fade('#7390c3', 0.4), fade(SNOW, 0.55), fade('#9bb5df', 0.6)], 0, BASE - 32, width - 30, 32, -0.12);
    for (let i = 0; i < 70; i++) {
      const x = 12 + random() * (width - 34);
      const y = surface(x) + random() * 14;
      const size = 2 + random() * 6;
      shape(ctx, '#5b739f', [[x, y + size * 0.6], [x + size * 0.3, y - size * 0.4], [x + size * 1.2, y - size * 0.5], [x + size * 1.8, y + size * 0.6]]);
      shape(ctx, SNOW, [[x + size * 0.1, y], [x + size * 0.3, y - size * 0.6], [x + size * 1.2, y - size * 0.7], [x + size * 1.5, y - size * 0.1]]);
    }
    for (const x of [90, 330, 610, 890, 1150]) crack(ctx, random, x, surface(x) + 1, 26, 1.1, 1.8);
    for (let i = 0; i < 24; i++) {
      const x = 12 + random() * (width - 24);
      tuft(ctx, random, '#4d648e', x, surface(x) + 1, 9);
    }
  });
  return { ...painting, depth: 0.68, chimneys: [] };
}

/** Fumée claire que le vent couche. */
export function drawSmoke(ctx: Context, x: number, y: number, time: number, size: number): void {
  for (let i = 0; i < 18; i++) {
    const age = (time * 0.05 + i / 18 + x * 0.0001) % 1;
    disc(ctx, fade('#c4d6f3', 0.15 * (1 - age)), x + age * age * 48 * size + Math.sin(age * 8 + i) * 2, y - age * 40 * size, (1.6 + age * 9) * size);
  }
}
