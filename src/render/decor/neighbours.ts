import { box, disc, ellipse, fade, hash, paint, shape, stroke, type Context, type Painting, type Point } from '../paint';

const INK = '#2a2530';
const WHITE = '#fdf8ee';

interface Neighbour { skin: string; hair: string; long: boolean; top: string; shade: string; legs: string; outfit: 'pilot' | 'nurse' | 'robe' | 'apron' | 'plain' }

/** Des gens ordinaires, qui n'ont plus qu'une seule pensée. */
const NEIGHBOURS: readonly Neighbour[] = [
  { skin: '#e3b08e', hair: '#3a2a26', long: false, top: '#26304a', shade: '#1b2236', legs: '#26304a', outfit: 'pilot' },
  { skin: '#a86f4c', hair: '#231a1c', long: true, top: '#4fa39a', shade: '#3a837c', legs: '#e9ddc8', outfit: 'plain' },
  { skin: '#edc3a4', hair: '#9a9298', long: false, top: '#e9ddc8', shade: '#cdbfa9', legs: '#4b4552', outfit: 'plain' },
  { skin: '#e9bd9c', hair: '#b06a3f', long: true, top: WHITE, shade: '#dccfbf', legs: '#e9bd9c', outfit: 'robe' },
  { skin: '#8a5a3f', hair: '#1d1719', long: false, top: '#d9795f', shade: '#b85f49', legs: '#3b4a63', outfit: 'apron' },
  { skin: '#dba77f', hair: '#2a2024', long: true, top: '#8cc7c0', shade: '#6daaa4', legs: '#8cc7c0', outfit: 'nurse' },
];

type Gesture = 'rest' | 'left' | 'right';
const GESTURES: readonly Gesture[] = ['rest', 'left', 'right'];
const HANDS: Record<Gesture, readonly [elbow: Point, hand: Point]> = {
  rest: [[8.4, -25], [7.4, -17]],
  left: [[10.4, -33], [8, -44]],
  right: [[10.6, -33], [14.6, -43]],
};

/** Un voisin, de face, pieds à l'origine. */
function drawNeighbour(ctx: Context, { skin, hair, long, top, shade, legs, outfit }: Neighbour, gesture: Gesture): void {
  for (const side of [-1, 1]) {
    stroke(ctx, legs, 4, [[side * 2.4, -18], [side * 2.7, -2.6]]);
    ellipse(ctx, outfit === 'robe' ? WHITE : INK, side * 3, -1.3, 2.8, 1.7);
  }
  if (long) shape(ctx, hair, [[-5.6, -46], [5.6, -46], [6.6, -31], [-6.6, -31]]);
  shape(ctx, top, [[-3, -36], [3, -36], [7, -33.4], [6, outfit === 'robe' ? -8 : -17], [-6, outfit === 'robe' ? -8 : -17], [-7, -33.4]]);
  shape(ctx, shade, [[3.4, -35.6], [7, -33.4], [6, outfit === 'robe' ? -8 : -17], [3, outfit === 'robe' ? -8 : -17]]);
  if (outfit === 'pilot') {
    shape(ctx, WHITE, [[-2.4, -36], [2.4, -36], [0, -26]]);
    stroke(ctx, INK, 1.2, [[0, -35], [0, -27]]);
    for (const x of [-6.4, 4]) box(ctx, WHITE, x, -33, 2.4, 1);
  }
  if (outfit === 'nurse') {
    shape(ctx, skin, [[-2, -36], [2, -36], [0, -32]]);
    box(ctx, WHITE, 1.4, -30, 3, 3.6);
  }
  if (outfit === 'robe') {
    shape(ctx, skin, [[-2, -36], [2, -36], [0, -28]]);
    stroke(ctx, shade, 1.8, [[-6, -22], [6, -22]]);
  }
  if (outfit === 'apron') box(ctx, WHITE, -4.2, -31, 8.4, 18);
  // Le bras de gauche pend, l'autre salue
  stroke(ctx, top, 3.4, [[-5.8, -32.6], [-8.2, -25], [-7.4, -18]]);
  disc(ctx, skin, -7.4, -17, 1.7);
  const [elbow, hand] = HANDS[gesture];
  stroke(ctx, top, 3.4, [[5.8, -32.6], elbow, hand]);
  disc(ctx, skin, hand[0], hand[1], 1.9);
  // Tête, regard fixe et grand sourire
  box(ctx, skin, -1.6, -39, 3.2, 4);
  ellipse(ctx, skin, 0, -43, 4.8, 5.8);
  shape(ctx, hair, [[-5, -43], [-5.2, -47], [-2, -50], [2.6, -50], [5.3, -47], [5, -43], [3.4, -46], [-3, -46.4]]);
  for (const side of [-1, 1]) {
    disc(ctx, '#ffffff', side * 1.9, -43.4, 1.15);
    disc(ctx, INK, side * 1.9, -43.4, 0.6);
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#8b3a3a';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-2.9, -41);
  ctx.quadraticCurveTo(0, -36.8, 2.9, -41);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

const SPRITE = { width: 38, height: 56 };
/** Secondes d'un cycle : ils attendent, saluent, puis penchent la tête. Tous ensemble. */
const CYCLE = 7;

export interface Neighbourhood {
  draw(ctx: Context, x: number, y: number, size: number, time: number): void;
}

/** Peint chaque pose une seule fois, un peu fondue dans la brume `haze`. */
export function createNeighbourhood(scale: number, haze: string, distance: number): Neighbourhood {
  const poses = NEIGHBOURS.map((neighbour) =>
    GESTURES.map((gesture): Painting =>
      paint(SPRITE.width, SPRITE.height, scale, (ctx) => {
        ctx.translate(SPRITE.width / 2, SPRITE.height - 2);
        drawNeighbour(ctx, neighbour, gesture);
        ctx.globalCompositeOperation = 'source-atop';
        box(ctx, fade(haze, distance), -SPRITE.width, -SPRITE.height, SPRITE.width * 2, SPRITE.height + 4);
      }),
    ),
  );
  return {
    draw(ctx, x, y, size, time) {
      const phase = time % CYCLE;
      const waving = phase > 2.4 && phase < 5.2;
      const pose = waving ? 1 + (Math.floor(time * 4) % 2) : 0;
      const tilt = phase >= 5.2 ? Math.sin(((phase - 5.2) / (CYCLE - 5.2)) * Math.PI) * 0.09 : 0;
      const { image, width, height } = poses[Math.floor(hash(x) * NEIGHBOURS.length)]![pose]!;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.scale(size, size);
      ctx.drawImage(image, -SPRITE.width / 2, 2 - SPRITE.height, width, height);
      ctx.restore();
    },
  };
}
