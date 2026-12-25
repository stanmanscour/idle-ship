import { disc, fade, hash, mapleLeaf, MIST, paint, SNOW } from '../paint';
import { createDrifts, createHorizon, createPalisade, createVillage, drawBrokenCathedral } from './city';
import type { Decor } from './layer';
import { createForeground, createGround, createPlatform, createRoadside } from './path';
import { createSky, drawPlume } from './sky';

const FLAKES = 110;

/** L'hiver canadien, traversé par le torrent rouge : l'univers de départ. */
export function createWinter(scale: number): Decor {
  const cathedral = paint(300, 280, scale, (ctx) => drawBrokenCathedral(ctx, 150, 280));
  return {
    layers: [createHorizon, createVillage, createPalisade, createDrifts, createRoadside].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: MIST,
    dust: [SNOW, '#ffffff'],
    snowy: true,
    grass: ['#5b739f', '#3f557f'],
    birds: { body: '#131f33', wing: '#2b3d5c', beak: '#5b6a84' },
    sky: (width, height, horizon) => createSky(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark(ctx, x, groundY, time) {
      drawPlume(ctx, x, groundY - 62, time);
      ctx.drawImage(cathedral.image, x - 150, groundY - 280, cathedral.width, cathedral.height);
    },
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
        mapleLeaf(ctx, i % 3 ? '#f0383c' : '#b81f2b', ((x % width) + width) % width, y % height, 2.6 + hash(i + 900) * 2, time * 1.6 + i);
      }
    },
  };
}
