export interface Light {
  x: number;
  y: number;
}

/** Bande de décor qui se répète à l'horizontale, posée sur la ligne du sol. */
export interface Layer {
  image: HTMLCanvasElement;
  /** 0 : immobile comme le ciel. 1 : solidaire du sol. Au-delà : plus proche que le héros. */
  depth: number;
  /** Flammes animées, en coordonnées de l'image. */
  flames: Light[];
  /** Cheminées d'où monte de la fumée, en coordonnées de l'image. */
  chimneys: Light[];
}

export const LAYER_HEIGHT = 300;
