import { seeded } from '../paint';

export type Matter = 'terre' | 'neige' | 'pierre' | 'sable' | 'bois' | 'lisse';

export const MATTER_SIZE = 256;

interface Grain {
  /** Taille des bosses, de la plus large à la plus fine, et leur poids. */
  octaves: readonly (readonly [cells: number, weight: number])[];
  roughness: number;
  /** Ce que les creux ajoutent de rugosité. */
  dirt: number;
  height?(x: number, y: number): number;
}

/** Joint creusé entre deux blocs, de 0 au milieu du bloc à 1 dans le joint. */
const joint = (place: number, count: number, width: number): number => Math.max(0, 1 - Math.min((place * count) % 1, 1 - ((place * count) % 1)) / width);

const GRAINS: Record<Matter, Grain> = {
  terre: { octaves: [[6, 0.5], [14, 0.3], [40, 0.3]], roughness: 0.88, dirt: 0.12 },
  neige: { octaves: [[4, 0.7], [10, 0.25], [90, 0.12]], roughness: 0.55, dirt: 0.2 },
  pierre: {
    octaves: [[5, 0.35], [18, 0.3], [60, 0.2]],
    roughness: 0.6,
    dirt: 0.35,
    height: (x, y) => -Math.max(joint(y, 6, 0.09), joint(x + (Math.floor(y * 6) % 2) / 8, 4, 0.05)) * 0.8,
  },
  sable: { octaves: [[8, 0.3], [100, 0.3]], roughness: 0.92, dirt: 0.08, height: (x, y) => Math.sin((y * 14 + Math.sin(x * Math.PI * 4) * 0.5) * Math.PI * 2) * 0.16 },
  bois: { octaves: [[4, 0.12], [70, 0.1]], roughness: 0.4, dirt: 0.25, height: (x, y) => Math.sin((y * 34 + Math.sin(x * Math.PI * 2) * 1.2) * Math.PI * 2) * 0.09 - joint(y, 5, 0.05) * 0.5 },
  lisse: { octaves: [[3, 0.04]], roughness: 0.16, dirt: 0.05 },
};

/** Bruit doux qui se raccorde à ses bords. */
function noise(cells: number, seed: number): (x: number, y: number) => number {
  const random = seeded(seed);
  const values = Float32Array.from({ length: cells * cells }, random);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const [cx, cy] = [x * cells, y * cells];
    const [ix, iy] = [Math.floor(cx), Math.floor(cy)];
    const [fx, fy] = [smooth(cx - ix), smooth(cy - iy)];
    const at = (dx: number, dy: number) => values[((iy + dy) % cells) * cells + ((ix + dx) % cells)]!;
    return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
  };
}

/** Carte d'une matière, qui se répète : normale (rouge, vert), hauteur (bleu) et rugosité (alpha). */
export function matterMap(matter: Matter): Uint8Array {
  const { octaves, roughness, dirt, height } = GRAINS[matter];
  const size = MATTER_SIZE;
  const layers = octaves.map(([cells, weight], i) => [noise(cells, 11 + i * 7), weight] as const);
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [u, v] = [x / size, y / size];
      heights[y * size + x] = layers.reduce((sum, [sample, weight]) => sum + (sample(u, v) - 0.5) * weight, height?.(u, v) ?? 0);
    }
  }
  // Du creux le plus profond à la bosse la plus haute, toute l'échelle sert
  const [low, high] = heights.reduce(([a, b], h) => [Math.min(a, h), Math.max(b, h)], [Infinity, -Infinity] as [number, number]);
  const map = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)]!;
  const byte = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const here = at(x, y);
      const slope = [(at(x - 1, y) - at(x + 1, y)) * 7, (at(x, y - 1) - at(x, y + 1)) * 7] as const;
      const length = Math.hypot(slope[0], slope[1], 1);
      map.set([byte(slope[0] / length / 2 + 0.5), byte(slope[1] / length / 2 + 0.5), byte((here - low) / (high - low)), byte(roughness - here * dirt)], (y * size + x) * 4);
    }
  }
  return map;
}
