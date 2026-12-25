import { type Context, disc, INK, line, rect, sprite } from './pixels';

const PINK = '#ff2e63';
const PINK_LIGHT = '#ff7d9c';
const ACID = '#d4ee1c';
const SKIN = '#f2bd94';
const SKIN_DARK = '#c9835f';
const STEEL = '#c3cbd6';
const STEEL_DARK = '#7d8798';
const LEATHER = '#54405f';
const LEATHER_LIGHT = '#775a80';
const TARTAN = '#b3122e';
const GOLD = '#ffb703';
const GOLD_LIGHT = '#ffe08a';
const GOLD_DARK = '#c77700';
const COW = '#fff8ea';
const STONE = '#9a93a8';
const STONE_DARK = '#6a627c';
const STONE_LIGHT = '#c2bccd';

export const RUN_FRAMES = 8;
/** Point de la cellule du héros qui correspond à sa position au sol. */
export const HERO_ANCHOR = { x: 26, y: 46 };

export type Pose = 'run' | 'air' | 'swing';

function boot(ctx: Context, x: number, y: number, cow: boolean): void {
  if (!cow) {
    rect(ctx, '#3b2f45', x - 2, y - 4, 4, 4);
    rect(ctx, '#3b2f45', x - 2, y - 2, 7, 2);
    rect(ctx, STEEL, x + 1, y - 3, 1, 1);
    return;
  }
  rect(ctx, COW, x - 3, y - 7, 6, 6);
  rect(ctx, COW, x - 3, y - 4, 9, 3);
  rect(ctx, INK, x - 3, y - 6, 2, 3);
  rect(ctx, INK, x + 1, y - 4, 3, 2);
  rect(ctx, PINK_LIGHT, x - 3, y - 1, 9, 1);
  rect(ctx, GOLD, x - 5, y - 5, 2, 3);
}

function leg(ctx: Context, hipX: number, hipY: number, footX: number, footY: number, color: string, cow: boolean): void {
  const kneeX = (hipX + footX) / 2 + 2;
  const kneeY = (hipY + footY) / 2 - 1;
  line(ctx, color, 4, hipX, hipY, kneeX, kneeY);
  line(ctx, color, 3, kneeX, kneeY, footX, footY - 4);
  boot(ctx, footX, footY, cow);
}

function drawHero(ctx: Context, pose: Pose, frame: number, cow: boolean): void {
  const cycle = (frame / RUN_FRAMES) * Math.PI * 2;
  const airborne = pose === 'air';
  const bob = airborne ? 0 : Math.round(Math.abs(Math.sin(cycle)) * 2);
  const { x: cx, y: ground } = HERO_ANCHOR;
  const hip = ground - 12 - bob;
  const foot = (phase: number): [number, number] => [cx + Math.cos(phase) * 7, ground - Math.max(0, -Math.sin(phase)) * 6];
  const [backX, backY] = airborne ? [cx - 7, ground - 3] : foot(cycle + Math.PI);
  const [frontX, frontY] = airborne ? [cx + 5, ground - 6] : foot(cycle);

  // Lambeaux de cape
  for (let i = 0; i < 12; i++) {
    const wave = Math.round(Math.sin(cycle + i * 0.55) * (i / 5));
    const lift = airborne ? -Math.round(i / 3) : Math.round(i / 4);
    rect(ctx, i % 4 === 3 ? '#8f0d24' : TARTAN, cx - 5 - i, hip - 11 + wave + lift, 1, 10 - (i % 3) * 2 - Math.floor(i / 4));
  }

  if (pose !== 'swing') {
    const tipY = airborne ? hip - 12 : hip + 3;
    line(ctx, STEEL_DARK, 3, cx - 7, hip - 4, cx - 21, tipY);
    line(ctx, STEEL, 1, cx - 7, hip - 5, cx - 21, tipY - 1);
    rect(ctx, GOLD, cx - 8, hip - 7, 2, 6);
  }

  leg(ctx, cx - 1, hip, backX, backY, '#3d3350', cow);
  leg(ctx, cx + 1, hip, frontX, frontY, '#5a4d74', cow);

  // Cotte de mailles et veste cloutée
  rect(ctx, STEEL_DARK, cx - 4, hip - 3, 9, 4);
  for (let i = 0; i < 9; i += 2) rect(ctx, STEEL, cx - 4 + i, hip - 2 + ((i / 2) % 2), 1, 1);
  rect(ctx, LEATHER, cx - 5, hip - 12, 10, 9);
  rect(ctx, LEATHER_LIGHT, cx + 2, hip - 12, 3, 9);
  for (const [x, y] of [[-4, -11], [-4, -8], [-1, -10], [-1, -6], [3, -10], [3, -7]] as const) {
    rect(ctx, ACID, cx + x, hip + y, 1, 1);
  }
  rect(ctx, STEEL, cx - 6, hip - 14, 4, 2);
  rect(ctx, STEEL, cx - 5, hip - 15, 1, 1);

  // Tête
  const head = hip - 22;
  rect(ctx, SKIN, cx - 3, head, 9, 9);
  rect(ctx, SKIN_DARK, cx - 3, head + 1, 2, 8);
  rect(ctx, SKIN_DARK, cx - 1, head + 8, 5, 2);
  rect(ctx, SKIN, cx + 6, head + 4, 1, 2);
  rect(ctx, INK, cx + 3, head + 3, 2, 2);
  rect(ctx, INK, cx + 2, head + 2, 4, 1);
  rect(ctx, INK, cx + 3, head + 7, 3, 1);
  rect(ctx, GOLD, cx - 2, head + 5, 1, 2);

  // Crête
  [3, 5, 8, 6, 9, 7, 9, 6, 7, 4].forEach((height, i) => {
    const sway = i < 4 && Math.sin(cycle) > 0 ? 1 : 0;
    rect(ctx, i % 3 === 1 ? PINK_LIGHT : PINK, cx - 5 + i, head - height + 1 + sway, 1, height);
  });

  const shoulder = hip - 10;
  if (pose === 'swing') {
    line(ctx, LEATHER_LIGHT, 3, cx, shoulder, cx + 7, shoulder + 2);
    line(ctx, STEEL_DARK, 3, cx + 10, shoulder + 2, cx + 25, shoulder - 1);
    line(ctx, STEEL, 1, cx + 10, shoulder + 1, cx + 26, shoulder - 2);
    rect(ctx, GOLD, cx + 9, shoulder - 1, 2, 6);
    rect(ctx, SKIN, cx + 6, shoulder + 1, 3, 3);
  } else {
    const reach = airborne ? 6 : Math.round(Math.cos(cycle + Math.PI) * 5);
    line(ctx, LEATHER_LIGHT, 3, cx, shoulder, cx + reach, shoulder + 5);
    rect(ctx, SKIN, cx + reach - 1, shoulder + 5, 3, 3);
  }
}

function heroFrames(cow: boolean): Record<Pose, HTMLCanvasElement[]> {
  const frames = (pose: Pose) =>
    Array.from({ length: RUN_FRAMES }, (_, frame) => sprite(56, 50, (ctx) => drawHero(ctx, pose, frame, cow)));
  return { run: frames('run'), air: frames('air'), swing: frames('swing') };
}

function rat(frame: number): HTMLCanvasElement {
  return sprite(34, 24, (ctx) => {
    const step = frame * 2;
    line(ctx, '#e58aa0', 2, 26, 16, 31, 12 - step);
    for (const [x, shift] of [[8, 0], [12, 1], [20, 1], [24, 0]] as const) {
      rect(ctx, '#e58aa0', x + (shift ? step - 1 : 1 - step), 19, 3, 3);
    }
    disc(ctx, '#5f6b52', 20, 14, 6);
    disc(ctx, '#5f6b52', 13, 15, 5);
    rect(ctx, '#87956f', 11, 17, 13, 2);
    rect(ctx, '#5f6b52', 4, 14, 8, 5);
    rect(ctx, '#e58aa0', 3, 15, 2, 2);
    rect(ctx, PINK, 8, 14, 2, 2);
    rect(ctx, COW, 5, 19, 2, 2);
    disc(ctx, '#e58aa0', 12, 9, 2);
    for (const x of [15, 19, 23]) {
      rect(ctx, STEEL, x, 5, 2, 4);
      rect(ctx, COW, x, 3, 1, 3);
    }
    rect(ctx, TARTAN, 10, 12, 2, 8);
    rect(ctx, GOLD, 10, 15, 2, 1);
  });
}

function gargoyle(frame: number): HTMLCanvasElement {
  return sprite(44, 40, (ctx) => {
    const up = frame === 0;
    const shoulder = { x: 22, y: 17 };
    const tips = up ? [[27, 2], [34, 2], [40, 7], [41, 14]] : [[35, 9], [41, 15], [41, 23], [35, 28]];
    for (const [i, [x, y]] of (tips as [number, number][]).entries()) {
      const next = tips[i + 1];
      if (next) {
        for (let step = 0; step <= 12; step++) {
          const sag = 1 - Math.sin((step / 12) * Math.PI) * 0.22;
          const edgeX = x + ((next[0]! - x) * step) / 12;
          const edgeY = y + ((next[1]! - y) * step) / 12;
          line(ctx, '#b14a68', 2, shoulder.x, shoulder.y, shoulder.x + (edgeX - shoulder.x) * sag, shoulder.y + (edgeY - shoulder.y) * sag);
        }
      }
    }
    for (const [x, y] of tips as [number, number][]) line(ctx, STONE_DARK, 1, shoulder.x, shoulder.y, x, y);
    line(ctx, STONE, 2, 27, 25, 34, 32);
    line(ctx, STONE, 2, 34, 32, 38, 30);
    disc(ctx, STONE, 21, 21, 8);
    disc(ctx, STONE_LIGHT, 19, 23, 4);
    rect(ctx, STONE_DARK, 24, 26, 5, 6);
    rect(ctx, STONE_DARK, 17, 28, 4, 5);
    disc(ctx, STONE, 12, 16, 6);
    rect(ctx, STONE, 4, 17, 6, 5);
    line(ctx, STONE_LIGHT, 2, 10, 10, 6, 4);
    line(ctx, STONE_LIGHT, 2, 15, 10, 18, 4);
    rect(ctx, ACID, 8, 14, 3, 2);
    rect(ctx, INK, 8, 15, 1, 1);
    rect(ctx, INK, 4, 21, 7, 1);
    rect(ctx, COW, 5, 21, 1, 2);
    rect(ctx, COW, 8, 21, 1, 2);
    rect(ctx, STEEL, 13, 12, 1, 2);
  });
}

function coin(halfWidth: number): HTMLCanvasElement {
  return sprite(17, 17, (ctx) => {
    for (let y = -6; y <= 6; y++) {
      const half = Math.round((Math.sqrt(42 - y * y) / 6.5) * halfWidth);
      rect(ctx, GOLD, 8 - half, 8 + y, half * 2 + 1, 1);
      rect(ctx, GOLD_LIGHT, 8 - half, 8 + y, 1, 1);
      rect(ctx, GOLD_DARK, 8 + half, 8 + y, 1, 1);
    }
    if (halfWidth < 4) return;
    // Tête de mort frappée
    rect(ctx, GOLD_DARK, 5, 5, 7, 5);
    rect(ctx, GOLD_DARK, 6, 10, 5, 2);
    rect(ctx, GOLD_LIGHT, 6, 7, 2, 2);
    rect(ctx, GOLD_LIGHT, 9, 7, 2, 2);
  });
}

/** Tous les sprites, dessinés une fois au démarrage. */
export function createSprites() {
  return {
    hero: { bare: heroFrames(false), cow: heroFrames(true) },
    enemies: { rat: [rat(0), rat(1)], gargoyle: [gargoyle(0), gargoyle(1)] },
    coin: [coin(6), coin(4), coin(1), coin(4)],
    icons: { 'chaussures-vaches': cowShoeIcon() },
  };
}

function cowShoeIcon(): HTMLCanvasElement {
  return sprite(32, 32, (ctx) => {
    rect(ctx, COW, 8, 4, 12, 20);
    rect(ctx, COW, 8, 15, 18, 9);
    rect(ctx, COW, 26, 18, 3, 6);
    rect(ctx, '#e4d6bd', 8, 21, 21, 3);
    rect(ctx, INK, 8, 7, 5, 6);
    rect(ctx, INK, 10, 6, 5, 4);
    rect(ctx, INK, 16, 14, 6, 4);
    rect(ctx, INK, 18, 17, 6, 3);
    rect(ctx, INK, 9, 18, 4, 3);
    rect(ctx, PINK, 7, 24, 23, 3);
    rect(ctx, PINK_LIGHT, 7, 24, 23, 1);
    for (let x = 8; x < 30; x += 5) rect(ctx, STEEL, x, 27, 2, 3);
    rect(ctx, TARTAN, 7, 4, 14, 2);
    disc(ctx, GOLD, 5, 13, 3);
    rect(ctx, GOLD_LIGHT, 3, 12, 2, 2);
    rect(ctx, GOLD_DARK, 5, 16, 1, 2);
  });
}

export type Sprites = ReturnType<typeof createSprites>;
