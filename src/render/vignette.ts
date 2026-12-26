import type { UniverseId } from '../game/universes';
import { DECORS } from './decor';
import { GROUND_DEPTH, GROUND_RISE, type View } from './decor/layer';
import { box, fade, paint, vertical, type Context, type Painting } from './paint';

const SIDE = 300;
/** Instant et endroit photographiés, choisis pour que les personnages du décor soient en scène. */
const TIME = 6;
const CAMERA = 260;

function tile(ctx: Context, { image, width, height }: Painting, offset: number, y: number, onCopy?: (x: number) => void): void {
  for (let x = -(offset % width); x < SIDE; x += width) {
    ctx.drawImage(image, x, y, width, height);
    onCopy?.(x);
  }
}

/** Vue carrée d'un univers, sans héroïne ni ennemis, de `pixels` de côté. */
export function universeVignette(universe: UniverseId, pixels: number): HTMLCanvasElement {
  const scale = pixels / SIDE;
  const decor = DECORS[universe](scale);
  return paint(SIDE, SIDE, scale, (ctx) => {
    const groundY = SIDE - GROUND_DEPTH * 0.55;
    const view: View = { width: SIDE, height: SIDE, camera: CAMERA, time: TIME };
    const landmarkX = SIDE * 0.52;
    ctx.drawImage(decor.sky(SIDE, SIDE, groundY).image, 0, 0, SIDE, SIDE);
    decor.drawHeavens?.(ctx, view, groundY);
    decor.layers.forEach((layer, i) => {
      const y = groundY - layer.height;
      tile(ctx, layer, CAMERA * layer.depth, y, (x) => {
        ctx.save();
        ctx.translate(x, y);
        layer.animate?.(ctx, TIME, (px) => x + px > -60 && x + px < SIDE + 60, -Infinity);
        ctx.restore();
      });
      if (i === 0) {
        decor.drawLandmark(ctx, landmarkX, groundY, TIME);
        box(ctx, vertical(ctx, groundY - 130, groundY, fade(decor.haze, 0), fade(decor.haze, 0.7)), 0, groundY - 130, SIDE, 130);
      }
      if (i === 2) decor.drawShoreLandmark?.(ctx, landmarkX, groundY);
    });
    tile(ctx, decor.ground, CAMERA, groundY - GROUND_RISE);
    decor.drawVeil?.(ctx, view, groundY);
  }).image;
}
