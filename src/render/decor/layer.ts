import type { Context, Painting, Point } from '../paint';

/** Bande de décor qui se répète à l'horizontale, posée sur la ligne du sol. */
export interface Layer extends Painting {
  /** 0 : immobile comme le ciel. 1 : solidaire du sol. Au-delà : plus proche que l'héroïne. */
  depth: number;
  /** Bouches de cheminées, en coordonnées du décor. */
  chimneys: Point[];
  /** Dessine ce qui bouge dans ce plan. L'origine est le coin haut gauche d'une copie du décor, `heroX` la place de l'héroïne dans ce repère. */
  animate?(ctx: Context, time: number, isVisible: (x: number) => boolean, heroX: number): void;
}

export const LAYER_HEIGHT = 270;
export const GROUND_DEPTH = 84;
/** Ce qui dépasse de la ligne du sol, dans l'image du sol et des plateformes. */
export const GROUND_RISE = 6;

export interface View {
  width: number;
  height: number;
  /** Abscisse du monde au bord gauche de l'écran. */
  camera: number;
  time: number;
}

export interface Birds {
  body: string;
  wing: string;
  beak: string;
}

/** Tout ce qui change d'un univers à l'autre. */
export interface Decor {
  /** Du plus lointain au plus proche. Le monument s'intercale après le premier. */
  layers: Layer[];
  foreground: Layer;
  ground: Painting;
  /** Couleur de la brume posée au pied du monument. */
  haze: string;
  /** Ce que soulèvent les pas et les chutes. */
  dust: string[];
  snowy: boolean;
  /** Décor clair : les textes posés dessus passent en sombre. */
  bright?: boolean;
  /** Couleurs des herbes du bord du chemin, qui se couchent au passage de l'héroïne. */
  grass?: readonly string[];
  /** Oiseaux posés sur le chemin. */
  birds?: Birds;
  sky(width: number, height: number, horizon: number): Painting;
  platform(width: number, height: number): Painting;
  /** Grand motif fixe à l'horizon, toujours en vue. */
  drawLandmark(ctx: Context, x: number, groundY: number, time: number): void;
  /** Monument plus proche, posé sur le rivage, devant le troisième plan. */
  drawShoreLandmark?(ctx: Context, x: number, groundY: number): void;
  /** Astres mobiles, entre le ciel peint et le premier plan de décor. */
  drawHeavens?(ctx: Context, view: View, horizon: number): void;
  /** Pénombre posée sur le décor, derrière les personnages et les pièces. */
  drawVeil?(ctx: Context, view: View, groundY: number): void;
  drawWeather(ctx: Context, view: View): void;
}
