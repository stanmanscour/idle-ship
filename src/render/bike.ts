import { disc, fade, paint, RED, RED_DARK, SNOW, shape, stroke, type Context, type Point } from './paint';

const TYRE = '#141d2e';
const STEEL = '#c3d3ee';
const STEEL_DARK = '#7f9ac8';
const WHEEL = 10;
const REAR: Point = [-14, -WHEEL];
const FRONT: Point = [16, -WHEEL];
const CRANK: Point = [0, -10];
const CRANK_LENGTH = 4.4;
/** Où s'asseoir et où poser les mains, par rapport au point de contact avec le sol. */
export const SADDLE: Point = [-5, -25];
export const BARS: Point = [11, -28];

/** Place d'une pédale, `turn` étant l'angle du pédalier. */
export function pedal(turn: number): Point {
  return [CRANK[0] + Math.cos(turn) * CRANK_LENGTH, CRANK[1] + Math.sin(turn) * CRANK_LENGTH];
}

function ring(ctx: Context, color: string, width: number, [x, y]: Point, radius: number): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function wheel(ctx: Context, at: Point, turn: number): void {
  for (let i = 0; i < 7; i++) {
    const angle = turn + (i / 7) * Math.PI;
    const [dx, dy] = [Math.cos(angle) * (WHEEL - 1.5), Math.sin(angle) * (WHEEL - 1.5)];
    stroke(ctx, fade(STEEL, 0.55), 0.45, [[at[0] - dx, at[1] - dy], [at[0] + dx, at[1] + dy]]);
  }
  ring(ctx, TYRE, 2.2, at, WHEEL - 1.1);
  ring(ctx, STEEL_DARK, 0.7, at, WHEEL - 2.6);
  disc(ctx, STEEL, ...at, 1.3);
}

/** Vélo rouge à fanion, tourné vers la droite et posé sur l'origine. `roll` est la distance parcourue, `turn` l'angle du pédalier. */
export function drawBike(ctx: Context, roll: number, turn: number, wind: number, [frame, fork]: readonly [string, string] = [RED, RED_DARK]): void {
  wheel(ctx, REAR, roll / WHEEL);
  wheel(ctx, FRONT, roll / WHEEL);

  // Fanion en lambeaux, au bout de sa hampe
  const flutter = (reach: number) => Math.sin(wind + reach * 0.35) * reach * 0.12;
  stroke(ctx, STEEL_DARK, 0.8, [REAR, [-20, -39]]);
  shape(ctx, frame, [[-20, -39], [-28, -38.5 + flutter(8)], [-35, -36 + flutter(15)], [-30, -35 + flutter(10)], [-34, -32.5 + flutter(14)], [-19.2, -32.5]]);

  const top: Point = [-4, -22];
  const head: Point = [10, -23];
  stroke(ctx, STEEL_DARK, 0.7, [REAR, [CRANK[0], CRANK[1] - 2.6]]);
  stroke(ctx, STEEL_DARK, 0.7, [[REAR[0], REAR[1] + 1.4], [CRANK[0], CRANK[1] + 2.6]]);
  stroke(ctx, fork, 1.5, [top, REAR, CRANK]);
  stroke(ctx, frame, 2.1, [top, CRANK, head, top]);
  stroke(ctx, frame, 1.8, [[9, -26], head, FRONT]);
  stroke(ctx, TYRE, 1.3, [top, [SADDLE[0], SADDLE[1] + 1]]);
  shape(ctx, TYRE, [[-10, SADDLE[1] - 0.6], [-1, SADDLE[1] + 0.4], [-1, SADDLE[1] + 1.4], [-9, SADDLE[1] + 2]]);
  stroke(ctx, TYRE, 1.5, [[9, -26], BARS, [13, -26]]);
  // Lanterne et sa lueur
  disc(ctx, fade('#ffffff', 0.2), 15.4, -23.6, 4);
  disc(ctx, TYRE, 13.8, -23.6, 2);
  disc(ctx, '#ffffff', 15, -23.6, 1.4);

  ring(ctx, STEEL, 1, CRANK, 2.7);
  for (const side of [0, Math.PI]) {
    const at = pedal(turn + side);
    stroke(ctx, side ? STEEL_DARK : STEEL, 1.1, [CRANK, at]);
    stroke(ctx, TYRE, 1.3, [[at[0] - 2, at[1] + 0.4], [at[0] + 2.4, at[1] + 0.4]]);
  }
}

/** Cadre clair, pour rester lisible sur le bouton rouge. */
export function bikeIcon(): string {
  return paint(64, 64, 3, (ctx) => {
    ctx.translate(34, 56);
    ctx.scale(1.3, 1.3);
    drawBike(ctx, 4, 0.5, 1, [SNOW, STEEL]);
  }).image.toDataURL();
}
