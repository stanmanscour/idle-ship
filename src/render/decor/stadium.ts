import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, RED, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { roundTree, signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';
import { skyPainting } from './props';
import { createSupporters, drawRunner, SUPPORTER_COUNT } from './supporters';

const HAZE = '#f7dcc6';
const INK = '#22283a';
const WHITE = '#fffaf2';
const TRACK = '#cf5a41';
const TRACK_LIGHT = '#e4775a';
const TRACK_DARK = '#a8432f';
const GRASS = '#6fb46b';
const GRASS_LIGHT = '#93cb7f';
const GRASS_DARK = '#468a55';
const BLUE = '#2f7fc1';
const BLUE_DARK = '#1f5a91';
const CONCRETE = '#d8d2d0';
const CONCRETE_DARK = '#aaa6b3';
const CONFETTI = ['#e8503f', BLUE, '#ffffff', '#2f9e83', '#f2a7a0'] as const;

/** Une ola traverse le stade : 0 au repos, 1 bras levés, selon la place à l'écran. */
function wave(position: number, time: number): number {
  return Math.max(0, Math.sin(position * 0.011 - time * 1.5)) ** 6;
}

/** Arbres et immeubles derrière l'enceinte. */
function createHorizon(scale: number): Layer {
  const width = 1100;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(12);
    for (let i = 0; i < 22; i++) {
      const height = 96 + random() * 62;
      box(ctx, i % 2 ? '#bcc3d6' : '#cbccdb', i * 50, BASE - height, 40 + random() * 9, height);
    }
    for (let i = 0; i < 26; i++) roundTree(ctx, random, 26 + i * 41, BASE - 66, 46 + random() * 20, '#8fb59a', '#a8c8a6', '#8f8a86');
    mist(ctx, width, BASE - 150, BASE, 0.75, HAZE);
  });
  return { ...painting, depth: 0.04, chimneys: [] };
}

/** Écran géant : la course de Claire en direct. */
function createScreen(scale: number): Painting {
  return paint(210, BASE, scale, (ctx) => {
    for (const x of [44, 156]) box(ctx, CONCRETE_DARK, x, 96, 10, BASE - 96);
    box(ctx, INK, 8, 18, 194, 92);
    box(ctx, '#17406b', 14, 24, 182, 80);
    box(ctx, BLUE, 14, 24, 182, 19);
    ctx.textAlign = 'center';
    ctx.fillStyle = WHITE;
    ctx.font = '600 15px "Barlow Condensed", sans-serif';
    ctx.fillText('MARATHON, EN DIRECT', 105, 38.6);
    ctx.font = '32px "Pirata One", serif';
    ctx.fillText('Claire', 105, 71);
    ctx.font = '600 17px "Barlow Condensed", sans-serif';
    ctx.fillText('24,2 km sur 42,2', 105, 89);
    box(ctx, fade(WHITE, 0.25), 26, 94, 158, 4);
    box(ctx, TRACK_LIGHT, 26, 94, 158 * (24.2 / 42.2), 4);
  });
}

const FAR_ROWS = 7;
const FAR_COLUMN = 20;

/** Grande tribune du fond : gradins, toiture et foule minuscule qui se lève par vagues. */
function createGrandstand(scale: number): Layer {
  const width = 1200;
  const top = BASE - 142;
  const painting = paint(width, BASE, scale, (ctx) => {
    box(ctx, CONCRETE, 0, top + 24, width, BASE - top - 24);
    for (let row = 0; row < FAR_ROWS; row++) box(ctx, row % 2 ? '#b9bdd0' : '#c8cad8', 0, top + 26 + row * 12, width, 12);
    for (let x = 60; x < width; x += 150) shape(ctx, CONCRETE, [[x - 5, top + 24], [x + 5, top + 24], [x + 8, BASE - 30], [x - 8, BASE - 30]]);
    // Toit en porte-à-faux et ses mâts
    for (let x = 60; x < width; x += 300) {
      box(ctx, CONCRETE_DARK, x - 2.5, top - 34, 5, 62);
      for (const dx of [-120, 120]) stroke(ctx, CONCRETE_DARK, 1.2, [[x, top - 32], [x + dx, top + 2]]);
    }
    box(ctx, WHITE, 0, top, width, 8);
    box(ctx, BLUE, 0, top + 8, width, 5);
    mist(ctx, width, top + 60, BASE, 0.35, HAZE);
  });
  const columns = [0, 1, 2, 3].map((seed) => paint(FAR_COLUMN, FAR_ROWS * 12 + 8, scale, (ctx) => {
    for (let row = 0; row < FAR_ROWS; row++) {
      for (let i = 0; i < 3; i++) {
        const id = seed * 40 + row * 5 + i;
        const x = 3.4 + i * 6.6 + (hash(id) - 0.5) * 2;
        const y = 9 + row * 12;
        box(ctx, ['#dd6d60', '#5b93c4', '#f5efe8', '#5aa893', '#e4a184', '#8a7fb8'][Math.floor(hash(id + 9) * 6)]!, x - 2.4, y, 4.8, 6);
        disc(ctx, ['#e2b99c', '#a8755a', '#c99476'][Math.floor(hash(id + 17) * 3)]!, x, y - 2, 2.1);
      }
    }
  }));
  return {
    ...painting,
    depth: 0.12,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (let i = 0; i < width / FAR_COLUMN; i++) {
        const x = i * FAR_COLUMN;
        if (!isVisible(x + FAR_COLUMN / 2) || x % 150 === 60) continue;
        const { image, width: w, height } = columns[Math.floor(hash(i) * 4)]!;
        ctx.drawImage(image, x, top + 20 - wave(x, time) * 6, w, height);
      }
    },
  };
}

function flag(ctx: Context, x: number, y: number, height: number, colors: readonly string[], time: number): void {
  const lean = Math.sin(time * 2.2 + x) * 0.22;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  stroke(ctx, CONCRETE_DARK, 1.6, [[0, 0], [0, -height]]);
  colors.forEach((color, i) => {
    const sway = (n: number) => Math.sin(time * 6 + n * 1.3 + x) * 1.8;
    shape(ctx, color, [[i * 9, -height + sway(i)], [(i + 1) * 9, -height + sway(i + 1)], [(i + 1) * 9, -height + 18 + sway(i + 1)], [i * 9, -height + 18 + sway(i)]]);
  });
  ctx.restore();
}

/** Virage tout proche : deux rangs de supporters, drapeaux et banderoles. */
function createBleachers(scale: number): Layer {
  const width = 1260;
  const draw = createSupporters(scale, HAZE, 0.2);
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const [y, color] of [[BASE - 98, '#b4b8cc'], [BASE - 76, CONCRETE]] as const) {
      box(ctx, color, 0, y, width, BASE - y);
      box(ctx, WHITE, 0, y, width, 2);
    }
  });
  const front = paint(width, 34, scale, (ctx) => {
    box(ctx, BLUE_DARK, 0, 0, width, 34);
    box(ctx, WHITE, 0, 0, width, 2.4);
    ctx.fillStyle = WHITE;
    ctx.textAlign = 'center';
    ctx.font = '21px "Pirata One", serif';
    ['Cours, Claire, cours', 'Un pas après l’autre', 'Allez les copains', 'Les jambes, on en reparle demain'].forEach((text, i) => {
      if (i % 2) box(ctx, '#c8463a', i * 315, 2.4, 315, 32);
      ctx.fillStyle = WHITE;
      ctx.fillText(text, i * 315 + 157, 25, 290);
    });
  });
  return {
    ...painting,
    depth: 0.32,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const [row, y, size] of [[0, BASE - 74, 0.82], [1, BASE - 52, 0.92]] as const) {
        for (let i = 0; i < 45; i++) {
          const x = 14 + i * 28 + row * 13 - (i === 44 ? 13 * row : 0);
          if (!isVisible(x)) continue;
          const up = wave(x * 0.9, time - 0.6);
          const restless = Math.sin(time * 5 + hash(i + row * 60) * 20) > 0.86;
          draw(ctx, Math.floor(hash(i * 3 + row) * SUPPORTER_COUNT), x, y - up * 8 - (restless ? 3 : 0), size, up > 0.25 || restless);
        }
        if (row === 0) for (const x of [130, 470, 760, 1090]) if (isVisible(x)) flag(ctx, x, BASE - 104, 44, x % 20 ? ['#e8503f', WHITE] : [BLUE, WHITE, '#e8503f'], time);
      }
      ctx.drawImage(front.image, 0, BASE - 62, front.width, front.height);
    },
  };
}

const RUNNERS = [
  { offset: 0, speed: 46, top: '#e8503f', skin: '#e9bd9c', hair: '#5a3524', tail: true, bib: 'CLAIRE' },
  { offset: 520, speed: 42, top: BLUE, skin: '#8a5a3f', hair: INK, tail: false, bib: '218' },
  { offset: 590, speed: 42.6, top: '#2f9e83', skin: '#f0cbb0', hair: '#c58b4f', tail: true, bib: '77' },
  { offset: 980, speed: 50, top: WHITE, skin: '#cf9a74', hair: '#33241f', tail: false, bib: '1312' },
] as const;

function hurdle(ctx: Context, x: number, y: number, size: number): void {
  for (const dx of [0, 24]) stroke(ctx, INK, 1.8 * size, [[x + dx * size - 5, y], [x + dx * size, y], [x + dx * size, y - 20 * size]]);
  box(ctx, WHITE, x - 2 * size, y - 24 * size, 28 * size, 6 * size);
  for (const dx of [2, 14]) box(ctx, RED, x + dx * size, y - 24 * size, 6 * size, 6 * size);
}

/** Pelouse centrale et ligne droite d'en face, où passent les coureurs. */
function createInfield(scale: number): Layer {
  const width = 1320;
  const painting = paint(width, BASE, scale, (ctx) => {
    const random = seeded(26);
    box(ctx, vertical(ctx, BASE - 30, BASE - 14, TRACK_LIGHT, TRACK), 0, BASE - 30, width, 17);
    for (const y of [BASE - 30, BASE - 22, BASE - 13.6]) box(ctx, fade(WHITE, 0.85), 0, y, width, 1.1);
    for (let i = 0; i < 12; i++) box(ctx, i % 2 ? GRASS : GRASS_LIGHT, i * 110, BASE - 12.6, 110, 13);
    brush(ctx, random, 90, [fade(GRASS_DARK, 0.3), fade('#c3e3a3', 0.4)], 0, BASE - 12, width - 34, 12, 0);
    // Sautoir en hauteur
    for (const x of [300, 940]) {
      box(ctx, BLUE, x, BASE - 24, 92, 22);
      box(ctx, '#5ea1d8', x, BASE - 24, 92, 6);
      for (const dx of [-8, 98]) stroke(ctx, CONCRETE_DARK, 2.4, [[x + dx, BASE - 1], [x + dx, BASE - 66]]);
      stroke(ctx, RED, 2, [[x - 8, BASE - 56], [x + 98, BASE - 56]]);
    }
    for (const x of [600, 660, 720]) hurdle(ctx, x, BASE - 3, 0.9);
    // Cage du lancer
    for (let i = 0; i < 5; i++) stroke(ctx, CONCRETE_DARK, 2, [[1110 + i * 22, BASE - 2], [1110 + i * 22, BASE - 78 + Math.abs(i - 2) * 6]]);
    for (let i = 0; i < 9; i++) stroke(ctx, fade(WHITE, 0.6), 0.7, [[1110, BASE - 8 - i * 7], [1198, BASE - 8 - i * 7]]);
  });
  return {
    ...painting,
    depth: 0.58,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const { offset, speed, ...look } of RUNNERS) {
        const x = (offset + time * speed) % width;
        if (isVisible(x)) drawRunner(ctx, x, BASE - 16, 0.86, time, look);
      }
    },
  };
}

const SIDELINE_WIDTH = 1240;
/** La supportrice de Claire et son écriteau. */
const CLAIRE_FAN = 330;
const FANS = [60, 96, 134, 250, 420, 458, 720, 756, 794, 832, 1040, 1078, 1172] as const;

function placard(ctx: Context, x: number, y: number, tilt: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  stroke(ctx, '#a97a5c', 3, [[0, 50], [0, 0]]);
  shape(ctx, fade(INK, 0.2), [[-66, -44], [70, -47], [71, 5], [-64, 6]]);
  shape(ctx, WHITE, [[-68, -47], [68, -50], [69, 2], [-67, 4]]);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c8362f';
  ctx.font = '600 23px "Barlow Condensed", sans-serif';
  ctx.fillText('Allez Claire,', -2, -27);
  ctx.fillStyle = INK;
  ctx.fillText('encore 18km', -2, -4.6);
  for (const dx of [-57, 55]) {
    disc(ctx, '#e8503f', dx - 2, -36, 2.9);
    disc(ctx, '#e8503f', dx + 2, -36, 2.9);
    shape(ctx, '#e8503f', [[dx - 4.7, -35], [dx + 4.7, -35], [dx, -28.6]]);
  }
  ctx.restore();
}

/** Bord de piste : barrières, ravitaillement et supporters au premier rang. */
function createSideline(scale: number): Layer {
  const draw = createSupporters(scale, HAZE, 0);
  const painting = paint(SIDELINE_WIDTH, BASE, scale, (ctx) => signpost(ctx, 590, ['Marathon'], { board: WHITE, shade: '#8a3a35', ink: '#c8362f' }));
  const barrier = paint(SIDELINE_WIDTH, 34, scale, (ctx) => {
    for (const [start, count] of [[34, 9], [694, 4], [1012, 4]] as const) {
      for (let i = 0; i < count; i++) {
        const x = start + i * 50;
        box(ctx, CONCRETE_DARK, x, 3, 47, 2.6);
        box(ctx, CONCRETE_DARK, x, 26, 47, 2.2);
        for (let bar = 0; bar < 8; bar++) box(ctx, CONCRETE_DARK, x + bar * 6.5, 3, 1.5, 24);
        for (const dx of [6, 38]) stroke(ctx, '#8d8b99', 2, [[x + dx - 4, 33], [x + dx, 27], [x + dx + 4, 33]]);
      }
    }
    // Table de ravitaillement
    for (const dx of [558, 648]) box(ctx, '#8d8b99', dx, 14, 3, 20);
    box(ctx, WHITE, 550, 10, 108, 5);
    box(ctx, BLUE, 550, 15, 108, 9);
    for (let i = 0; i < 8; i++) box(ctx, i % 3 ? '#a9d6ee' : '#f2a7a0', 556 + i * 12, 2, 6, 8);
    for (const x of [912, 946]) {
      shape(ctx, '#ee7a45', [[x, 34], [x + 6, 12], [x + 9, 12], [x + 15, 34]]);
      shape(ctx, WHITE, [[x + 3, 25], [x + 4.6, 19], [x + 10.4, 19], [x + 12, 25]]);
    }
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      FANS.forEach((x, i) => {
        if (!isVisible(x)) return;
        const hop = Math.max(0, Math.sin(time * 6 + hash(i) * 9));
        const cheering = Math.sin(time * 1.1 + hash(i + 7) * 12) > -0.3;
        draw(ctx, i, x, BASE - 2 - (cheering ? hop * 5 : 0), 1.02, cheering);
      });
      if (isVisible(CLAIRE_FAN - 60) || isVisible(CLAIRE_FAN) || isVisible(CLAIRE_FAN + 60)) {
        const hop = Math.abs(Math.sin(time * 3.4)) * 4;
        placard(ctx, CLAIRE_FAN, BASE - 88 - hop, Math.sin(time * 1.7) * 0.045);
        draw(ctx, 2, CLAIRE_FAN, BASE - 2 - hop, 1.06, true);
      }
      ctx.drawImage(barrier.image, 0, BASE - 32, barrier.width, barrier.height);
    },
  };
}

/** Piste rouge et ses couloirs. */
function createGround(scale: number): Painting {
  const width = 900;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(61);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, TRACK_LIGHT, TRACK, TRACK_DARK), 0, 0, width, GROUND_DEPTH);
    for (let i = 0; i < 900; i++) box(ctx, i % 2 ? fade(TRACK_DARK, 0.35) : fade('#f2a188', 0.35), random() * width, 3 + random() * 80, 1.4, 1);
    box(ctx, WHITE, 0, -0.6, width, 3);
    // Couloirs de plus en plus larges vers nous
    [16, 36, 62].forEach((y, lane) => {
      box(ctx, fade(WHITE, 0.9), 0, y, width, 1.6 + lane * 0.5);
      ctx.fillStyle = fade(WHITE, 0.9);
      ctx.textAlign = 'center';
      ctx.font = `600 ${13 + lane * 4}px "Barlow Condensed", sans-serif`;
      for (const x of [150, 600]) ctx.fillText(String(lane + 1), x + lane * 14, y - 3.4);
    });
  });
}

/** Dos des spectateurs du premier rang, à contre-jour. */
function createForeground(scale: number): Layer {
  const width = 1440;
  const height = 74;
  const color = '#2c2438';
  const painting = paint(width, height, scale, (ctx) => {
    for (const start of [40, 520, 980]) {
      for (let i = 0; i < 6; i++) {
        const x = start + i * 44;
        const y = height - 22 - hash(i + start) * 10;
        shape(ctx, color, [[x - 18, height], [x - 15, y + 12], [x - 5, y + 7], [x + 5, y + 7], [x + 15, y + 12], [x + 18, height]]);
        ellipse(ctx, color, x, y, 8, 9.4);
        if (i % 3 === 1) for (const side of [-1, 1]) stroke(ctx, color, 6, [[x + side * 13, y + 14], [x + side * 20, y - 2], [x + side * 16, y - 18]] satisfies Point[]);
      }
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un tapis de saut ; haute, le portique d'arrivée. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [3, width - 13]) {
        box(ctx, BLUE_DARK, x, 8, 10, height);
        for (let y = 26; y < height; y += 14) box(ctx, WHITE, x, y, 10, 5);
      }
      box(ctx, BLUE, 0, 0, width, 26);
      ctx.fillStyle = WHITE;
      ctx.textAlign = 'center';
      ctx.font = '19px "Pirata One", serif';
      ctx.fillText('Arrivée (ou pas)', width / 2, 19, width - 12);
      for (let x = 0; x < width; x += 8) for (const row of [0, 1]) box(ctx, (x / 8 + row) % 2 ? INK : WHITE, x, 26 + row * 4, 8, 4);
    } else {
      box(ctx, BLUE_DARK, 2, 2, width - 4, height);
      box(ctx, BLUE, 2, 2, width - 4, height * 0.55);
      box(ctx, WHITE, 2, height * 0.55, width - 4, 3);
      for (let x = 26; x < width - 8; x += 28) box(ctx, fade(INK, 0.25), x, 4, 1.2, height);
    }
    box(ctx, WHITE, 0, -0.6, width, 3);
  });
}

/** Projecteurs, confettis et ballons lâchés des tribunes. */
function drawParty(ctx: Context, { width, height, camera, time }: View): void {
  const wrap = (value: number, span: number) => ((value % span) + span) % span;
  for (let i = 0; i < 34; i++) {
    const x = wrap(hash(i) * width - camera * (0.3 + hash(i + 5) * 0.5) + Math.sin(time + i) * 12, width + 20) - 10;
    const y = wrap(hash(i + 20) + time * (0.03 + hash(i + 3) * 0.04), 1) * height * 0.76;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 2 + i);
    box(ctx, CONFETTI[i % CONFETTI.length]!, -2, -1.2 * Math.abs(Math.cos(time * 4 + i)), 4, 2.4 * Math.abs(Math.cos(time * 4 + i)) + 0.3);
    ctx.restore();
  }
  for (let i = 0; i < 6; i++) {
    const x = wrap(hash(i + 60) * (width + 80) - camera * 0.1 + time * 5, width + 80) - 40;
    const y = height * 0.7 * (1 - wrap(time * 0.03 + hash(i + 70), 1)) - 10;
    stroke(ctx, fade(INK, 0.35), 0.6, [[x, y + 9], [x + Math.sin(time * 2 + i) * 2, y + 24]]);
    ellipse(ctx, CONFETTI[(i * 2) % CONFETTI.length]!, x, y, 6.6, 8);
    ellipse(ctx, fade('#ffffff', 0.5), x - 2, y - 3, 1.6, 2.4);
  }
}

/** Stade d'athlétisme : la foule est venue pour Claire. */
export function createStadium(scale: number): Decor {
  const screen = createScreen(scale);
  return {
    layers: [createHorizon, createGrandstand, createBleachers, createInfield, createSideline].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [TRACK_LIGHT, TRACK, '#f2a188'],
    snowy: false,
    sky: (width, height, horizon) =>
      skyPainting(width, height, horizon, scale, ['#4f9fd6', '#8fc6e6', '#d9e8ea', '#fbdcc0'], { color: '#fff6e8', radius: 16, x: 0.2, y: 0.26 }, { color: WHITE, alpha: 0.4 }, 53),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark(ctx, x, groundY) {
      ctx.drawImage(screen.image, x - 105, groundY - BASE + 11, screen.width, screen.height);
      for (const dx of [-138, 200]) {
        // Mâts d'éclairage
        stroke(ctx, CONCRETE_DARK, 4, [[x + dx, groundY - 60], [x + dx, groundY - 226]]);
        box(ctx, INK, x + dx - 22, groundY - 244, 44, 22);
        for (let i = 0; i < 8; i++) disc(ctx, '#fff6e8', x + dx - 16 + (i % 4) * 10.6, groundY - 238 + Math.floor(i / 4) * 10, 3.6);
        halo(ctx, '#ffffff', x + dx, groundY - 233, 46, 0.5);
      }
    },
    drawWeather: drawParty,
  };
}
