import type { Context } from '../paint';

const WIDTH = 64;
const HEIGHT = 32;
/** Ce que les zones les plus claires gagnent en intensité : la peinture s'arrête au blanc, pas la lumière. */
const HEADROOM = 5;

export interface Skylight {
  width: number;
  height: number;
  /** Lumière linéaire venue de chaque direction, prête à servir d'environnement. */
  pixels: Float32Array;
  /** Source principale : place dans l'image (0 à 1), couleur, et force de 0 (lumière diffuse) à 1 (soleil net). */
  sun: { x: number; y: number; color: readonly [number, number, number]; strength: number };
  mean: number;
}

const luminance = (r: number, g: number, b: number): number => r * 0.2126 + g * 0.7152 + b * 0.0722;

/** Lit la lumière d'un monde dans son propre décor, à la façon d'une photo panoramique du lieu. */
export class SkylightReader {
  private ctx: Context;

  constructor() {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    this.ctx.imageSmoothingQuality = 'high';
  }

  /** `ground` : hauteur du sol dans l'image, de 0 à 1. En dessous, on ne cherche pas de soleil. */
  read(scenery: HTMLCanvasElement, ground: number): Skylight {
    this.ctx.drawImage(scenery, 0, 0, WIDTH, HEIGHT);
    const { data } = this.ctx.getImageData(0, 0, WIDTH, HEIGHT);
    const pixels = new Float32Array(WIDTH * HEIGHT * 4);
    const linear = (i: number) => (data[i]! / 255) ** 2.2;
    const horizon = Math.min(HEIGHT, Math.ceil(ground * 0.92 * HEIGHT));
    let mean = 0;
    let peak = 0;
    for (let i = 0; i < WIDTH * horizon; i++) {
      const light = luminance(linear(i * 4), linear(i * 4 + 1), linear(i * 4 + 2));
      mean += light;
      peak = Math.max(peak, light);
    }
    mean /= WIDTH * horizon;

    const sun = { x: 0, y: 0, weight: 0, color: [0, 0, 0] as [number, number, number] };
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const i = (y * WIDTH + x) * 4;
        const color = [linear(i), linear(i + 1), linear(i + 2)] as const;
        const relative = luminance(...color) / Math.max(peak, 0.001);
        const boost = 1 + HEADROOM * relative ** 6 * (1 - mean / Math.max(peak, 0.001));
        color.forEach((value, channel) => (pixels[i + channel] = value * boost));
        pixels[i + 3] = 1;
        if (y >= horizon) continue;
        const weight = relative ** 14;
        sun.x += (x + 0.5) * weight;
        sun.y += (y + 0.5) * weight;
        sun.weight += weight;
        color.forEach((value, channel) => (sun.color[channel]! += value * weight));
      }
    }
    const brightest = Math.max(...sun.color, 0.001);
    const [r, g, b] = sun.color;
    // Une source nette couvre peu de pixels ; un plafond de néons en couvre beaucoup
    const focus = Math.min(1, 60 / Math.max(sun.weight, 1)) * Math.min(1, (peak / Math.max(mean, 0.01) - 1) / 2);
    return {
      width: WIDTH,
      height: HEIGHT,
      pixels,
      mean: Math.max(mean, 0.01),
      sun: { x: sun.x / sun.weight / WIDTH, y: sun.y / sun.weight / HEIGHT, color: [r / brightest, g / brightest, b / brightest], strength: Math.max(0.15, focus) },
    };
  }
}
