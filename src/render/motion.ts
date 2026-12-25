/** Vrai si le joueur a demandé à son système de limiter les animations : ni secousse, ni éclair, ni tremblement. */
export const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LONGEST_STEP = 1 / 120;

/** Valeur qui rejoint sa cible en la dépassant un peu, comme au bout d'un ressort. */
export class Spring {
  velocity = 0;

  constructor(public value: number, private stiffness: number, private damping: number) {}

  update(target: number, dt: number): void {
    for (let left = dt; left > 0; left -= LONGEST_STEP) {
      const step = Math.min(left, LONGEST_STEP);
      this.velocity += ((target - this.value) * this.stiffness - this.velocity * this.damping) * step;
      this.value += this.velocity * step;
    }
  }

  /** Force la valeur d'un coup ; le ressort la ramènera. */
  jolt(value: number): void {
    this.value = value;
    this.velocity = 0;
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** De 0 à 1, avec un léger dépassement avant l'arrivée. */
export function popIn(t: number): number {
  if (t >= 1) return 1;
  const back = Math.max(0, t) - 1;
  return 1 + 2.7 * back ** 3 + 1.7 * back ** 2;
}
