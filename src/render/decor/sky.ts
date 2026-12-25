import { disc, fade, halo, paint, seeded, vertical, box, type Painting } from '../paint';

/** Fin d'après-midi d'hiver : bleu tendre en haut, rose et pêche à l'horizon. */
export function createSky(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#7597d6', '#a9b4e6', '#e6c6de', '#ffd9c4'), 0, 0, width, height);
    const random = seeded(3);
    for (let i = 0; i < 14; i++) halo(ctx, i % 2 ? '#ffe6da' : '#c3b9e8', random() * width, random() * horizon, 60 + random() * 90, 0.2);
    const x = width * 0.24;
    const y = horizon * 0.42;
    halo(ctx, '#ffe3cc', x, y, 120, 0.7);
    disc(ctx, fade('#fff3e6', 0.4), x, y, 24);
    disc(ctx, '#fff6ec', x, y, 14);
  });
}
