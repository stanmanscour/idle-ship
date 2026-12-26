import { baldArm, baldMan } from './passersby';
import { disc, fade, paint, RED, RED_LIGHT, SNOW, shape, stroke, type Context, type Point } from './paint';

const TYRE = '#141d2e';
const DECK = '#2b3a57';
const DECK_LIGHT = '#5b6f96';
const STEEL = '#c3d3ee';
const WHEEL = 4.4;
const REAR: Point = [-20, -WHEEL];
const FRONT: Point = [23, -WHEEL];
const GRIPS: Point = [17, -35];
/** Hauteur du plateau, où ils se tiennent debout. */
export const DECK_RISE = 7;
/** Où se tient le conducteur, puis sa passagère derrière lui. */
const DRIVER = 8;
export const PASSENGER = -8;
/** Épaule du conducteur, à laquelle la passagère s'accroche. */
export const SHOULDER: Point = [DRIVER - 1, -DECK_RISE - 31];

function wheel(ctx: Context, [x, y]: Point, turn: number): void {
  disc(ctx, TYRE, x, y, WHEEL);
  disc(ctx, STEEL, x, y, 2.2);
  for (let i = 0; i < 3; i++) {
    const angle = turn + (i / 3) * Math.PI;
    stroke(ctx, DECK, 0.6, [[x - Math.cos(angle) * 2.2, y - Math.sin(angle) * 2.2], [x + Math.cos(angle) * 2.2, y + Math.sin(angle) * 2.2]]);
  }
}

/** Trottinette électrique seule, tournée vers la droite et posée sur l'origine. */
export function drawScooter(ctx: Context, roll: number, frame = DECK): void {
  // Halo électrique sous le plateau
  shape(ctx, fade('#5fe0ff', 0.3), [[-15, -3.6], [17, -3.6], [12, -0.6], [-11, -0.6]]);
  stroke(ctx, '#8feaff', 0.8, [[-14, -3.6], [16, -3.6]]);
  shape(ctx, frame, [[-23, -9.4], [-15, -DECK_RISE], [17, -DECK_RISE], [21, -10], [22.4, -9], [18, -3.8], [-15, -3.8]]);
  stroke(ctx, DECK_LIGHT, 0.9, [[-15, -DECK_RISE], [17, -DECK_RISE]]);
  wheel(ctx, REAR, roll / WHEEL);
  wheel(ctx, FRONT, roll / WHEEL);
  disc(ctx, RED_LIGHT, -23, -8.8, 1.1);
  // Colonne de direction, phare et guidon
  stroke(ctx, frame, 2.6, [FRONT, [21.4, -11], GRIPS]);
  stroke(ctx, RED, 1, [[20.4, -14], [18, -29]]);
  disc(ctx, fade('#ffffff', 0.22), 20.4, -30, 4.4);
  disc(ctx, '#ffffff', 19.6, -30, 1.5);
  stroke(ctx, frame === DECK ? TYRE : frame, 2, [[GRIPS[0] - 2.4, GRIPS[1] + 0.4], [GRIPS[0] + 1.6, GRIPS[1] - 0.6]]);
}

/** La trottinette et son conducteur, une place libre derrière lui. */
export function drawDrivenScooter(ctx: Context, roll: number): void {
  drawScooter(ctx, roll);
  ctx.save();
  ctx.translate(DRIVER, -DECK_RISE);
  ctx.scale(-1, 1);
  baldMan(ctx, 0.35);
  baldArm(ctx, [-4, -25.4], [DRIVER - GRIPS[0], GRIPS[1] + DECK_RISE]);
  ctx.restore();
}

/** Cadre clair, pour rester lisible sur son bouton. */
export function scooterIcon(): string {
  return paint(64, 64, 3, (ctx) => {
    ctx.translate(31, 57);
    ctx.scale(1.28, 1.35);
    drawScooter(ctx, 2, SNOW);
  }).image.toDataURL();
}
