import { box, disc, ellipse, fade, halo, hash, shape, stroke, type Context, type Point } from './paint';
import { CALM, clamp, popIn } from './motion';

const INK = '#0f1428';
const METAL = '#8f9cc0';
const LENS = '#5f8fd0';
const FLASH = '#eaf3ff';
const TALLY = '#ff4a4a';

type Role = 'camera' | 'photo' | 'crouch' | 'boom' | 'spot';

interface Member {
  role: Role;
  /** Place par rapport au colosse. */
  x: number;
  /** Vrai pour ceux qui filment par-dessus la clôture, faux pour ceux du bord du trottoir. */
  behind: boolean;
  top: string;
  skin: string;
  hair: string;
}

/** Toute l'équipe était cachée dans les buissons. Le second rang d'abord. */
const CREW: readonly Member[] = (
  [
    ['spot', -112, true], ['spot', 104, true], ['boom', 46, true], ['photo', -78, true], ['camera', 142, true], ['photo', 196, true], ['camera', -168, true], ['photo', 268, true], ['camera', 330, true],
    ['camera', -46, false], ['photo', 76, false], ['crouch', -98, false], ['crouch', 110, false], ['photo', -138, false], ['photo', 170, false], ['crouch', 226, false], ['camera', 296, false], ['crouch', 372, false],
  ] as const
).map(([role, x, behind], i) => ({
  role,
  x,
  behind,
  top: ['#3a4a86', '#6b4a78', '#2f6a78', '#7c5160', '#4b5a68'][i % 5]!,
  skin: ['#e3b08e', '#8a5a3f', '#edc3a4', '#c08a68', '#6f4531'][(i * 3) % 5]!,
  hair: ['#2a2024', '#7a4a34', '#1d1719', '#b08a5a', '#8a8490'][(i * 2) % 5]!,
}));

const PLACES = { behind: { back: 14, size: 1.14 }, front: { back: 3, size: 1.06 } };

/** Ils jaillissent en désordre, puis replongent d'un coup. En secondes. */
const SPREAD = 0.45;
const RISE = 0.28;
const DUCK = 0.35;
/** Chaque photographe déclenche à son rythme : durée d'un cycle, et part de l'éclair. */
const CYCLE = 1.1;
const BLINK = 0.16;

/** Éclat du flash, de 0 à 1. Première salve dès la réplique, puis chacun pour soi. */
function flash(i: number, age: number): number {
  if (CALM || age < RISE) return 0;
  const since = age < RISE + BLINK ? age - RISE : (age + hash(i) * CYCLE) % (CYCLE * (0.8 + hash(i + 20) * 0.9));
  return clamp(1 - since / BLINK, 0, 1);
}

function body(ctx: Context, { top, skin, hair }: Member, crouched: boolean): number {
  const hip = crouched ? -10 : -19;
  for (const side of [-1, 1]) {
    stroke(ctx, '#222b4c', 4.2, crouched ? [[side * 2, hip], [side * 8, -9], [side * 5, -2]] : [[side * 2.4, hip], [side * 3.6, -3]]);
    ellipse(ctx, INK, side * (crouched ? 5.6 : 4), -1.2, 3.4, 1.8);
  }
  const shoulder = hip - 16;
  shape(ctx, top, [[-3, shoulder - 1], [3, shoulder - 1], [7.4, shoulder + 2], [6, hip + 1], [-6, hip + 1], [-7.4, shoulder + 2]]);
  shape(ctx, fade(INK, 0.25), [[3, shoulder - 1], [7.4, shoulder + 2], [6, hip + 1], [2.6, hip + 1]]);
  box(ctx, skin, -1.6, shoulder - 4, 3.2, 4);
  ellipse(ctx, skin, 0, shoulder - 8, 4.8, 5.6);
  shape(ctx, hair, [[-5.2, shoulder - 7], [-5.4, shoulder - 12], [-2, shoulder - 15], [3, shoulder - 14.8], [5.6, shoulder - 11], [5.2, shoulder - 6], [3.4, shoulder - 10], [-3, shoulder - 11]]);
  return shoulder;
}

function arms(ctx: Context, { top, skin }: Member, shoulder: number, left: Point, right: Point): void {
  stroke(ctx, top, 3.4, [[-6, shoulder + 3], [-9.6, shoulder + 8], left]);
  stroke(ctx, top, 3.4, [[6, shoulder + 3], [9.6, shoulder + 8], right]);
  for (const [x, y] of [left, right]) disc(ctx, skin, x, y, 1.9);
}

/** Un membre de l'équipe, pieds à l'origine, tourné vers la gauche. */
function drawMember(ctx: Context, member: Member, age: number, bang: number): void {
  const { role } = member;
  if (role === 'spot') {
    stroke(ctx, INK, 2, [[-9, 0], [0, -30], [9, 0]]);
    stroke(ctx, METAL, 1.8, [[0, 0], [0, -76]]);
    shape(ctx, INK, [[-12, -92], [9, -88], [9, -74], [-12, -70]]);
    ellipse(ctx, FLASH, -12, -81, 4, 11);
    halo(ctx, '#ffe2c4', -12, -81, 40, 0.55);
    return;
  }
  const shoulder = body(ctx, member, role === 'crouch');
  const eye = shoulder - 8;
  if (role === 'boom') {
    // Perche tendue au-dessus de la mêlée
    arms(ctx, member, shoulder, [-8, shoulder - 13], [7, shoulder - 11]);
    const sway = Math.sin(age * 2) * 2;
    stroke(ctx, METAL, 1.6, [[14, shoulder - 7], [-46, -88 + sway]]);
    ellipse(ctx, '#4d5570', -50, -87 + sway, 10, 4.6, 0.2);
    for (let i = 0; i < 9; i++) stroke(ctx, '#7b84a3', 0.9, [[-58 + i * 2, -87 + sway], [-59 + i * 2, -81.4 + sway]]);
    stroke(ctx, INK, 1.8, [[-4.6, eye - 1], [-4, eye - 6], [4, eye - 6], [4.6, eye - 1]]);
    ellipse(ctx, INK, 4.6, eye, 1.8, 2.6);
    return;
  }
  if (role === 'camera') {
    // Caméra d'épaule, voyant rouge allumé
    arms(ctx, member, shoulder, [-10, shoulder - 3], [6, shoulder - 4]);
    box(ctx, INK, -9, eye - 6, 21, 10);
    box(ctx, '#38426b', -9, eye - 6, 21, 2.4);
    box(ctx, INK, 9, eye - 9, 6, 11);
    shape(ctx, '#29325a', [[-9, eye - 4], [-17, eye - 6], [-17, eye + 4], [-9, eye + 2]]);
    ellipse(ctx, LENS, -17, eye - 1, 1.7, 4.4);
    stroke(ctx, INK, 1.8, [[-4, eye - 6], [-3, eye - 10], [5, eye - 10], [6, eye - 6]]);
    const on = CALM || age % 1 < 0.6;
    halo(ctx, TALLY, -7, eye - 8, 9, on ? 0.8 : 0.2);
    disc(ctx, on ? TALLY : '#7c2a34', -7, eye - 8, 1.5);
    return;
  }
  arms(ctx, member, shoulder, [-7, eye + 3], [3, eye + 4]);
  box(ctx, INK, -9.6, eye - 4, 11, 7.6);
  box(ctx, METAL, -9.6, eye - 4, 11, 1.4);
  disc(ctx, '#29325a', -9, eye, 3.4);
  disc(ctx, LENS, -9.8, eye, 2);
  box(ctx, INK, -7, eye - 10, 6, 6);
  box(ctx, bang > 0 ? '#ffffff' : '#c9d6f4', -7.6, eye - 9.4, 5, 3.6);
  if (bang <= 0) return;
  const reach = 9 + bang * 15;
  halo(ctx, FLASH, -5, eye - 8, 30 + bang * 26, bang * 0.8);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 4 + 0.2;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    shape(ctx, fade('#ffffff', bang), [[-5 + dx * reach, eye - 8 + dy * reach], [-5 - dy * 1.6, eye - 8 + dx * 1.6], [-5 - dx * reach, eye - 8 - dy * reach], [-5 + dy * 1.6, eye - 8 - dx * 1.6]]);
  }
}

/**
 * Un rang de caméramans et de photographes, qui surgit derrière un colosse. L'origine est à ses pieds.
 * `age` : secondes depuis sa réplique. `gone` : secondes depuis leur départ, 0 tant qu'ils restent.
 */
export function drawPress(ctx: Context, row: 'behind' | 'front', age: number, gone: number, isVisible: (x: number) => boolean): void {
  const { back, size } = PLACES[row];
  CREW.forEach((member, i) => {
    const { x, behind, role } = member;
    if (behind !== (row === 'behind') || !isVisible(x)) return;
    const own = age - hash(i + 3) * SPREAD;
    const up = popIn(clamp(own / RISE, 0, 1)) * (1 - clamp(gone / DUCK, 0, 1));
    if (own <= 0 || up <= 0.02) return;
    const bang = role === 'photo' || role === 'crouch' ? flash(i, own) * (gone > 0 ? 0 : 1) : 0;
    ctx.save();
    ctx.translate(x, -back);
    ctx.scale(x < 0 ? -size : size, size * up);
    drawMember(ctx, member, own, bang);
    ctx.restore();
  });
}

/** Temps qu'il leur faut pour disparaître. */
export const PRESS_EXIT = DUCK;
