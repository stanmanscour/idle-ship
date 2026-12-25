import { COLOSSI, HERO, MAGIC_BOX, STILTS, SWING_TIME, type Colossus, type ColossusKind, type Enemy, type World, type WorldEvent } from '../game/world';
import type { ItemId } from '../game/items';
import { formatAmount } from '../format';
import { nextUniverse, type UniverseId } from '../game/universes';
import { drawSmoke } from './decor/city';
import { createBlank } from './decor/blank';
import { createCochonat } from './decor/cochonat';
import { GROUND_DEPTH, GROUND_RISE, type Decor, type Layer } from './decor/layer';
import { createCoffeeLand } from './decor/coffee-land';
import { createFamily } from './decor/family';
import { createLyon } from './decor/lyon';
import { createMeze } from './decor/meze';
import { createMorocco } from './decor/morocco';
import { createOdyssey } from './decor/odyssey';
import { createRitual } from './decor/ritual';
import { createSciencePo } from './decor/science-po';
import { createTunnel } from './decor/tunnel';
import { createWinter } from './decor/winter';
import { drawMagicBox } from './magic-box';
import { BUBBLE_DETAIL, createBubbles, type Bubbles } from './bubbles';
import { drawCoin, drawHero } from './characters';
import { drawColossus } from './colossi';
import { drawCat, drawMonkey } from './pets';
import { PEOPLE, type PersonKind } from './passersby';
import { box, disc, fade, GOLD, GOLD_LIGHT, halo, RED, RED_LIGHT, SNOW, vertical, type Context, type Painting } from './paint';

/** Hauteur du monde visible, en unités de jeu, et largeur en dessous de laquelle on recule encore. */
const VIEW_HEIGHT = 360;
const MIN_VIEW_WIDTH = 280;
/** Au-delà, les décors pèseraient trop en mémoire pour un gain invisible. */
const MAX_SCALE = 3;
/** Marge gardée au-dessus de l'héroïne. */
const HEADROOM = 24;
const PARTICLE_GRAVITY = 420;
const STRIDE_LENGTH = 58;
/** Durée d'un voyage : l'écran se referme sur l'héroïne, le décor change, l'écran se rouvre. */
const TRAVEL_TIME = 1.3;

const DECORS: Record<UniverseId, (scale: number) => Decor> = {
  hiver: createWinter,
  cochonat: createCochonat,
  'pays-du-cafe': createCoffeeLand,
  lyon: createLyon,
  'plage-du-maroc': createMorocco,
  meze: createMeze,
  odyssee: createOdyssey,
  'science-po': createSciencePo,
  tunnel: createTunnel,
  rituel: createRitual,
  famille: createFamily,
  '2026-sans-stan': createBlank,
};
/** Hauteur des bulles au-dessus des pieds de celui qui parle. */
const SPEECH_HEIGHT = 51;
const FALL_TIME = 1.3;
/** Secondes d'affichage des répliques de l'héroïne. */
const DISMISSAL_TIME = 1.8;
const TRIUMPH_TIME = 3.2;
/** Une bande éconduite d'un trait ne mérite qu'une réplique. */
const RETORT_COOLDOWN = 0.7;
/** Animaux achetés, et distance à laquelle ils suivent l'héroïne. */
const PETS = [
  { id: 'chat', distance: 38, stride: 26, draw: drawCat },
  { id: 'singe', distance: 62, stride: 34, draw: drawMonkey },
] as const;
/** Taille d'un pixel 8 bits, en unités de jeu, et minimum en pixels CSS pour rester lisible sur téléphone. */
const BUBBLE_PIXEL = 0.75;
const MIN_BUBBLE_PIXEL = 1.25;

/** Nom affiché, accompagnateur et place de celui-ci par rapport au colosse. */
const RETINUE: Record<ColossusKind, { name: string; companion: PersonKind; offset: number }> = {
  wall: { name: 'Mur de briques', companion: 'date', offset: 62 },
  cyclops: { name: 'Cyclope', companion: 'rapper', offset: 58 },
  dragon: { name: 'Dragonne', companion: 'date', offset: 20 },
};

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }
/** Importun éconduit, qui quitte l'écran en vol plané. */
interface Tumbler { kind: PersonKind; x: number; y: number; vy: number; angle: number }
interface Ruin { kind: ColossusKind; x: number; age: number }
/** Accompagnateur qui détale une fois son colosse à terre. */
interface Runaway { kind: PersonKind; x: number; age: number }
interface Label { x: number; y: number; text: string; life: number; color: string }

export class Scene {
  width = 0;
  height = 0;
  private scale = 0;
  private ctx: Context;
  private sky!: Painting;
  private decor!: Decor;
  private journey: { to: UniverseId; age: number } | undefined;
  private platforms = new Map<string, Painting>();
  private particles: Particle[] = [];
  private labels: Label[] = [];
  private tumblers: Tumbler[] = [];
  private ruins: Ruin[] = [];
  private runaways: Runaway[] = [];
  private bubbles: Bubbles | undefined;
  private retort: { image: HTMLCanvasElement; left: number; age: number } | undefined;
  private bubblePixel = BUBBLE_PIXEL;
  /** Secondes d'éclat restantes après un coup porté au colosse. */
  private flinch = 0;
  /** Chemin récent de l'héroïne, que les animaux reprennent à leur tour. */
  private trail: { x: number; y: number }[] = [];
  private time = 0;

  constructor(private element: HTMLCanvasElement, private universe: UniverseId) {
    this.ctx = element.getContext('2d', { alpha: false })!;
    this.resize();
    void createBubbles().then((bubbles) => (this.bubbles = bubbles));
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
    this.ctx.imageSmoothingQuality = 'high';
    this.width = canvasWidth / scale;
    this.height = canvasHeight / scale;
    const exact = Math.max(BUBBLE_PIXEL * scale, MIN_BUBBLE_PIXEL * ratio * pixels);
    // Un nombre entier de pixels d'écran est plus net, tant qu'il ne change pas trop la taille
    this.bubblePixel = (Math.abs(Math.round(exact) - exact) < 0.3 ? Math.round(exact) : exact) / scale;
    if (scale !== this.scale) {
      this.scale = scale;
      this.build();
    } else {
      this.sky = this.decor.sky(this.width, this.height, this.horizon);
    }
  }

  private build(): void {
    this.decor = DECORS[this.universe](this.scale);
    this.sky = this.decor.sky(this.width, this.height, this.horizon);
    this.platforms.clear();
    document.body.classList.toggle('bright', this.decor.bright === true);
  }

  get traveling(): boolean {
    return this.journey !== undefined;
  }

  /** Emmène l'héroïne dans un autre décor. Sans effet si elle y est déjà. */
  travel(to: UniverseId): void {
    if (to !== this.universe) this.journey = { to, age: 0 };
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
        // La bulle vole en confettis
        this.burst(event.x, event.y + 42, 26, ['#ffffff', '#f4f8ff', '#0c1522', '#ffffff'], 130);
        this.tumblers.push({ kind: event.kind, x: event.x, y: event.y, vy: 210, angle: 0 });
        this.say(this.bubbles?.dismissals, DISMISSAL_TIME);
        this.label(event.x, event.y + 14, `+${formatAmount(event.value)}`, '#ffffff');
        break;
      case 'hit':
        this.flinch = 0.14;
        this.burst(event.x, event.y, 7, ['#ffffff', RED_LIGHT, SNOW], 90);
        break;
      case 'fell': {
        const { companion, offset } = RETINUE[event.kind];
        for (const dy of [-40, 0, 40]) this.burst(event.x, event.y + dy, 26, [...this.decor.dust, '#5b739f', RED], 210);
        this.label(event.x, event.y + 40, `+${formatAmount(event.value)}`, '#ffffff');
        this.say(this.bubbles?.triumphs, TRIUMPH_TIME);
        this.ruins.push({ kind: event.kind, x: event.x, age: 0 });
        this.runaways.push({ kind: companion, x: event.x + offset, age: 0 });
        break;
      }
      case 'travel':
        this.burst(event.x, event.y, 30, ['#ffffff', '#b9a8ff', '#6d5bd0'], 190);
        break;
      case 'land':
        this.burst(event.x, event.y + 2, 8, this.decor.dust, 50);
        break;
      case 'jump':
        this.burst(event.x, event.y + 2, 10, this.decor.dust, 70);
        break;
    }
  }

  /** Fait parler l'héroïne, sans jamais redire la phrase encore affichée ou tout juste dite. */
  private say(lines: HTMLCanvasElement[] | undefined, duration: number): void {
    if (this.retort && this.retort.age < RETORT_COOLDOWN) return;
    const fresh = lines?.filter((image) => image !== this.retort?.image) ?? [];
    const image = fresh[Math.floor(Math.random() * fresh.length)];
    if (image) this.retort = { image, left: duration, age: 0 };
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

  draw(world: World, dt: number, levels: Readonly<Record<ItemId, number>>): void {
    this.time += dt;
    const { ctx, scale, time } = this;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const lift = this.lift(world.hero.y);
    const groundY = this.horizon + lift;
    const camera = world.hero.x - this.heroScreenX;

    this.stamp(this.sky, 0, 0);
    const { decor } = this;
    const [horizon, ...nearer] = decor.layers;
    this.drawLayer(horizon!, camera, groundY);
    decor.drawLandmark(ctx, this.width * 0.52, groundY, time);
    box(ctx, vertical(ctx, groundY - 130, groundY, fade(decor.haze, 0), fade(decor.haze, 0.7)), 0, groundY - 130, this.width, 130);
    nearer.forEach((layer, i) => {
      this.drawLayer(layer, camera, groundY);
      if (i === 1) decor.drawShoreLandmark?.(ctx, this.width * 0.52, groundY);
    });
    this.tile(decor.ground, camera, groundY - GROUND_RISE);

    for (const platform of world.platforms) {
      this.stamp(this.platformImage(platform.width, platform.y), platform.x - camera, groundY - platform.y - GROUND_RISE);
    }
    for (const coin of world.coins) {
      const x = coin.x - camera;
      if (x > -20 && x < this.width + 20) this.at(x, groundY - coin.y, () => {
        halo(ctx, GOLD, 0, 0, 12, 0.35);
        drawCoin(ctx, time * 3 + coin.x * 0.02);
      });
    }
    if (world.magicBox !== undefined) {
      this.at(world.magicBox - camera, groundY - MAGIC_BOX.y - MAGIC_BOX.size / 2, () => drawMagicBox(ctx, nextUniverse(this.universe), time));
    }
    this.drawRuins(dt, camera, groundY);
    if (world.colossus) this.drawDuel(world.colossus, dt, camera, groundY);
    for (const enemy of world.enemies) {
      const stride = world.dueling ? 0.5 : time * 5;
      this.at(enemy.x - camera, groundY, () => PEOPLE[enemy.kind](ctx, stride));
    }
    this.drawTumblers(dt, camera, groundY);

    const { hero } = world;
    this.drawPets(world, levels, camera, groundY);
    this.at(this.heroScreenX, groundY - hero.y, () =>
      drawHero(ctx, {
        stride: world.dueling ? 0.6 : (hero.x / STRIDE_LENGTH) * Math.PI * 2,
        wind: time * 9,
        airborne: !hero.grounded,
        swing: hero.swing > 0 ? 1 - hero.swing / SWING_TIME : undefined,
        cowShoes: levels['chaussures-vaches'] > 0,
      }),
    );

    const { foreground } = decor;
    this.tile(foreground, camera * foreground.depth, this.height - foreground.height + lift * 1.4);
    decor.drawWeather(ctx, { width: this.width, height: this.height, camera, time });
    this.drawSpeech(world.enemies, camera, groundY);
    if (world.colossus) {
      const { kind, x } = world.colossus;
      this.drawBubble(this.bubbles?.speakers.get(kind), x + RETINUE[kind].offset - camera, groundY - SPEECH_HEIGHT);
      if (world.dueling) this.drawHealth(world.colossus, x - camera, groundY - COLOSSI[kind].height - 26);
    }
    this.drawEffects(dt, camera, groundY);
    if (this.retort) {
      this.retort.age += dt;
      this.retort.left -= dt;
      if (this.retort.left > 0) this.drawBubble(this.retort.image, this.heroScreenX, groundY - hero.y - SPEECH_HEIGHT);
    }
    if (this.journey) this.drawJourney(this.journey, dt, groundY - hero.y - HERO.height / 2);
  }

  private drawPets({ hero, dueling }: World, levels: Readonly<Record<ItemId, number>>, camera: number, groundY: number): void {
    if (hero.x > (this.trail.at(-1)?.x ?? -Infinity)) this.trail.push({ x: hero.x, y: hero.y });
    while (this.trail.length > 1 && this.trail[1]!.x < hero.x - 90) this.trail.shift();
    for (const { id, distance, stride, draw } of PETS) {
      if (levels[id] === 0) continue;
      const x = hero.x - distance;
      const y = this.trail.findLast((step) => step.x <= x)?.y ?? 0;
      this.at(x - camera, groundY - y, () => draw(this.ctx, dueling ? 0.8 : (x / stride) * Math.PI * 2, this.time));
    }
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
      if (layer.animate) this.at(x, y, () => layer.animate!(this.ctx, this.time, (px) => x + px > -60 && x + px < this.width + 60));
    });
  }

  /** Un cercle se referme puis se rouvre sur l'héroïne ; le décor change quand tout est couvert. */
  private drawJourney(journey: { to: UniverseId; age: number }, dt: number, y: number): void {
    const { ctx, width, height } = this;
    journey.age += dt;
    const progress = Math.min(1, journey.age / TRAVEL_TIME);
    const x = this.heroScreenX;
    const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    const radius = Math.max(0, Math.abs(progress - 0.5) * 2 - 0.12) * farthest * 1.15;
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.arc(x, y, radius, 0, Math.PI * 2, true);
    ctx.fillStyle = '#1d1740';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#b9a8ff';
    ctx.lineWidth = radius > 0 ? 5 : 0.01;
    ctx.stroke();
    if (progress >= 0.5 && this.universe !== journey.to) {
      this.universe = journey.to;
      this.build();
    }
    if (progress === 1) this.journey = undefined;
  }

  private drawDuel({ kind, x, health }: Colossus, dt: number, camera: number, groundY: number): void {
    const { ctx, time } = this;
    const { companion, offset } = RETINUE[kind];
    this.flinch = Math.max(0, this.flinch - dt);
    const jolt = this.flinch > 0 ? Math.sin(this.flinch * 90) * 2 + 2 : 0;
    this.at(x - camera + jolt, groundY, () => drawColossus(ctx, kind, time, 1 - health / COLOSSI[kind].health, this.decor.snowy));
    this.at(x + offset - camera, groundY, () => PEOPLE[companion](ctx, Math.PI / 2 + Math.sin(time * 3) * 0.3));
  }

  private drawHealth({ kind, health }: Colossus, x: number, y: number): void {
    const { ctx } = this;
    const width = 96;
    const left = Math.min(this.width - width - 8, Math.max(8, x - width / 2));
    const top = Math.max(52, y);
    ctx.font = '18px "Pirata One", serif';
    ctx.textAlign = 'left';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0c1522';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(RETINUE[kind].name, left, top - 4);
    ctx.fillText(RETINUE[kind].name, left, top - 4);
    box(ctx, '#0c1522', left - 1.5, top - 0.5, width + 3, 9);
    box(ctx, '#22334f', left, top + 1, width, 6);
    box(ctx, RED, left, top + 1, (width * health) / COLOSSI[kind].health, 6);
  }

  /** Colosses vaincus, qui basculent puis s'enfoncent dans la neige. */
  private drawRuins(dt: number, camera: number, groundY: number): void {
    const { ctx } = this;
    this.ruins = this.ruins.filter((ruin) => (ruin.age += dt) < FALL_TIME);
    for (const { kind, x, age } of this.ruins) {
      const progress = age / FALL_TIME;
      const half = COLOSSI[kind].width / 2;
      ctx.globalAlpha = Math.min(1, (1 - progress) * 2.5);
      this.at(x + half - camera, groundY + progress ** 3 * 60, () => {
        ctx.rotate(progress ** 2 * 1.35);
        ctx.translate(-half, 0);
        drawColossus(ctx, kind, 0, 1, this.decor.snowy);
      });
      ctx.globalAlpha = 1;
    }
    this.runaways = this.runaways.filter((runaway) => (runaway.age += dt) < 4);
    for (const runaway of this.runaways) {
      runaway.x += 270 * dt;
      this.at(runaway.x - camera, groundY, () => {
        ctx.scale(-1, 1);
        PEOPLE[runaway.kind](ctx, runaway.age * 18);
      });
    }
  }

  /** Une bulle par personne, ou une seule au milieu de la bande. */
  private drawSpeech(enemies: readonly Enemy[], camera: number, groundY: number): void {
    for (const company of new Set(enemies.map((enemy) => enemy.company))) {
      const members = enemies.filter((enemy) => enemy.company === company);
      const x = members.reduce((sum, member) => sum + member.x, 0) / members.length;
      const { kind } = members[0]!;
      const height = SPEECH_HEIGHT + (kind === 'date-on-stilts' ? STILTS : 0);
      this.drawBubble(this.bubbles?.speakers.get(kind), x - camera, groundY - height);
    }
  }

  /** Bulle dont la pointe touche (x, y). */
  private drawBubble(image: HTMLCanvasElement | undefined, x: number, y: number): void {
    if (!image) return;
    const width = (image.width / BUBBLE_DETAIL) * this.bubblePixel;
    const height = (image.height / BUBBLE_DETAIL) * this.bubblePixel;
    this.stamp({ image, width, height }, x - width / 2, y - height);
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
        PEOPLE[tumbler.kind](this.ctx, tumbler.angle * 2);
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
    if (!image) this.platforms.set(key, (image = this.decor.platform(width, height)));
    return image;
  }
}
