/** Du plus riche au plus léger. `peint` est le dessin d'origine, sans aucun effet. */
export const QUALITIES = ['cinema', 'cinema-doux', 'leger', 'peint'] as const;
export type Quality = (typeof QUALITIES)[number];

/** Pixels d'image par unité de jeu, au plus. */
export const SHARPNESS: Record<Quality, number> = { cinema: 3, 'cinema-doux': 2, leger: 2, peint: 3 };

const KEY = 'idle-ship:rendu';
/** Une mesure dure ce nombre d'images, ou ce nombre de secondes si elles se traînent. */
const WINDOW = 90;
const LONGEST_WINDOW = 1.5;
/** Secondes ignorées après un changement, le temps que le décor se reconstruise. */
const WARM_UP = 0.6;
/** Le démarrage est toujours lent : le juger trop tôt priverait un bon appareil de ses effets. */
const START_UP = 2;
/** Au-delà de cette durée moyenne, en secondes, le jeu n'est plus fluide. */
const TOO_SLOW = 1 / 48;
/** Une seule interruption plus longue vient de l'onglet ; plusieurs de suite, du rendu. */
const HICCUP = 0.25;
/** En dessous de ce gain, alléger n'a servi à rien : c'est l'appareil qui bride ses images. */
const WORTHWHILE = 0.88;

const isQuality = (value: unknown): value is Quality => QUALITIES.includes(value as Quality);

/** Rendu de départ : `?rendu=` l'impose, sinon celui qui convenait la dernière fois. */
export function startingQuality(): { quality: Quality; forced: boolean } {
  const wanted = new URLSearchParams(location.search).get('rendu');
  if (isQuality(wanted)) return { quality: wanted, forced: true };
  const known = localStorage.getItem(KEY);
  if (isQuality(known)) return { quality: known, forced: false };
  // Un téléphone ne tient pas les plans séparés en paysage : il part du rendu léger, et le joueur peut monter
  return { quality: matchMedia('(pointer: coarse)').matches ? 'leger' : 'cinema', forced: false };
}

export function rememberQuality(quality: Quality): void {
  localStorage.setItem(KEY, quality);
}

/** Surveille la fluidité et propose un rendu plus léger quand l'appareil ne suit pas. */
export class Governor {
  private frames = 0;
  private warmUp = START_UP;
  private stalled = false;
  private total = 0;
  private first: { quality: Quality; pace: number } | undefined;
  private settled = false;

  /** Rendu à adopter après cette image, ou rien si l'actuel convient. */
  watch(dt: number, quality: Quality): Quality | undefined {
    if (this.settled) return undefined;
    const alone = dt > HICCUP && !this.stalled;
    this.stalled = dt > HICCUP;
    if (alone) return undefined;
    if (this.warmUp > 0) {
      this.warmUp -= dt;
      return undefined;
    }
    this.frames++;
    this.total += dt;
    if (this.frames < WINDOW && this.total < LONGEST_WINDOW) return undefined;
    const pace = this.total / this.frames;
    this.frames = 0;
    this.total = 0;
    if (pace <= TOO_SLOW) return undefined;

    this.first ??= { quality, pace };
    this.warmUp = WARM_UP;
    const lighter = QUALITIES[QUALITIES.indexOf(quality) + 1];
    if (lighter) return lighter;
    this.settled = true;
    return pace > this.first.pace * WORTHWHILE ? this.first.quality : undefined;
  }
}
