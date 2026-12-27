import { hash, noise } from '../render/paint';

const PAPER = '#141110';
const CREASE = '#cfc4b4';
const LINE = '#dc5a3c';
/** Au-delà, la finesse ne se voit plus et la mémoire s'envole. */
const SHARPEST = 2;

type Ctx = CanvasRenderingContext2D;

/** Distance au bord de la fenêtre arrondie : négative dans le papier, positive dans l'image. */
function depth(x: number, y: number, width: number, height: number, band: number, radius: number): number {
  const dx = Math.abs(x - width / 2) - (width / 2 - band - radius);
  const dy = Math.abs(y - height / 2) - (height / 2 - band - radius);
  return radius - Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - Math.min(Math.max(dx, dy), 0);
}

/** Papier noir dont le bord s'effrite en grain sur l'image. */
function drawPaper(ctx: Ctx, width: number, height: number, band: number, radius: number, bite: number): void {
  const grain = document.createElement('canvas');
  grain.width = width;
  grain.height = height;
  const pen = grain.getContext('2d')!;
  const image = pen.createImageData(width, height);
  const reach = band + radius;
  for (let y = 0; y < height; y++) {
    const edge = y < reach || y >= height - reach;
    for (let x = 0; x < width; x++) {
      if (!edge && x === reach) x = Math.max(x, width - reach);
      const inside = depth(x + 0.5, y + 0.5, width, height, band, radius);
      if (inside > bite) continue;
      // Par plaques : le bord est presque net ici, rongé là
      const along = noise((x + y * 1.7) / 46) * 0.65 + noise((x - y * 1.3) / 13 + 90) * 0.35;
      const speck = hash(x * 1.37 + y * 71.9);
      if (inside > 0 && speck > (1 - inside / (bite * (0.12 + along * 0.95))) * 0.95) continue;
      const tone = (hash(x * 3.1 + y * 17.3) - 0.5) * 9 + noise(x / 5 + 40) * 7;
      image.data.set([20 + tone, 17 + tone, 16 + tone, 255], (y * width + x) * 4);
    }
  }
  pen.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(grain, 0, 0);
}

/** Craquelures claires, nées au bord de l'écran. */
function drawCreases(ctx: Ctx, width: number, height: number, band: number): void {
  const perimeter = 2 * (width + height);
  ctx.lineWidth = 0.7;
  for (let i = 0; i < perimeter / 34; i++) {
    const at = hash(i + 3) * perimeter;
    const across = hash(i + 50) * band;
    let [x, y] = at < width ? [at, across] : at < width + height ? [width - across, at - width] : at < 2 * width + height ? [at - width - height, height - across] : [across, at - 2 * width - height];
    let angle = hash(i + 7) * Math.PI * 2;
    ctx.globalAlpha = 0.12 + hash(i + 11) * 0.3;
    ctx.strokeStyle = CREASE;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let step = 0; step < 7; step++) {
      angle += (hash(i * 13 + step) - 0.5) * 1.9;
      x += Math.cos(angle) * band * 0.2;
      y += Math.sin(angle) * band * 0.2;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Deux filets parallèles, qui se rejoignent en boucle de part et d'autre d'une ouverture en haut et en bas. */
function drawFillets(ctx: Ctx, width: number, height: number, band: number, radius: number): void {
  const weight = Math.max(1.1, band * 0.075);
  const outer = band * 0.26;
  const inner = band * 0.6;
  const gap = Math.min(width * 0.09, 74);
  const middle = width / 2;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = weight;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const x = (inset: number) => middle + side * (middle - inset);
    const start = middle + side * gap;
    const turn = (inner - outer) / 2;
    const corner = (inset: number) => radius + (band - inset) * 0.7;
    ctx.beginPath();
    ctx.moveTo(start, outer);
    ctx.arcTo(x(outer), outer, x(outer), height / 2, corner(outer));
    ctx.arcTo(x(outer), height - outer, start, height - outer, corner(outer));
    ctx.lineTo(start, height - outer);
    ctx.arc(start, height - outer - turn, turn, Math.PI / 2, -Math.PI / 2, side > 0);
    ctx.lineTo(start, height - inner);
    ctx.arcTo(x(inner), height - inner, x(inner), height / 2, corner(inner));
    ctx.arcTo(x(inner), inner, start, inner, corner(inner));
    ctx.lineTo(start, inner);
    ctx.arc(start, inner - turn, turn, Math.PI / 2, -Math.PI / 2, side > 0);
    ctx.stroke();
  }
  // Losanges au milieu des ouvertures
  ctx.fillStyle = LINE;
  for (const y of [(outer + inner) / 2, height - (outer + inner) / 2]) {
    for (const [offset, size] of [[-gap * 0.42, 0.11], [0, 0.2], [gap * 0.42, 0.11]] as const) {
      const r = band * size;
      ctx.beginPath();
      ctx.moveTo(middle + offset, y - r);
      ctx.lineTo(middle + offset + r, y);
      ctx.lineTo(middle + offset, y + r);
      ctx.lineTo(middle + offset - r, y);
      ctx.fill();
    }
  }
  // Encre partie par endroits
  ctx.fillStyle = PAPER;
  const perimeter = 2 * (width + height);
  for (let i = 0; i < perimeter * 0.9; i++) {
    const at = hash(i * 1.7) * perimeter;
    if (noise(at / 38 + 12) < 0.45 && hash(i + 5) > 0.25) continue;
    const across = outer - weight + hash(i * 2.3 + 1) * (inner - outer + weight * 2);
    const [x, y] = at < width ? [at, across] : at < width + height ? [width - across, at - width] : at < 2 * width + height ? [at - width - height, height - across] : [across, at - 2 * width - height];
    const size = 0.6 + hash(i + 31) * weight * 0.75;
    ctx.fillRect(x, y, size, size);
  }
}

/** Contour d'affiche usée autour de la page. Sa largeur vient de `--frame`, et le jeu tient à l'intérieur. */
export function hangFrame(canvas: HTMLCanvasElement): void {
  let drawn = '';
  const draw = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const sharpness = Math.min(SHARPEST, window.devicePixelRatio);
    const size = [width, height, sharpness].join();
    if (size === drawn || !width || !height) return;
    drawn = size;
    canvas.width = Math.round(width * sharpness);
    canvas.height = Math.round(height * sharpness);
    const band = parseFloat(getComputedStyle(canvas).getPropertyValue('--frame'));
    const radius = band * 0.75;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(canvas.width / width, canvas.height / height);
    drawPaper(ctx, width, height, band, radius, band * 0.55);
    drawCreases(ctx, width, height, band);
    drawFillets(ctx, width, height, band, radius);
  };
  new ResizeObserver(draw).observe(canvas);
}
