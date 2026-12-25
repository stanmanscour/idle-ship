import type { ColossusKind, PasserbyKind } from '../game/world';

export const BUBBLE_FONT = '8px "Press Start 2P"';
const INK = '#0c1522';
const PAPER = '#f4f8ff';
const SHADOW = '#a9bddf';
const LETTER = 8;
const LINE = 11;
const PADDING = 7;
const TAIL = 8;
/** Pixels d'image par pixel 8 bits : de quoi réduire la bulle sans déformer les lettres. */
export const BUBBLE_DETAIL = 6;

const DATE = ['On va', 'manger une', 'glace ?'];
const SURFERS = ['Café', 'bientôt ?'];

/** Répliques déjà coupées en lignes. Celles des colosses sont dites par leur accompagnateur. */
const LINES: Record<PasserbyKind | ColossusKind, string[]> = {
  date: DATE,
  'date-on-stilts': DATE,
  adviser: ['Entretien', 'd\'embauche', 'demain 8h'],
  dancer: ['Cours de', 'pôle', 'demain ?'],
  physio: ['Demain,', 'course', 'à pied'],
  seller: ['On a de la', 'déco pour', 'chez vous'],
  conductor: ['Not my', 'tempo'],
  'surfer-long-hair': SURFERS,
  'surfer-bun': SURFERS,
  'surfer-cap': SURFERS,
  dragon: ['Netflix', '& chill'],
  cyclops: ['A TRICK'],
  wall: ['...'],
};

/** Ce que lâche l'héroïne après avoir éconduit un importun. */
const DISMISSALS = [
  ['Ça dégage'],
  ['Et puis quoi', 'encore'],
  ['Rien à', 'foutre'],
  ['Mon argent', 'là-dedans ?', 'Mdr'],
  ['Autre chose', 'à foutre'],
  ['Même pas', 'en rêve'],
];

/** Ce qu'elle dit une fois un colosse à terre. */
const TRIUMPHS = [
  ['Pfiou, j\'ai', 'fait mon', 'sport'],
  ['Heureusement', 'que j\'ai ma', 'souplesse'],
  ['Il a pas menti', 'sur sa taille', 'lui au moins'],
];

export interface Bubbles {
  speakers: Map<PasserbyKind | ColossusKind, HTMLCanvasElement>;
  dismissals: HTMLCanvasElement[];
  triumphs: HTMLCanvasElement[];
}

/** Dessine les bulles une fois pour toutes. */
export async function createBubbles(): Promise<Bubbles> {
  await document.fonts.load(BUBBLE_FONT, 'aéô?');
  const speakers: Bubbles['speakers'] = new Map();
  for (const [kind, lines] of Object.entries(LINES)) speakers.set(kind as PasserbyKind | ColossusKind, bubble(lines));
  return { speakers, dismissals: DISMISSALS.map((lines) => bubble(lines)), triumphs: TRIUMPHS.map((lines) => bubble(lines)) };
}

/** Bulle 8 bits. La police doit déjà être chargée. */
export function bubble(lines: readonly string[]): HTMLCanvasElement {
  const width = Math.max(...lines.map((line) => line.length)) * LETTER + PADDING * 2;
  const height = lines.length * LINE + PADDING * 2 - 3;
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height + TAIL;
  const ctx = image.getContext('2d', { willReadFrequently: true })!;

  ctx.font = BUBBLE_FONT;
  ctx.textBaseline = 'top';
  // Lettre par lettre, sinon la police fusionne « fl » en ligature
  lines.forEach((line, i) => {
    const left = Math.floor((width - line.length * LETTER) / 2);
    [...line].forEach((letter, n) => ctx.fillText(letter, left + n * LETTER, PADDING + i * LINE));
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
  const tail = Math.floor(width / 2) - 4;
  for (let step = 0; step < TAIL / 2; step++) {
    const w = 10 - step * 2;
    fill(INK, tail, height - 2 + step * 2, w, 4);
    if (w > 4) fill(PAPER, tail + 2, height - 4 + step * 2, w - 4, 4);
  }
  // Lettres sans lissage
  for (let i = 0; i < width * height; i++) {
    if (letters[i * 4 + 3]! > 110) fill(INK, i % width, Math.floor(i / width), 1, 1);
  }
  return enlarge(image);
}

function enlarge(source: HTMLCanvasElement): HTMLCanvasElement {
  const image = document.createElement('canvas');
  image.width = source.width * BUBBLE_DETAIL;
  image.height = source.height * BUBBLE_DETAIL;
  const ctx = image.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0, image.width, image.height);
  return image;
}
