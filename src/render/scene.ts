import { HERO, PIXELS_PER_METER, SWING_TIME, type World, type WorldEvent } from '../game/world';
import { formatAmount } from '../format';
import { createGround, createLayers, createPlatform, createSky, GROUND_DEPTH } from './backdrop';
import { INK, rect, type Context } from './pixels';
import { HERO_ANCHOR, RUN_FRAMES, type Pose, type Sprites } from './sprites';

/** Vue minimale, en pixels de jeu : assez haute pour le double saut, assez large pour anticiper. */
const MIN_VIEW = { width: 220, height: 214 };
/** Marge gardée au-dessus du héros, crête comprise. */
const HEADROOM = 24;
const PARTICLE_GRAVITY = 420;

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }
interface Label { x: number; y: number; text: string; life: number; color: string }

export class Scene {
  width = 0;
  height = 0;
  private ctx: Context;
  private sky!: HTMLCanvasElement;
  private ground!: HTMLCanvasElement;
  private layers = createLayers();
  private platforms = new Map<number, HTMLCanvasElement>();
  private particles: Particle[] = [];
  private labels: Label[] = [];
  private time = 0;

  constructor(private element: HTMLCanvasElement, private sprites: Sprites) {
    this.ctx = element.getContext('2d', { alpha: false })!;
    this.resize();
  }

  /** Choisit un facteur d'agrandissement entier pour garder des pixels nets. */
  resize(): void {
    const ratio = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.element.parentElement!;
    const deviceWidth = Math.max(1, clientWidth * ratio);
    const deviceHeight = Math.max(1, clientHeight * ratio);
    const scale = Math.max(1, Math.floor(Math.min(deviceWidth / MIN_VIEW.width, deviceHeight / MIN_VIEW.height)));
    const width = Math.ceil(deviceWidth / scale);
    const height = Math.ceil(deviceHeight / scale);
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.element.width = width;
    this.element.height = height;
    this.element.style.width = `${(width * scale) / ratio}px`;
    this.element.style.height = `${(height * scale) / ratio}px`;
    this.sky = createSky(width, height);
    this.ground = createGround(GROUND_DEPTH);
  }

  private get heroScreenX(): number {
    return Math.round(Math.min(110, this.width * 0.24));
  }

  /** Distance visible devant le héros. */
  get viewAhead(): number {
    return this.width - this.heroScreenX;
  }

  /** Abaisse le décor quand le héros monte trop haut pour rester visible. */
  private lift(heroY: number): number {
    return Math.max(0, Math.round(heroY + HERO.height + HEADROOM + GROUND_DEPTH - this.height));
  }

  react(event: WorldEvent): void {
    switch (event.type) {
      case 'coin':
        this.burst(event.x, event.y, 4, ['#ffe08a', '#ffb703'], 50);
        break;
      case 'kill':
        this.burst(event.x, event.y, 16, ['#ff2e63', '#d4ee1c', INK, '#fff8ea'], 130);
        this.label(event.x, event.y + 14, `+${formatAmount(event.value)}`, '#ffd23f');
        break;
      case 'land':
        this.burst(event.x, event.y + 2, 4, ['#8fa80f', '#d4ee1c'], 40);
        break;
      case 'jump':
        this.burst(event.x, event.y + 2, 6, event.air ? ['#fff8ea', INK] : ['#8fa80f', '#d4ee1c'], 60);
        if (event.air) this.label(event.x + 14, event.y + 38, 'MEUH\u00a0!', '#fff8ea');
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
        life: 0.3 + Math.random() * 0.35,
        color: colors[i % colors.length]!,
        size: 1 + (i % 3),
      });
    }
  }

  private label(x: number, y: number, text: string, color: string): void {
    this.labels.push({ x, y, text, life: 0.8, color });
  }

  draw(world: World, dt: number, cowShoes: boolean): void {
    this.time += dt;
    const { ctx } = this;
    const groundY = this.height - GROUND_DEPTH + this.lift(world.hero.y);
    const camera = Math.round(world.hero.x) - this.heroScreenX;
    const screenY = (y: number) => Math.round(groundY - y);

    ctx.drawImage(this.sky, 0, 0);
    for (const { image, depth } of this.layers) this.tile(image, camera * depth, groundY - image.height);
    this.tile(this.ground, camera, groundY);

    for (const platform of world.platforms) {
      ctx.drawImage(this.platformImage(platform.width), Math.round(platform.x) - camera, screenY(platform.y));
    }

    const spin = this.sprites.coin[Math.floor(this.time * 7) % this.sprites.coin.length]!;
    for (const coin of world.coins) ctx.drawImage(spin, Math.round(coin.x) - camera - 8, screenY(coin.y) - 8);

    for (const enemy of world.enemies) {
      const frames = this.sprites.enemies[enemy.kind];
      const image = frames[Math.floor(this.time * 7 + enemy.y) % frames.length]!;
      const feet = enemy.kind === 'rat' ? 1 : 7;
      ctx.drawImage(image, Math.round(enemy.x - image.width / 2) - camera, screenY(enemy.y) - image.height + feet);
    }

    this.drawHero(world, screenY(world.hero.y), cowShoes);
    this.drawEffects(dt, camera, screenY);
  }

  private drawHero({ hero }: World, footY: number, cowShoes: boolean): void {
    const pose: Pose = hero.swing > 0 ? 'swing' : hero.grounded ? 'run' : 'air';
    const frame = Math.floor(hero.x / (PIXELS_PER_METER / 2)) % RUN_FRAMES;
    const image = this.sprites.hero[cowShoes ? 'cow' : 'bare'][pose][frame]!;
    this.ctx.drawImage(image, this.heroScreenX - HERO_ANCHOR.x, footY - HERO_ANCHOR.y);
    if (hero.swing <= 0) return;
    const progress = 1 - hero.swing / SWING_TIME;
    for (let i = 0; i < 12; i++) {
      const angle = -1.3 + (i / 11) * 2.2;
      const thickness = Math.max(1, Math.round((1 - progress) * 4 * Math.sin((i / 11) * Math.PI)));
      const x = this.heroScreenX + 6 + Math.cos(angle) * 24;
      const y = footY - HERO.height / 2 - 4 + Math.sin(angle) * 20;
      rect(this.ctx, '#fff8ea', x, y, thickness, 4);
    }
  }

  private drawEffects(dt: number, camera: number, screenY: (y: number) => number): void {
    const { ctx } = this;
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of this.particles) {
      p.vy -= PARTICLE_GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      rect(ctx, p.color, p.x - camera, screenY(p.y), p.size, p.size);
    }
    this.labels = this.labels.filter((label) => (label.life -= dt) > 0);
    ctx.font = '16px "Jersey 10", monospace';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    for (const label of this.labels) {
      label.y += 26 * dt;
      const x = Math.round(label.x) - camera;
      ctx.strokeText(label.text, x, screenY(label.y));
      ctx.fillStyle = label.color;
      ctx.fillText(label.text, x, screenY(label.y));
    }
  }

  private tile(image: HTMLCanvasElement, offset: number, y: number): void {
    const start = -(((Math.round(offset) % image.width) + image.width) % image.width);
    for (let x = start; x < this.width; x += image.width) this.ctx.drawImage(image, x, y);
  }

  private platformImage(width: number): HTMLCanvasElement {
    let image = this.platforms.get(width);
    if (!image) this.platforms.set(width, (image = createPlatform(width)));
    return image;
  }
}
