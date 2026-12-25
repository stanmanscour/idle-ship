import type { Birds } from './decor/layer';
import { ellipse, hash, shape, type Context } from './paint';

const BLADE_SPACING = 11;

/** Herbes du bord du chemin, qui se couchent au passage de l'héroïne puis se redressent. */
export function drawGrass(ctx: Context, colors: readonly string[], camera: number, width: number, groundY: number, hero: { x: number; y: number }, time: number): void {
  const closeness = Math.max(0, 1 - hero.y / 34);
  ctx.lineWidth = 1.3;
  for (let n = Math.floor(camera / BLADE_SPACING) - 1; n * BLADE_SPACING < camera + width + 10; n++) {
    if (hash(n) < 0.3) continue;
    const x = n * BLADE_SPACING + hash(n + 0.5) * 9 - camera;
    const ahead = x - hero.x;
    const gust = Math.exp(-((ahead / 17) ** 2)) * 1.25;
    const rebound = ahead < 0 && ahead > -130 ? Math.sin(ahead * 0.16) * Math.exp(ahead / 38) * 0.6 : 0;
    const lean = Math.sin(time * 1.7 + n * 0.7) * 0.13 + (gust + rebound) * closeness;
    ctx.strokeStyle = colors[Math.abs(n) % colors.length]!;
    ctx.beginPath();
    for (let blade = -1; blade < 2; blade++) {
      const height = 5 + hash(n + blade * 0.3) * 6;
      const bend = lean + blade * 0.28;
      ctx.moveTo(x + blade * 1.4, groundY + 1);
      ctx.quadraticCurveTo(x + blade * 1.4, groundY - height * 0.6, x + blade * 1.4 + Math.sin(bend) * height, groundY - Math.cos(bend) * height);
    }
    ctx.stroke();
  }
}

const FLOCK_SPACING = 820;
/** Distance à laquelle les oiseaux prennent peur. */
const FRIGHT = 62;

/** Petites bandes d'oiseaux posées sur le chemin, qui s'envolent devant l'héroïne. */
export class Flocks {
  /** Instant d'envol de chaque bande dérangée. */
  private takeoffs = new Map<number, number>();

  draw(ctx: Context, colors: Birds, camera: number, width: number, groundY: number, heroX: number, time: number): void {
    for (const [flock, takeoff] of this.takeoffs) if (time - takeoff > 6) this.takeoffs.delete(flock);
    const hero = camera + heroX;
    const first = Math.floor((camera - 500) / FLOCK_SPACING);
    for (let flock = first; flock * FLOCK_SPACING < camera + width; flock++) {
      const x = flock * FLOCK_SPACING + 240 + hash(flock) * 380;
      if (x < hero + FRIGHT && x > hero - 20 && !this.takeoffs.has(flock)) this.takeoffs.set(flock, time);
      const takeoff = this.takeoffs.get(flock);
      if (takeoff === undefined && x <= hero - 20) continue;
      const count = 3 + Math.floor(hash(flock + 0.3) * 3);
      for (let i = 0; i < count; i++) {
        const flight = takeoff === undefined ? 0 : Math.max(0, time - takeoff - i * 0.06);
        const speed = 130 + hash(flock + i * 0.7) * 90;
        const bx = x + i * 12 + hash(flock + i) * 6 + flight * speed - camera;
        const by = groundY - flight * (90 + hash(i + flock * 0.9) * 50) - flight ** 2 * 34;
        if (bx > -20 && bx < width + 20 && by > -20) drawBird(ctx, colors, bx, by, flight, time + i * 1.7);
      }
    }
  }
}

function drawBird(ctx: Context, { body, wing, beak }: Birds, x: number, y: number, flight: number, time: number): void {
  ctx.save();
  ctx.translate(x, y);
  if (flight > 0) {
    const flap = Math.sin(time * 26);
    ctx.rotate(-0.45);
    ellipse(ctx, body, 0, -4, 4.6, 2.2);
    ellipse(ctx, body, 4, -5.2, 1.9, 1.7);
    shape(ctx, beak, [[5.4, -5.8], [8, -5], [5.4, -4.4]]);
    shape(ctx, wing, [[-2.4, -4.6], [-4, -4.6 - flap * 8], [2.4, -4.6]]);
    shape(ctx, body, [[-4, -4.6], [-8.4, -5.4], [-8, -3], [-4, -3.2]]);
  } else {
    // Sautille et picore
    const peck = Math.max(0, Math.sin(time * 2.3)) ** 8;
    ctx.translate(0, -2.4 * Math.max(0, Math.sin(time * 3.1)) ** 12);
    ellipse(ctx, body, 0, -3.6, 4, 2.7, -0.2);
    ellipse(ctx, wing, -1, -3.8, 2.8, 1.6, 0.1);
    shape(ctx, body, [[-3, -4], [-7.4, -3.6], [-7, -1.8], [-3, -2.2]]);
    ellipse(ctx, body, 3.2, -6 + peck * 4, 1.9, 1.8);
    shape(ctx, beak, [[4.6, -6.6 + peck * 4], [7, -5.6 + peck * 5], [4.6, -5.2 + peck * 4]]);
  }
  ctx.restore();
}
