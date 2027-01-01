import { COLOSSI, HERO, MAGIC_BOX, POISON_TIME, STILTS, type Colossus, type ColossusKind, type Enemy, type Ride, type World, type WorldEvent } from '../game/world';
import type { ItemId } from '../game/items';
import { formatAmount, wrap } from '../format';
import type { UniverseId } from '../game/universes';
import { Lens, type Plane } from './cinema/lens';
import { LOOKS } from './cinema/looks';
import { Governor, QUALITIES, rememberQuality, SHARPNESS, startingQuality, type Quality } from './cinema/quality';
import { DECORS } from './decor';
import { drawSmoke } from './decor/village';
import { GROUND_DEPTH, GROUND_RISE, type Decor, type Layer, type View } from './decor/layer';
import { drawMagicBox } from './magic-box';
import { bubble, createBubbles, drawBubble, type Bubble } from './bubbles';
import { drawCoin, drawHero, GESTURES, PERCH, RIDE_RISE, type Gesture, type HeroLook, type Shoes } from './characters';
import { COLOSSUS_NAMES, drawColossus } from './colossi';
import { Effects } from './effects';
import { drawWhitened, Farewells } from './farewell';
import { Cuts, Fencer } from './fencing';
import { CALM, clamp, Spring } from './motion';
import { drawCat, drawMonkey, drawPerchedCat } from './pets';
import { PEOPLE, type PersonKind } from './passersby';
import { drawPress, PRESS_EXIT } from './press';
import { drawPeanuts, POISON } from './peanuts';
import { box, disc, fade, GOLD, GOLD_LIGHT, halo, RED, RED_LIGHT, SNOW, stroke, vertical, type Context, type Painting, type Point } from './paint';
import { drawGrass, Flocks } from './wildlife';

/** Hauteur du monde visible, en unités de jeu, et largeur en dessous de laquelle on recule encore. */
const VIEW_HEIGHT = 360;
const MIN_VIEW_WIDTH = 280;
/** Marge gardée au-dessus de l'héroïne. */
const HEADROOM = 24;
/** Haut de l'écran pris par l'interface sur un téléphone debout, en pixels CSS. */
const HUD_HEIGHT = 142;
/** Au-delà, la carte graphique n'est pas fiable : on s'en passe jusqu'à la prochaine visite. */
const MOST_LOSSES = 3;
const STRIDE_LENGTH = 58;
/** Durée d'un voyage : l'écran se referme sur l'héroïne, le décor change, l'écran se rouvre. */
const TRAVEL_TIME = 1.3;

/** Hauteur des bulles au-dessus des pieds de celui qui parle. */
const SPEECH_HEIGHT = 51;
const FALL_TIME = 1.3;
/** Secondes d'affichage des répliques de l'héroïne. */
const DISMISSAL_TIME = 2;
const TRIUMPH_TIME = 3.2;
/** Une annonce reste le temps de la lire, et coupe la parole à une réplique déjà lue. */
const NEWS_TIME = 2.2;
const NEWS_TIME_PER_LETTER = 0.05;
const RETORT_READ = 1.4;
/** Elle attend d'avoir porté son coup de grâce pour fanfaronner. */
const FINISH_TIME = 0.6;
/** Une bande éconduite d'un trait ne mérite qu'une réplique. */
const RETORT_COOLDOWN = 0.7;
/** Le geste vient une fois la réplique lancée. */
const GESTURE_START = 0.6;
const GESTURE_TIME = 0.9;
/** Pauses à l'impact, puis ralenti quand un colosse tombe. En secondes réelles. */
const KILL_FREEZE = 0.055;
const HIT_FREEZE = 0.03;
const SLOW_TIME = 0.6;
const SLOW_PACE = 0.35;
/** Part de sa chute à laquelle un colosse touche terre. */
const THUD = 0.8;
const STAGGER_TIME = 1.4;
/** Distances d'un importun entre lesquelles l'héroïne arme son coup. */
const WIND_UP = 46;
const CONTACT = 30;
/** Retard et opacité des silhouettes laissées par un coup très vif. */
const GHOSTS = [[0.09, 0.16], [0.045, 0.3]] as const;
const GHOST_SIZE = 180;
/** En sprint : silhouettes laissées derrière elle (recul, opacité), inclinaison du corps et traits de vitesse. */
const SPRINT_GHOSTS = [[36, 0.12], [24, 0.2], [12, 0.32]] as const;
const SPRINT_LEAN = 0.13;
const WHEELIE = 0.22;
const RUSH_LINES = 14;
/** Recul des silhouettes, en unités par seconde de retard. */
const GHOST_SPREAD = 150;
/** Distance à laquelle les pièces se penchent vers l'héroïne. */
const MAGNET = 46;

/** Animaux achetés, et distance à laquelle ils suivent l'héroïne. */
const CAT_DISTANCE = 38;
/** Le bond du chat jusqu'à son épaule : durée et hauteur de l'arc. */
const LEAP_TIME = 0.34;
const LEAP_HEIGHT = 16;
const PETS = [
  { id: 'chat', distance: CAT_DISTANCE, stride: 26, draw: drawCat },
  { id: 'singe', distance: 62, stride: 34, draw: drawMonkey },
] as const;
/** Taille d'un pixel 8 bits, en unités de jeu, et minimum en pixels CSS pour rester lisible sur téléphone. */
const BUBBLE_PIXEL = 0.75;
const MIN_BUBBLE_PIXEL = 1.25;

/** Celui qui parle : un accompagnateur, ou sinon le colosse lui-même. `offset` et `perch` le placent par rapport aux pieds du colosse. */
const RETINUE: Record<ColossusKind, { companion?: PersonKind; offset: number; perch?: number }> = {
  sister: { offset: 84, perch: 50 },
  president: { offset: 74, perch: 50 },
  moose: { offset: 66, perch: 64 },
  gorilla: { offset: 62, perch: 44 },
  wall: { companion: 'date', offset: 62 },
  speaker: { offset: 84, perch: 62 },
  mouth: { offset: 92, perch: 40 },
  die: { offset: 88, perch: 48 },
  calendar: { offset: 88, perch: 50 },
  wave: { offset: 88, perch: 54 },
  cupid: { offset: 36, perch: 44 },
  book: { offset: 0 },
  cyclops: { companion: 'rapper', offset: 58 },
  dragon: { companion: 'date', offset: 20 },
  oyster: { offset: 92, perch: 46 },
  snake: { offset: 72, perch: 66 },
  navi: { offset: 66, perch: 78 },
  blackbird: { offset: 60, perch: 66 },
  crowd: { offset: 78, perch: 78 },
  tornado: { offset: 92, perch: 58 },
  snowboarder: { offset: 76, perch: 66 },
  stopwatch: { offset: 96, perch: 54 },
  cake: { offset: 86, perch: 58 },
  host: { offset: 34, perch: 52 },
  jail: { offset: 58, perch: 18 },
};
/** Il attend qu'elle soit devant lui pour parler, et la presse surgit à cet instant. */
const PATIENT: ColossusKind = 'host';
const CHIN = { x: -6, y: 112 };

interface Ruin { kind: ColossusKind; x: number; age: number }
/** Accompagnateur qui détale une fois son colosse à terre. */
interface Runaway { kind: PersonKind; x: number; age: number }
interface Retort { bubble: Bubble; left: number; age: number; gesture: Gesture; news: boolean }

/** Le compteur d'écus, posé par-dessus le jeu : où il se trouve, en pixels CSS, et quoi faire quand une pièce l'atteint. */
export interface Purse {
  locate(): { x: number; y: number };
  receive(): void;
}

export class Scene {
  width = 0;
  height = 0;
  private scale = 0;
  /** Dessin d'origine, montré tel quel quand aucun effet n'est possible. */
  private canvas: Context;
  private lens: Lens | undefined;
  private governor: Governor | undefined;
  private rendering: Quality;
  private losses = 0;
  /** Plan en cours de peinture. */
  private ctx: Context;
  private sky!: Painting;
  private decor!: Decor;
  private journey: { to: UniverseId; age: number } | undefined;
  private platforms = new Map<string, Painting>();
  private effects = new Effects();
  private fencer = new Fencer();
  private cuts = new Cuts();
  private airborne = false;
  /** Son engin à l'image précédente. */
  private rode?: Ride;
  /** Le chat sur son épaule : 0 quand il trotte derrière, 1 quand il est assis, et sur quel engin. */
  private leap = 0;
  private perch: Point = PERCH.bike;
  private farewells = new Farewells();
  private flocks = new Flocks();
  private ruins: Ruin[] = [];
  /** La presse venue pour un colosse : où, depuis quand, et depuis quand elle s'en va. */
  private press: { x: number; age: number; gone: number } | undefined;
  private runaways: Runaway[] = [];
  private bubbles = createBubbles();
  private retort: Retort | undefined;
  /** Annonces qu'elle n'a pas encore faites. */
  private news: string[] = [];
  /** Instant où chaque bande, ou l'accompagnateur du colosse, a pris la parole. */
  private spokenAt = new Map<number | Colossus, number>();
  private bubblePixel = BUBBLE_PIXEL;
  /** Secondes d'éclat restantes après un coup porté au colosse. */
  private flinch = 0;
  private freeze = 0;
  private slow = 0;
  /** Secondes de vacillement restantes, une seule fois par colosse. */
  private stagger = 0;
  private staggered: Colossus | undefined;
  private stretch = new Spring(1, 520, 24);
  private rise = new Spring(0, 150, 13);
  private drag = new Spring(1, 60, 6);
  private stencil = document.createElement('canvas');
  /** Chemin récent de l'héroïne, que les animaux reprennent à leur tour. */
  private trail: { x: number; y: number }[] = [];
  private time = 0;
  /** Cadrage de la dernière image. */
  private camera = 0;
  private groundY = 0;

  constructor(private element: HTMLCanvasElement, private universe: UniverseId, private purse: Purse) {
    this.canvas = this.ctx = element.getContext('2d', { alpha: false })!;
    const { quality, forced } = startingQuality();
    this.rendering = quality;
    if (!forced) this.governor = new Governor();
    this.mount();
  }

  get quality(): Quality {
    return this.rendering;
  }

  /** Choix du joueur : on ne le contredit plus. */
  choose(quality: Quality): void {
    this.governor = undefined;
    this.render(quality);
  }

  /** Allège le rendu si les images arrivent trop lentement. `dt` en secondes réelles. */
  keepFluid(dt: number): void {
    // Un téléphone reprend parfois la carte graphique à une page en veille : on réinstalle la pellicule
    if (this.lens?.lost) {
      if (++this.losses > MOST_LOSSES) this.rendering = 'peint';
      return this.mount();
    }
    const better = this.governor?.watch(dt, this.rendering);
    if (better) this.render(better);
  }

  private render(quality: Quality): void {
    this.rendering = quality;
    rememberQuality(quality);
    this.mount();
  }

  /** Installe la pellicule voulue, ou la première que l'appareil accepte. */
  private mount(): void {
    this.lens?.dispose();
    this.lens = undefined;
    while (this.rendering !== 'peint' && !this.lens) {
      try {
        this.lens = new Lens(this.rendering);
      } catch (error) {
        console.warn(error);
        this.rendering = QUALITIES[QUALITIES.indexOf(this.rendering) + 1]!;
      }
    }
    if (this.lens) this.element.after(this.lens.canvas);
    this.element.style.visibility = this.lens ? 'hidden' : '';
    this.element.width = 0;
    this.scale = 0;
    this.resize();
  }

  /** Les tracés suivants vont sur ce plan. Sans pellicule, tout va sur la même image. */
  private on(plane: Plane): Context {
    this.ctx = this.lens?.planes[plane] ?? this.canvas;
    return this.ctx;
  }

  resize(): void {
    const ratio = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.element.parentElement!;
    if (clientWidth === 0 || clientHeight === 0) return;
    const wanted = Math.min((clientHeight * ratio) / VIEW_HEIGHT, (clientWidth * ratio) / MIN_VIEW_WIDTH);
    const scale = Math.min(SHARPNESS[this.rendering], wanted);
    const pixels = scale / wanted;
    const canvasWidth = Math.ceil(clientWidth * ratio * pixels);
    const canvasHeight = Math.ceil(clientHeight * ratio * pixels);
    if (canvasWidth === this.element.width && canvasHeight === this.element.height && scale === this.scale) return;

    this.element.width = canvasWidth;
    this.element.height = canvasHeight;
    this.canvas.imageSmoothingQuality = 'high';
    this.lens?.resize(canvasWidth, canvasHeight);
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
    this.lens?.enter(LOOKS[this.universe]);
    document.body.classList.toggle('bright', this.decor.bright === true);
  }

  get traveling(): boolean {
    return this.journey !== undefined;
  }

  /** Emmène l'héroïne dans un autre décor. Sans effet si elle y est déjà. */
  travel(to: UniverseId): void {
    this.news = [];
    if (to !== this.universe) this.journey = { to, age: 0 };
  }

  private get horizon(): number {
    return this.height - GROUND_DEPTH;
  }

  private get heroScreenX(): number {
    return Math.min(150, this.width * 0.24);
  }

  private get narrow(): boolean {
    return this.element.clientWidth < 600;
  }

  /** Sur un écran étroit, le compteur et le nom du monde occupent le haut de l'écran : les barres de vie passent dessous. */
  private get clearTop(): number {
    return this.narrow ? (HUD_HEIGHT * this.width) / this.element.clientWidth : 0;
  }

  /** Distance visible devant l'héroïne. */
  get viewAhead(): number {
    return this.width - this.heroScreenX;
  }

  /** Convertit le temps réel en temps du jeu, suspendu à l'impact et ralenti à la chute d'un colosse. */
  pace(dt: number): number {
    if (this.freeze > 0) {
      this.freeze -= dt;
      return 0;
    }
    if (this.slow <= 0) return dt;
    this.slow -= dt;
    return dt * SLOW_PACE;
  }

  private pause(duration: number): void {
    if (!CALM) this.freeze = duration;
  }

  react(event: WorldEvent): void {
    switch (event.type) {
      case 'coin':
        this.effects.burst(event.x, event.y, 4, [GOLD, GOLD_LIGHT], 50);
        this.sendCoins(event.x, event.y, 1);
        break;
      case 'kill':
        // La bulle vole en confettis
        this.effects.burst(event.x, event.y + 42, 26, ['#ffffff', '#f4f8ff', '#0c1522', '#ffffff'], 130);
        this.farewells.add(event.kind, event.x);
        this.fencer.strike(this.airborne);
        this.cuts.add(event.x, event.y + 6, 30);
        this.pause(KILL_FREEZE);
        this.effects.shake(1.5);
        this.say(this.bubbles.dismissals, DISMISSAL_TIME);
        this.effects.label(event.x, event.y + 14, `+${formatAmount(event.value)}`);
        this.sendCoins(event.x, event.y, 3);
        break;
      case 'hit':
        this.flinch = 0.14;
        this.fencer.chain();
        this.cuts.add(event.x + 8, event.y + Math.random() * 26, 26);
        this.pause(HIT_FREEZE);
        this.effects.shake(1.2);
        this.effects.burst(event.x, event.y, 7, ['#ffffff', RED_LIGHT, SNOW], 90);
        break;
      case 'fell': {
        const { companion, offset } = RETINUE[event.kind];
        for (const dy of [-40, 0, 40]) this.effects.burst(event.x, event.y + dy, 26, [...this.decor.dust, '#5b739f', RED], 210);
        this.fencer.finish();
        for (const i of [0, 1, 2]) this.cuts.add(event.x, event.y - 20 + i * 20, 80, i * 0.05);
        this.effects.label(event.x, event.y + 40, `+${formatAmount(event.value)}`);
        this.effects.shake(5);
        this.slow = SLOW_TIME;
        this.sendCoins(event.x, event.y, 12);
        this.say(this.bubbles.triumphs, TRIUMPH_TIME, CALM ? 0 : FINISH_TIME);
        this.ruins.push({ kind: event.kind, x: event.x, age: 0 });
        this.spokenAt.clear();
        if (companion) this.runaways.push({ kind: companion, x: event.x + offset, age: 0 });
        break;
      }
      case 'travel':
        this.effects.burst(event.x, event.y, 30, ['#ffffff', '#b9a8ff', '#6d5bd0'], 190);
        break;
      case 'land':
        this.stretch.jolt(0.76);
        this.effects.puff(event.x, event.y, 12, this.decor.dust, 90);
        break;
      case 'sprint':
        this.stretch.jolt(0.7);
        this.effects.puff(event.x, event.y, 18, this.decor.dust, 150);
        this.effects.shake(1.5);
        break;
      case 'jump':
        this.stretch.jolt(0.72);
        this.effects.puff(event.x, event.y, 6, this.decor.dust, 50);
        break;
    }
  }

  /** Cacahuètes avalées : `lost` écus s'envolent. */
  sicken(x: number, y: number, lost: number): void {
    this.effects.burst(x, y, 22, [POISON, '#c08457', '#e0ad80'], 120);
    this.effects.shake(3);
    this.stretch.jolt(0.74);
    if (lost >= 1) this.effects.label(x + 6, HERO.height + 34, `−${formatAmount(lost)}`, RED_LIGHT, 1.6);
    this.retort = undefined;
    this.say(this.bubbles.allergy, DISMISSAL_TIME);
  }

  /** Fait filer des pièces vers le compteur, depuis un point du monde. */
  private sendCoins(x: number, y: number, count: number): void {
    this.effects.sendCoins(x - this.camera, this.groundY - y, count);
  }

  /** Confie une annonce à l'héroïne, qui la dira dès qu'elle aura fini sa phrase. */
  announce(text: string): void {
    this.news.push(text);
  }

  private breakNews(): void {
    const { retort, news } = this;
    if (!news.length || this.journey) return;
    if (retort && retort.left > 0 && (retort.news || retort.age < RETORT_READ)) return;
    const text = news.shift()!;
    this.speak(bubble(wrap(text)), NEWS_TIME + text.length * NEWS_TIME_PER_LETTER, 0, true);
  }

  private speak(bubble: Bubble, duration: number, delay = 0, news = false): void {
    this.retort = { bubble, news, left: duration + delay, age: -delay, gesture: GESTURES[Math.floor(Math.random() * GESTURES.length)]! };
  }

  /** Fait parler l'héroïne, sans jamais redire la phrase encore affichée ou tout juste dite. */
  private say(lines: Bubble[] | undefined, duration: number, delay = 0): void {
    if (this.retort && (this.retort.age < RETORT_COOLDOWN || (this.retort.news && this.retort.left > 0))) return;
    const fresh = lines?.filter((bubble) => bubble !== this.retort?.bubble) ?? [];
    const bubble = fresh[Math.floor(Math.random() * fresh.length)];
    if (bubble) this.speak(bubble, duration, delay);
  }

  /** Abaisse le décor quand l'héroïne monte trop haut pour rester visible. */
  private lift(heroY: number): number {
    return Math.max(0, heroY + HERO.height + HEADROOM + GROUND_DEPTH - this.height);
  }

  draw(world: World, dt: number, levels: Readonly<Record<ItemId, number>>, boxLeadsTo: UniverseId | undefined): void {
    this.time += dt;
    this.airborne = !world.hero.grounded;
    const { scale, time, journey } = this;
    if (journey && journey.age >= TRAVEL_TIME / 2 && this.universe !== journey.to) {
      this.universe = journey.to;
      this.build();
    }
    this.lens?.clear();
    for (const sheet of this.lens ? Object.values(this.lens.planes) : [this.canvas]) {
      sheet.setTransform(scale, 0, 0, scale, 0, 0);
      sheet.lineCap = 'round';
      sheet.lineJoin = 'round';
    }
    let ctx = this.on('back');
    const lift = this.lift(world.hero.y);
    const groundY = this.horizon + lift;
    const camera = world.hero.x - this.heroScreenX;
    this.camera = camera;
    this.groundY = groundY;
    this.moveHero(world, dt);
    /** Rien ne s'agite autour d'elle quand elle est à l'arrêt. */
    const passing = world.dueling ? -Infinity : this.heroScreenX;

    this.stamp(this.sky, 0, 0);
    const { decor } = this;
    const view: View = { width: this.width, height: this.height, camera, time };
    decor.drawHeavens?.(ctx, view, groundY);
    const [horizon, ...nearer] = decor.layers;
    this.drawLayer(horizon!, camera, groundY, passing);
    decor.drawLandmark(ctx, this.width * 0.52, groundY, time);
    box(ctx, vertical(ctx, groundY - 130, groundY, fade(decor.haze, 0), fade(decor.haze, 0.7)), 0, groundY - 130, this.width, 130);
    ctx = this.on('mid');
    this.followPress(world.colossus, dt);
    nearer.forEach((layer, i) => {
      // Le second rang filme par-dessus la clôture
      if (i === nearer.length - 1) this.drawPress('behind', camera, groundY);
      this.drawLayer(layer, camera, groundY, passing);
      if (i === 1) decor.drawShoreLandmark?.(ctx, this.width * 0.52, groundY);
    });
    this.drawPress('front', camera, groundY);
    ctx = this.on('stage');
    this.tile(decor.ground, camera, groundY - GROUND_RISE);
    for (const platform of world.platforms) {
      this.stamp(this.platformImage(platform.width, platform.y), platform.x - camera, groundY - platform.y - GROUND_RISE);
    }
    this.drawVeil(view, groundY);
    ctx = this.on('actors');
    if (decor.birds) this.flocks.draw(ctx, decor.birds, camera, this.width, groundY, this.heroScreenX, time);
    for (const coin of world.coins) {
      const x = coin.x - camera;
      if (x > -20 && x < this.width + 20) this.at(x + this.attraction(world, coin), groundY - coin.y, () => {
        halo(ctx, GOLD, 0, 0, 12, 0.35);
        drawCoin(ctx, time * 3 + coin.x * 0.02);
      });
    }
    for (const x of world.peanuts) this.at(x - camera, groundY, () => drawPeanuts(ctx, CALM ? 0.4 : time));
    if (world.magicBox !== undefined && boxLeadsTo) {
      const x = world.magicBox;
      const eagerness = clamp(1 - Math.abs(x - world.hero.x) / 170, 0, 1);
      this.at(x - camera, groundY - MAGIC_BOX.y - MAGIC_BOX.size / 2, () => drawMagicBox(ctx, boxLeadsTo, time, eagerness));
    }
    this.drawRuins(dt, camera, groundY);
    if (world.colossus) this.drawDuel(world.colossus, dt, camera, groundY);
    for (const enemy of world.enemies) {
      const stride = world.dueling ? 0.5 : time * 5;
      this.at(enemy.x - camera, groundY, () => PEOPLE[enemy.kind](ctx, stride));
    }
    this.farewells.update(dt);
    this.farewells.draw(ctx, camera, groundY, scale, !CALM);

    const { hero } = world;
    this.moveCat(world, dt);
    this.drawPets(world, levels, camera, groundY);
    if (this.fencer.update(dt)) {
      this.effects.shake(6);
      this.effects.puff(hero.x + 34, hero.y, 22, decor.dust, 190);
      this.effects.burst(hero.x + 40, hero.y + 6, 16, ['#ffffff', RED_LIGHT, SNOW], 170);
    }
    // Son engin arrive et repart dans un nuage de poussière
    if (this.rode !== world.ride) this.effects.puff(hero.x, hero.y, 20, decor.dust, 120);
    this.rode = world.ride;
    if (world.sprinting && !CALM) this.drawRush(hero.y, groundY);
    this.drawFencer(world, groundY, world.sprinting ? 'running' : levels['chaussures-vaches'] > 0 ? 'cow' : undefined);
    if (levels.chat > 0 && this.leap > 0) this.drawClimbingCat(world, groundY);
    this.cuts.draw(ctx, dt, camera, groundY);

    ctx = this.on('front');
    if (decor.grass) drawGrass(ctx, decor.grass, camera, this.width, groundY, { x: passing, y: hero.y }, time);
    const { foreground } = decor;
    this.tile(foreground, camera * foreground.depth, this.height - foreground.height + lift * 1.4);
    decor.drawWeather(ctx, view);
    ctx = this.on('overlay');
    this.drawSpeech(world.enemies, camera, groundY);
    if (world.colossus) {
      const { kind, x } = world.colossus;
      const { offset, perch = 0 } = RETINUE[kind];
      // Avant la bulle, qui doit rester lisible quand la place manque
      if (world.dueling) this.drawHealth(world.colossus, x - camera, Math.max(this.clearTop, groundY - COLOSSI[kind].height - 26));
      if (kind !== PATIENT) this.drawSpeaker(world.colossus, this.bubbles.speakers.get(kind), x + offset - camera, groundY - SPEECH_HEIGHT - perch);
      else if (world.dueling) {
        // Sur un écran étroit, les boutons du bord droit couvriraient une bulle posée à côté de lui
        if (this.narrow) this.drawSpeaker(world.colossus, this.bubbles.hostBelow, x + CHIN.x - camera, groundY - CHIN.y);
        else this.drawSpeaker(world.colossus, this.bubbles.speakers.get(kind), x + offset - camera, groundY - SPEECH_HEIGHT - perch);
      }
    }
    this.effects.draw(ctx, dt, camera, groundY);
    this.breakNews();
    if (this.retort) {
      this.retort.age += dt;
      this.retort.left -= dt;
      const { bubble, left, age } = this.retort;
      const mouth = groundY - hero.y - SPEECH_HEIGHT - (world.ride ? RIDE_RISE[world.ride] : 0);
      const lowest = this.clearTop + bubble.height * this.bubblePixel;
      if (left > 0 && age >= 0) drawBubble(ctx, bubble, this.heroScreenX, Math.max(mouth, lowest), this.bubblePixel, age);
    }
    this.drawFlights(dt);
    this.effects.applyShake(this.lens?.canvas ?? this.element, dt, time);
    const { haze } = this.decor;
    if (this.journey) this.drawJourney(this.journey, dt, groundY - hero.y - HERO.height / 2);
    this.lens?.develop({ width: this.width, height: this.height, groundY, camera, hero: { x: this.heroScreenX, y: groundY - hero.y }, time, haze });
  }

  /** Caméramans et photographes du fond : ils surgissent avec la réplique du présentateur et filent avec lui. */
  private followPress(colossus: Colossus | undefined, dt: number): void {
    const since = colossus?.kind === PATIENT ? this.spokenAt.get(colossus) : undefined;
    if (colossus && since !== undefined) this.press = { x: colossus.x, age: this.time - since, gone: 0 };
    else if (this.press) {
      this.press.age += dt;
      this.press.gone += dt;
      if (this.press.gone > PRESS_EXIT) this.press = undefined;
    }
  }

  private drawPress(row: 'behind' | 'front', camera: number, groundY: number): void {
    const { press } = this;
    if (!press) return;
    const x = press.x - camera;
    this.at(x, groundY, () => drawPress(this.ctx, row, press.age, press.gone, (px) => x + px > -60 && x + px < this.width + 60));
  }

  /** Pénombre du monde, posée sur le fond, puis sur ce qui est peint dans les plans plus proches. */
  private drawVeil(view: View, groundY: number): void {
    const painted = new Set<Context>();
    for (const plane of ['back', 'mid', 'stage'] as const) {
      const ctx = this.on(plane);
      if (painted.has(ctx)) continue;
      if (painted.size > 0) ctx.globalCompositeOperation = 'source-atop';
      this.decor.drawVeil?.(ctx, view, groundY);
      ctx.globalCompositeOperation = 'source-over';
      painted.add(ctx);
    }
  }

  /** L'héroïne, précédée de ses silhouettes quand son coup est très vif. */
  private drawFencer({ hero, dueling, enemies, sprinting, ride, poison }: World, groundY: number, shoes: Shoes | undefined): void {
    const { ctx, fencer, time } = this;
    const nearest = Math.min(...enemies.map((enemy) => enemy.x - hero.x).filter((gap) => gap > 0));
    const approach = clamp((WIND_UP - nearest) / (WIND_UP - CONTACT), 0, 1);
    const pose = fencer.pose(approach, dueling, time);
    const look: HeroLook = {
      stride: dueling ? 0.6 : (hero.x / STRIDE_LENGTH) * Math.PI * 2,
      wind: time * 9,
      airborne: !hero.grounded,
      rise: this.rise.value,
      drag: this.drag.value,
      stretch: this.stretch.value,
      gesture: pose || !hero.grounded ? undefined : this.currentGesture(),
      pose,
      shoes,
      ride: ride && { kind: ride, roll: hero.x },
    };
    this.at(this.heroScreenX, groundY - hero.y, () => {
      // En l'air, l'engin se cabre puis pique
      if (ride) ctx.rotate(this.rise.value * WHEELIE);
      if (sprinting && !pose) {
        if (!ride) ctx.rotate(SPRINT_LEAN);
        if (!CALM) for (const [distance, alpha] of SPRINT_GHOSTS) {
          ctx.globalAlpha = alpha;
          this.at(-distance, 0, () => drawWhitened(ctx, this.stencil, GHOST_SIZE, GHOST_SIZE, this.scale, 0.6, (target) => drawHero(target, { ...look, stride: look.stride - distance / 9 })));
          ctx.globalAlpha = 1;
        }
      }
      if (fencer.blurred) for (const [past, alpha] of GHOSTS) {
        const ghost = fencer.pose(0, dueling, time, past)!;
        ctx.globalAlpha = alpha;
        this.at(-past * GHOST_SPREAD, 0, () => drawWhitened(ctx, this.stencil, GHOST_SIZE, GHOST_SIZE, this.scale, 0.75, (target) => drawHero(target, { ...look, pose: { ...ghost, glow: 0, lance: 0 } })));
        ctx.globalAlpha = 1;
      }
      if (poison > 0) this.drawSick(look, poison);
      else drawHero(ctx, look);
    });
  }

  /** Verdâtre et chancelante, des bulles autour de la tête, jusqu'à ce que le malaise passe. */
  private drawSick(look: HeroLook, poison: number): void {
    const { ctx, time } = this;
    const strength = clamp(poison, 0, 1) * clamp((POISON_TIME - poison) * 5, 0, 1);
    if (!CALM) ctx.rotate(Math.sin(time * 7) * 0.07 * strength);
    drawWhitened(ctx, this.stencil, GHOST_SIZE, GHOST_SIZE, this.scale, 0.42 * strength, (target) => drawHero(target, look), POISON);
    for (let i = 0; i < 6; i++) {
      const rise = (time * 0.7 + i / 6) % 1;
      const x = Math.sin(i * 2.4 + time * 2) * 11 - rise * 10;
      disc(ctx, fade(POISON, (1 - rise) * strength), x, -HERO.height + 2 - rise * 22, 1.4 + (i % 3) * 0.9);
    }
  }

  /** Traits de vitesse, et poussière soulevée dans son dos. */
  private drawRush(heroY: number, groundY: number): void {
    const { ctx, time } = this;
    const span = this.width + 160;
    for (let i = 0; i < RUSH_LINES; i++) {
      const spot = (i * 0.618) % 1;
      const x = span - ((time * (620 + spot * 300) + i * 97) % span) - 80;
      const y = groundY - heroY - 4 - ((i * 0.38) % 1) * 96;
      stroke(ctx, fade('#ffffff', 0.25 + spot * 0.35), 0.8 + spot, [[x, y], [x + 34 + spot * 46, y]]);
    }
    if (heroY === 0 && Math.random() < 0.5) this.effects.puff(this.camera + this.heroScreenX - 10, 0, 2, this.decor.dust, 60);
  }

  /** Fait suivre son corps, ses cheveux et son manteau, avec un temps de retard. */
  private moveHero({ hero, dueling, sprinting }: World, dt: number): void {
    this.stretch.update(hero.grounded ? 1 : 1 + clamp(Math.abs(hero.vy) / 300, 0, 1) * 0.1, dt);
    this.rise.update(hero.grounded ? 0 : clamp(-hero.vy / 260, -1, 1), dt);
    this.drag.update(dueling ? 0 : sprinting ? 1.6 : 1, dt);
  }

  private currentGesture(): { kind: Gesture; progress: number } | undefined {
    if (!this.retort) return undefined;
    const progress = (this.retort.age - GESTURE_START) / GESTURE_TIME;
    return progress > 0 && progress < 1 ? { kind: this.retort.gesture, progress } : undefined;
  }

  /** Avance d'une pièce vers l'héroïne quand elle est sur le point de la ramasser. */
  private attraction({ hero }: World, coin: { x: number; y: number }): number {
    const gap = coin.x - hero.x;
    const reachable = coin.y > hero.y - 6 && coin.y < hero.y + HERO.height + 6;
    return reachable && gap > 0 && gap < MAGNET ? -gap * (1 - gap / MAGNET) * 0.7 : 0;
  }

  private drawFlights(dt: number): void {
    const { x, y } = this.purse.locate();
    const unit = this.width / this.element.clientWidth;
    this.effects.drawFlights(this.ctx, dt, { x: x * unit, y: y * unit }, () => this.purse.receive());
  }

  private drawPets({ hero, dueling }: World, levels: Readonly<Record<ItemId, number>>, camera: number, groundY: number): void {
    if (hero.x > (this.trail.at(-1)?.x ?? -Infinity)) this.trail.push({ x: hero.x, y: hero.y });
    while (this.trail.length > 1 && this.trail[1]!.x < hero.x - 90) this.trail.shift();
    for (const { id, distance, stride, draw } of PETS) {
      if (levels[id] === 0 || (id === 'chat' && this.leap > 0)) continue;
      const x = hero.x - distance;
      const y = this.trailHeight(x);
      this.at(x - camera, groundY - y, () => draw(this.ctx, dueling ? 0.8 : (x / stride) * Math.PI * 2, this.time));
    }
  }

  /** Hauteur à laquelle elle est passée en `x`. */
  private trailHeight(x: number): number {
    return this.trail.findLast((step) => step.x <= x)?.y ?? 0;
  }

  /** Le chat bondit sur son épaule dès qu'un engin l'emporte, et en redescend quand elle reprend sa course. */
  private moveCat({ ride }: World, dt: number): void {
    if (ride) this.perch = PERCH[ride];
    this.leap = clamp(this.leap + ((ride ? 1 : -1) * dt) / LEAP_TIME, 0, 1);
  }

  private drawClimbingCat({ hero, ride }: World, groundY: number): void {
    const { ctx, leap, time } = this;
    const tilt = ride ? this.rise.value * WHEELIE : 0;
    const [px, py] = this.perch;
    const seat: Point = [px * Math.cos(tilt) - py * Math.sin(tilt), px * Math.sin(tilt) + py * Math.cos(tilt) - hero.y];
    const x = this.heroScreenX - CAT_DISTANCE + (seat[0] + CAT_DISTANCE) * leap;
    const ground = -this.trailHeight(hero.x - CAT_DISTANCE);
    const y = groundY + ground + (seat[1] - ground) * leap - Math.sin(leap * Math.PI) * LEAP_HEIGHT;
    this.at(x, y, () => {
      if (leap === 1) {
        ctx.rotate(tilt);
        return drawPerchedCat(ctx, time);
      }
      // Tendu vers l'épaule à la montée, vers le sol à la descente
      ctx.rotate((ride ? -0.9 : 0.7) * Math.sin(leap * Math.PI));
      drawCat(ctx, ride ? 0.4 : 2.6, time);
    });
  }

  private at(x: number, y: number, draw: () => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    draw();
    this.ctx.restore();
  }

  private drawLayer(layer: Layer, camera: number, groundY: number, heroX: number): void {
    const y = groundY - layer.height;
    this.tile(layer, camera * layer.depth, y, (x) => {
      for (const [cx, cy] of layer.chimneys) {
        if (x + cx > -60 && x + cx < this.width + 20) drawSmoke(this.ctx, x + cx, y + cy, this.time, 0.7 + layer.depth);
      }
      if (layer.animate) this.at(x, y, () => layer.animate!(this.ctx, this.time, (px) => x + px > -60 && x + px < this.width + 60, heroX - x));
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
    if (progress === 1) this.journey = undefined;
  }

  private drawDuel(colossus: Colossus, dt: number, camera: number, groundY: number): void {
    const { ctx, time } = this;
    const { kind, x, health } = colossus;
    const { width, height, health: full } = COLOSSI[kind];
    const { companion, offset, perch = 0 } = RETINUE[kind];
    this.flinch = Math.max(0, this.flinch - dt);
    this.stagger = Math.max(0, this.stagger - dt);
    if (health <= full / 2 && this.staggered !== colossus) {
      this.staggered = colossus;
      this.stagger = STAGGER_TIME;
      this.effects.shake(4);
      this.effects.burst(x, height * 0.7, 24, [...this.decor.dust, SNOW], 170);
    }
    const jolt = this.flinch > 0 ? Math.sin(this.flinch * 90) * 2 + 2 : 0;
    const since = STAGGER_TIME - this.stagger;
    const lean = this.stagger > 0 ? Math.sin(since * 9) * Math.exp(-since * 2.4) * 0.17 : 0;
    const paint = (target: Context) => drawColossus(target, kind, time, 1 - health / full, this.decor.snowy);
    this.at(x - camera + jolt, groundY, () => {
      // Vacille sur ses talons
      ctx.translate(width * 0.3, 0);
      ctx.rotate(lean);
      ctx.translate(-width * 0.3, 0);
      if (this.flinch < 0.1 || CALM) return paint(ctx);
      const [boxWidth, boxHeight] = [width * 2, height * 2 + 80];
      drawWhitened(ctx, this.stencil, boxWidth, boxHeight, this.scale, 0.6, paint);
    });
    if (companion) this.at(x + offset - camera, groundY - perch, () => PEOPLE[companion](ctx, Math.PI / 2 + Math.sin(time * 3) * 0.3));
  }

  private drawHealth({ kind, health }: Colossus, x: number, y: number): void {
    const { ctx } = this;
    const width = 96;
    // Sur un écran étroit, au bord, sous le nom du monde : au-dessus du colosse, elle lui couvrirait le visage
    const left = this.narrow ? 18 : Math.min(this.width - width - 8, Math.max(8, x - width / 2));
    const top = Math.max(52, y);
    ctx.font = '18px "Pirata One", serif';
    ctx.textAlign = 'left';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0c1522';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(COLOSSUS_NAMES[kind], left, top - 4);
    ctx.fillText(COLOSSUS_NAMES[kind], left, top - 4);
    box(ctx, '#0c1522', left - 1.5, top - 0.5, width + 3, 9);
    box(ctx, '#22334f', left, top + 1, width, 6);
    box(ctx, RED, left, top + 1, (width * health) / COLOSSI[kind].health, 6);
  }

  /** Colosses vaincus, qui basculent puis s'enfoncent dans la neige. */
  private drawRuins(dt: number, camera: number, groundY: number): void {
    const { ctx } = this;
    this.ruins = this.ruins.filter((ruin) => {
      const before = ruin.age;
      ruin.age += dt;
      const thud = FALL_TIME * THUD;
      if (before < thud && ruin.age >= thud) {
        this.effects.shake(8);
        this.effects.puff(ruin.x + COLOSSI[ruin.kind].width, 0, 30, this.decor.dust, 220);
      }
      return ruin.age < FALL_TIME;
    });
    for (const { kind, x, age } of this.ruins) {
      const progress = age / FALL_TIME;
      const half = COLOSSI[kind].width / 2;
      ctx.globalAlpha = Math.min(1, (1 - progress) * 5);
      // Bascule d'abord lentement, puis s'abat et s'enfonce
      const fall = Math.min(1, progress / THUD);
      this.at(x + half - camera, groundY + Math.max(0, progress - THUD) * 160, () => {
        ctx.rotate(fall ** 3 * 1.4);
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
      const rage = kind === 'conductor' && !CALM ? 1.1 : 0;
      const tremble = (speed: number) => Math.round(Math.sin(this.time * speed) * rage) * this.bubblePixel;
      this.drawSpeaker(company, this.bubbles.speakers.get(kind), x - camera + tremble(83), groundY - height + tremble(61));
    }
    for (const speaker of this.spokenAt.keys()) if (typeof speaker === 'number' && !enemies.some((enemy) => enemy.company === speaker)) this.spokenAt.delete(speaker);
  }

  /** Bulle d'un personnage du chemin, qui prend la parole en entrant dans l'image. */
  private drawSpeaker(speaker: number | Colossus, bubble: Bubble | undefined, x: number, y: number): void {
    if (!bubble || x > this.width - 6) return;
    if (!this.spokenAt.has(speaker)) this.spokenAt.set(speaker, this.time);
    drawBubble(this.ctx, bubble, x, y, this.bubblePixel, this.time - this.spokenAt.get(speaker)!);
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
