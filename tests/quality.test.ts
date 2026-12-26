import { describe, expect, it } from 'vitest';
import { Governor, QUALITIES, type Quality } from '../src/render/cinema/quality';

/** Joue des images dont la durée dépend du rendu, et renvoie celui sur lequel on se fixe. */
function settle(start: Quality, duration: (quality: Quality) => number, frames = 2000): Quality {
  const governor = new Governor();
  let quality = start;
  for (let i = 0; i < frames; i++) quality = governor.watch(duration(quality), quality) ?? quality;
  return quality;
}

describe('fluidité du rendu', () => {
  it('garde le rendu le plus riche quand l’appareil suit', () => {
    expect(settle('cinema', () => 1 / 60)).toBe('cinema');
  });

  it('allège jusqu’au premier rendu fluide', () => {
    expect(settle('cinema', (quality) => [1 / 20, 1 / 30, 1 / 60, 1 / 60][QUALITIES.indexOf(quality)]!)).toBe('leger');
  });

  it('revient au rendu de départ si c’est l’appareil qui bride ses images', () => {
    expect(settle('cinema-doux', () => 1 / 30)).toBe('cinema-doux');
  });

  it('réagit vite quand les images se figent', () => {
    expect(settle('cinema', (quality) => (quality === 'cinema' ? 0.4 : 1 / 60), 12)).not.toBe('cinema');
  });

  it('ignore les interruptions', () => {
    let i = 0;
    expect(settle('cinema', () => (i++ % 50 === 0 ? 3 : 1 / 60))).toBe('cinema');
  });
});
