import type { Quest } from './voyage';

/**
 * Simulation de la course, sans affichage ni économie.
 * Unités : pixels de jeu et secondes. `y` est la hauteur au-dessus du sol.
 */
export const HERO = { width: 14, height: 40, reach: 16 };
export const PIXELS_PER_METER = 16;

const SPEED = 92;
/** Façons de sprinter : allure par rapport à la course, et durée. */
const DASHES = {
  run: { pace: 2.5, time: 1.6 },
  bike: { pace: 3.1, time: 2.4 },
  scooter: { pace: 3.7, time: 3.2 },
};
export type Dash = keyof typeof DASHES;
export type Ride = Exclude<Dash, 'run'>;
/** Repos avant le sprint suivant. */
const SPRINT_REST = 12;
const GRAVITY = 980;
const HELD_GRAVITY = 600;
const JUMP_SPEED = 300;
const JUMP_BUFFER = 0.12;
const COYOTE_TIME = 0.08;
const MAX_STEP = 1 / 60;

const COIN_RADIUS = 6;
const COIN_VALUE = 1;

/** Importuns croisés à pied, dans l'ordre où ils se présentent : seuls ou en bande. */
const COMPANIES = [['date'], ['adviser'], ['dancer'], ['dentist'], ['physio'], ['walker'], ['seller'], ['banker'], ['conductor'], ['listener'], ['writer'], ['waiter'], ['surfer-long-hair', 'surfer-bun', 'surfer-cap']] as const;
export type PasserbyKind = (typeof COMPANIES)[number][number] | 'date-on-stilts';
/** Hauteur des échasses, et part des fois où le jeune homme les a sorties. */
export const STILTS = 40;
const STILTS_CHANCE = 0.4;
/** Écart entre deux membres d'une bande. */
const COMPANY_GAP = 34;
/** Route laissée libre après une rencontre, avant que la suivante soit possible. */
const COMPANY_SPACING = 340;
const PASSERBY = { width: 14, height: 40, speed: 16, reward: 4 };

/** Colosses, dans l'ordre des mondes et de plus en plus coriaces. `health` se compte en coups d'épée. */
export const COLOSSI = {
  sister: { width: 56, height: 138, health: 14, reward: 50 },
  president: { width: 96, height: 150, health: 15, reward: 55 },
  moose: { width: 120, height: 164, health: 16, reward: 60 },
  gorilla: { width: 116, height: 146, health: 17, reward: 65 },
  wall: { width: 64, height: 124, health: 18, reward: 70 },
  dragon: { width: 176, height: 172, health: 20, reward: 80 },
  speaker: { width: 104, height: 176, health: 21, reward: 85 },
  mouth: { width: 136, height: 142, health: 22, reward: 90 },
  die: { width: 118, height: 144, health: 22, reward: 95 },
  calendar: { width: 114, height: 148, health: 23, reward: 100 },
  wave: { width: 128, height: 158, health: 23, reward: 105 },
  cupid: { width: 112, height: 166, health: 23, reward: 108 },
  book: { width: 132, height: 138, health: 24, reward: 110 },
  cyclops: { width: 84, height: 156, health: 24, reward: 115 },
  oyster: { width: 132, height: 148, health: 25, reward: 120 },
  snake: { width: 116, height: 158, health: 25, reward: 125 },
  navi: { width: 84, height: 170, health: 26, reward: 130 },
  blackbird: { width: 92, height: 160, health: 26, reward: 135 },
  crowd: { width: 122, height: 176, health: 27, reward: 140 },
  tornado: { width: 128, height: 164, health: 28, reward: 145 },
  snowboarder: { width: 112, height: 166, health: 29, reward: 150 },
  stopwatch: { width: 146, height: 162, health: 30, reward: 155 },
  cake: { width: 132, height: 162, health: 32, reward: 170 },
  host: { width: 92, height: 152, health: 34, reward: 185 },
  jail: { width: 104, height: 130, health: 35, reward: 195 },
};
export type ColossusKind = keyof typeof COLOSSI;
const FIRST_COLOSSUS = 2600;
const COLOSSUS_SPACING = 9000;
/** Terrain dégagé autour d'un colosse. */
const ARENA = 420;
/** Distance à laquelle l'héroïne s'arrête pour frapper. */
const DUEL_GAP = 20;
const STRIKE_DELAY = 0.5;
const FASTEST_STRIKE = 0.13;

/** Tas de cacahuètes au milieu du chemin : un petit saut suffit à l'éviter. */
export const PEANUTS = { width: 22, height: 14 };
const FIRST_PEANUTS = 1500;
const PEANUTS_SPACING = 2400;
/** Durée du malaise, pendant lequel elle traîne les pieds sans pouvoir sprinter. */
export const POISON_TIME = 4;
const POISON_PACE = 0.6;

/** Boîte dorée suspendue : hors d'atteinte en courant, percutée en sautant. */
export const MAGIC_BOX = { size: 28, y: 62 };
/** Manquée, elle revient vite. */
const BOX_SPACING = 800;

export interface Coin { x: number; y: number }
/** `company` est commun à ceux qui marchent ensemble. */
export interface Enemy { kind: PasserbyKind; x: number; company: number }
/** `guardian` : le battre fait venir une boîte dorée. */
export interface Colossus { kind: ColossusKind; x: number; health: number; guardian: boolean }
export interface Platform { x: number; y: number; width: number }

export type WorldEvent =
  | { type: 'jump'; x: number; y: number }
  | { type: 'sprint'; x: number; y: number }
  | { type: 'land'; x: number; y: number }
  | { type: 'coin'; value: number; x: number; y: number }
  | { type: 'kill'; kind: PasserbyKind; value: number; x: number; y: number }
  | { type: 'peanuts'; x: number; y: number }
  | { type: 'box' }
  | { type: 'travel'; x: number; y: number }
  | { type: 'duel'; kind: ColossusKind }
  | { type: 'hit'; x: number; y: number }
  | { type: 'fell'; kind: ColossusKind; guardian: boolean; value: number; x: number; y: number };

export class World {
  hero = { x: 0, y: 0, vy: 0, grounded: true };
  coins: Coin[] = [];
  enemies: Enemy[] = [];
  platforms: Platform[] = [];
  colossus: Colossus | undefined;
  /** Abscisse de la boîte dorée, quand il y en a une. */
  magicBox: number | undefined;
  /** Abscisses des tas de cacahuètes. */
  peanuts: number[] = [];
  /** Vrai tant que rien ne la protège des cacahuètes. */
  allergic = true;
  /** Secondes de malaise restantes. */
  poison = 0;
  /** Étape en cours vers le monde suivant : elle appelle le gardien, ou sa boîte dorée. */
  quest: Quest | undefined;
  /** Colosse qui garde le monde traversé, et ceux qui s'y promènent sans rien garder. */
  guardian: ColossusKind = 'sister';
  roamers: ColossusKind[] = [];
  /** Vrai tant qu'un colosse barre la route. */
  dueling = false;

  /** Secondes de sprint restantes, puis de repos. */
  private sprintLeft = 0;
  private dash: Dash = 'run';
  private restLeft = 0;
  private events: WorldEvent[] = [];
  private jumpHeld = false;
  private buffered = 0;
  private coyote = 0;
  private nextPattern = 180;
  private companiesMet = 0;
  private nextCompany = 0;
  private nextColossus = FIRST_COLOSSUS;
  private nextBox = 0;
  private nextPeanuts = FIRST_PEANUTS;
  private strikeDelay = 0;
  private eager = false;

  constructor(private random: () => number = Math.random) {}

  /** Laisse le colosse derrière elle quand elle change de monde. */
  leaveColossus(): void {
    this.colossus = undefined;
    this.dueling = false;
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

  /** S'élance, si elle a repris son souffle et que la route est libre. */
  sprint(dash: Dash = 'run'): void {
    if (this.sprintCharge < 1 || this.dueling || this.poison > 0) return;
    this.dash = dash;
    this.sprintLeft = DASHES[dash].time;
    this.restLeft = SPRINT_REST;
    this.events.push({ type: 'sprint', x: this.hero.x, y: this.hero.y });
  }

  get sprinting(): boolean {
    return this.sprintLeft > 0;
  }

  /** L'engin qui la porte pendant ce sprint. */
  get ride(): Ride | undefined {
    return this.sprinting && this.dash !== 'run' ? this.dash : undefined;
  }

  /** Souffle disponible : 1 quand elle peut s'élancer, se vide pendant le sprint, puis remonte. */
  get sprintCharge(): number {
    return this.sprinting ? this.sprintLeft / DASHES[this.dash].time - 0.001 : 1 - this.restLeft / SPRINT_REST;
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
    this.buffered -= dt;
    this.coyote = hero.grounded ? COYOTE_TIME : this.coyote - dt;
    this.tryJump();
    this.fall(dt);
    this.collectCoins();
    this.bumpBox();
    this.avoidPeanuts(dt);
    if (this.dueling) this.duel(dt);
    else this.meetPassersby(dt);
  }

  private advance(dt: number): void {
    const { hero, colossus } = this;
    if (this.sprinting) this.sprintLeft = Math.max(0, this.sprintLeft - dt);
    else this.restLeft = Math.max(0, this.restLeft - dt);
    hero.x += SPEED * (this.poison > 0 ? POISON_PACE : this.sprinting ? DASHES[this.dash].pace : 1) * dt;
    if (!colossus) return;
    const limit = colossus.x - COLOSSI[colossus.kind].width / 2 - DUEL_GAP;
    if (hero.x < limit) return;
    hero.x = limit;
    if (this.dueling) return;
    this.dueling = true;
    this.sprintLeft = 0;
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
    colossus.health--;
    this.events.push({ type: 'hit', x: hero.x + DUEL_GAP + 8, y: hero.y + 26 });
    if (colossus.health > 0) return;
    const { reward, height } = COLOSSI[colossus.kind];
    this.events.push({ type: 'fell', kind: colossus.kind, guardian: colossus.guardian, value: reward, x: colossus.x, y: height / 2 });
    this.colossus = undefined;
    this.dueling = false;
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

  private avoidPeanuts(dt: number): void {
    const { hero } = this;
    if (!this.allergic) {
      this.peanuts = [];
      this.poison = 0;
      return;
    }
    this.poison = Math.max(0, this.poison - dt);
    const reach = (PEANUTS.width + HERO.width) / 2;
    const eaten = this.peanuts.find((x) => Math.abs(x - hero.x) < reach && hero.y < PEANUTS.height);
    if (eaten === undefined) return;
    this.peanuts = this.peanuts.filter((x) => x !== eaten);
    this.poison = POISON_TIME;
    this.sprintLeft = 0;
    this.events.push({ type: 'peanuts', x: eaten, y: PEANUTS.height });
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
      this.events.push({ type: 'kill', kind: enemy.kind, value: reward, x: enemy.x, y: height / 2 });
      return false;
    });
  }

  private spawnPattern(): void {
    const x = this.nextPattern;
    const guardian = this.quest === 'guardian';
    const passing = x >= this.nextColossus && this.quest !== 'golden-box' && this.roamers.length > 0;
    if ((guardian || passing) && !this.colossus) {
      const kind = guardian ? this.guardian : this.roamers[Math.floor(this.random() * this.roamers.length)]!;
      this.colossus = { kind, x: x + ARENA / 2, health: COLOSSI[kind].health, guardian };
      this.nextPattern = x + ARENA;
      this.nextColossus = x + COLOSSUS_SPACING * (1 + this.random() * 0.3);
      return;
    }
    if (this.quest === 'golden-box' && x >= this.nextBox && this.magicBox === undefined) {
      this.magicBox = x + 70;
      this.nextPattern = x + 160;
      this.nextBox = x + BOX_SPACING;
      this.events.push({ type: 'box' });
      return;
    }
    if (this.allergic && x >= this.nextPeanuts) {
      this.peanuts.push(x + 60);
      this.nextPattern = x + 170;
      this.nextPeanuts = x + PEANUTS_SPACING * (1 + this.random() * 0.6);
      return;
    }
    const pick = PATTERNS[Math.floor(this.random() * PATTERNS.length)]!;
    this.nextPattern = x + pick(this, x) + 70 + this.random() * 60;
  }

  /** Fait venir les importuns suivants si la route est restée libre assez longtemps. Renvoie la place prise derrière le premier. */
  tryPasserby(x: number): number {
    if (x < this.nextCompany) return 0;
    this.nextCompany = x + COMPANY_SPACING * (1 + this.random() * 0.4);
    return this.addPasserby(x);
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
    this.peanuts = this.peanuts.filter((x) => x > limit);
    this.enemies = this.enemies.filter((enemy) => enemy.x > limit);
    this.platforms = this.platforms.filter((platform) => platform.x + platform.width > limit);
  }
}

/** Pose un motif à partir de `x` et renvoie sa longueur. */
type Pattern = (world: World, x: number) => number;

function coinRow(world: World, x: number, y: number, count: number): void {
  for (let i = 0; i < count; i++) world.coins.push({ x: x + i * 17, y });
}

const groundCoins: Pattern = (world, x) => {
  coinRow(world, x, 9, 3);
  return 170 + world.tryPasserby(x + 130);
};

const coinArch: Pattern = (world, x) => {
  for (let i = 0; i < 4; i++) world.coins.push({ x: x + i * 34, y: 24 + 60 * Math.sin((Math.PI * i) / 3) });
  return 110;
};

const scaffold: Pattern = (world, x) => {
  world.platforms.push({ x, y: 44, width: 112 });
  coinRow(world, x + 39, 53, 3);
  return 215 + world.tryPasserby(x + 175);
};

/** L'étage du haut ne s'atteint qu'en sautant depuis celui du bas. */
const highScaffold: Pattern = (world, x) => {
  world.platforms.push({ x, y: 44, width: 64 }, { x: x + 88, y: 112, width: 112 });
  coinRow(world, x + 24, 53, 2);
  coinRow(world, x + 110, 122, 5);
  return 200;
};

const PATTERNS: Pattern[] = [groundCoins, coinArch, scaffold, highScaffold];
