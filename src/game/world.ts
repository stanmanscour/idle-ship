/**
 * Simulation de la course, sans affichage ni économie.
 * Unités : pixels de jeu et secondes. `y` est la hauteur au-dessus du sol.
 */
export const HERO = { width: 14, height: 40, reach: 16 };
export const PIXELS_PER_METER = 16;

const SPEED = 92;
const GRAVITY = 980;
const HELD_GRAVITY = 600;
const JUMP_SPEED = 300;
const JUMP_BUFFER = 0.12;
const COYOTE_TIME = 0.08;
const MAX_STEP = 1 / 60;
export const SWING_TIME = 0.22;

const COIN_RADIUS = 6;
const COIN_VALUE = 1;

/** Importuns croisés à pied, dans l'ordre où ils se présentent. */
const PASSERSBY = ['date', 'adviser', 'dancer', 'physio'] as const;
export type PasserbyKind = (typeof PASSERSBY)[number];
export type EnemyKind = PasserbyKind | 'gargoyle';

const PASSERBY = { width: 14, height: 40, speed: 16, reward: 4 };
export const ENEMIES: Record<EnemyKind, { width: number; height: number; speed: number; reward: number }> = {
  date: PASSERBY,
  adviser: PASSERBY,
  dancer: PASSERBY,
  physio: PASSERBY,
  gargoyle: { width: 28, height: 22, speed: 26, reward: 8 },
};

export interface Coin { x: number; y: number }
export interface Enemy { kind: EnemyKind; x: number; y: number }
export interface Platform { x: number; y: number; width: number }

export type WorldEvent =
  | { type: 'jump'; x: number; y: number }
  | { type: 'land'; x: number; y: number }
  | { type: 'coin'; value: number; x: number; y: number }
  | { type: 'kill'; kind: EnemyKind; value: number; x: number; y: number };

export class World {
  hero = { x: 0, y: 0, vy: 0, grounded: true, swing: 0 };
  coins: Coin[] = [];
  enemies: Enemy[] = [];
  platforms: Platform[] = [];

  private events: WorldEvent[] = [];
  private jumpHeld = false;
  private buffered = 0;
  private coyote = 0;
  private nextPattern = 180;
  private passersbyMet = 0;

  constructor(private random: () => number = Math.random) {}

  pressJump(): void {
    this.jumpHeld = true;
    this.buffered = JUMP_BUFFER;
  }

  releaseJump(): void {
    this.jumpHeld = false;
  }

  /** Avance la partie et renvoie ce qui s'est passé. `viewWidth` est la distance visible devant l'héroïne. */
  update(dt: number, viewWidth: number): WorldEvent[] {
    while (this.nextPattern < this.hero.x + viewWidth + 40) this.spawnPattern();
    for (let left = dt; left > 0; left -= MAX_STEP) this.step(Math.min(left, MAX_STEP));
    this.forgetPassed();
    const events = this.events;
    this.events = [];
    return events;
  }

  private step(dt: number): void {
    const { hero } = this;
    hero.x += SPEED * dt;
    hero.swing = Math.max(0, hero.swing - dt);
    this.buffered -= dt;
    this.coyote = hero.grounded ? COYOTE_TIME : this.coyote - dt;
    this.tryJump();
    this.fall(dt);
    this.collectCoins();
    this.fight(dt);
  }

  private tryJump(): void {
    if (this.buffered <= 0 || this.coyote <= 0) return;
    const { hero } = this;
    hero.vy = JUMP_SPEED;
    hero.grounded = false;
    this.buffered = 0;
    this.coyote = 0;
    this.events.push({ type: 'jump', x: hero.x, y: hero.y });
  }

  private fall(dt: number): void {
    const { hero } = this;
    const before = hero.y;
    const wasGrounded = hero.grounded;
    hero.vy -= (this.jumpHeld && hero.vy > 0 ? HELD_GRAVITY : GRAVITY) * dt;
    hero.y += hero.vy * dt;
    hero.grounded = false;
    if (hero.vy > 0) return;

    const support = this.supportBetween(hero.y, before);
    if (support === undefined) return;
    hero.y = support;
    hero.vy = 0;
    hero.grounded = true;
    if (!wasGrounded) this.events.push({ type: 'land', x: hero.x, y: hero.y });
  }

  /** Plus haute surface traversée en descendant. Les plateformes se franchissent par en dessous. */
  private supportBetween(bottom: number, top: number): number | undefined {
    const half = HERO.width / 2;
    const surfaces = this.platforms
      .filter((p) => this.hero.x + half > p.x && this.hero.x - half < p.x + p.width)
      .map((p) => p.y)
      .concat(0)
      .filter((y) => y >= bottom && y <= top);
    return surfaces.length > 0 ? Math.max(...surfaces) : undefined;
  }

  private collectCoins(): void {
    const { hero } = this;
    this.coins = this.coins.filter((coin) => {
      const taken =
        Math.abs(coin.x - hero.x) < HERO.width / 2 + COIN_RADIUS &&
        coin.y > hero.y - COIN_RADIUS &&
        coin.y < hero.y + HERO.height + COIN_RADIUS;
      if (taken) this.events.push({ type: 'coin', value: COIN_VALUE, x: coin.x, y: coin.y });
      return !taken;
    });
  }

  private fight(dt: number): void {
    const { hero } = this;
    this.enemies = this.enemies.filter((enemy) => {
      const { width, height, speed, reward } = ENEMIES[enemy.kind];
      enemy.x -= speed * dt;
      const front = enemy.x - width / 2 - hero.x;
      const back = hero.x - (enemy.x + width / 2);
      const hit =
        front < HERO.width / 2 + HERO.reach &&
        back < HERO.width / 2 &&
        enemy.y < hero.y + HERO.height &&
        enemy.y + height > hero.y;
      if (!hit) return true;
      hero.swing = SWING_TIME;
      this.events.push({ type: 'kill', kind: enemy.kind, value: reward, x: enemy.x, y: enemy.y + height / 2 });
      return false;
    });
  }

  private spawnPattern(): void {
    const x = this.nextPattern;
    const pick = PATTERNS[Math.floor(this.random() * PATTERNS.length)]!;
    this.nextPattern = x + pick(this, x) + 70 + this.random() * 60;
  }

  /** Fait venir l'importun suivant, pour croiser chacun à son tour. */
  addPasserby(x: number): void {
    this.enemies.push({ kind: PASSERSBY[this.passersbyMet++ % PASSERSBY.length]!, x, y: 0 });
  }

  private forgetPassed(): void {
    const limit = this.hero.x - 400;
    this.coins = this.coins.filter((coin) => coin.x > limit);
    this.enemies = this.enemies.filter((enemy) => enemy.x > limit);
    this.platforms = this.platforms.filter((platform) => platform.x + platform.width > limit);
  }
}

/** Pose un motif à partir de `x` et renvoie sa longueur. */
type Pattern = (world: World, x: number) => number;

function coinRow(world: World, x: number, y: number, count: number): void {
  for (let i = 0; i < count; i++) world.coins.push({ x: x + i * 17, y });
}

/** Écart qui laisse lire deux bulles côte à côte. */
const BUBBLE_GAP = 115;

const passersby: Pattern = (world, x) => {
  world.addPasserby(x + 40);
  world.addPasserby(x + 40 + BUBBLE_GAP);
  return 80 + BUBBLE_GAP;
};

const groundCoins: Pattern = (world, x) => {
  coinRow(world, x, 9, 5);
  world.addPasserby(x + 130);
  return 170;
};

const coinArch: Pattern = (world, x) => {
  for (let i = 0; i < 7; i++) world.coins.push({ x: x + i * 17, y: 24 + 60 * Math.sin((Math.PI * i) / 6) });
  return 110;
};

const gargoyleFlight: Pattern = (world, x) => {
  world.enemies.push({ kind: 'gargoyle', x: x + 20, y: 46 }, { kind: 'gargoyle', x: x + 85, y: 56 });
  return 100;
};

const scaffold: Pattern = (world, x) => {
  world.platforms.push({ x, y: 44, width: 112 });
  coinRow(world, x + 14, 53, 6);
  world.addPasserby(x + 175);
  return 215;
};

/** L'étage du haut ne s'atteint qu'en sautant depuis celui du bas. */
const highScaffold: Pattern = (world, x) => {
  world.platforms.push({ x, y: 44, width: 64 }, { x: x + 88, y: 112, width: 112 });
  coinRow(world, x + 14, 53, 3);
  for (const y of [122, 139]) coinRow(world, x + 102, y, 6);
  return 200;
};

const PATTERNS: Pattern[] = [passersby, groundCoins, coinArch, gargoyleFlight, scaffold, highScaffold];
