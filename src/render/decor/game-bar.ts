import { box, brush, disc, ellipse, fade, halo, hash, mist, paint, seeded, shape, stroke, vertical, type Context, type Painting, type Point } from '../paint';
import { createGeeks, moodOf } from './geeks';
import { signpost } from './land';
import { GROUND_DEPTH, GROUND_RISE, LAYER_HEIGHT as BASE, type Decor, type Layer, type View } from './layer';

const HAZE = '#4d3a5e';
const INK = '#1c1a2a';
const WHITE = '#f6f1e4';
const WALL = '#5d3f63';
const WALL_DARK = '#432d4d';
const WOOD = '#8a5538';
const WOOD_LIGHT = '#b57a4f';
const WOOD_DARK = '#54332f';
const AMBER = '#ffb45e';
const TEAL = '#4fd0b4';
const PINK = '#ff6f9c';
const BOXES = ['#c9483f', '#3f7f9f', '#d98a3c', '#4f8f5f', '#7a55b0', '#d9668a', '#e0cfa8', '#37456e'] as const;

/** Mur de briques de la cave, dans la pénombre. */
function createCellar(width: number, height: number, horizon: number, scale: number): Painting {
  return paint(width, height, scale, (ctx) => {
    box(ctx, vertical(ctx, 0, horizon, '#2e2140', WALL_DARK, WALL), 0, 0, width, height);
    for (let row = 0, y = 0; y < horizon; row++, y += 11) {
      for (let x = (row % 2) * -14; x < width; x += 28) {
        const n = hash(row * 91 + Math.round(x));
        if (n > 0.55) box(ctx, fade(n > 0.8 ? '#7d5478' : '#2e2140', 0.35), x + 1, y + 1, 26, 9);
      }
      stroke(ctx, fade(INK, 0.22), 1, [[0, y], [width, y]]);
    }
  });
}

/** Boîte de jeu rangée de chant ou à plat. */
function gameBox(ctx: Context, x: number, y: number, width: number, height: number, seed: number): void {
  const color = BOXES[Math.floor(hash(seed) * BOXES.length)]!;
  box(ctx, color, x, y - height, width, height);
  box(ctx, fade(WHITE, 0.3), x, y - height, width, 1.4);
  if (height > width) box(ctx, fade(WHITE, 0.75), x + width * 0.25, y - height * 0.72, width * 0.5, height * 0.4);
  else box(ctx, fade(WHITE, 0.75), x + width * 0.2, y - height * 0.7, width * 0.6, height * 0.42);
}

/** Ludothèque du sol au plafond : quatre cents jeux, il manque une pièce à chacun. */
function createShelves(scale: number): Layer {
  const width = 1120;
  const painting = paint(width, BASE + 40, scale, (ctx) => {
    ctx.translate(0, 40);
    for (const [x, columns] of [[20, 4], [470, 3], [800, 4]] as const) {
      const w = columns * 66 + 8;
      box(ctx, WOOD_DARK, x, 6, w, BASE);
      for (let column = 0; column < columns; column++) {
        for (let row = 0; row < 6; row++) {
          const left = x + 8 + column * 66;
          const floor = 48 + row * 41;
          box(ctx, INK, left, floor - 35, 58, 35);
          const seed = x + column * 17 + row * 131;
          if (hash(seed) > 0.4) for (let dx = 0, i = 0; dx < 50; i++) {
            const thick = 6 + hash(seed + i) * 6;
            gameBox(ctx, left + 1 + dx, floor, thick, 22 + hash(seed + i * 3) * 10, seed + i * 7);
            dx += thick + 0.8;
          } else for (let i = 0; i < 4; i++) gameBox(ctx, left + 4 + hash(seed + i) * 8, floor - i * 7.6, 40 + hash(seed + i * 5) * 6, 7, seed + i * 11);
          box(ctx, WOOD, left - 4, floor, 66, 4);
        }
      }
    }
    // Échelle posée là depuis le tournoi
    for (const dx of [0, 24]) stroke(ctx, WOOD_LIGHT, 3.4, [[560 + dx, BASE], [590 + dx * 0.8, 10]]);
    for (let i = 1; i < 10; i++) stroke(ctx, WOOD_LIGHT, 2.6, [[560 + i * 3, BASE - i * 24], [584 + i * 2.6, BASE - i * 24]]);
    // Plan de la taverne et bouclier entre les rayonnages
    for (const x of [386, 744]) {
      shape(ctx, '#aab3c4', [[x - 28, 84], [x, 76], [x + 28, 84], [x + 25, 122], [x, 146], [x - 25, 122]]);
      shape(ctx, '#a33c50', [[x - 23, 88], [x, 81], [x, 139], [x - 21, 119]]);
      shape(ctx, '#37456e', [[x + 23, 88], [x, 81], [x, 139], [x + 21, 119]]);
      for (const side of [-1, 1]) {
        stroke(ctx, WHITE, 3, [[x - side * 40, 142], [x + side * 34, 66]]);
        stroke(ctx, WOOD_DARK, 4, [[x - side * 40, 142], [x - side * 30, 132]]);
      }
    }
    mist(ctx, width, BASE - 130, BASE, 0.55, HAZE);
  });
  return { ...painting, depth: 0.1, chimneys: [] };
}

const NEON = 730;
const CABINETS = [70, 128, 186, 500, 558] as const;

/** Bornes d'arcade et enseigne au néon. */
function createArcade(scale: number): Layer {
  const width = 1060;
  const geek = createGeeks(scale, HAZE, 0.3);
  const painting = paint(width, BASE, scale, (ctx) => {
    box(ctx, vertical(ctx, BASE - 26, BASE, WOOD, WOOD_DARK), 0, BASE - 26, width, 26);
    CABINETS.forEach((x, i) => {
      const color = [PINK, '#3f7f9f', '#d98a3c', '#7a55b0', '#4f8f5f'][i]!;
      shape(ctx, INK, [[x - 25, BASE - 14], [x - 25, BASE - 132], [x + 25, BASE - 132], [x + 25, BASE - 14]]);
      shape(ctx, color, [[x - 22, BASE - 16], [x - 22, BASE - 62], [x + 22, BASE - 62], [x + 22, BASE - 16]]);
      box(ctx, color, x - 22, BASE - 129, 44, 15);
      for (let n = 0; n < 5; n++) box(ctx, WHITE, x - 15 + n * 6.4, BASE - 125 + (n % 2) * 3, 4, 5);
      shape(ctx, '#8d87a6', [[x - 24, BASE - 62], [x - 20, BASE - 72], [x + 20, BASE - 72], [x + 24, BASE - 62]]);
      stroke(ctx, INK, 1.6, [[x - 11, BASE - 66], [x - 11, BASE - 75]]);
      disc(ctx, '#e8503f', x - 11, BASE - 76, 2.6);
      for (const dx of [2, 8, 14]) disc(ctx, [TEAL, AMBER, PINK][(dx - 2) / 6]!, x + dx, BASE - 67, 2);
    });
    // Ardoise
    box(ctx, WOOD_DARK, 330, BASE - 156, 100, 84);
    box(ctx, '#26383a', 334, BASE - 152, 92, 76);
    ctx.fillStyle = WHITE;
    ctx.textAlign = 'center';
    ctx.font = '17px "Pirata One", serif';
    ['Pinte', 'Nachos', 'Déo offert'].forEach((line, i) => ctx.fillText(line, 380, BASE - 128 + i * 21));
    mist(ctx, width, BASE - 60, BASE, 0.25, HAZE);
  });
  return {
    ...painting,
    depth: 0.3,
    chimneys: [],
    animate(ctx, time, isVisible) {
      CABINETS.forEach((x, i) => {
        if (!isVisible(x)) return;
        const glow = ['#6fe0ff', '#8fff9f', PINK, AMBER, '#b79bff'][i]!;
        halo(ctx, glow, x, BASE - 92, 54, 0.4 + Math.sin(time * 9 + i) * 0.05);
        box(ctx, '#10142a', x - 18, BASE - 111, 36, 35);
        // Partie en cours : briques, envahisseurs et vaisseau
        for (let row = 0; row < 3; row++) for (let n = 0; n < 5; n++) {
          if (hash(n + row * 5 + Math.floor(time * 0.7 + i) * 15) > 0.3) box(ctx, glow, x - 15 + n * 6 + Math.sin(time * 2) * 1.6, BASE - 107 + row * 5, 4, 3);
        }
        box(ctx, WHITE, x + Math.sin(time * 3 + i) * 12 - 3, BASE - 80, 6, 2);
        box(ctx, WHITE, x + Math.sin(time * 3 + i) * 12, BASE - 84 - ((time * 24) % 16), 1.2, 3);
        geek(ctx, i * 3 + 2, x + 4, BASE - 10 - Math.abs(Math.sin(time * 7 + i)) * 1.6, 0.96, Math.sin(time * 0.7 + i * 2) > 0.8 ? 'win' : 'pad', -1);
      });
      if ([-120, 0, 120].some((dx) => isVisible(NEON + dx))) {
        const lit = Math.sin(time * 31) + Math.sin(time * 5.3) > -1.75;
        halo(ctx, PINK, NEON, BASE - 146, 140, lit ? 0.4 : 0.1);
        ctx.strokeStyle = lit ? TEAL : '#40566a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(NEON - 92, BASE - 178, 184, 60, 14);
        ctx.stroke();
        ctx.font = '46px "Pirata One", serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = fade(PINK, 0.5);
        if (lit) ctx.strokeText('Bar à jeux', NEON, BASE - 133);
        ctx.fillStyle = lit ? '#ffe3ec' : '#80627a';
        ctx.fillText('Bar à jeux', NEON, BASE - 133);
      }
      // File d'attente au comptoir, sous l'enseigne
      for (let i = 0; i < 5; i++) {
        const x = NEON - 74 + i * 38;
        if (isVisible(x)) geek(ctx, i + 3, x, BASE - 10, 0.96, moodOf(i + 20, time) === 'roll' ? 'drink' : moodOf(i + 20, time), i % 2 ? 1 : -1);
      }
    },
  };
}

/** Montée d'odeurs au-dessus d'une tablée : sueur verdâtre, bière ambrée. */
function drawFumes(ctx: Context, x: number, y: number, seed: number, time: number): void {
  for (let i = 0; i < 5; i++) {
    const age = (time * 0.17 + hash(seed + i * 13)) % 1;
    const beer = i % 2 === 1;
    const color = beer ? '#ffc37a' : '#b8d66a';
    const left = x + (hash(seed + i * 29) - 0.5) * 124;
    const rise = 34 + age * 78;
    const strength = Math.sin(age * Math.PI);
    ctx.strokeStyle = fade(color, 0.6 * strength);
    ctx.lineWidth = 3.4 + age * 3;
    ctx.beginPath();
    for (let step = 0; step <= 12; step++) {
      const t = step / 12;
      ctx.lineTo(left + Math.sin(t * 7 + time * 2.4 + i * 2) * (3 + t * 6), y - rise + 22 - t * 40);
    }
    ctx.stroke();
    ellipse(ctx, fade(color, 0.13 * strength), left, y - rise, 24 + age * 16, 15 + age * 8);
    if (beer) for (const dx of [-7, 8]) disc(ctx, fade('#ffe3b0', 0.7 * strength), left + dx, y - rise - 8 + Math.sin(time * 3 + dx) * 4, 1.8);
  }
}

const TABLES = [170, 480, 800, 1110] as const;

/** Les tablées : jeu de rôle, figurines, cartes, et une tour qui ne tiendra pas. */
function createTables(scale: number): Layer {
  const width = 1280;
  const geek = createGeeks(scale, HAZE, 0.06);
  const top = paint(150, 70, scale, (ctx) => {
    shape(ctx, WOOD_DARK, [[22, 36], [34, 36], [26, 69], [16, 69]]);
    shape(ctx, WOOD_DARK, [[116, 36], [128, 36], [134, 69], [124, 69]]);
    box(ctx, WOOD, 2, 28, 146, 9);
    box(ctx, WOOD_LIGHT, 2, 27, 146, 2.6);
    for (const x of [10, 47, 98, 134]) {
      box(ctx, '#d9862f', x, 16, 7, 11);
      box(ctx, WHITE, x - 0.8, 14, 8.6, 3.4);
    }
  });
  const painting = paint(width, BASE, scale, (ctx) => box(ctx, WOOD_DARK, 0, BASE - 10, width, 10));
  return {
    ...painting,
    depth: 0.6,
    chimneys: [],
    animate(ctx, time, isVisible) {
      TABLES.forEach((x, n) => {
        if (![-80, 0, 80].some((dx) => isVisible(x + dx))) return;
        drawFumes(ctx, x, BASE - 40, n * 50, time);
        for (let i = 0; i < 4; i++) {
          const pose = moodOf(n * 4 + i, time);
          const hop = pose === 'win' ? Math.abs(Math.sin(time * 8)) * 5 : 0;
          geek(ctx, n * 3 + i, x - 57 + i * 38, BASE - 9 - hop, 1.12, pose, i < 2 ? 1 : -1);
        }
        ctx.drawImage(top.image, x - 75, BASE - 70, top.width, top.height);
        const y = BASE - 43;
        if (n === 0) {
          // Écran du maître de jeu et dé qui roule
          for (let i = 0; i < 3; i++) shape(ctx, i % 2 ? '#7a2f3f' : '#a33c50', [[x - 21 + i * 14, y], [x - 21 + i * 14, y - 17], [x - 7 + i * 14, y - 17 + (i % 2) * 2], [x - 7 + i * 14, y]]);
          const roll = (time * 0.6) % 1;
          drawDie(ctx, x + 28 + roll * 14, y - 5 - Math.abs(Math.sin(roll * 9)) * 12 * (1 - roll), 5, roll * 12);
        } else if (n === 1) {
          for (let i = 0; i < 9; i++) {
            const fx = x - 34 + i * 7.6;
            box(ctx, i < 5 ? '#4f8f5f' : '#a33c50', fx, y - 8 - (i % 3) * 2, 3.4, 8 + (i % 3) * 2);
            disc(ctx, WHITE, fx + 1.7, y - 9.6 - (i % 3) * 2, 1.7);
          }
        } else if (n === 2) {
          // Tour de bois, qui penche de plus en plus
          const lean = Math.sin(time * 1.6) * 0.09;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(lean);
          for (let i = 0; i < 11; i++) if (i !== 4 && i !== 7) box(ctx, i % 2 ? '#e3b27c' : '#c99058', -9, -(i + 1) * 4.2, 18, 3.6);
          for (const i of [4, 7]) box(ctx, '#c99058', -9, -(i + 1) * 4.2, 6, 3.6);
          ctx.restore();
        } else {
          for (let i = 0; i < 7; i++) {
            box(ctx, WHITE, x - 32 + i * 9.4, y - 2.4, 7.4, 2.4);
            box(ctx, BOXES[i]!, x - 31 + i * 9.4, y - 4, 7.4, 2);
          }
        }
      });
    },
  };
}

/** Dé à vingt faces, centré en (x, y). */
function drawDie(ctx: Context, x: number, y: number, size: number, turn: number, light = '#e8705f', face = '#ff9a80', edge = '#8f2f38'): void {
  const at = (angle: number, reach: number): Point => [x + Math.sin(turn + angle) * reach, y - Math.cos(turn + angle) * reach];
  const rim = Array.from({ length: 6 }, (_, i) => at((i * Math.PI) / 3, size));
  const inner = [0, 1, 2].map((i) => at((i * Math.PI * 2) / 3, size * 0.58));
  shape(ctx, light, rim);
  shape(ctx, face, inner);
  inner.forEach((corner, i) => {
    for (const j of [i * 2 - 1, i * 2, i * 2 + 1]) stroke(ctx, edge, Math.max(0.6, size * 0.05), [corner, rim[(j + 6) % 6]!]);
    stroke(ctx, edge, Math.max(0.6, size * 0.05), [corner, inner[(i + 1) % 3]!]);
  });
}

/** Devant : piles de boîtes, chopes vides et sacs à dos. */
function createFront(scale: number): Layer {
  const width = 1500;
  const painting = paint(width, BASE, scale, (ctx) => {
    signpost(ctx, 210, ['Bar à jeux'], { board: WOOD_LIGHT, shade: WOOD_DARK, ink: INK });
    for (const [x, count] of [[470, 7], [560, 4], [1080, 8]] as const) {
      for (let i = 0; i < count; i++) gameBox(ctx, x - 26 + (hash(x + i) - 0.5) * 12, BASE - i * 9, 52, 8.4, x + i * 7);
    }
    // Chopes oubliées et flaque
    for (const x of [700, 1320]) {
      ellipse(ctx, fade('#e8a044', 0.75), x + 12, BASE - 1, 44, 3.4);
      for (const dx of [-12, 6, 28]) {
        ctx.strokeStyle = '#cfc6d6';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + dx + 8, BASE - 14, 4, 8);
        box(ctx, fade('#e6def0', 0.85), x + dx, BASE - 17, 9, 17);
        box(ctx, '#d9862f', x + dx + 1, BASE - 6, 7, 5);
      }
    }
    // Sac à dos couvert de badges
    for (const x of [880]) {
      ctx.fillStyle = '#37456e';
      ctx.beginPath();
      ctx.roundRect(x - 20, BASE - 44, 40, 44, 12);
      ctx.fill();
      box(ctx, '#2a3557', x - 14, BASE - 20, 28, 17);
      for (const [dx, dy, color] of [[-10, 34, PINK], [2, 37, AMBER], [11, 31, TEAL], [-3, 27, WHITE]] as const) disc(ctx, color, x + dx, BASE - dy, 3.2);
    }
  });
  return { ...painting, depth: 1, chimneys: [] };
}

/** Parquet collant, et tout ce qui a roulé entre les lattes. */
function createGround(scale: number): Painting {
  const width = 960;
  return paint(width, GROUND_DEPTH + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    const random = seeded(77);
    box(ctx, vertical(ctx, 10, GROUND_DEPTH, '#4b3550', '#33253f', '#1f182b'), 0, 0, width, GROUND_DEPTH);
    // Pièces perdues sous le plancher
    for (let i = 0; i < 46; i++) {
      const x = 16 + random() * (width - 32);
      const y = 24 + random() * 48;
      const color = BOXES[i % BOXES.length]!;
      if (i % 4 === 0) drawDie(ctx, x, y, 6.4, random() * 6, color, fade(WHITE, 0.45), INK);
      else if (i % 4 === 1) {
        disc(ctx, color, x, y - 5, 2.8);
        shape(ctx, color, [[x - 1.6, y - 4], [x + 1.6, y - 4], [x + 4, y + 4], [x - 4, y + 4]]);
      } else if (i % 4 === 2) {
        box(ctx, WHITE, x - 4.4, y - 4.4, 8.8, 8.8);
        for (const [dx, dy] of [[-2, -2], [2, 2], [0, 0], [2, -2], [-2, 2]] as const) disc(ctx, INK, x + dx, y + dy, 0.9);
      } else {
        box(ctx, color, x - 4, y - 6, 8, 12);
        box(ctx, WHITE, x - 2.6, y - 4.6, 5.2, 9.2);
      }
    }
    box(ctx, WOOD_DARK, 0, 0, width, 14);
    for (let x = 0; x < width; x += 48) {
      box(ctx, (x / 48) % 2 ? WOOD : '#7c4a33', x, 0, 47, 9);
      for (const dx of [4, 43]) disc(ctx, WOOD_DARK, x + dx, 5, 0.9);
    }
    brush(ctx, random, 50, [fade('#e8a044', 0.25)], 0, 2, width - 34, 6, 0);
    box(ctx, WOOD_LIGHT, 0, -0.6, width, 2.2);
  });
}

function createForeground(scale: number): Layer {
  const width = 1500;
  const height = 76;
  const color = '#17121f';
  const painting = paint(width, height, scale, (ctx) => {
    for (const [x, tall] of [[120, 40], [230, 24], [780, 46], [1190, 30]] as const) {
      // Meeples géants posés au bord de la table
      disc(ctx, color, x, height - tall - 10, tall * 0.3);
      shape(ctx, color, [[x - tall * 0.2, height - tall], [x + tall * 0.2, height - tall], [x + tall * 0.72, height - tall * 0.66], [x + tall * 0.3, height - tall * 0.5], [x + tall * 0.55, height], [x - tall * 0.55, height], [x - tall * 0.3, height - tall * 0.5], [x - tall * 0.72, height - tall * 0.66]]);
    }
    for (const x of [480, 1000, 1390]) drawDie(ctx, x, height - 14, 24, x, color, '#221a2e', '#33283f');
    box(ctx, color, 0, height - 8, width, 8);
  });
  return { ...painting, depth: 1.5, chimneys: [] };
}

/** Basse, une pile de boîtes de jeu ; haute, une étagère sur équerres. */
function createPlatform(width: number, height: number, scale: number): Painting {
  return paint(width, height + GROUND_RISE, scale, (ctx) => {
    ctx.translate(0, GROUND_RISE);
    if (height > 60) {
      for (const x of [5, width - 13]) {
        box(ctx, WOOD_DARK, x, 6, 8, height);
        box(ctx, WOOD, x + 1.4, 6, 2, height);
      }
      stroke(ctx, WOOD, 4.4, [[10, 44], [36, 12]]);
      stroke(ctx, WOOD, 4.4, [[width - 10, 44], [width - 36, 12]]);
      for (let x = 24, i = 0; x < width - 24; x += 13, i++) shape(ctx, [PINK, TEAL, AMBER][i % 3]!, [[x - 6, 12], [x + 6, 12], [x, 23]]);
      box(ctx, WOOD, 0, 0, width, 12);
    } else {
      const rows = Math.max(1, Math.round(height / 11));
      for (let row = 0; row < rows; row++) gameBox(ctx, 2 + (row ? hash(row + width) * 6 : 0), ((row + 1) * height) / rows, width - 8, height / rows - 0.8, row * 5 + width);
    }
    box(ctx, WHITE, 0, -0.6, width, 2.6);
  });
}

/** Lustre du lieu : un dé à vingt faces lumineux, suspendu au plafond, qui tourne lentement. */
function drawChandelier(ctx: Context, x: number, groundY: number, time: number): void {
  const y = groundY - 206;
  const sway = Math.sin(time * 0.6) * 0.03;
  ctx.save();
  ctx.translate(x, y - 160);
  ctx.rotate(sway);
  for (const dx of [-1.6, 1.6]) stroke(ctx, INK, 1.2, [[dx * 4, 0], [dx, 128]]);
  halo(ctx, AMBER, 0, 160, 130, 0.5);
  drawDie(ctx, 0, 160, 36, Math.sin(time * 0.25) * 0.5, '#f0a24a', '#ffe0a0', '#8f4f2a');
  ctx.fillStyle = '#7a3f24';
  ctx.font = '20px "Pirata One", serif';
  ctx.textAlign = 'center';
  ctx.fillText('20', 0, 166);
  ctx.restore();
}

/** Relents qui flottent dans toute la salle, et mousses qui montent. */
function drawAir(ctx: Context, { width, height, camera, time }: View): void {
  for (let i = 0; i < 7; i++) {
    const span = width + 260;
    const x = ((((hash(i) * span + time * (6 + i) - camera * 0.4) % span) + span) % span) - 130;
    const y = height * (0.36 + hash(i + 30) * 0.24) + Math.sin(time * 0.5 + i) * 8;
    ellipse(ctx, fade(i % 2 ? '#ffc37a' : '#b8d66a', 0.075), x, y, 104, 20);
    ellipse(ctx, fade(i % 2 ? '#ffc37a' : '#b8d66a', 0.075), x + 34, y - 9, 66, 14);
  }
}

/** Bar à jeux : une cave, quatre tablées, aucune fenêtre. */
export function createGameBar(scale: number): Decor {
  return {
    layers: [createShelves, createArcade, createTables, createFront].map((create) => create(scale)),
    foreground: createForeground(scale),
    ground: createGround(scale),
    haze: HAZE,
    dust: ['#e8d3b0', '#b89a86', '#d9862f'],
    snowy: false,
    sky: (width, height, horizon) => createCellar(width, height, horizon, scale),
    platform: (width, height) => createPlatform(width, height, scale),
    drawLandmark: drawChandelier,
    drawWeather: drawAir,
  };
}
