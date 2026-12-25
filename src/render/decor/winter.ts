import { disc, fade, hash, MIST, paint, SNOW } from '../paint';
import { createDrifts, createHorizon, createPalisade, createVillage, drawBrokenCathedral } from './city';
import type { Decor } from './layer';
import { createForeground, createGround, createPlatform, createRoadside } from './path';
import { createSky, drawPlume } from './sky';

const FLAKES = 110;

/** L'hiver rouge : l'univers de départ. */
export function createWinter(scale: number): Decor {
  const cathedral = paint(300, 280, scale, (ctx) => drawBrokenCathedral(ctx, 150, 280));
  return {
    layers: [createHorizon, createVillage, createPalisade, createDrifts, createRoadside].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: MIST,
    dust: [SNOW, '#ffffff'],
    snowy: true,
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
    },
  };
}
