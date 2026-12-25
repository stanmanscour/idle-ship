import { HERO, SWING_TIME, type PasserbyKind, type World, type WorldEvent } from '../game/world';
import { formatAmount } from '../format';
import { createDrifts, createHorizon, createPalisade, createVillage, drawBrokenCathedral, drawSmoke } from './decor/city';
import type { Layer } from './decor/layer';
import { createForeground, createGround, createPlatform, createRoadside, GROUND_DEPTH, SNOW_RISE } from './decor/path';
import { createSky, drawPlume } from './decor/sky';
import { drawCoin, drawGargoyle, drawHero } from './characters';
import { drawBubble, PASSERSBY } from './passersby';
import { box, disc, fade, GOLD, GOLD_LIGHT, halo, hash, MIST, paint, RED, SNOW, vertical, type Context, type Painting } from './paint';

/** Hauteur du monde visible, en unités de jeu, et largeur en dessous de laquelle on recule encore. */
const VIEW_HEIGHT = 360;
const MIN_VIEW_WIDTH = 280;
/** Au-delà, les décors pèseraient trop en mémoire pour un gain invisible. */
const MAX_SCALE = 3;
/** Marge gardée au-dessus de l'héroïne. */
const HEADROOM = 24;
const PARTICLE_GRAVITY = 420;
const STRIDE_LENGTH = 58;
const FLAKES = 110;

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }
/** Importun éconduit, qui quitte l'écran en vol plané. */
interface Tumbler { kind: PasserbyKind; x: number; y: number; vy: number; angle: number }
interface Label { x: number; y: number; text: string; life: number; color: string }

export class Scene {
  width = 0;
  height = 0;
  private scale = 0;
  private ctx: Context;
  private sky!: Painting;
  private cathedral!: Painting;
  private ground!: Painting;
  /** Du plus lointain au plus proche. Le Panache s'intercale après le premier. */
  private layers: Layer[] = [];
  private foreground!: Layer;
  private platforms = new Map<string, Painting>();
  private particles: Particle[] = [];
  private labels: Label[] = [];
  private tumblers: Tumbler[] = [];
  private time = 0;

  constructor(private element: HTMLCanvasElement) {
    this.ctx = element.getContext('2d', { alpha: false })!;
    this.resize();
  }

  resize(): void {
    const ratio = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.element.parentElement!;
    if (clientWidth === 0 || clientHeight === 0) return;
    const wanted = Math.min((clientHeight * ratio) / VIEW_HEIGHT, (clientWidth * ratio) / MIN_VIEW_WIDTH);
    const scale = Math.min(MAX_SCALE, wanted);
    const pixels = scale / wanted;
    const canvasWidth = Math.ceil(clientWidth * ratio * pixels);
    const canvasHeight = Math.ceil(clientHeight * ratio * pixels);
    if (canvasWidth === this.element.width && canvasHeight === this.element.height && scale === this.scale) return;

    this.element.width = canvasWidth;
    this.element.height = canvasHeight;
    this.width = canvasWidth / scale;
    this.height = canvasHeight / scale;
    this.sky = createSky(this.width, this.height, this.horizon, scale);
    if (scale === this.scale) return;
    this.scale = scale;
    this.cathedral = paint(300, 280, scale, (ctx) => drawBrokenCathedral(ctx, 150, 280));
    this.layers = [createHorizon, createVillage, createPalisade, createDrifts, createRoadside].map((create) => create(scale));
    this.ground = createGround(GROUND_DEPTH, scale);
    this.foreground = createForeground(scale);
    this.platforms.clear();
  }

  private get horizon(): number {
    return this.height - GROUND_DEPTH;
  }

  private get heroScreenX(): number {
    return Math.min(150, this.width * 0.24);
  }

  /** Distance visible devant l'héroïne. */
  get viewAhead(): number {
    return this.width - this.heroScreenX;
  }

  react(event: WorldEvent): void {
    switch (event.type) {
      case 'coin':
        this.burst(event.x, event.y, 5, [GOLD, GOLD_LIGHT], 60);
        break;
      case 'kill':
        if (event.kind === 'gargoyle') {
          this.burst(event.x, event.y, 22, [RED, '#0e1829', RED, SNOW], 150);
        } else {
          // La bulle vole en confettis
          this.burst(event.x, event.y + 42, 26, ['#ffffff', '#f4f8ff', '#0c1522', '#ffffff'], 130);
          this.tumblers.push({ kind: event.kind, x: event.x, y: event.y, vy: 210, angle: 0 });
        }
        this.label(event.x, event.y + 14, `+${formatAmount(event.value)}`, '#ffffff');
        break;
      case 'land':
        this.burst(event.x, event.y + 2, 8, [SNOW, '#ffffff'], 50);
        break;
      case 'jump':
        this.burst(event.x, event.y + 2, 10, [SNOW, '#ffffff'], 70);
        break;
    }
  }

  private burst(x: number, y: number, count: number, colors: string[], speed: number): void {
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
      });
    }
  }

  private label(x: number, y: number, text: string, color: string): void {
    this.labels.push({ x, y, text, life: 0.8, color });
  }

  /** Abaisse le décor quand l'héroïne monte trop haut pour rester visible. */
  private lift(heroY: number): number {
    return Math.max(0, heroY + HERO.height + HEADROOM + GROUND_DEPTH - this.height);
  }

  draw(world: World, dt: number, cowShoes: boolean): void {
    this.time += dt;
    const { ctx, scale, time } = this;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const lift = this.lift(world.hero.y);
    const groundY = this.horizon + lift;
    const camera = world.hero.x - this.heroScreenX;

    this.stamp(this.sky, 0, 0);
    const [horizon, ...nearer] = this.layers;
    this.drawLayer(horizon!, camera, groundY);
    // Le Panache reste en vue toute la partie : il ne défile pas.
    const plumeX = this.width * 0.52;
    drawPlume(ctx, plumeX, groundY - 62, time);
    this.stamp(this.cathedral, plumeX - 150, groundY - 280);
    box(ctx, vertical(ctx, groundY - 130, groundY, fade(MIST, 0), fade(MIST, 0.7)), 0, groundY - 130, this.width, 130);
    for (const layer of nearer) this.drawLayer(layer, camera, groundY);
    this.tile(this.ground, camera, groundY - SNOW_RISE);

    for (const platform of world.platforms) {
      this.stamp(this.platformImage(platform.width, platform.y), platform.x - camera, groundY - platform.y - SNOW_RISE);
    }
    for (const coin of world.coins) {
      const x = coin.x - camera;
      if (x > -20 && x < this.width + 20) this.at(x, groundY - coin.y, () => {
        halo(ctx, GOLD, 0, 0, 12, 0.35);
        drawCoin(ctx, time * 3 + coin.x * 0.02);
      });
    }
    for (const enemy of world.enemies) {
      const { kind } = enemy;
      this.at(enemy.x - camera, groundY - enemy.y, () => {
        if (kind === 'gargoyle') drawGargoyle(ctx, time + hash(enemy.y));
        else PASSERSBY[kind].draw(ctx, time * 5);
      });
    }
    this.drawTumblers(dt, camera, groundY);

    const { hero } = world;
    this.at(this.heroScreenX, groundY - hero.y, () =>
      drawHero(ctx, {
        stride: (hero.x / STRIDE_LENGTH) * Math.PI * 2,
        airborne: !hero.grounded,
        swing: hero.swing > 0 ? 1 - hero.swing / SWING_TIME : undefined,
        cowShoes,
      }),
    );

    this.tile(this.foreground, camera * this.foreground.depth, this.height - this.foreground.height + lift * 1.4);
    this.drawSnow(camera);
    for (const { kind, x, y } of world.enemies) {
      if (kind !== 'gargoyle') this.at(x - camera, groundY - y - 51, () => drawBubble(ctx, PASSERSBY[kind].lines));
    }
    this.drawEffects(dt, camera, groundY);
  }

  private at(x: number, y: number, draw: () => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    draw();
    this.ctx.restore();
  }

  private drawLayer(layer: Layer, camera: number, groundY: number): void {
    const y = groundY - layer.height;
    this.tile(layer, camera * layer.depth, y, (x) => {
      for (const [cx, cy] of layer.chimneys) {
        if (x + cx > -60 && x + cx < this.width + 20) drawSmoke(this.ctx, x + cx, y + cy, this.time, 0.7 + layer.depth);
      }
    });
  }

  private drawSnow(camera: number): void {
    for (let i = 0; i < FLAKES; i++) {
      const near = 0.3 + hash(i) * 0.9;
      const fall = hash(i + 200) * this.height + this.time * (14 + near * 26);
      const drift = hash(i + 400) * this.width - this.time * 14 * near - camera * near * 0.8 + Math.sin(this.time + i) * 5;
      const x = ((drift % this.width) + this.width) % this.width;
      disc(this.ctx, fade('#eaf2ff', 0.35 + near * 0.4), x, fall % this.height, near * 1.1);
    }
  }

  private drawTumblers(dt: number, camera: number, groundY: number): void {
    this.tumblers = this.tumblers.filter((tumbler) => tumbler.y > -120);
    for (const tumbler of this.tumblers) {
      tumbler.vy -= PARTICLE_GRAVITY * dt;
      tumbler.x += 230 * dt;
      tumbler.y += tumbler.vy * dt;
      tumbler.angle += 7 * dt;
      this.at(tumbler.x - camera, groundY - tumbler.y, () => {
        this.ctx.rotate(tumbler.angle);
        this.ctx.translate(0, 20);
        PASSERSBY[tumbler.kind].draw(this.ctx, tumbler.angle * 2);
      });
    }
  }

  private drawEffects(dt: number, camera: number, groundY: number): void {
    const { ctx } = this;
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of this.particles) {
      p.vy -= PARTICLE_GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      disc(ctx, p.color, p.x - camera, groundY - p.y, p.size * Math.min(1, p.life * 4));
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

  /** Pose une image sur la grille de l'écran, pour qu'elle reste nette et sans couture. */
  private stamp({ image, width, height }: Painting, x: number, y: number): void {
    const snap = (value: number) => Math.round(value * this.scale) / this.scale;
    this.ctx.drawImage(image, snap(x), snap(y), width, height);
  }

  /** Répète une image sur toute la largeur. `onCopy` reçoit l'abscisse de chaque copie. */
  private tile(painting: Painting, offset: number, y: number, onCopy?: (x: number) => void): void {
    for (let x = -(((offset % painting.width) + painting.width) % painting.width); x < this.width; x += painting.width) {
      this.stamp(painting, x, y);
      onCopy?.(x);
    }
  }

  private platformImage(width: number, height: number): Painting {
    const key = `${width}x${height}`;
    let image = this.platforms.get(key);
    if (!image) this.platforms.set(key, (image = createPlatform(width, height, this.scale)));
    return image;
  }
}
