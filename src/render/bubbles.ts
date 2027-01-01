import type { ColossusKind, PasserbyKind } from '../game/world';
import { ALLERGY, DISMISSALS, LINES, TRIUMPHS } from './lines';
import { popIn } from './motion';
import { letterPixels } from './pixel-font';

const INK = '#0c1522';
const PAPER = '#f4f8ff';
const SHADOW = '#a9bddf';
const LETTER = 8;
const LINE = 11;
const PADDING = 7;
const TAIL = 8;
/** Pixels d'image par pixel 8 bits : de quoi réduire la bulle sans déformer les lettres. */
const DETAIL = 6;
/** Emoji que la police 8 bits n'a pas, à redessiner pixel par pixel. Il occupe deux lettres. */
const DROOL = '🤤';
const DROOL_COLORS: Record<string, string> = { K: INK, Y: '#ffd23f', R: '#c4434f', B: '#4fb6ff' };
const DROOL_PIXELS = [
  '...KKKKK...',
  '.KKYYYYYKK.',
  '.KYYYYYYYK.',
  'KYYKYYYKYYK',
  'KYKYKYKYKYK',
  'KYYYYYYYYYK',
  'KYYYYYYYYYK',
  'KYKKKKKKKYK',
  '.KYKRRRBBK.',
  '.KKYYYYBBK.',
  '...KKKKBB..',
];
/** Où sort la pointe : au milieu ; à gauche, pour parler à côté d'une grosse tête ; en haut, pour parler sous le menton. */
type Tail = 'middle' | 'left' | 'top';
const TAILS: Partial<Record<ColossusKind, Tail>> = { cupid: 'left', host: 'left' };
const POP_TIME = 0.2;
const LETTERS_PER_SECOND = 36;

/** Cadre et texte séparés, pour que les lettres arrivent une à une. */
export interface Bubble {
  frame: HTMLCanvasElement;
  text: HTMLCanvasElement;
  /** Taille en pixels 8 bits. */
  width: number;
  height: number;
  /** Abscisse de la pointe, sur laquelle la bulle se cale. */
  tip: number;
  /** Vrai quand la pointe est en haut : la bulle pend dessous. */
  hanging: boolean;
  /** Début et nombre de lettres de chaque ligne. */
  lines: { left: number; length: number }[];
}

export interface Bubbles {
  speakers: Map<PasserbyKind | ColossusKind, Bubble>;
  dismissals: Bubble[];
  triumphs: Bubble[];
  /** Réplique du présentateur sur un écran étroit, où rien ne tient à côté de lui. */
  hostBelow: Bubble;
  allergy: Bubble[];
}

/** Dessine les bulles une fois pour toutes. */
export function createBubbles(): Bubbles {
  const speakers: Bubbles['speakers'] = new Map();
  for (const [kind, lines] of Object.entries(LINES)) speakers.set(kind as PasserbyKind | ColossusKind, bubble(lines, TAILS[kind as ColossusKind]));
  return { speakers, hostBelow: bubble(LINES.host, 'top'), dismissals: DISMISSALS.map((lines) => bubble(lines)), triumphs: TRIUMPHS.map((lines) => bubble(lines)), allergy: ALLERGY.map((lines) => bubble(lines)) };
}

/** Bulle 8 bits. */
export function bubble(lines: readonly string[], place: Tail = 'middle'): Bubble {
  const width = Math.max(...lines.map((line) => line.length)) * LETTER + PADDING * 2;
  const height = lines.length * LINE + PADDING * 2 - 3;
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height + TAIL;
  const ctx = image.getContext('2d')!;

  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const hanging = place === 'top';
  const top = hanging ? TAIL : 0;
  // Coins en escalier
  fill(INK, 4, top, width - 8, height);
  fill(INK, 2, top + 2, width - 4, height - 4);
  fill(INK, 0, top + 4, width, height - 8);
  fill(PAPER, 4, top + 2, width - 8, height - 4);
  fill(PAPER, 2, top + 4, width - 4, height - 8);
  fill(SHADOW, 4, top + height - 4, width - 8, 2);
  fill(SHADOW, width - 4, top + 4, 2, height - 8);
  const tail = place === 'middle' ? Math.floor(width / 2) - 4 : 8;
  for (let step = 0; step < TAIL / 2; step++) {
    const w = 10 - step * 2;
    const y = hanging ? TAIL - 2 - step * 2 : height - 2 + step * 2;
    fill(INK, tail, y, w, 4);
    if (w > 4) fill(PAPER, tail + 2, hanging ? y + 2 : y - 2, w - 4, 4);
  }
  const frame = enlarge(image);
  ctx.clearRect(0, 0, width, height + TAIL);
  lines.forEach((line, i) => {
    let x = Math.floor((width - line.length * LETTER) / 2);
    const y = top + PADDING + i * LINE;
    for (const letter of line) {
      if (letter === DROOL) DROOL_PIXELS.forEach((row, dy) => [...row].forEach((pixel, dx) => DROOL_COLORS[pixel] && fill(DROOL_COLORS[pixel], x + 2 + dx, y - 1 + dy, 1, 1)));
      else for (const [dx, dy] of letterPixels(letter)) fill(INK, x + dx, y + dy, 1, 1);
      x += letter.length * LETTER;
    }
  });
  return {
    frame,
    text: enlarge(image),
    width,
    height: height + TAIL,
    tip: place === 'middle' ? width / 2 : tail,
    hanging,
    lines: lines.map(({ length }) => ({ left: Math.floor((width - length * LETTER) / 2), length })),
  };
}

/** Pose une bulle, pointe en (x, y). Elle s'ouvre d'un coup, puis se remplit lettre par lettre à mesure que `age` avance. */
export function drawBubble(ctx: CanvasRenderingContext2D, { frame, text, width, height, tip, hanging, lines }: Bubble, x: number, y: number, pixel: number, age: number): void {
  const size = pixel * popIn(age / POP_TIME);
  if (size <= 0) return;
  const left = x - tip * size;
  const top = hanging ? y : y - height * size;
  const inset = hanging ? TAIL : 0;
  ctx.drawImage(frame, left, top, width * size, height * size);
  let letters = Math.floor((age - POP_TIME * 0.6) * LETTERS_PER_SECOND);
  lines.forEach((line, i) => {
    const shown = Math.min(line.length, letters);
    letters -= line.length;
    if (shown <= 0) return;
    const from = [line.left, inset + PADDING + i * LINE - 1] as const;
    const span = [shown * LETTER, LINE] as const;
    ctx.drawImage(text, from[0] * DETAIL, from[1] * DETAIL, span[0] * DETAIL, span[1] * DETAIL, left + from[0] * size, top + from[1] * size, span[0] * size, span[1] * size);
  });
}

function enlarge(source: HTMLCanvasElement): HTMLCanvasElement {
  const image = document.createElement('canvas');
  image.width = source.width * DETAIL;
  image.height = source.height * DETAIL;
  const ctx = image.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0, image.width, image.height);
  return image;
}
