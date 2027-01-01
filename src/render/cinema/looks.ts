import type { UniverseId } from '../../game/universes';
import type { Matter } from './matter';

/** Étendue d'eau peinte dans le décor, reconnue à sa couleur. Hauteurs au-dessus du sol, en unités de jeu. */
export interface Water {
  top: number;
  bottom: number;
  color: string;
}

/** Réglages de la lumière et des matières d'un monde. Le reste (soleil, teintes) se lit dans son ciel. */
export interface Look {
  /** Matière du sol et des plateformes. */
  matter: Matter;
  /** Force du relief de cette matière. */
  relief: number;
  /** Poli du sol : 0 ne renvoie rien, 1 est un miroir. */
  polish: number;
  water?: Water;
  fog: number;
  rays: number;
  bloom: number;
  exposure: number;
  contrast: number;
  vignette: number;
  /** Le ciel change au fil du temps : la lumière est relue régulièrement. */
  living?: boolean;
}

const OUTDOORS: Look = { matter: 'terre', relief: 0.7, polish: 0, fog: 0.2, rays: 0.5, bloom: 0.5, exposure: 1, contrast: 0.38, vignette: 0.22 };
const INDOORS: Look = { matter: 'bois', relief: 0.35, polish: 0.4, fog: 0.12, rays: 0.4, bloom: 0.55, exposure: 1, contrast: 0.38, vignette: 0.3 };

export const LOOKS: Record<UniverseId, Look> = {
  cochonat: OUTDOORS,
  'science-po': { ...INDOORS, matter: 'lisse', polish: 0.45, rays: 0.7, fog: 0.08, contrast: 0.3, vignette: 0.16 },
  hiver: { ...OUTDOORS, matter: 'neige', bloom: 0.35, exposure: 0.96, relief: 0.5, polish: 0.08, water: { top: 40, bottom: 0, color: '#a9c6e8' } },
  'pays-du-cafe': OUTDOORS,
  lyon: { ...OUTDOORS, matter: 'pierre', polish: 0.15 },
  peyredragon: { ...OUTDOORS, matter: 'pierre', relief: 1, polish: 0.2, fog: 0.48, rays: 1.1, bloom: 0.8, contrast: 0.42, vignette: 0.32, water: { top: 46, bottom: 0, color: '#7e8f9b' } },
  rituel: { ...INDOORS, matter: 'pierre', polish: 0.55, fog: 0.4, bloom: 0.8, vignette: 0.36 },
  tunnel: { ...INDOORS, matter: 'pierre', polish: 0.4, fog: 0.25 },
  'bar-a-jeux': { ...INDOORS, fog: 0.25 },
  '2026-sans-stan': { ...INDOORS, matter: 'lisse', relief: 0, polish: 0.55, fog: 0, rays: 0, bloom: 0, exposure: 0.88, contrast: 0.1, vignette: 0.06 },
  'plage-du-maroc': { ...OUTDOORS, matter: 'sable', water: { top: 90, bottom: 0, color: '#4fb0bc' } },
  'croix-rousse': { ...OUTDOORS, matter: 'pierre', polish: 0.1, water: { top: 46, bottom: 0, color: '#74aab0' } },
  ecritoire: { ...INDOORS, bloom: 0.3, rays: 0.2, fog: 0, exposure: 0.92 },
  odyssee: { ...OUTDOORS, matter: 'sable', rays: 0.8, water: { top: 90, bottom: 0, color: '#8c5a72' } },
  meze: { ...OUTDOORS, matter: 'pierre', water: { top: 90, bottom: 0, color: '#8fc0cf' } },
  randonnee: { ...OUTDOORS, rays: 0.65, fog: 0.22, living: true },
  'lune-bleue': { ...OUTDOORS, bloom: 0.8, fog: 0.45 },
  'foret-scintillante': { ...OUTDOORS, bloom: 0.6, fog: 0.22, rays: 0.55, exposure: 0.95 },
  famille: { ...OUTDOORS, fog: 0.1, exposure: 0.94 },
  contrevent: { ...OUTDOORS, matter: 'sable', fog: 0.3 },
  'apres-ski': { ...INDOORS, matter: 'neige', polish: 0.25 },
  stade: { ...OUTDOORS, fog: 0.12 },
  soiree: { ...INDOORS, polish: 0.55, bloom: 0.8, fog: 0.22 },
  'prime-time': { ...OUTDOORS, matter: 'pierre', polish: 0.3, fog: 0.26, rays: 0.15, bloom: 0.75, vignette: 0.34 },
  'cringe-sur-saone': { ...OUTDOORS, matter: 'lisse', polish: 0.25, fog: 0.12, bloom: 0.45, exposure: 0.95, contrast: 0.3, vignette: 0.12, water: { top: 46, bottom: 0, color: '#f09ec9' } },
};
