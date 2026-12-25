import { bubble, BUBBLE_DETAIL } from '../bubbles';
import { box, brush, disc, ellipse, fade, halo, hash, paint, seeded, shape, stroke, vertical, type Context, type Painting } from '../paint';
import { drawTalker, TALKER_PROPS, type TalkerProp } from '../passersby';
import { signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer } from './layer';

const HAZE = '#a9a594';
const INK = '#171b22';
const TILE = '#cfc8b2';
const TILE_SHADE = '#aca48f';
const TILE_DARK = '#7f7b70';
const LAMP = '#ffe6bd';
const IRON = '#2f4a46';
const IRON_LIGHT = '#4b7069';
const IRON_DARK = '#1f3231';
const ENAMEL = '#1f3f86';
const PAPER = '#f4f0e4';

/** Ce qu'ils racontent, chacun avec son accessoire. */
const SPEECHES: readonly { prop: TalkerProp; lines: readonly string[] }[] = [
  { prop: 'book', lines: ['Et donc', 'Adam Smith', 'disait...'] },
  { prop: 'none', lines: ['Mais la', 'méditation...'] },
  { prop: 'laptop', lines: ['Le dev', 'en gros...'] },
  { prop: 'scarf', lines: ['Le match de', 'l\'Olympique', 'Lyonnais...'] },
];
/** Taille d'un pixel de bulle, en unités de jeu. */
const PIXEL = 0.8;
const SMALL_PIXEL = 0.45;
/** Secondes entre deux phrases, dont une respiration à peine perceptible. */
const SPEECH_TIME = 4;
const BREATH = 0.25;

const SPRITE = { width: 34, height: 54 };

interface Cast {
  /** Un bavard, pieds en (x, y), tourné vers la gauche ou vers la droite. */
  draw(ctx: Context, x: number, y: number, size: number, prop: TalkerProp, facing: 1 | -1, time: number): void;
}

/** Peint chaque pose une seule fois : ils sont trop nombreux pour être redessinés à chaque image. */
function createCast(scale: number, distance: number): Cast {
  const poses = new Map<string, Painting>();
  for (const prop of TALKER_PROPS) {
    for (const talking of [true, false]) {
      for (const raised of [true, false]) {
        const pose = paint(SPRITE.width, SPRITE.height, scale, (ctx) => {
          ctx.translate(SPRITE.width / 2, SPRITE.height - 2);
          drawTalker(ctx, prop, talking, raised);
          ctx.globalCompositeOperation = 'source-atop';
          box(ctx, fade(HAZE, distance), -SPRITE.width, -SPRITE.height, SPRITE.width * 2, SPRITE.height + 4);
        });
        poses.set(`${prop}${talking}${raised}`, pose);
      }
    }
  }
  return {
    draw(ctx, x, y, size, prop, facing, time) {
      const rhythm = time + hash(x + y) * 40;
      const talking = Math.sin(rhythm * 11) + Math.sin(rhythm * 7) > -0.5;
      const raised = Math.sin(rhythm * 1.9) > 0.1;
      const { image, width, height } = poses.get(`${prop}${talking}${raised}`)!;
      ctx.save();
      ctx.translate(x, y - Math.abs(Math.sin(rhythm * 3)) * 0.8 * size);
      ctx.scale(size * facing, size);
      ctx.drawImage(image, -SPRITE.width / 2, 2 - SPRITE.height, width, height);
      ctx.restore();
    },
  };
}

/** Bulle dont la pointe touche (x, y), qui s'ouvre d'un coup sec. */
function drawBubble(ctx: Context, image: HTMLCanvasElement, detail: number, x: number, y: number, age: number): void {
  const grow = Math.min(1, 0.6 + age * 4);
  const width = image.width * detail * grow;
  const height = image.height * detail * grow;
  ctx.drawImage(image, x - width / 2, y - height, width, height);
}

const VANISHING_X = 0.52;

/** Voûte carrelée qui s'enfonce vers une lumière jamais atteinte. */
function createVault(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    const x = width * VANISHING_X;
    const floor = horizon + 4;
    box(ctx, vertical(ctx, 0, horizon, '#3f4a50', '#6f7470', TILE_SHADE), 0, 0, width, height);
    // Rangs de carreaux
    for (let row = 0, y = horizon; y > 0; row++, y -= 9) {
      stroke(ctx, fade(INK, 0.1), 0.8, [[0, y], [width, y]]);
      for (let tx = (row % 2) * 9; tx < width; tx += 18) stroke(ctx, fade(INK, 0.1), 0.8, [[tx, y], [tx, y - 9]]);
    }
    const arch = (half: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - half, floor);
      ctx.lineTo(x - half, floor - half * 0.62);
      ctx.bezierCurveTo(x - half, floor - half * 1.75, x + half, floor - half * 1.75, x + half, floor - half * 0.62);
      ctx.lineTo(x + half, floor);
      ctx.fill();
    };
    const colors = ['#5d625f', '#7c7c73', '#8f8c7e', '#a39d8a', '#b8b099', '#cdc2a6', '#e4d5b4', '#f6e6c4', '#fff6e0'];
    colors.forEach((color, i) => {
      const half = 128 * 0.76 ** i;
      arch(half + 3 * 0.8 ** i, fade(INK, 0.4));
      arch(half, color);
      for (const side of [-1, 1]) disc(ctx, LAMP, x + side * half * 0.62, floor - half * 1.18, 2.6 * 0.8 ** i);
    });
    halo(ctx, '#fff1d0', x, floor - 14, 70, 0.5);
  });
}

/** Tribunes lointaines, pleines à craquer. */
function createStands(scale: number): Layer {
  const width = 1200;
  const cast = createCast(Math.max(1, scale * 0.6), 0.42);
  const blah = bubble(['Bla bla', 'bla bla']);
  const blocks = [0, 420, 800] as const;
  const seats = 13;
  const painting = paint(width, BASE, scale, (ctx) => {
    for (const x of blocks) {
      shape(ctx, TILE_DARK, [[x + 8, BASE], [x + 8, BASE - 178], [x + 304, BASE - 178], [x + 304, BASE]]);
      for (let i = 0; i < 6; i++) box(ctx, fade(INK, 0.16), x + 8, BASE - 178 + i * 30, 296, 3);
      halo(ctx, LAMP, x + 156, BASE - 196, 90, 0.35);
    }
  });
  return {
    ...painting,
    depth: 0.1,
    chimneys: [],
    animate(ctx, time, isVisible) {
      for (const x of blocks) {
        for (let row = 5; row >= 0; row--) {
          const y = BASE - 6 - row * 30;
          for (let seat = 0; seat < seats; seat++) {
            const sx = x + 24 + seat * 22 + (row % 2) * 6;
            if (isVisible(sx)) cast.draw(ctx, sx, y, 0.62, TALKER_PROPS[(seat + row) % 4]!, (seat + row) % 3 ? 1 : -1, time);
          }
          // Le pupitre cache les jambes
          if (isVisible(x) || isVisible(x + 156) || isVisible(x + 304)) {
            box(ctx, '#8d7c66', x + 8, y - 13, 296, 13);
            box(ctx, '#a8957a', x + 8, y - 13, 296, 2);
          }
        }
        for (let i = 0; i < 5; i++) {
          const age = (time + i * 1.3) % 3;
          const seat = Math.floor(hash(Math.floor((time + i * 1.3) / 3) * 7 + i + x) * seats);
          const row = i + 1;
          const bx = x + 24 + seat * 22;
          if (age < 2.4 && isVisible(bx)) drawBubble(ctx, blah, SMALL_PIXEL / BUBBLE_DETAIL, bx, BASE - 38 - row * 30, age);
        }
      }
    },
  };
}

const ASSEMBLIES = [150, 520, 860] as const;

/** Assemblées en cercle, sous la galerie. */
function createAssemblies(scale: number): Layer {
  const width = 1180;
  const cast = createCast(scale, 0.2);
  const blah = bubble(['Bla bla', 'bla']);
  const painting = paint(width, BASE, scale, (ctx) => {
    box(ctx, vertical(ctx, BASE - 16, BASE, TILE_SHADE, TILE_DARK), 0, BASE - 16, width, 16);
    for (const x of [330, 700, 1040]) {
      // Affiche de l'ordre du jour
      box(ctx, IRON_DARK, x - 31, BASE - 92, 62, 66);
      box(ctx, PAPER, x - 28, BASE - 89, 56, 60);
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.font = '13px "Pirata One", serif';
      ctx.fillText('Ordre du jour', x, BASE - 75, 50);
      ctx.font = '600 9px "Barlow Condensed", sans-serif';
      ['1. Parler', '2. Reparler', '3. Le point 1'].forEach((line, i) => ctx.fillText(line, x, BASE - 61 + i * 12));
    }
  });
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      ASSEMBLIES.forEach((x, n) => {
        if (!isVisible(x - 80) && !isVisible(x) && !isVisible(x + 80)) return;
        for (let i = 0; i < 7; i++) cast.draw(ctx, x - 72 + i * 24, BASE - 12, 0.88, TALKER_PROPS[(i + n) % 4]!, i < 3 ? -1 : 1, time);
        ellipse(ctx, '#5a3f31', x, BASE - 17, 78, 8);
        ellipse(ctx, '#8a6248', x, BASE - 20, 78, 8);
        for (let i = 0; i < 6; i++) box(ctx, PAPER, x - 56 + i * 20, BASE - 23 + (i % 2) * 3, 9, 3);
        for (const [side, shift] of [[-48, 0], [48, 1.7]] as const) {
          const age = (time + shift + n) % 3.4;
          if (age < 2.9) drawBubble(ctx, blah, 0.55 / BUBBLE_DETAIL, x + side, BASE - 58, age);
        }
      });
    },
  };
}

const DECK = 104;
const STEP = 62;

/** Galerie métallique où les orateurs se succèdent sans jamais se taire. */
function createGallery(scale: number): Layer {
  const places = 24;
  const width = places * STEP;
  const cast = createCast(scale, 0.06);
  const speeches = SPEECHES.map(({ lines }) => bubble(lines));
  const painting = paint(width, BASE, scale, (ctx) => {
    for (let x = 0; x < width; x += STEP * 3) {
      box(ctx, IRON_DARK, x + 24, BASE - DECK, 11, DECK);
      box(ctx, IRON_LIGHT, x + 25.6, BASE - DECK, 2.4, DECK);
      box(ctx, IRON_DARK, x + 20, BASE - 8, 19, 8);
      for (const side of [-1, 1]) {
        ctx.strokeStyle = IRON;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 29.5 + side * 4, BASE - DECK + 38);
        ctx.quadraticCurveTo(x + 29.5 + side * 8, BASE - DECK + 10, x + 29.5 + side * 44, BASE - DECK + 8);
        ctx.stroke();
      }
    }
    box(ctx, IRON, 0, BASE - DECK, width, 9);
    box(ctx, IRON_LIGHT, 0, BASE - DECK, width, 2);
    for (let x = 6; x < width; x += 12) disc(ctx, IRON_LIGHT, x, BASE - DECK + 5.4, 1);
    // Plaque de station
    for (const x of [STEP * 4.5 + 29.5, STEP * 16.5 + 29.5]) {
      for (const dx of [-30, 30]) stroke(ctx, IRON_DARK, 1.6, [[x + dx, BASE - DECK + 8], [x + dx, BASE - DECK + 16]]);
      box(ctx, PAPER, x - 46, BASE - DECK + 15, 92, 23);
      box(ctx, ENAMEL, x - 44, BASE - DECK + 17, 88, 19);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '600 16px "Barlow Condensed", sans-serif';
      ctx.fillText('TUNNEL', x, BASE - DECK + 32);
    }
  });
  return {
    ...painting,
    depth: 0.5,
    chimneys: [],
    animate(ctx, time, isVisible) {
      const y = BASE - DECK;
      for (let i = 0; i < places; i++) {
        const x = i * STEP + STEP / 2;
        if (!isVisible(x)) continue;
        const { prop } = SPEECHES[speechAt(i, time)]!;
        cast.draw(ctx, x, y, 0.95, prop, i % 2 ? 1 : -1, time);
      }
      for (let x = 0; x < width; x += STEP / 4) if (isVisible(x)) box(ctx, IRON_DARK, x, y - 14, 1.2, 14);
      for (let x = 0; x < width; x += STEP) if (isVisible(x) || isVisible(x + STEP)) box(ctx, IRON, x, y - 15, STEP, 2.2);
      // Un sur deux a droit à sa bulle, l'autre l'approuve en parlant plus fort
      for (let i = 0; i < places; i += 2) {
        const x = i * STEP + STEP / 2;
        const age = (time + hash(i) * SPEECH_TIME) % SPEECH_TIME;
        if (age > BREATH && (isVisible(x) || isVisible(x + 50))) drawBubble(ctx, speeches[speechAt(i, time)]!, PIXEL / BUBBLE_DETAIL, x, y - 51, age - BREATH);
      }
    },
  };
}

/** Rang du discours tenu à cette place : il change à chaque phrase, et jamais comme chez le voisin. */
function speechAt(place: number, time: number): number {
  return (Math.floor(place / 2) * 2 + Math.floor((time + hash(place) * SPEECH_TIME) / SPEECH_TIME)) % SPEECHES.length;
}

/** Le quai : bancs, thermos et comptes rendus qui s'entassent. */
function createQuay(scale: number): Layer {
  const width = 1420;
  const painting = paint(width, BASE, scale, (ctx) => {
    signpost(ctx, 150, ['Tunnel', 'Sortie : après la conclusion'], { board: PAPER, shade: IRON_DARK, ink: ENAMEL });
    for (const x of [390, 1000]) {
      for (const dx of [6, 66]) box(ctx, IRON_DARK, x + dx, BASE - 14, 4, 14);
      box(ctx, '#a8432f', x, BASE - 18, 76, 5);
      box(ctx, '#c75a41', x, BASE - 34, 76, 12);
      for (const dx of [18, 37, 56]) box(ctx, fade(INK, 0.25), x + dx, BASE - 34, 1.4, 12);
    }
    // Procès-verbaux empilés
    for (const [x, count] of [[560, 13], [586, 8], [1210, 16]] as const) {
      for (let i = 0; i < count; i++) box(ctx, i % 3 ? PAPER : TILE, x - 11 + (hash(x + i) - 0.5) * 4, BASE - (i + 1) * 3, 22, 2.6);
    }
    // Micro sur pied et son enceinte
    for (const x of [780, 1320]) {
      stroke(ctx, INK, 2, [[x, BASE], [x, BASE - 42]]);
      stroke(ctx, INK, 2, [[x - 9, BASE], [x + 9, BASE]]);
      stroke(ctx, INK, 4.4, [[x - 1, BASE - 43], [x - 6, BASE - 47]]);
      box(ctx, INK, x + 20, BASE - 36, 26, 36);
      for (const [dy, r] of [[26, 5], [11, 8]] as const) {
        disc(ctx, TILE_DARK, x + 33, BASE - dy, r);
        disc(ctx, INK, x + 33, BASE - dy, r * 0.5);
      }
    }
  });
  return { ...painting, depth: 1, chimneys: [] };
}

/** Bord de quai et ballast. */
function createGround(scale: number): Painting {
  const width = 960;
  const depth = GROUND_DEPTH;
  return paint(width, depth + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(33);
    box(ctx, vertical(ctx, 0, depth, '#5b5c5a', '#35383b', '#1b1e24'), 0, 0, width, depth);
    for (let row = 0; row < 3; row++) {
      for (let x = 0; x < width; x += 24) {
        box(ctx, row % 2 ? '#9d9682' : TILE_SHADE, x + (row % 2) * 12 * (x < width - 24 ? 1 : 0) + 0.6, 13 + row * 10, 22.8, 8.8);
      }
    }
    box(ctx, fade(INK, 0.28), 0, 12, width, 6);
    for (let i = 0; i < 420; i++) ellipse(ctx, ['#4a4d50', '#2b2f35', '#63635f'][i % 3]!, 4 + random() * (width - 8), 48 + random() * 38, 2 + random() * 3, 1.6 + random() * 2);
    box(ctx, '#8d8f8c', 0, 58, width, 3);
    box(ctx, '#c9cbc6', 0, 57, width, 1.2);
    box(ctx, '#83827c', 0, 0, width, 12);
    box(ctx, PAPER, 0, 0, width, 3);
    for (let x = 4; x < width; x += 8) disc(ctx, '#b5b2a6', x, 7.4, 1.5);
    brush(ctx, random, 60, [fade(INK, 0.1)], 0, 0, width - 34, 40, 0);
  });
}

/** Crânes du public, vus de dos. */
function createAudience(scale: number): Layer {
  const width = 1500;
  const height = 70;
  const painting = paint(width, height, scale, (ctx) => {
    for (let i = 0; i < 26; i++) {
      if (i % 9 === 4) continue;
      const x = 30 + i * 56 + (hash(i) - 0.5) * 16;
      const y = height - 26 - hash(i + 50) * 14;
      const lean = (hash(i + 90) - 0.5) * 0.2;
      ellipse(ctx, '#11141b', x, height + 2, 25, 20);
      box(ctx, '#11141b', x - 5, y + 6, 10, 20);
      for (const side of [-1, 1]) ellipse(ctx, '#1b1a20', x + side * 10.6, y + 1, 2.4, 4, lean);
      ellipse(ctx, '#1b1a20', x, y, 10.6, 13, lean);
      ellipse(ctx, fade('#cf9a78', 0.32), x - 3.4, y - 6.4, 3.6, 3, lean - 0.5);
    }
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une estrade ; haute, une passerelle rivetée. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      const posts = [7, width / 2, width - 7];
      for (let i = 1; i < posts.length; i++) {
        stroke(ctx, IRON, 2.6, [[posts[i - 1]!, height], [posts[i]!, 12]]);
        stroke(ctx, IRON, 2.6, [[posts[i - 1]!, 12], [posts[i]!, height]]);
      }
      for (const x of posts) {
        box(ctx, IRON_DARK, x - 4, 6, 8, height);
        box(ctx, IRON_LIGHT, x - 3, 6, 2, height);
      }
    } else {
      box(ctx, TILE_SHADE, 3, 4, width - 6, height);
      for (let row = 0, y = 12; y < height; row++, y += 9) for (let x = 4 + (row % 2) * 9; x < width - 18; x += 18) box(ctx, TILE, x, y, 17, 8);
      box(ctx, fade(INK, 0.2), 3, 10, width - 6, 4);
    }
    box(ctx, IRON, 0, 0, width, 10);
    box(ctx, PAPER, 0, -0.6, width, 2.6);
    for (let x = 6; x < width; x += 12) disc(ctx, IRON_LIGHT, x, 6.4, 1.1);
  });
}

/** Tunnel : une assemblée où tout le monde a la parole, et la garde. */
export function createTunnel(scale: number): Decor {
  return {
    layers: [createStands, createAssemblies, createGallery, createQuay].map((create) => create(scale)),
    foreground: createAudience(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: [TILE, TILE_DARK, PAPER],
    snowy: false,
    sky: (width, height, horizon) => createVault(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: () => undefined,
    drawWeather: () => undefined,
  };
}
