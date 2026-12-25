import { disc, fade, hash, mapleLeaf, SNOW } from '../paint';
import type { Decor } from './layer';
import { createForeground, createGround, createPlatform, createRoadside } from './path';
import { createSky } from './sky';
import { createDrifts, createHorizon, createLodge, createPond, createVillage, drawLodge } from './village';

const FLAKES = 110;

/** L'hiver canadien, tout en lumières chaudes : l'univers de départ. */
export function createWinter(scale: number): Decor {
  const lodge = createLodge(scale);
  return {
    layers: [createHorizon, createVillage, createPond, createDrifts, createRoadside].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: '#d9cbe6',
    dust: [SNOW, '#ffffff'],
    snowy: true,
    grass: ['#8b97c4', '#aab6dd'],
    birds: { body: '#d8504c', wing: '#a83c42', beak: '#ff9d6b' },
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: (ctx, x, groundY, time) => drawLodge(ctx, lodge, x, groundY, time),
    drawWeather(ctx, { width, height, camera, time }) {
      for (let i = 0; i < FLAKES; i++) {
        const near = 0.3 + hash(i) * 0.9;
        const fall = hash(i + 200) * height + time * (14 + near * 26);
        const drift = hash(i + 400) * width - time * 14 * near - camera * near * 0.8 + Math.sin(time + i) * 5;
        disc(ctx, fade('#eaf2ff', 0.35 + near * 0.4), ((drift % width) + width) % width, fall % height, near * 1.1);
      }
      for (let i = 0; i < 9; i++) {
        const x = hash(i + 700) * width - time * 24 - camera * 0.7 + Math.sin(time * 1.3 + i) * 14;
        const y = hash(i + 800) * height + time * (16 + hash(i) * 12);
        mapleLeaf(ctx, i % 3 ? '#e8795a' : '#d8504c', ((x % width) + width) % width, y % height, 2.6 + hash(i + 900) * 2, time * 1.6 + i);
      }
    },
  };
}
