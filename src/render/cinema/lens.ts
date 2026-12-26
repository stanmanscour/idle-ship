import { CALM } from '../motion';
import type { Context } from '../paint';
import { createTexture, Pass, Target, type GL } from './gl';
import type { Look } from './looks';
import { MATTER_SIZE, matterMap } from './matter';
import type { Quality } from './quality';
import { BLOOM_DOWN, BLOOM_UP, FINISH, FLAT_LIGHTING, LIGHTING, SHAFT_SOURCE, SHAFTS, TEMPORAL } from './shaders';
import { SkylightReader, type Skylight } from './skylight';

/** Du plus lointain au plus proche. `overlay` porte les textes, que la lumière ne touche pas. */
export const PLANES = ['back', 'mid', 'stage', 'actors', 'front', 'overlay'] as const;
export type Plane = (typeof PLANES)[number];

const BLOOM_LEVELS = 5;
/** Part d'image où l'obturateur reste ouvert : un peu moins qu'au cinéma, pour que la course reste nette. */
const SHUTTER = 0.32;
const MEMORY = 0.72;
const SHAFT_SHRINK = 4;
/** Secondes entre deux lectures d'un ciel changeant. */
const SKY_REFRESH = 1.5;

export interface Shot {
  /** Taille de l'image et ligne du sol, en unités de jeu. */
  width: number;
  height: number;
  groundY: number;
  camera: number;
  /** Où est l'héroïne à l'écran. */
  hero: { x: number; y: number };
  time: number;
  haze: string;
}

const rgb = (color: string): [number, number, number] => [1, 3, 5].map((i) => (parseInt(color.slice(i, i + 2), 16) / 255) ** 2.2) as [number, number, number];

/** Pellicule du jeu : reçoit les plans peints et en tire une image éclairée. */
export class Lens {
  readonly canvas = document.createElement('canvas');
  readonly planes: Record<Plane, Context>;
  /** Vrai une fois la carte graphique perdue : cette pellicule ne montrera plus rien. */
  lost = false;
  private gl: GL;
  private flat: boolean;
  private textures = new Map<HTMLCanvasElement, WebGLTexture>();
  private env: WebGLTexture;
  private matter: WebGLTexture;
  private passes: Record<'source' | 'shafts' | 'lighting' | 'temporal' | 'down' | 'up' | 'finish', Pass>;
  private lit!: Target;
  private history: Target[] = [];
  private rays!: [Target, Target];
  private down: Target[] = [];
  private up: Target[] = [];
  private reader = new SkylightReader();
  private skylight: Skylight | undefined;
  private readAt = 0;
  private look!: Look;
  private last: Shot | undefined;

  constructor(quality: Exclude<Quality, 'peint'>) {
    this.flat = quality === 'leger';
    const gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('Rendu impossible : WebGL 2 absent');
    this.gl = gl;
    this.canvas.addEventListener('webglcontextlost', () => (this.lost = true));

    const sheet = (alpha: boolean) => document.createElement('canvas').getContext('2d', { alpha })!;
    const back = sheet(false);
    const overlay = sheet(true);
    this.planes = this.flat
      ? { back, mid: back, stage: back, actors: back, front: back, overlay }
      : { back, mid: sheet(true), stage: sheet(true), actors: sheet(true), front: sheet(true), overlay };
    for (const { canvas } of this.sheets) this.textures.set(canvas, createTexture(gl, { mipmaps: this.isMipmapped(canvas) }));
    this.env = createTexture(gl, { mipmaps: true });
    this.matter = createTexture(gl, { mipmaps: true, repeat: true });
    this.passes = {
      source: new Pass(gl, SHAFT_SOURCE(this.flat)),
      shafts: new Pass(gl, SHAFTS),
      lighting: new Pass(gl, this.flat ? FLAT_LIGHTING : LIGHTING),
      temporal: new Pass(gl, TEMPORAL),
      down: new Pass(gl, BLOOM_DOWN),
      up: new Pass(gl, BLOOM_UP),
      finish: new Pass(gl, FINISH),
    };
  }

  /** Chaque feuille une seule fois, même si plusieurs plans la partagent. */
  private get sheets(): Context[] {
    return [...new Set(Object.values(this.planes))];
  }

  /** Les reflets et les ombres ont besoin de versions floues du fond et des personnages. */
  private isMipmapped(canvas: HTMLCanvasElement): boolean {
    return !this.flat && (canvas === this.planes.back.canvas || canvas === this.planes.actors.canvas);
  }

  resize(width: number, height: number): void {
    for (const ctx of this.sheets) {
      ctx.canvas.width = width;
      ctx.canvas.height = height;
      ctx.imageSmoothingQuality = 'high';
    }
    this.canvas.width = width;
    this.canvas.height = height;
    const { gl } = this;
    for (const target of [this.lit, ...this.history, ...(this.rays ?? []), ...this.down, ...this.up]) target?.dispose();
    const shrunk = (by: number) => new Target(gl, Math.max(1, Math.ceil(width / by)), Math.max(1, Math.ceil(height / by)));
    this.lit = new Target(gl, width, height, this.flat ? 1 : 2);
    this.history = this.flat ? [] : [shrunk(1), shrunk(1)];
    this.rays = [shrunk(SHAFT_SHRINK), shrunk(SHAFT_SHRINK)];
    this.down = Array.from({ length: BLOOM_LEVELS }, (_, i) => shrunk(4 * 2 ** i));
    this.up = Array.from({ length: BLOOM_LEVELS - 1 }, (_, i) => shrunk(4 * 2 ** i));
    this.last = undefined;
    this.skylight = undefined;
  }

  /** Change de monde : nouvelles matières, et une lumière à relire dans le nouveau ciel. */
  enter(look: Look): void {
    const { gl } = this;
    this.look = look;
    this.skylight = undefined;
    this.last = undefined;
    gl.bindTexture(gl.TEXTURE_2D, this.matter);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MATTER_SIZE, MATTER_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, matterMap(look.matter));
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  /** Efface les plans avant de peindre l'image suivante. */
  clear(): void {
    for (const ctx of this.sheets) {
      if (ctx === this.planes.back) continue;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }

  develop(shot: Shot): void {
    const { gl, look, passes } = this;
    this.readSky(shot);
    this.upload();
    const { sun, mean } = this.skylight!;
    const at = (plane: Plane) => this.textures.get(this.planes[plane].canvas)!;
    const size = [shot.width, shot.height];
    const planes = { uBack: at('back'), uMid: at('mid'), uStage: at('stage'), uActors: at('actors'), uFront: at('front') };
    const light = { uSun: [sun.x, sun.y], uSize: size, uMean: mean, uTime: shot.time };

    const [source, shafts] = this.rays;
    passes.source.run(source, { ...planes, ...light });
    passes.shafts.run(shafts, { ...light, uSource: source.texture });

    const last = this.last ?? shot;
    const slide = (shot.camera - last.camera) / shot.width;
    const drop = (shot.groundY - last.groundY) / shot.height;
    const rays = look.rays * sun.strength;
    if (this.flat) passes.lighting.run(this.lit, { uBack: planes.uBack, uShafts: shafts.texture, uMean: mean, uRays: rays });
    else {
      passes.lighting.run(this.lit, {
        ...planes,
        ...light,
        uShafts: shafts.texture,
        uGlowing: this.up.at(-1)!.texture,
        uEnv: this.env,
        uMatter: this.matter,
        uSunColor: sun.color,
        uSunForce: sun.strength,
        uHaze: rgb(shot.haze),
        uWater: look.water ? [look.water.top, look.water.bottom] : [-1, 0],
        uWaterColor: rgb(look.water?.color ?? '#000000'),
        uHero: [shot.hero.x, shot.hero.y - 24, 0, (shot.hero.y - last.hero.y) / shot.height],
        uScale: this.canvas.width / shot.width,
        uGround: shot.groundY,
        uCamera: shot.camera,
        uRelief: look.relief,
        uPolish: look.polish,
        uFog: look.fog,
        uRays: rays,
        uSlide: [-slide * 0.04, -slide * 0.5, -slide, -slide * 1.4],
        uDrop: drop,
      });
    }

    let image = this.lit.texture;
    if (!this.flat) {
      const [past, present] = this.history as [Target, Target];
      passes.temporal.run(present, { uCurrent: image, uVelocity: this.lit.textures[1]!, uHistory: past.texture, uPixel: this.pixel(this.lit), uMemory: this.last ? MEMORY : 0 });
      this.history.reverse();
      image = present.texture;
    }

    let wide = image;
    this.down.forEach((target, i) => {
      passes.down.run(target, { uSource: wide, uPixel: this.pixel(target), uThreshold: i === 0 ? 0.92 : -1 });
      wide = target.texture;
    });
    for (let i = this.up.length - 1; i >= 0; i--) {
      passes.up.run(this.up[i], { uWide: wide, uSharp: this.down[i]!.texture, uPixel: this.pixel(this.down[i + 1]!) });
      wide = this.up[i]!.texture;
    }

    passes.finish.run(undefined, {
      uImage: image,
      uVelocity: this.lit.textures.at(-1)!,
      uBloom: wide,
      uOverlay: at('overlay'),
      uSize: size,
      uTime: shot.time,
      uShutter: this.flat || CALM ? 0 : SHUTTER,
      uGlow: look.bloom * 0.32,
      uExposure: look.exposure,
      uContrast: look.contrast,
      uVignette: look.vignette,
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.last = shot;
  }

  dispose(): void {
    this.canvas.remove();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    for (const { canvas } of this.sheets) canvas.width = canvas.height = 0;
  }

  private pixel(target: Target): [number, number] {
    return [1 / target.width, 1 / target.height];
  }

  private readSky(shot: Shot): void {
    if (this.skylight && !(this.look.living && shot.time - this.readAt > SKY_REFRESH)) return;
    const { gl } = this;
    this.readAt = shot.time;
    this.skylight = this.reader.read(this.planes.back.canvas, shot.groundY / shot.height);
    const { width, height, pixels } = this.skylight;
    gl.bindTexture(gl.TEXTURE_2D, this.env);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.FLOAT, pixels);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  private upload(): void {
    const { gl } = this;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [canvas, texture] of this.textures) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      if (this.isMipmapped(canvas)) gl.generateMipmap(gl.TEXTURE_2D);
    }
  }
}
