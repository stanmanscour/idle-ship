import { CALM, clamp } from './motion';
import { disc, fade, RED, RED_DARK, shape, stroke, type Context, type Point } from './paint';

const STEEL = '#dbe7fa';
const SLEEVE_DARK = '#101c32';
const SLEEVE_LIGHT = '#2f486e';
const SHOULDER: Point = [1, -31];
const PIVOT: Point = [3, -29];
const HAND = 9;
const BLADE = 33;
const TURN = Math.PI * 2;

/** Posture de combat à un instant donné. Angles en radians, dans le sens des aiguilles d'une montre depuis l'horizontale. */
export interface Pose {
  blade: number;
  /** Angle où commence la traînée ; égal à `blade` quand il n'y en a pas. */
  from: number;
  /** Aplatissement du cercle décrit par la lame : 1 de face, proche de 0 quand elle tourne à plat autour du corps. */
  flat: number;
  /** Allonge du bras. */
  reach: number;
  /** Part de la lame sortie du manteau. */
  drawn: number;
  /** Force du trait laissé par une estocade. */
  lance: number;
  glow: number;
  size: number;
  /** Avancée et élévation du corps. */
  lunge: number;
  hop: number;
  /** Inclinaison autour des pieds, puis pirouette autour de la taille. */
  lean: number;
  tumble: number;
  /** De 1, tournée vers la droite, à -1, vue de dos. */
  turn: number;
  /** Écart des jambes, de 0 à 1. */
  split: number;
}

const REST: Pose = { blade: -0.7, from: -0.7, flat: 1, reach: HAND, drawn: 1, lance: 0, glow: 0, size: 1, lunge: 0, hop: 0, lean: 0, tumble: 0, turn: 1, split: 0 };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => t * t * (3 - 2 * t);
/** Avancement entre deux instants d'un coup. */
const span = (t: number, start: number, end: number) => clamp((t - start) / (end - start), 0, 1);
const bump = (t: number) => Math.sin(Math.PI * t);
/** Arc balayé de `start` à `end`, dont la traînée rattrape la lame. */
const sweep = (start: number, end: number, t: number) => ({ blade: mix(start, end, easeOut(t)), from: mix(start, end, easeInOut(span(t, 0.25, 0.95))), glow: 1 - span(t, 0.45, 1) });

interface Move { time: number; pose(t: number): Partial<Pose> }

const MOVES = {
  /** Taille de haut en bas, en fente. */
  cleave: { time: 0.34, pose: (t) => ({ ...sweep(-2.5, 0.9, t), lunge: bump(t) * 9, lean: bump(t) * 0.2, split: bump(t) * 0.9 }) },
  /** Remontée qui la soulève du sol. */
  rise: { time: 0.36, pose: (t) => ({ ...sweep(1.5, -2.3, t), hop: bump(t) * 11, lunge: bump(t) * 4, lean: bump(t) * -0.2 }) },
  /** Estocade à fond. */
  thrust: { time: 0.34, pose: (t) => ({ blade: -0.06, from: -0.06, reach: HAND + bump(Math.sqrt(t)) * 11, lance: 1 - span(t, 0.2, 0.8), lunge: bump(Math.sqrt(t)) * 17, lean: bump(t) * 0.16, split: bump(Math.sqrt(t)) }) },
  /** Volte sur elle-même, lame à plat. */
  whirl: {
    time: 0.46,
    pose: (t) => {
      const angle = easeOut(t) * TURN;
      return { blade: angle, from: angle - 4.4 * (1 - easeInOut(t)), flat: 0.3, glow: 1 - span(t, 0.6, 1), turn: Math.cos(angle), hop: bump(t) * 4, split: bump(t) * 0.4 };
    },
  },
  /** Moulinet : la lame fait un tour complet devant elle. */
  wheel: {
    time: 0.42,
    pose: (t) => {
      const blade = -2.2 + easeOut(t) * (TURN + 1.6);
      return { blade, from: blade - 4.8 * (1 - easeInOut(t)), glow: 1 - span(t, 0.55, 1), lunge: bump(t) * 6, lean: bump(t) * 0.08, split: bump(t) * 0.6 };
    },
  },
  /** Salto avant, lame tendue. */
  flip: {
    time: 0.5,
    pose: (t) => ({ blade: 0.1, from: 0.1 - 3.6 * bump(clamp(t * 1.1, 0, 1)), glow: 1 - span(t, 0.6, 1), tumble: easeInOut(t) * TURN, hop: bump(t) * 20 }),
  },
  /** Plongeon, pointe vers le bas. */
  plunge: { time: 0.36, pose: (t) => ({ ...sweep(-2.2, 1.2, t), reach: HAND + bump(t) * 6, lean: bump(t) * 0.38, lunge: bump(t) * 6 }) },
  /** Coup de grâce : bond en salto, abattée géante, puis la lame tournoie avant de rentrer sous le manteau. */
  finisher: {
    time: 1.15,
    pose: (t) => {
      const leap = span(t, 0, 0.42);
      const slam = span(t, 0.34, 0.6);
      const crouch = bump(span(t, 0.36, 0.74));
      const twirl = span(t, 0.7, 0.92);
      const cut = sweep(-2.7, 0.5, slam);
      return {
        ...cut,
        blade: cut.blade + easeInOut(twirl) * (TURN - 1.2),
        from: twirl > 0 ? cut.blade + easeInOut(twirl) * (TURN - 1.2) - bump(twirl) * 2 : cut.from,
        glow: twirl > 0 ? bump(twirl) * 0.45 : slam > 0 ? cut.glow : 0,
        size: 1 + bump(slam) * 0.75,
        hop: bump(leap) * 38,
        tumble: easeInOut(leap) * TURN,
        lunge: crouch * 12,
        lean: crouch * 0.24,
        split: crouch,
      };
    },
  },
} satisfies Record<string, Move>;

type MoveName = keyof typeof MOVES;

const GROUND: readonly MoveName[] = CALM ? ['cleave', 'rise', 'thrust'] : ['cleave', 'rise', 'thrust', 'whirl', 'wheel'];
const AIR: readonly MoveName[] = CALM ? ['plunge'] : ['flip', 'plunge'];
/** Enchaînement face à un colosse, repris en boucle. */
const COMBO: readonly MoveName[] = CALM ? ['cleave', 'rise', 'thrust'] : ['cleave', 'rise', 'whirl', 'thrust', 'wheel', 'flip'];
/** Le coup touche dès l'événement : son élan a déjà été pris pendant l'approche. */
const HEAD_START = 0.05;
/** Instant de l'abattée finale où la lame touche terre. */
const SLAM = 0.46;
const SHEATHING = 0.2;
/** Coups d'affilée au bout desquels les traînées n'enflent plus. */
const LONGEST_COMBO = 14;

/** Choisit les coups de l'héroïne et en déroule les postures. */
export class Fencer {
  private move: MoveName | undefined;
  private age = 0;
  private last: MoveName | undefined;
  private strikes = 0;

  /** Coup contre un importun, jamais deux fois le même d'affilée. */
  strike(airborne: boolean): void {
    const moves = (airborne ? AIR : GROUND).filter((move) => move !== this.last);
    this.start(moves[Math.floor(Math.random() * moves.length)] ?? 'plunge');
  }

  /** Coup suivant de l'enchaînement contre un colosse. */
  chain(): void {
    this.start(COMBO[this.strikes++ % COMBO.length]!);
  }

  finish(): void {
    this.strikes = 0;
    this.start(CALM ? 'cleave' : 'finisher');
    this.age = 0;
  }

  private start(move: MoveName): void {
    this.move = move;
    this.last = move;
    this.age = HEAD_START;
  }

  /** Fait avancer le coup en cours. Vrai à l'instant où l'abattée finale touche terre. */
  update(dt: number): boolean {
    if (!this.move) return false;
    const { time } = MOVES[this.move];
    const before = this.age / time;
    this.age += dt;
    const after = this.age / time;
    const slammed = this.move === 'finisher' && before < SLAM && after >= SLAM;
    if (after >= 1) this.move = undefined;
    return slammed;
  }

  /** Posture du moment, `past` secondes plus tôt. `approach` va de 0 à 1 quand un importun arrive à portée. */
  pose(approach: number, dueling: boolean, time: number, past = 0): Pose | undefined {
    if (!this.move) {
      if (dueling) {
        const blade = -0.75 + Math.sin(time * 4) * 0.07;
        return { ...REST, blade, from: blade, split: 0.55, lean: 0.05 };
      }
      return approach > 0 ? { ...REST, blade: mix(-1.2, -2.5, approach), from: mix(-1.2, -2.5, approach), drawn: approach, lean: approach * -0.08 } : undefined;
    }
    const t = clamp((this.age - past) / MOVES[this.move].time, 0, 1);
    const pose: Pose = { ...REST, ...MOVES[this.move].pose(t) };
    if (dueling) pose.size *= 1 + Math.min(this.strikes, LONGEST_COMBO) * 0.025;
    else pose.drawn = Math.min(1, (1 - t) / SHEATHING);
    return pose;
  }

  /** Vrai pendant les coups assez vifs pour laisser des silhouettes derrière elle. */
  get blurred(): boolean {
    return !CALM && (this.move === 'thrust' || this.move === 'flip' || (this.move === 'finisher' && this.age / MOVES.finisher.time < 0.6));
  }
}

function along({ blade, flat }: Pose, distance: number, angle = blade): Point {
  return [PIVOT[0] + Math.cos(angle) * distance, PIVOT[1] + Math.sin(angle) * distance * flat];
}

/** Croissant effilé, de rien au début du geste à toute sa largeur contre la lame. */
function crescent(ctx: Context, color: string, pose: Pose, outer: number, width: number): void {
  const steps = 22;
  const rim: Point[] = [];
  const hollow: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = mix(pose.from, pose.blade, i / steps);
    rim.push(along(pose, outer, angle));
    hollow.push(along(pose, outer - width * (i / steps) ** 0.8, angle));
  }
  shape(ctx, color, [...rim, ...hollow.reverse()]);
}

/** Sillage de la lame, à dessiner derrière le corps. */
export function drawTrail(ctx: Context, pose: Pose): void {
  const { from, blade, glow, lance, size } = pose;
  if (glow > 0 && Math.abs(blade - from) > 0.05) {
    const radius = (BLADE + 4) * size;
    crescent(ctx, fade(RED, 0.55 * glow), pose, radius + 3.5, 17 * size);
    crescent(ctx, fade('#ffffff', 0.85 * glow), pose, radius, 10 * size);
    crescent(ctx, fade(RED, 0.4 * glow), pose, radius * 0.62, 3);
  }
  if (lance > 0) {
    const tip = along(pose, pose.reach + BLADE + 16);
    for (const [color, half, alpha] of [[RED, 5, 0.5], ['#ffffff', 2.4, 0.9]] as const) {
      shape(ctx, fade(color, alpha * lance), [[tip[0] - 74, tip[1]], [tip[0] - 24, tip[1] - half * lance], tip, [tip[0] - 24, tip[1] + half * lance]]);
    }
    for (const dy of [-11, 9]) stroke(ctx, fade('#ffffff', 0.5 * lance), 0.8, [[tip[0] - 58, tip[1] + dy], [tip[0] - 26, tip[1] + dy]]);
  }
}

/** Bras et épée. */
export function drawBlade(ctx: Context, pose: Pose): void {
  const { blade, reach, drawn, glow, lance, flat, size } = pose;
  const hand = along(pose, reach);
  const shoulder: Point = [SHOULDER[0] * pose.turn, SHOULDER[1]];
  stroke(ctx, SLEEVE_DARK, 5, [shoulder, hand]);
  stroke(ctx, SLEEVE_LIGHT, 3.4, [shoulder, along(pose, reach - 1)]);
  if (drawn <= 0) return;
  const tip = along(pose, reach + (BLADE * size - HAND) * drawn);
  stroke(ctx, STEEL, 1.9, [hand, tip]);
  stroke(ctx, '#ffffff', 0.6, [hand, tip]);
  const guard = (side: number): Point => [hand[0] - Math.sin(blade) * 3 * side, hand[1] + Math.cos(blade) * 3 * side * flat];
  stroke(ctx, RED_DARK, 1.8, [guard(-1), guard(1)]);
  const shine = Math.max(glow, lance);
  if (shine > 0.3) sparkle(ctx, tip, 5 * shine);
}

function sparkle(ctx: Context, [x, y]: Point, size: number): void {
  const thin = size * 0.16;
  shape(ctx, '#ffffff', [[x, y - size], [x + thin, y - thin], [x + size, y], [x + thin, y + thin], [x, y + size], [x - thin, y + thin], [x - size, y], [x - thin, y - thin]]);
  disc(ctx, fade('#ffffff', 0.4), x, y, size * 0.4);
}

/** La lame passe derrière le corps pendant la moitié d'une volte. */
export function isBehind({ blade, flat }: Pose): boolean {
  return flat < 1 && Math.sin(blade) < 0;
}

const CUT_TIME = 0.26;

/** Entailles de lumière laissées à l'endroit du coup. */
export class Cuts {
  private cuts: { x: number; y: number; angle: number; length: number; age: number }[] = [];

  add(x: number, y: number, length: number, delay = 0): void {
    this.cuts.push({ x, y, angle: (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.7), length, age: -delay });
  }

  draw(ctx: Context, dt: number, camera: number, groundY: number): void {
    this.cuts = this.cuts.filter((cut) => (cut.age += dt) < CUT_TIME);
    for (const { x, y, angle, length, age } of this.cuts) {
      if (age < 0) continue;
      const t = age / CUT_TIME;
      const half = length * easeOut(Math.min(1, t * 2.5));
      ctx.save();
      ctx.translate(x - camera, groundY - y);
      ctx.rotate(angle);
      for (const [color, width] of [[RED, 3.4], ['#ffffff', 1.7]] as const) {
        const thick = (width + length * 0.02) * (1 - t);
        shape(ctx, color, [[-half, 0], [0, -thick], [half, 0], [0, thick]]);
      }
      ctx.restore();
    }
  }
}
