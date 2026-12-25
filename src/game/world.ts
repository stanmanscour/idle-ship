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

/** Importuns croisés à pied, dans l'ordre où ils se présentent : seuls ou en bande. */
const COMPANIES = [['date'], ['adviser'], ['dancer'], ['physio'], ['seller'], ['conductor'], ['waiter'], ['surfer-long-hair', 'surfer-bun', 'surfer-cap']] as const;
export type PasserbyKind = (typeof COMPANIES)[number][number] | 'date-on-stilts';
/** Hauteur des échasses, et part des fois où le jeune homme les a sorties. */
export const STILTS = 40;
const STILTS_CHANCE = 0.4;
/** Écart entre deux membres d'une bande. */
const COMPANY_GAP = 34;
const PASSERBY = { width: 14, height: 40, speed: 16, reward: 4 };

/** Colosses, du plus friable au plus coriace. `health` se compte en coups d'épée. */
export const COLOSSI = {
  wall: { width: 64, height: 124, health: 16, reward: 60 },
  cyclops: { width: 84, height: 156, health: 22, reward: 90 },
  dragon: { width: 176, height: 172, health: 30, reward: 140 },
};
export type ColossusKind = keyof typeof COLOSSI;
const COLOSSUS_ORDER: ColossusKind[] = ['wall', 'cyclops', 'dragon'];
const FIRST_COLOSSUS = 2600;
const COLOSSUS_SPACING = 5500;
/** Terrain dégagé autour d'un colosse. */
const ARENA = 420;
/** Distance à laquelle l'héroïne s'arrête pour frapper. */
const DUEL_GAP = 20;
const STRIKE_DELAY = 0.5;
const FASTEST_STRIKE = 0.13;

/** Boîte magique suspendue : hors d'atteinte en courant, percutée en sautant. */
export const MAGIC_BOX = { size: 28, y: 62 };
const FIRST_BOX = 1300;
const BOX_SPACING = 3500;

export interface Coin { x: number; y: number }
/** `company` est commun à ceux qui marchent ensemble. */
export interface Enemy { kind: PasserbyKind; x: number; company: number }
export interface Colossus { kind: ColossusKind; x: number; health: number }
export interface Platform { x: number; y: number; width: number }

export type WorldEvent =
  | { type: 'jump'; x: number; y: number }
  | { type: 'land'; x: number; y: number }
  | { type: 'coin'; value: number; x: number; y: number }
  | { type: 'kill'; kind: PasserbyKind; value: number; x: number; y: number }
  | { type: 'box' }
  | { type: 'travel'; x: number; y: number }
  | { type: 'duel'; kind: ColossusKind }
  | { type: 'hit'; x: number; y: number }
  | { type: 'fell'; kind: ColossusKind; value: number; x: number; y: number };

export class World {
  hero = { x: 0, y: 0, vy: 0, grounded: true, swing: 0 };
  coins: Coin[] = [];
  enemies: Enemy[] = [];
  platforms: Platform[] = [];
  colossus: Colossus | undefined;
  /** Abscisse du centre de la boîte magique, s'il y en a une. */
  magicBox: number | undefined;
  /** Vrai tant qu'un colosse barre la route. */
  dueling = false;

  private events: WorldEvent[] = [];
  private jumpHeld = false;
  private buffered = 0;
  private coyote = 0;
  private nextPattern = 180;
  private companiesMet = 0;
  private nextColossus = FIRST_COLOSSUS;
  /** Où l'héroïne se trouvait quand elle s'est remise à attendre un colosse. */
  private lastFell = 0;
  private nextBox = FIRST_BOX;
  private colossiMet: number;
  private strikeDelay = 0;
  private eager = false;

  constructor(private random: () => number = Math.random) {
    this.colossiMet = Math.floor(random() * COLOSSUS_ORDER.length);
  }

  /** Prochain colosse sur la route : distance en pixels, et approche de 0 à 1 depuis le précédent. */
  get nextFoe(): { kind: ColossusKind; distance: number; approach: number } {
    const kind = this.colossus?.kind ?? COLOSSUS_ORDER[this.colossiMet % COLOSSUS_ORDER.length]!;
    const x = (this.colossus?.x ?? this.nextColossus + ARENA / 2) - COLOSSI[kind].width / 2 - DUEL_GAP;
    const distance = Math.max(0, x - this.hero.x);
    return { kind, distance, approach: Math.min(1, (this.hero.x - this.lastFell) / (x - this.lastFell)) };
  }

  /** Saute ; face à un colosse, frappe aussi sans attendre. */
  pressJump(): void {
    this.eager = this.dueling;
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
    this.advance(dt);
    hero.swing = Math.max(0, hero.swing - dt);
    this.buffered -= dt;
    this.coyote = hero.grounded ? COYOTE_TIME : this.coyote - dt;
    this.tryJump();
    this.fall(dt);
    this.collectCoins();
    this.bumpBox();
    if (this.dueling) this.duel(dt);
    else this.meetPassersby(dt);
  }

  private advance(dt: number): void {
    const { hero, colossus } = this;
    hero.x += SPEED * dt;
    if (!colossus) return;
    const limit = colossus.x - COLOSSI[colossus.kind].width / 2 - DUEL_GAP;
    if (hero.x < limit) return;
    hero.x = limit;
    if (this.dueling) return;
    this.dueling = true;
    this.strikeDelay = STRIKE_DELAY;
    this.events.push({ type: 'duel', kind: colossus.kind });
  }

  private duel(dt: number): void {
    const { hero, colossus } = this;
    if (!colossus) return;
    this.strikeDelay -= dt;
    const ready = this.strikeDelay <= (this.eager ? STRIKE_DELAY - FASTEST_STRIKE : 0);
    if (!ready) return;
    this.eager = false;
    this.strikeDelay = STRIKE_DELAY;
    hero.swing = SWING_TIME;
    colossus.health--;
    this.events.push({ type: 'hit', x: hero.x + DUEL_GAP + 8, y: hero.y + 26 });
    if (colossus.health > 0) return;
    const { reward, height } = COLOSSI[colossus.kind];
    this.events.push({ type: 'fell', kind: colossus.kind, value: reward, x: colossus.x, y: height / 2 });
    this.colossus = undefined;
    this.dueling = false;
    this.lastFell = hero.x;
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

  private bumpBox(): void {
    const { hero, magicBox } = this;
    if (magicBox === undefined) return;
    const { size, y } = MAGIC_BOX;
    const touched = Math.abs(magicBox - hero.x) < (size + HERO.width) / 2 && hero.y < y + size && hero.y + HERO.height > y;
    if (!touched) return;
    hero.vy = hero.y < y ? -60 : JUMP_SPEED * 0.6;
    this.magicBox = undefined;
    this.events.push({ type: 'travel', x: magicBox, y: y + size / 2 });
  }

  private meetPassersby(dt: number): void {
    const { hero } = this;
    const { width, speed, reward } = PASSERBY;
    this.enemies = this.enemies.filter((enemy) => {
      const height = PASSERBY.height + (enemy.kind === 'date-on-stilts' ? STILTS : 0);
      enemy.x -= speed * dt;
      const front = enemy.x - width / 2 - hero.x;
      const back = hero.x - (enemy.x + width / 2);
      const hit = front < HERO.width / 2 + HERO.reach && back < HERO.width / 2 && hero.y < height;
      if (!hit) return true;
      hero.swing = SWING_TIME;
      this.events.push({ type: 'kill', kind: enemy.kind, value: reward, x: enemy.x, y: height / 2 });
      return false;
    });
  }

  private spawnPattern(): void {
    const x = this.nextPattern;
    if (x >= this.nextColossus && !this.colossus) {
      const kind = COLOSSUS_ORDER[this.colossiMet++ % COLOSSUS_ORDER.length]!;
      this.colossus = { kind, x: x + ARENA / 2, health: COLOSSI[kind].health };
      this.nextPattern = x + ARENA;
      this.nextColossus = x + COLOSSUS_SPACING * (1 + this.random() * 0.3);
      return;
    }
    if (x >= this.nextBox && this.magicBox === undefined) {
      this.magicBox = x + 70;
      this.nextPattern = x + 160;
      this.nextBox = x + BOX_SPACING * (1 + this.random() * 0.3);
      this.events.push({ type: 'box' });
      return;
    }
    const pick = PATTERNS[Math.floor(this.random() * PATTERNS.length)]!;
    this.nextPattern = x + pick(this, x) + 70 + this.random() * 60;
  }

  /** Fait venir les importuns suivants, chacun à son tour. Renvoie la place prise derrière le premier. */
  addPasserby(x: number): number {
    const company = this.companiesMet++;
    const kinds = COMPANIES[company % COMPANIES.length]!;
    const onStilts = kinds[0] === 'date' && this.random() < STILTS_CHANCE;
    kinds.forEach((kind, i) => this.enemies.push({ kind: onStilts ? 'date-on-stilts' : kind, x: x + i * COMPANY_GAP, company }));
    return (kinds.length - 1) * COMPANY_GAP;
  }

  private forgetPassed(): void {
    const limit = this.hero.x - 400;
    if (this.magicBox !== undefined && this.magicBox < limit) this.magicBox = undefined;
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
  const first = world.addPasserby(x + 40);
  const second = world.addPasserby(x + 40 + first + BUBBLE_GAP);
  return 80 + first + BUBBLE_GAP + second;
};

const groundCoins: Pattern = (world, x) => {
  coinRow(world, x, 9, 5);
  return 170 + world.addPasserby(x + 130);
};

const coinArch: Pattern = (world, x) => {
  for (let i = 0; i < 7; i++) world.coins.push({ x: x + i * 17, y: 24 + 60 * Math.sin((Math.PI * i) / 6) });
  return 110;
};

const scaffold: Pattern = (world, x) => {
  world.platforms.push({ x, y: 44, width: 112 });
  coinRow(world, x + 14, 53, 6);
  return 215 + world.addPasserby(x + 175);
};

/** L'étage du haut ne s'atteint qu'en sautant depuis celui du bas. */
const highScaffold: Pattern = (world, x) => {
  world.platforms.push({ x, y: 44, width: 64 }, { x: x + 88, y: 112, width: 112 });
  coinRow(world, x + 14, 53, 3);
  for (const y of [122, 139]) coinRow(world, x + 102, y, 6);
  return 200;
};

const PATTERNS: Pattern[] = [passersby, groundCoins, coinArch, scaffold, highScaffold];
