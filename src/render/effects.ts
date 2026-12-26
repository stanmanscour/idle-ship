import { drawCoin } from './characters';
import { CALM } from './motion';
import { disc, fade, type Context } from './paint';

const GRAVITY = 420;
const FLIGHT_TIME = 0.5;
const MOST_FLIGHTS = 40;

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number; soft: boolean }
interface Label { x: number; y: number; text: string; life: number; color: string }
/** Pièce en route vers le compteur, en coordonnées d'écran. */
interface Flight { x: number; y: number; bend: number; age: number }

/** Étincelles, poussière, gains affichés, pièces qui filent vers le compteur et secousses d'écran. */
export class Effects {
  private particles: Particle[] = [];
  private labels: Label[] = [];
  private flights: Flight[] = [];
  private tremor = 0;
  private shaken = false;

  burst(x: number, y: number, count: number, colors: readonly string[], speed: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const force = speed * (0.4 + Math.random() * 0.6);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * force + 40,
        vy: Math.sin(angle) * force + speed * 0.5,
        life: 0.3 + Math.random() * 0.4,
        color: colors[i % colors.length]!,
        size: 0.7 + Math.random() * 1.6,
        soft: false,
      });
    }
  }

  /** Nuage qui s'étale au ras du sol, de part et d'autre. */
  puff(x: number, y: number, count: number, colors: readonly string[], speed: number): void {
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1;
      this.particles.push({
        x: x + side * 4,
        y: y + 2,
        vx: side * speed * (0.3 + Math.random() * 0.8) + 30,
        vy: 10 + Math.random() * 26,
        life: 0.35 + Math.random() * 0.35,
        color: colors[i % colors.length]!,
        size: 2 + Math.random() * 2.6,
        soft: true,
      });
    }
  }

  label(x: number, y: number, text: string, color = '#ffffff', life = 0.8): void {
    this.labels.push({ x, y, text, life, color });
  }

  /** Envoie des pièces vers le compteur, depuis un point de l'écran. */
  sendCoins(x: number, y: number, count: number): void {
    for (let i = 0; i < count && this.flights.length < MOST_FLIGHTS; i++) this.flights.push({ x, y, bend: 20 + Math.random() * 40, age: -i * 0.05 });
  }

  shake(strength: number): void {
    if (!CALM) this.tremor = Math.max(this.tremor, strength);
  }

  draw(ctx: Context, dt: number, camera: number, groundY: number): void {
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of this.particles) {
      const slow = Math.exp(-dt * 5);
      if (p.soft) {
        p.vx *= slow;
        p.vy *= slow;
        p.size += dt * 7;
      } else p.vy -= GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.soft) disc(ctx, fade(p.color, Math.min(0.55, p.life * 1.4)), p.x - camera, groundY - p.y, p.size);
      else disc(ctx, p.color, p.x - camera, groundY - p.y, p.size * Math.min(1, p.life * 4));
    }
    this.labels = this.labels.filter((label) => (label.life -= dt) > 0);
    ctx.font = '600 15px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0c1522';
    for (const label of this.labels) {
      label.y += 26 * dt;
      ctx.strokeText(label.text, label.x - camera, groundY - label.y);
      ctx.fillStyle = label.color;
      ctx.fillText(label.text, label.x - camera, groundY - label.y);
    }
  }

  /** Dessine les pièces en vol. `purse` est le centre du compteur ; `arrived` est appelé à chaque arrivée. */
  drawFlights(ctx: Context, dt: number, purse: { x: number; y: number }, arrived: () => void): void {
    this.flights = this.flights.filter((flight) => {
      flight.age += dt;
      if (flight.age < FLIGHT_TIME) return true;
      arrived();
      return false;
    });
    for (const { x, y, bend, age } of this.flights) {
      const t = Math.max(0, age / FLIGHT_TIME) ** 1.7;
      const midX = (x + purse.x) / 2 + bend;
      const midY = (y + purse.y) / 2;
      ctx.save();
      ctx.translate((1 - t) ** 2 * x + 2 * t * (1 - t) * midX + t * t * purse.x, (1 - t) ** 2 * y + 2 * t * (1 - t) * midY + t * t * purse.y);
      drawCoin(ctx, age * 16);
      ctx.restore();
    }
  }

  /** Secoue l'image entière, un peu agrandie pour ne pas découvrir ses bords. */
  applyShake(element: HTMLElement, dt: number, time: number): void {
    this.tremor *= Math.exp(-dt * 7);
    if (this.tremor < 0.2) {
      if (this.shaken) element.style.transform = '';
      this.shaken = false;
      this.tremor = 0;
      return;
    }
    this.shaken = true;
    const x = Math.sin(time * 71) * this.tremor;
    const y = Math.sin(time * 93 + 1) * this.tremor;
    const zoom = 1 + (this.tremor * 2.2) / Math.min(element.clientWidth, element.clientHeight);
    element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${zoom.toFixed(4)})`;
  }
}
