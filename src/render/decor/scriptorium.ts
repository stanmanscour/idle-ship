import { box, disc, ellipse, fade, halo, hash, mist, paint, RED, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#f0d9cc';
const INK = '#1d2650';
const INK_LIGHT = '#3b4c92';
const PAGE = '#fbf3e4';
const PAGE_SHADE = '#e3d3c2';
const PLASTER = '#ecd9c6';
const PLASTER_SHADE = '#cfb5a6';
const PLASTER_DARK = '#a98f92';
const STEEL = '#c9d2e6';
const STEEL_DARK = '#8390b4';
const WOOD = '#8a5a4a';
const WOOD_DARK = '#5a3a40';
const SKIN = ['#edc4a4', '#8a5a3f', '#cf9a74'] as const;
const SCRIPT = '"Pirata One", serif';

function write(ctx: Context, text: string, x: number, y: number, size: number, color = INK, angle = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.font = `${size}px ${SCRIPT}`;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Stylo plume, la pointe à l'origine, dressé vers le haut. */
function fountainPen(ctx: Context, length: number, body: string, light: string): void {
  const w = length * 0.085;
  const nib = length * 0.2;
  shape(ctx, STEEL, [[0, 0], [-w * 0.8, -nib * 0.6], [-w * 0.62, -nib], [w * 0.62, -nib], [w * 0.8, -nib * 0.6]]);
  shape(ctx, STEEL_DARK, [[0, 0], [w * 0.8, -nib * 0.6], [w * 0.62, -nib], [0, -nib]]);
  stroke(ctx, INK, Math.max(0.5, w * 0.1), [[0, 0], [0, -nib * 0.6]]);
  disc(ctx, INK, 0, -nib * 0.62, w * 0.16);
  shape(ctx, INK, [[-w * 0.62, -nib], [-w * 0.85, -length * 0.4], [w * 0.85, -length * 0.4], [w * 0.62, -nib]]);
  shape(ctx, body, [[-w, -length * 0.4], [-w, -length * 0.94], [-w * 0.6, -length], [w * 0.6, -length], [w, -length * 0.94], [w, -length * 0.4]]);
  box(ctx, light, -w * 0.62, -length * 0.93, w * 0.34, length * 0.5);
  box(ctx, STEEL, -w * 1.08, -length * 0.44, w * 2.16, length * 0.035);
  box(ctx, STEEL, -w * 1.02, -length * 0.93, w * 2.04, length * 0.02);
}

function penAt(ctx: Context, x: number, y: number, length: number, angle: number, body = INK_LIGHT, light = '#6f83cc'): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  fountainPen(ctx, length, body, light);
  ctx.restore();
}

function inkwell(ctx: Context, x: number, y: number, size: number): void {
  shape(ctx, INK, [[x - size, y], [x - size, y - size * 0.8], [x - size * 0.5, y - size * 1.15], [x + size * 0.5, y - size * 1.15], [x + size, y - size * 0.8], [x + size, y]]);
  shape(ctx, INK_LIGHT, [[x - size * 0.8, y - size * 0.15], [x - size * 0.8, y - size * 0.72], [x - size * 0.5, y - size * 0.9], [x - size * 0.5, y - size * 0.15]]);
  box(ctx, STEEL_DARK, x - size * 0.6, y - size * 1.42, size * 1.2, size * 0.32);
  box(ctx, STEEL, x - size * 0.6, y - size * 1.42, size * 1.2, size * 0.1);
}

/** Brouillon roulé en boule. */
function crumple(ctx: Context, x: number, y: number, r: number): void {
  const edge = Array.from({ length: 8 }, (_, i): Point => {
    const angle = (i / 8) * Math.PI * 2;
    const reach = r * (0.82 + hash(x + i) * 0.3);
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
  });
  shape(ctx, PAGE, edge);
  shape(ctx, PAGE_SHADE, [edge[0]!, edge[1]!, edge[2]!, edge[3]!, [x, y]]);
  stroke(ctx, PLASTER_DARK, 0.6, [edge[5]!, [x, y], edge[1]!]);
  stroke(ctx, PLASTER_DARK, 0.6, [[x, y], edge[3]!]);
}

/** Ciel réglé comme un cahier d'écolier, avec sa marge rouge. */
function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#7d86c4', '#c3aecb', '#f3d6c6'), 0, 0, width, height);
    for (let y = 18; y < horizon; y += 6) box(ctx, fade('#ffffff', (y - 18) % 24 ? 0.1 : 0.3), 0, y, width, 0.8);
    for (let x = 12; x < width; x += 24) box(ctx, fade('#ffffff', 0.14), x, 0, 0.8, horizon);
    box(ctx, fade(RED, 0.5), width * 0.16, 0, 1.4, horizon);
  });
}

const FALSE_STARTS = ['Il était une fois', 'Tout a commencé', 'Chapitre 1', 'Ce matin-là'] as const;
const START_TIME = 9;

/** Grande page suspendue où un stylo géant commence une histoire, puis la rature. */
function createHangingPage(scale: number): (ctx: Context, x: number, groundY: number, time: number) => void {
  const page = paint(190, 120, scale, (ctx) => {
    shape(ctx, fade(INK, 0.16), [[8, 10], [188, 14], [186, 120], [12, 118]]);
    shape(ctx, PAGE, [[4, 4], [184, 8], [181, 114], [7, 112]]);
    for (let y = 26; y < 108; y += 14) stroke(ctx, '#b9c3e4', 0.8, [[6, y], [182, y + 2]]);
    stroke(ctx, fade(RED, 0.7), 1, [[30, 5], [32, 112]]);
    for (const x of [16, 172]) disc(ctx, STEEL_DARK, x, 9, 2.4);
  });
  return (ctx, x, groundY, time) => {
    const left = x - 95;
    const top = groundY - BASE + 4;
    for (const dx of [16, 172]) stroke(ctx, fade(INK, 0.45), 1, [[left + dx, top + 9], [left + dx + (dx - 95) * 0.2, 0]]);
    ctx.drawImage(page.image, left, top, page.width, page.height);
    const cycle = Math.floor(time / START_TIME);
    const age = time % START_TIME;
    const text = FALSE_STARTS[cycle % FALSE_STARTS.length]!;
    ctx.save();
    ctx.translate(left + 38, top + 54);
    ctx.font = `23px ${SCRIPT}`;
    ctx.textAlign = 'left';
    const full = ctx.measureText(text).width;
    // Écrit, hésite, puis barre tout
    const written = Math.min(1, age / 3.6);
    const struck = Math.max(0, Math.min(1, (age - 5.4) / 0.8));
    ctx.globalAlpha = Math.min(1, (START_TIME - age) / 0.8);
    ctx.fillStyle = INK;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-4, -30, 4 + full * written, 44);
    ctx.clip();
    ctx.fillText(text, 0, 0);
    ctx.restore();
    if (struck > 0) stroke(ctx, RED, 2.2, [[-3, -6], [full * struck * 0.5, -9], [full * struck, -6]]);
    ctx.globalAlpha = 1;
    const tip: Point = struck > 0 ? [full * struck, -6] : [full * written, written < 1 ? Math.sin(time * 14) * 4 - 4 : -4 + Math.sin(time * 2) * 2];
    penAt(ctx, tip[0], tip[1], 92, 0.62, RED, '#ff9a90');
    ctx.restore();
  };
}

/** Au loin, des stylos dressés comme des clochers sur des collines de pages. */
function createSkyline(scale: number): Layer {
  const width = 1120;
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const [x, length, lean] of [[70, 150, 0.03], [128, 104, -0.05], [420, 128, -0.02], [540, 170, 0.04], [596, 96, 0.08], [860, 138, 0.02], [1010, 112, -0.06]] as const) {
      ctx.save();
      ctx.translate(x, BASE - length - 26);
      ctx.rotate(Math.PI + lean);
      fountainPen(ctx, length + 26, '#8b8fc4', '#b3b4dc');
      ctx.restore();
    }
    for (let i = 0; i < 5; i++) {
      const x = i * 224;
      const y = BASE - 34 - hash(i + 2) * 20;
      // Page ouverte en colline
      ctx.fillStyle = i % 2 ? '#e6cfd0' : '#efdcd4';
      ctx.beginPath();
      ctx.moveTo(x - 20, BASE);
      ctx.quadraticCurveTo(x + 40, y - 26, x + 112, y + 12);
      ctx.quadraticCurveTo(x + 180, y - 30, x + 244, BASE);
      ctx.fill();
      stroke(ctx, '#c9afba', 1, [[x + 112, y + 12], [x + 112, BASE]]);
    }
    mist(ctx, width, 90, BASE, 0.45, HAZE);
  });
  return { ...painting, depth: 0.05, chimneys: [] };
}

const WALL_WIDTH = 1380;
const WALL_TOP = 92;
/** Pans de mur, séparés par des trouées sur le ciel. */
const WALLS = [[0, 390], [470, 420], [970, 330]] as const;
/** Phrase qui s'écrit toute seule sur le mur. */
const FRESH = { x: 640, y: 214, text: 'J’écris demain, promis' };

/** Ruelle aux murs couverts d'écritures, de listes et de ratures. */
function createWalls(scale: number): Layer {
  const painting = paint(WALL_WIDTH, BASE, scale, (ctx) => {
    const random = seeded(19);
    for (const [x, w] of WALLS) {
      box(ctx, vertical(ctx, WALL_TOP, BASE, PLASTER, '#dcc3b4'), x, WALL_TOP, w, BASE - WALL_TOP);
      box(ctx, PLASTER_SHADE, x + w - 12, WALL_TOP, 12, BASE - WALL_TOP);
      for (let tx = x - 6; tx < x + w + 4; tx += 14) {
        shape(ctx, random() > 0.5 ? INK_LIGHT : '#52619f', [[tx, WALL_TOP + 4], [tx + 2, WALL_TOP - 9], [tx + 13, WALL_TOP - 9], [tx + 15, WALL_TOP + 4]]);
      }
      box(ctx, INK, x - 6, WALL_TOP + 3, w + 14, 2.4);
      for (let i = 0; i < 16; i++) {
        const bx = x + 10 + random() * (w - 40);
        const by = WALL_TOP + 16 + random() * 150;
        box(ctx, fade(PLASTER_DARK, 0.35), bx, by, 10 + random() * 12, 4.6);
      }
      // Coulures d'encre sous les tuiles
      for (let i = 0; i < 7; i++) {
        const dx = x + 12 + random() * (w - 30);
        const drop = 8 + random() * 26;
        box(ctx, fade(INK, 0.6), dx, WALL_TOP + 5, 1.8, drop);
        disc(ctx, fade(INK, 0.6), dx + 0.9, WALL_TOP + 5 + drop, 1.8);
      }
    }
    write(ctx, 'Je est un autre', 24, 142, 30);
    write(ctx, 'Chapitre 1', 26, 174, 20, INK_LIGHT, -0.04);
    stroke(ctx, RED, 2, [[22, 169], [60, 165], [106, 166]]);
    write(ctx, 'Chapitre 1 bis', 120, 184, 20, INK_LIGHT, 0.03);
    write(ctx, 'mots, mots, mots', 28, 208, 17, fade(INK, 0.75));
    write(ctx, 'mots, mots, mots', 32, 226, 17, fade(INK, 0.5));
    write(ctx, 'mots, mots, mots', 36, 244, 17, fade(INK, 0.3));
    write(ctx, 'Écrire, c’est', 232, 134, 24, RED, -0.05);
    write(ctx, 'raturer', 262, 158, 32, RED, -0.05);
    // Jours passés sans écrire
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 4; k++) stroke(ctx, INK, 1.6, [[210 + i * 34 + k * 5, 206], [211 + i * 34 + k * 5, 222]]);
      stroke(ctx, INK, 1.6, [[206 + i * 34, 219], [230 + i * 34, 209]]);
    }
    write(ctx, 'jours sans écrire', 212, 240, 16);

    write(ctx, 'Il manque une virgule', 492, 136, 25);
    write(ctx, ',', 716, 152, 70, RED);
    write(ctx, 'ici, une idée est passée', 496, 164, 18, INK_LIGHT, 0.02);
    stroke(ctx, INK_LIGHT, 1.6, [[640, 170], [668, 178], [660, 171]]);
    stroke(ctx, INK_LIGHT, 1.6, [[668, 178], [658, 181]]);
    for (let i = 0; i < 5; i++) write(ctx, 'a b c d e f', 760, 140 + i * 17, 17, fade(INK, 0.85 - i * 0.14));
    write(ctx, 'FIN ?', 496, 232, 44, RED, -0.06);

    write(ctx, 'Qui a volé', 992, 138, 28);
    write(ctx, 'ma première phrase ?', 992, 164, 23);
    write(ctx, 'Relire. Couper. Relire.', 996, 194, 19, INK_LIGHT, -0.02);
    write(ctx, 'Encore un café', 1000, 222, 20, INK_LIGHT);
    stroke(ctx, INK_LIGHT, 1.4, [[998, 226], [1090, 224]]);
    write(ctx, '&', 1212, 214, 92, fade(INK, 0.9));
    // Arches dans les murs
    for (const x of [416, 1322]) {
      ctx.fillStyle = PLASTER_SHADE;
      ctx.beginPath();
      ctx.arc(x + 14, BASE - 6, 40, Math.PI, 0);
      ctx.arc(x + 14, BASE - 6, 30, 0, Math.PI, true);
      ctx.fill();
    }
    mist(ctx, WALL_WIDTH, WALL_TOP - 60, BASE, 0.5, HAZE);
  });
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (!isVisible(FRESH.x + 90)) return;
      const letters = Math.min(FRESH.text.length, Math.floor((time % 12) * 3.4));
      ctx.globalAlpha = Math.min(1, (12 - (time % 12)) / 0.8);
      write(ctx, FRESH.text.slice(0, letters), FRESH.x, FRESH.y, 25);
      ctx.globalAlpha = 1;
      const reach = ctx.font && letters ? letters * 8.6 : 0;
      penAt(ctx, FRESH.x + reach + 3, FRESH.y - 3 + Math.sin(time * 15) * (letters < FRESH.text.length ? 2.4 : 0.5), 46, 0.55);
    },
  };
}

const DESKS = [{ x: 180, coat: '#7a4a68', hair: '#33241f' }, { x: 640, coat: '#3f7a73', hair: '#b06a3c' }, { x: 1080, coat: '#8c4a44', hair: '#1f2030' }] as const;
const DESK_TOP = BASE - 32;
const THROW_TIME = 5;

/** Auteur à son pupitre : il écrit, relit, et jette tout par-dessus son épaule. */
function drawAuthor(ctx: Context, { x, coat, hair }: (typeof DESKS)[number], index: number, time: number): void {
  const age = (time + index * 1.7) % THROW_TIME;
  const throwing = age > 3.6;
  const lean = throwing ? -2 : 1.5;
  shape(ctx, coat, [[x - 9, BASE - 8], [x - 8 + lean, DESK_TOP - 17], [x + 6 + lean, DESK_TOP - 17], [x + 8, BASE - 8]]);
  disc(ctx, SKIN[index]!, x + lean, DESK_TOP - 23, 5.2);
  shape(ctx, hair, [[x - 5.6 + lean, DESK_TOP - 20], [x - 6 + lean, DESK_TOP - 28], [x + lean, DESK_TOP - 31], [x + 6 + lean, DESK_TOP - 26], [x + lean, DESK_TOP - 26], [x - 2 + lean, DESK_TOP - 20]]);
  const hand: Point = throwing ? [x - 12, DESK_TOP - 30] : [x + 17 + Math.sin(time * 9) * 2.4, DESK_TOP - 4];
  stroke(ctx, coat, 3.6, [[x + lean, DESK_TOP - 14], throwing ? [x - 9, DESK_TOP - 18] : [x + 8, DESK_TOP - 7], hand]);
  disc(ctx, SKIN[index]!, hand[0], hand[1], 1.8);
  if (!throwing) penAt(ctx, hand[0] + 2, hand[1] + 2.4, 20, -0.35, RED, '#ff9a90');
  else {
    const flight = age - 3.6;
    crumple(ctx, x - 14 - flight * 44, DESK_TOP - 34 - flight * 62 + flight * flight * 82, 4.4);
  }
}

/** Stylos plantés comme des arbres, pupitres et tas de brouillons. */
function createDesks(scale: number): Layer {
  const width = 1340;
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const [x, length, angle, body, light] of [
      [60, 172, 0.12, '#3b4c92', '#6f83cc'], [330, 140, -0.14, '#8c3a4e', '#c26a78'], [400, 190, 0.05, '#2f6f73', '#5fa8a4'],
      [820, 178, -0.1, '#3b4c92', '#6f83cc'], [900, 128, 0.16, '#74508c', '#a883bf'], [1260, 184, 0.08, '#8c3a4e', '#c26a78'],
    ] as const) {
      ellipse(ctx, fade(INK, 0.85), x, BASE - 2, 20, 4);
      penAt(ctx, x, BASE - 1, length, angle, body, light);
    }
    for (const { x } of DESKS) {
      box(ctx, WOOD_DARK, x - 14, BASE - 10, 24, 3.4);
      for (const dx of [-12, 5]) box(ctx, WOOD_DARK, x + dx, BASE - 10, 3, 10);
      shape(ctx, WOOD, [[x + 6, DESK_TOP], [x + 62, DESK_TOP], [x + 62, DESK_TOP + 5], [x + 6, DESK_TOP + 5]]);
      for (const dx of [12, 54]) box(ctx, WOOD_DARK, x + dx, DESK_TOP + 5, 4, 27);
      shape(ctx, PAGE, [[x + 10, DESK_TOP], [x + 12, DESK_TOP - 2.6], [x + 30, DESK_TOP - 2.6], [x + 31, DESK_TOP]]);
      inkwell(ctx, x + 40, DESK_TOP, 5);
      halo(ctx, '#ffd9c0', x + 54, DESK_TOP - 16, 34, 0.8);
      stroke(ctx, STEEL_DARK, 1.6, [[x + 57, DESK_TOP], [x + 57, DESK_TOP - 20], [x + 50, DESK_TOP - 22]]);
      shape(ctx, RED, [[x + 43, DESK_TOP - 15], [x + 47, DESK_TOP - 23], [x + 54, DESK_TOP - 23], [x + 57, DESK_TOP - 15]]);
      for (let i = 0; i < 11; i++) crumple(ctx, x - 26 - hash(x + i) * 42, BASE - 4 - (i > 6 ? 7 : 0), 4 + hash(i + x * 2) * 2);
    }
    for (const x of [500, 980]) inkwell(ctx, x, BASE, 24);
    for (const x of [500, 980]) write(ctx, 'Encre', x - 15, BASE - 9, 13, PAGE);
  });
  return {
    ...painting,
    depth: 0.62,
    chimneys: [],
    animate(ctx, time, isVisible) {
      DESKS.forEach((desk, i) => {
        if (isVisible(desk.x)) drawAuthor(ctx, desk, i, time);
      });
    },
  };
}

const CAT_X = 936;

/** Chat d'encre, qui s'étire hors de son encrier renversé et sème des taches. */
function drawInkCat(ctx: Context, time: number): void {
  const wag = Math.sin(time * 1.7) * 5;
  ctx.save();
  ctx.translate(CAT_X, BASE);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -5);
  ctx.quadraticCurveTo(28, -4, 25 + wag, -24);
  ctx.stroke();
  shape(ctx, INK, [[-12, 0], [-10, -17], [-3, -23], [8, -16], [15, 0]]);
  disc(ctx, INK, -8, -26, 7);
  shape(ctx, INK, [[-14.5, -28], [-14, -37], [-8.4, -32], [-3, -37], [-1.6, -27]]);
  const blink = Math.sin(time * 0.9) > 0.97 ? 0.3 : 1.7;
  for (const x of [-11, -5.6]) ellipse(ctx, PAGE, x, -26.4, 1.5, blink);
  for (const side of [-1, 1]) stroke(ctx, STEEL, 0.5, [[-8 + side * 3, -23], [-8 + side * 11, -24]]);
  ctx.restore();
}

/** Abords du chemin : muret tagué, stylos en réverbères, corbeille pleine. */
function createPathside(scale: number): Layer {
  const width = 1520;
  const painting = paint(width, BASE, scale, (ctx) => {
    signpost(ctx, 120, ['L’Écritoire'], { board: PAGE, shade: WOOD_DARK, ink: INK });
    // Muret couvert de graffitis
    for (const [x, w] of [[250, 190], [1090, 170]] as const) {
      box(ctx, vertical(ctx, BASE - 58, BASE, '#f3e2d0', '#d9beb0'), x, BASE - 58, w, 58);
      box(ctx, PAGE, x - 4, BASE - 63, w + 8, 6);
      box(ctx, PLASTER_DARK, x - 4, BASE - 57.4, w + 8, 1.4);
      box(ctx, PLASTER_SHADE, x + w - 8, BASE - 56, 8, 56);
    }
    write(ctx, 'Écris ou va-t’en', 262, BASE - 34, 25);
    write(ctx, 'ta plume', 276, BASE - 12, 18, RED, -0.05);
    stroke(ctx, RED, 1.4, [[344, BASE - 16], [372, BASE - 24], [364, BASE - 25]]);
    write(ctx, 'Page 1 sur 400', 1104, BASE - 33, 23);
    write(ctx, 'on y est presque', 1108, BASE - 12, 17, INK_LIGHT, -0.02);
    // Corbeille
    for (let i = 0; i < 7; i++) crumple(ctx, 520 + (i % 4) * 9, BASE - 36 - (i > 3 ? 8 : 0), 6);
    shape(ctx, INK_LIGHT, [[508, BASE - 36], [556, BASE - 36], [550, BASE], [514, BASE]]);
    for (let i = 1; i < 6; i++) stroke(ctx, '#6f83cc', 1, [[508 + i * 8, BASE - 36], [514 + i * 6, BASE]]);
    for (const [x, r] of [[492, 5], [572, 6], [586, 4]] as const) crumple(ctx, x, BASE - r + 1, r);
    // Réverbères : des stylos dont la plume éclaire
    for (const x of [690, 1350]) {
      box(ctx, INK, x - 9, BASE - 5, 18, 5);
      halo(ctx, '#ffe0c8', x, BASE - 122, 44, 0.75);
      ctx.save();
      ctx.translate(x, BASE - 134);
      ctx.rotate(Math.PI);
      fountainPen(ctx, 130, INK, INK_LIGHT);
      ctx.restore();
    }
    // Encrier renversé, d'où sort le chat
    ellipse(ctx, INK, CAT_X + 26, BASE - 0.6, 48, 3.6);
    ctx.save();
    ctx.translate(CAT_X + 66, BASE - 14);
    ctx.rotate(-Math.PI / 2);
    inkwell(ctx, 0, 13, 14);
    ctx.restore();
  });
  return {
    ...painting,
    depth: 1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      if (isVisible(CAT_X)) drawInkCat(ctx, time);
    },
  };
}

/** Le chemin est la tranche d'un manuscrit posé sur une mer d'encre. */
function createGround(scale: number): Painting {
  const width = 960;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    box(ctx, vertical(ctx, 0, GROUND_DEPTH, '#2a3570', '#141a3c'), 0, 0, width, GROUND_DEPTH);
    box(ctx, PAGE, 0, 0, width, 22);
    for (let i = 0; i < 6; i++) box(ctx, i % 2 ? PLASTER_SHADE : PAGE_SHADE, 0, 4 + i * 3, width, 1);
    for (let x = 0; x < width; x += 60) {
      const y = 5 + Math.floor(hash(x) * 5) * 3;
      shape(ctx, '#ffffff', [[x, y], [x + 34, y], [x + 32, y + 1.8], [x + 2, y + 1.8]]);
    }
    // L'encre lèche le bord des feuilles
    const wave: Point[] = [[0, 30], [0, 22]];
    for (let x = 0; x <= width; x += 12) wave.push([x, 21 + Math.sin((x / width) * Math.PI * 16) * 2.6]);
    wave.push([width, 30]);
    shape(ctx, '#2a3570', wave);
    const lines = ['et soudain rien', 'il était presque une fois', 'à la ligne', 'point final ou virgule', 'la suite au prochain café'];
    for (let i = 0; i < 8; i++) write(ctx, lines[i % lines.length]!, 14 + i * 120, 46 + (i % 3) * 14, 14, fade('#8f9fe0', 0.42));
  });
}

/** Au premier plan, plumes et boules de papier en ombre. */
function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 96;
  const shade = '#12173a';
  const painting = paint(width, height, scale, (ctx) => {
    box(ctx, shade, 0, height - 9, width, 9);
    for (const x of [110, 420, 760, 1060, 1370]) {
      for (let i = 0; i < 4; i++) disc(ctx, shade, x + i * 15 - 20, height - 13, 8 + hash(x + i) * 5);
      const lean = (hash(x) - 0.5) * 0.8;
      ctx.save();
      ctx.translate(x + 34, height - 6);
      ctx.rotate(lean);
      shape(ctx, shade, [[-3, 0], [-5, -34], [-6, -56], [0, -78], [6, -56], [5, -34], [3, 0]]);
      stroke(ctx, '#39437c', 0.8, [[0, -76], [0, -58]]);
      ctx.restore();
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, un carnet épais ; haute, une règle sur des crayons. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const [x, color, light] of [[6, RED, '#ff9a90'], [width / 2 - 5, '#2f6f73', '#5fa8a4'], [width - 16, INK_LIGHT, '#6f83cc']] as const) {
        box(ctx, color, x, 8, 10, height - 24);
        box(ctx, light, x + 2, 8, 2.4, height - 24);
        shape(ctx, PLASTER, [[x, height - 16], [x + 10, height - 16], [x + 5, height]]);
        shape(ctx, INK, [[x + 3.4, height - 5], [x + 6.6, height - 5], [x + 5, height]]);
      }
      box(ctx, '#e8c9ae', 0, 0, width, 12);
      box(ctx, '#f7e2cd', 0, -0.6, width, 2.8);
      for (let x = 4; x < width; x += 4) box(ctx, WOOD_DARK, x, 12 - ((x / 4) % 5 ? 3 : 6), 0.8, (x / 4) % 5 ? 3 : 6);
      return;
    }
    box(ctx, '#7a3a52', 0, 0, width, height);
    box(ctx, PAGE, 5, 6, width - 5, height - 11);
    for (let y = 9; y < height - 6; y += 3) box(ctx, PAGE_SHADE, 5, y, width - 5, 1);
    box(ctx, '#a3566f', 0, -0.6, width, 3);
    shape(ctx, RED, [[width * 0.7, 4], [width * 0.7 + 6, 4], [width * 0.7 + 6, height + 2], [width * 0.7 + 3, height - 2], [width * 0.7, height + 2]]);
  });
}

const LETTERS = 'aézçrtàmôqsê';

/** Feuilles volantes, et lettres échappées des murs. */
function drawPages(ctx: Context, { width, height, camera, time }: View): void {
  const span = width + 80;
  for (let i = 0; i < 26; i++) {
    const drift = hash(i + 60) * span - camera * (0.3 + hash(i + 7) * 0.7) - time * (8 + hash(i) * 16);
    const x = (((drift % span) + span) % span) - 40;
    const y = ((hash(i + 21) + time * (i % 3 ? 0.018 : 0.035)) % 1) * height * 0.76;
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 1.1 + i) * 8);
    ctx.rotate(Math.sin(time * 0.9 + i * 2) * 0.8);
    if (i % 3) {
      ctx.fillStyle = fade(INK, 0.32 + hash(i) * 0.25);
      ctx.font = `${11 + (i % 4) * 3}px ${SCRIPT}`;
      ctx.fillText(LETTERS[i % LETTERS.length]!, 0, 0);
    } else {
      const fold = Math.cos(time * 1.4 + i) * 0.5 + 0.7;
      shape(ctx, PAGE, [[-5 * fold, -6], [5 * fold, -5], [5 * fold, 6], [-5 * fold, 5]]);
      for (let line = 0; line < 3; line++) stroke(ctx, '#aab5dc', 0.7, [[-3 * fold, -3 + line * 2.8], [3 * fold, -2.6 + line * 2.8]]);
    }
    ctx.restore();
  }
}

/** L'Écritoire : des murs couverts de phrases, des stylos plumes grands comme des arbres et une page qui ne vient jamais. */
export function createScriptorium(scale: number): Decor {
  return {
    layers: [createSkyline, createWalls, createDesks, createPathside].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [PAGE, INK_LIGHT, PAGE_SHADE],
    snowy: false,
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: createHangingPage(scale),
    drawWeather: drawPages,
  };
}
