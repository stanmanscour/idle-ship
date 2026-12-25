import type { Painting, Point } from '../paint';

/** Bande de décor qui se répète à l'horizontale, posée sur la ligne du sol. */
export interface Layer extends Painting {
  /** 0 : immobile comme le ciel. 1 : solidaire du sol. Au-delà : plus proche que l'héroïne. */
  depth: number;
  /** Bouches de cheminées, en coordonnées du décor. */
  chimneys: Point[];
}

export const LAYER_HEIGHT = 270;
