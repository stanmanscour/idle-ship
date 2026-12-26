import { STILTS, type PasserbyKind } from '../game/world';
import { box, disc, stroke, type Context, type Point } from './paint';
import { drawBoard, drawCarton, drawChair, drawCone, drawCup, drawLamp, drawPole, drawRoller, drawTray, drawBriefcase, drawBanknote, drawTaxNotice, drawHikingPole, drawFlask, drawSneaker, drawPhone, drawSpeaker, drawHeadphones, drawNote, drawQuill, drawNotebook, drawTooth, drawPliers, drawFile, PEOPLE } from './passersby';

const GRAVITY = 420;
/** Hauteur du centre d'un corps, autour duquel il tournoie. */
const WAIST = 20;
const FLASH_TIME = 0.05;
/** Allure de celui qui chancelle : assez vite pour rester devant l'héroïne. */
const HOBBLE = 130;
const STILT_HANG = 0.45;

/** Objet perdu en route. `at` est son centre, dans le repère de celui qui le portait. */
interface Belonging {
  draw(ctx: Context): void;
  at: Point;
  vx: number;
  vy: number;
  spin: number;
  delay?: number;
  /** Tombe en feuille morte. */
  flutters?: boolean;
  /** Reste au sol après quelques rebonds. */
  bounces?: boolean;
}

interface Farewell {
  vx: number;
  vy: number;
  spin: number;
  /** Tours sur soi-même, comme une toupie, par seconde. */
  twirl?: number;
  /** Secondes passées à chanceler avant de partir. */
  hang?: number;
  belongings: Belonging[];
}

const cone: Belonging = { draw: drawCone, at: [-10, -31], vx: 24, vy: 90, spin: 5, bounces: true };

function sheet(i: number): Belonging {
  return {
    draw(ctx) {
      box(ctx, '#f4f8ff', -3.4, -4.4, 6.8, 8.8);
      for (let line = 0; line < 3; line++) box(ctx, line ? '#a9bddf' : '#2b5c8f', -2.2, -2.8 + line * 2.2, 4.4, 0.8);
    },
    at: [-5 + (i % 3) * 2, -25 - (i % 4) * 2],
    vx: 60 + i * 26,
    vy: 130 + (i % 3) * 46,
    spin: 3 + (i % 4),
    flutters: true,
  };
}

function plank(i: number): Belonging {
  return {
    draw: (ctx) => box(ctx, i % 2 ? '#c79f72' : '#a57f58', -7, -1.4, 14, 2.8),
    at: [6, -30 + i * 4],
    vx: 90 + i * 34,
    vy: 190 - i * 24,
    spin: 9 - i * 4,
    bounces: true,
  };
}

const board = (color: string, stripe: string, at: Point, vx: number): Belonging => ({ draw: (ctx) => drawBoard(ctx, color, stripe), at, vx, vy: 190, spin: 8 });

const DEPARTURES: Record<PasserbyKind, Farewell> = {
  date: { vx: 230, vy: 210, spin: 7, belongings: [cone] },
  'date-on-stilts': {
    vx: 150, vy: 60, spin: 5, hang: STILT_HANG,
    belongings: [
      { draw: drawPole, at: [-7, -STILTS / 2], vx: -30, vy: 60, spin: -3, bounces: true },
      { draw: drawPole, at: [7 + HOBBLE * STILT_HANG, -STILTS / 2], vx: 60, vy: 90, spin: 4, delay: STILT_HANG, bounces: true },
      { ...cone, at: [-10, -31 - STILTS], delay: 0.2 },
    ],
  },
  adviser: { vx: 210, vy: 190, spin: 6, belongings: Array.from({ length: 9 }, (_, i) => sheet(i)) },
  dancer: {
    vx: 200, vy: 270, spin: 0.6, twirl: 3,
    belongings: [{
      draw: (ctx) => {
        stroke(ctx, '#7d90b3', 1.9, [[0, 28], [0, -28]]);
        stroke(ctx, '#e6eefb', 0.7, [[-0.4, 28], [-0.4, -28]]);
      },
      at: [-9.6, -28], vx: 30, vy: 20, spin: 2.4, bounces: true,
    }],
  },
  physio: { vx: 260, vy: 170, spin: 11, belongings: [{ draw: drawRoller, at: [-5, -23], vx: 150, vy: 130, spin: 12, bounces: true }] },
  seller: {
    vx: 210, vy: 220, spin: 6,
    belongings: [{ draw: drawLamp, at: [-10.4, -31], vx: 40, vy: 110, spin: -4, bounces: true }, { draw: drawCarton, at: [6, -29], vx: 120, vy: 210, spin: 5, bounces: true }, plank(0), plank(1), plank(2)],
  },
  conductor: { vx: 190, vy: 150, spin: -5, belongings: [{ draw: drawChair, at: [10.6, -21], vx: 250, vy: 260, spin: 13, bounces: true }] },
  // La mallette s'ouvre : les prélèvements repartent en billets
  banker: {
    vx: 210, vy: 210, spin: 7,
    belongings: [
      { draw: drawBriefcase, at: [9, -17], vx: 150, vy: 250, spin: 9, bounces: true },
      { draw: drawTaxNotice, at: [-17, -32], vx: 40, vy: 210, spin: -4 },
      ...Array.from({ length: 10 }, (_, i): Belonging => ({ draw: drawBanknote, at: [6 - (i % 4) * 4, -24], vx: -30 + i * 30, vy: 190 + (i % 4) * 45, spin: (i % 2 ? 1 : -1) * (4 + i * 0.6), delay: i * 0.015 })),
    ],
  },
  // Un râtelier entier s'éparpille
  dentist: {
    vx: 230, vy: 200, spin: 8,
    belongings: [
      { draw: drawPliers, at: [-13, -34], vx: 60, vy: 220, spin: 12, bounces: true },
      { draw: drawFile, at: [8.6, -34], vx: 190, vy: 240, spin: -9, bounces: true },
      ...Array.from({ length: 8 }, (_, i): Belonging => ({ draw: drawTooth, at: [-14 + i * 3, -40], vx: i * 32 - 10, vy: 180 + (i % 3) * 55, spin: (i % 2 ? 1 : -1) * (5 + i), bounces: true, delay: i * 0.02 })),
    ],
  },
  // La musique s'échappe en notes
  listener: {
    vx: 220, vy: 220, spin: -7,
    belongings: [
      { draw: drawPhone, at: [-12.6, -34], vx: 60, vy: 240, spin: 11, bounces: true },
      { draw: drawHeadphones, at: [1, -45], vx: 130, vy: 280, spin: -6, bounces: true },
      { draw: drawSpeaker, at: [9.4, -13.2], vx: 210, vy: 170, spin: 8, bounces: true },
      ...Array.from({ length: 8 }, (_, i): Belonging => ({ draw: (ctx) => drawNote(ctx, i % 3 ? '#f4f8ff' : '#f0383c'), at: [i * 2 - 4, -40], vx: i * 30 - 20, vy: 190 + (i % 3) * 50, spin: 2 + (i % 3), delay: i * 0.03, flutters: true })),
    ],
  },
  // Le premier chapitre se disperse
  writer: {
    vx: 200, vy: 250, spin: 5,
    belongings: [
      { draw: drawNotebook, at: [-8.6, -25], vx: 120, vy: 200, spin: 8, bounces: true },
      { draw: drawQuill, at: [-9.6, -39], vx: 80, vy: 230, spin: 3, flutters: true },
      ...Array.from({ length: 7 }, (_, i) => sheet(i)),
    ],
  },
  // Projeté hors de ses baskets, qui finissent la marche sans lui
  walker: {
    vx: 240, vy: 230, spin: 9,
    belongings: [
      { draw: drawHikingPole, at: [-9, -14], vx: 60, vy: 230, spin: 9, bounces: true },
      { draw: drawHikingPole, at: [-10.4, -13.6], vx: 170, vy: 270, spin: -7, bounces: true },
      { draw: drawFlask, at: [11.6, -22.6], vx: 200, vy: 140, spin: 10, bounces: true },
      { draw: drawSneaker, at: [-4, -2], vx: 70, vy: 130, spin: 0, bounces: true },
      { draw: drawSneaker, at: [4, -2], vx: 90, vy: 170, spin: 0, bounces: true, delay: 0.12 },
    ],
  },
  // Le plateau roule, les tasses et le café partent en l'air
  waiter: {
    vx: 180, vy: 240, spin: -8,
    belongings: [
      { draw: drawTray, at: [-16, -34], vx: 210, vy: 150, spin: 15, bounces: true },
      { draw: drawCup, at: [-20.4, -36], vx: 40, vy: 230, spin: 7, bounces: true },
      { draw: drawCup, at: [-12.2, -36], vx: 110, vy: 290, spin: -6, bounces: true },
      ...Array.from({ length: 7 }, (_, i): Belonging => ({ draw: (ctx) => disc(ctx, '#6b3f2c', 0, 0, 1.1 + (i % 3) * 0.5), at: [-19 + i * 1.4, -39], vx: -20 + i * 32, vy: 170 + (i % 3) * 60, spin: 0 })),
    ],
  },
  'surfer-long-hair': { vx: 250, vy: 230, spin: 8, belongings: [board('#fff6e6', '#f0383c', [5.4, -29], 170)] },
  'surfer-bun': { vx: 220, vy: 250, spin: -6, belongings: [board('#ff9d6b', '#f4f8ff', [1, -23], 290)] },
  'surfer-cap': { vx: 240, vy: 190, spin: 10, belongings: [board('#8fe0d6', '#2b57b8', [0, -52], 120)] },
};

interface Leaver { kind: PasserbyKind; x: number; y: number; vy: number; angle: number; age: number }
interface Lost { item: Belonging; x: number; y: number; vx: number; vy: number; angle: number; age: number }

/** Importuns éconduits, qui quittent l'écran chacun à sa façon, et ce qu'ils sèment derrière eux. */
export class Farewells {
  private leavers: Leaver[] = [];
  private lost: Lost[] = [];
  private stencil = document.createElement('canvas');

  add(kind: PasserbyKind, x: number): void {
    const { vy, belongings } = DEPARTURES[kind];
    this.leavers.push({ kind, x, y: WAIST + (kind === 'date-on-stilts' ? STILTS : 0), vy, angle: 0, age: 0 });
    for (const item of belongings) this.lost.push({ item, x: x + item.at[0], y: -item.at[1], vx: item.vx, vy: item.vy, angle: 0, age: -(item.delay ?? 0) });
  }

  update(dt: number): void {
    this.leavers = this.leavers.filter((leaver) => leaver.y > -120);
    for (const leaver of this.leavers) {
      const { vx, spin, hang = 0 } = DEPARTURES[leaver.kind];
      leaver.age += dt;
      if (leaver.age < hang) {
        leaver.angle = Math.sin(leaver.age * 26) * 0.12;
        leaver.x += HOBBLE * dt;
        continue;
      }
      leaver.vy -= GRAVITY * dt;
      leaver.x += vx * dt;
      leaver.y += leaver.vy * dt;
      leaver.angle += spin * dt;
    }
    this.lost = this.lost.filter((lost) => lost.y > -80 && lost.age < 4);
    for (const lost of this.lost) this.drop(lost, dt);
  }

  private drop(lost: Lost, dt: number): void {
    const { item } = lost;
    lost.age += dt;
    if (lost.age < 0) return;
    lost.vy -= GRAVITY * dt;
    if (item.flutters && lost.vy < -26) {
      lost.vy = -26;
      lost.vx = Math.sin(lost.age * 5 + item.vx) * 46;
    }
    lost.x += lost.vx * dt;
    lost.y += lost.vy * dt;
    lost.angle += item.spin * dt * (item.flutters ? Math.cos(lost.age * 5) : 1);
    if (!item.bounces || lost.y > 3 || lost.vy > 0) return;
    lost.y = 3;
    lost.vy *= -0.45;
    lost.vx *= 0.6;
    if (lost.vy < 24) {
      lost.vy = 0;
      lost.vx = 0;
      // Au repos, à plat
      lost.angle = Math.round((lost.angle - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2 - item.spin * dt;
    }
  }

  draw(ctx: Context, camera: number, groundY: number, scale: number, flash: boolean): void {
    for (const { item, x, y, angle, age } of this.lost) {
      if (age < 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (4 - age) * 2);
      ctx.translate(x - camera, groundY - y);
      ctx.rotate(angle);
      item.draw(ctx);
      ctx.restore();
    }
    for (const leaver of this.leavers) {
      const { twirl = 0, hang = 0 } = DEPARTURES[leaver.kind];
      const paint = (target: Context) => {
        target.translate(0, WAIST);
        PEOPLE[leaver.kind](target, leaver.age * 16, true);
        if (leaver.age >= hang) return;
        // Plus qu'une échasse sous le pied
        target.translate(5, STILTS / 2);
        drawPole(target);
      };
      ctx.save();
      ctx.translate(leaver.x - camera, groundY - leaver.y);
      ctx.rotate(leaver.angle);
      if (twirl) ctx.scale(Math.cos(leaver.age * twirl * Math.PI * 2), 1);
      if (flash && leaver.age < FLASH_TIME) drawWhitened(ctx, this.stencil, 90, 130, scale, 1, paint);
      else paint(ctx);
      ctx.restore();
    }
  }
}

/** Dessine une silhouette blanchie, ou teintée de `tint`, centrée sur l'origine. `stencil` sert de brouillon d'une image à l'autre. */
export function drawWhitened(ctx: Context, stencil: HTMLCanvasElement, width: number, height: number, scale: number, strength: number, draw: (ctx: Context) => void, tint = '#ffffff'): void {
  stencil.width = Math.ceil(width * scale);
  stencil.height = Math.ceil(height * scale);
  const target = stencil.getContext('2d')!;
  target.scale(scale, scale);
  target.lineCap = 'round';
  target.lineJoin = 'round';
  target.save();
  target.translate(width / 2, height / 2);
  draw(target);
  target.restore();
  target.globalCompositeOperation = 'source-atop';
  target.globalAlpha = strength;
  box(target, tint, 0, 0, width, height);
  ctx.drawImage(stencil, -width / 2, -height / 2, stencil.width / scale, stencil.height / scale);
}
