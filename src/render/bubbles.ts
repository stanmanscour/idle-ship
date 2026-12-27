import type { ColossusKind, PasserbyKind } from '../game/world';
import { popIn } from './motion';

export const BUBBLE_FONT = '8px "Press Start 2P"';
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
const POP_TIME = 0.2;
const LETTERS_PER_SECOND = 36;

const DATE = ['On va', 'manger une', 'glace ?'];
const SURFERS = ['Café', 'bientôt ?'];

/** Répliques déjà coupées en lignes. Celles des colosses sont dites par eux ou par leur accompagnateur ; le livre n'a rien à dire. */
const LINES: Record<PasserbyKind | Exclude<ColossusKind, 'book'>, string[]> = {
  date: DATE,
  'date-on-stilts': DATE,
  adviser: ['Entretien', 'd\'embauche', 'demain 8h !'],
  dancer: ['Cours de', 'pôle', 'demain ?'],
  dentist: ['Je peux réduire', 'la taille de', 'vos dents'],
  physio: ['Demain,', 'course', 'à pied !'],
  seller: ['On a de la', 'déco pour', 'chez vous'],
  listener: ['Tu me fais', 'une playlist ?'],
  writer: ['On va écrire ?'],
  walker: ['On va faire', '10 000 pas ?'],
  banker: ['Des taxes', 'd\'un de vos', '5 comptes'],
  conductor: ['Not my', 'tempo'],
  waiter: ['Je peux', 'me confier', 'à vous ?'],
  'surfer-long-hair': SURFERS,
  'surfer-bun': SURFERS,
  'surfer-cap': SURFERS,
  dragon: ['Netflix', '& chill ?'],
  cyclops: ['A TRICK !'],
  wall: ['...'],
  sister: ['Tu rentres à', 'quelle heure ?'],
  president: ['Tu me', 'ressembles', 'beaucoup', 'gamine...'],
  moose: ['Tabarnouche !'],
  gorilla: ['Un petit', 'café ?'],
  speaker: ['BOUM BOUM', 'BOUM'],
  mouth: ['Et du coup,', 'j\'en étais', 'où ?'],
  die: ['Échec', 'critique !'],
  calendar: ['Rien', 'de prévu'],
  wave: ['T\'as pris', 'ta combi ?'],
  cupid: ['5 P ? J\'en ai', '8 pour toi !'],
  oyster: ['Un petit', 'blanc ?'],
  snake: ['Plus que', '3 heures'],
  navi: ['Je te vois'],
  blackbird: ['Cui cui,', 'ça va ?'],
  crowd: ['On veut', 'ton bonheur'],
  tornado: ['Fffffffff'],
  snowboarder: ['T\'as vu', 'mon 360 ?'],
  stopwatch: ['T\'es en', 'retard !'],
  cake: ['Une petite', 'part ?'],
};

/** Ce que lâche l'héroïne après avoir éconduit un importun. */
const DISMISSALS = [
  ['Ça dégage'],
  ['Et puis quoi', 'encore ?'],
  ['Rien à', 'foutre'],
  ['Mon argent', 'là-dedans ?', 'Mdr'],
  ['Autre chose', 'à foutre'],
  ['Même pas', 'en rêve'],
  ['Va plutôt', 'faire une', 'thérapie'],
];

/** Ce qu'elle dit une fois un colosse à terre. */
const TRIUMPHS = [
  ['Pfiou, j\'ai', 'fait mon', 'sport'],
  ['Heureusement', 'que j\'ai ma', 'souplesse'],
  ['Il a pas menti', 'sur sa taille', 'lui au moins'],
];

const ALLERGY = [['Je suis', 'allergique !']];

/** Cadre et texte séparés, pour que les lettres arrivent une à une. */
export interface Bubble {
  frame: HTMLCanvasElement;
  text: HTMLCanvasElement;
  /** Taille en pixels 8 bits. */
  width: number;
  height: number;
  /** Abscisse de la pointe, sur laquelle la bulle se cale. */
  tip: number;
  /** Début et nombre de lettres de chaque ligne. */
  lines: { left: number; length: number }[];
}

export interface Bubbles {
  speakers: Map<PasserbyKind | ColossusKind, Bubble>;
  dismissals: Bubble[];
  triumphs: Bubble[];
  allergy: Bubble[];
}

/** Dessine les bulles une fois pour toutes. */
export async function createBubbles(): Promise<Bubbles> {
  await document.fonts.load(BUBBLE_FONT, 'aéô?');
  const speakers: Bubbles['speakers'] = new Map();
  for (const [kind, lines] of Object.entries(LINES)) speakers.set(kind as PasserbyKind | ColossusKind, bubble(lines, kind === 'cupid'));
  return { speakers, dismissals: DISMISSALS.map((lines) => bubble(lines)), triumphs: TRIUMPHS.map((lines) => bubble(lines)), allergy: ALLERGY.map((lines) => bubble(lines)) };
}

/** Bulle 8 bits. La police doit déjà être chargée. `beside` met la pointe à gauche, pour parler à côté d'une grosse tête sans la couvrir. */
export function bubble(lines: readonly string[], beside = false): Bubble {
  const width = Math.max(...lines.map((line) => line.length)) * LETTER + PADDING * 2;
  const height = lines.length * LINE + PADDING * 2 - 3;
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height + TAIL;
  const ctx = image.getContext('2d', { willReadFrequently: true })!;

  ctx.font = BUBBLE_FONT;
  ctx.textBaseline = 'top';
  const faces: [x: number, y: number][] = [];
  // Lettre par lettre, sinon la police fusionne « fl » en ligature
  lines.forEach((line, i) => {
    const left = Math.floor((width - line.length * LETTER) / 2);
    let x = left;
    for (const letter of line) {
      if (letter === DROOL) faces.push([x + 2, PADDING + i * LINE - 1]);
      else ctx.fillText(letter, x, PADDING + i * LINE);
      x += letter.length * LETTER;
    }
  });
  const letters = ctx.getImageData(0, 0, width, height).data;
  ctx.clearRect(0, 0, width, height);

  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  // Coins en escalier
  fill(INK, 4, 0, width - 8, height);
  fill(INK, 2, 2, width - 4, height - 4);
  fill(INK, 0, 4, width, height - 8);
  fill(PAPER, 4, 2, width - 8, height - 4);
  fill(PAPER, 2, 4, width - 4, height - 8);
  fill(SHADOW, 4, height - 4, width - 8, 2);
  fill(SHADOW, width - 4, 4, 2, height - 8);
  const tail = beside ? 8 : Math.floor(width / 2) - 4;
  for (let step = 0; step < TAIL / 2; step++) {
    const w = 10 - step * 2;
    fill(INK, tail, height - 2 + step * 2, w, 4);
    if (w > 4) fill(PAPER, tail + 2, height - 4 + step * 2, w - 4, 4);
  }
  const frame = enlarge(image);
  // Lettres sans lissage
  ctx.clearRect(0, 0, width, height + TAIL);
  for (let i = 0; i < width * height; i++) {
    if (letters[i * 4 + 3]! > 110) fill(INK, i % width, Math.floor(i / width), 1, 1);
  }
  for (const [x, y] of faces) {
    DROOL_PIXELS.forEach((row, dy) => [...row].forEach((pixel, dx) => DROOL_COLORS[pixel] && fill(DROOL_COLORS[pixel], x + dx, y + dy, 1, 1)));
  }
  return {
    frame,
    text: enlarge(image),
    width,
    height: height + TAIL,
    tip: beside ? tail : width / 2,
    lines: lines.map(({ length }) => ({ left: Math.floor((width - length * LETTER) / 2), length })),
  };
}

/** Pose une bulle, pointe en (x, y). Elle s'ouvre d'un coup, puis se remplit lettre par lettre à mesure que `age` avance. */
export function drawBubble(ctx: CanvasRenderingContext2D, { frame, text, width, height, tip, lines }: Bubble, x: number, y: number, pixel: number, age: number): void {
  const size = pixel * popIn(age / POP_TIME);
  if (size <= 0) return;
  const left = x - tip * size;
  const top = y - height * size;
  ctx.drawImage(frame, left, top, width * size, height * size);
  let letters = Math.floor((age - POP_TIME * 0.6) * LETTERS_PER_SECOND);
  lines.forEach((line, i) => {
    const shown = Math.min(line.length, letters);
    letters -= line.length;
    if (shown <= 0) return;
    const from = [line.left, PADDING + i * LINE - 1] as const;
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
