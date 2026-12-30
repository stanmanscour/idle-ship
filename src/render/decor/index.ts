import type { UniverseId } from '../../game/universes';
import { createBlank } from './blank';
import { createCandyland } from './candyland';
import { createCochonat } from './cochonat';
import { createCoffeeLand } from './coffee-land';
import { createCroixRousse } from './croix-rousse';
import { createDragonstone } from './dragonstone';
import { createFamily } from './family';
import { createGameBar } from './game-bar';
import { createGlimmerForest } from './glimmer-forest';
import { createHike } from './hike';
import { createLyon } from './lyon';
import { createMeze } from './meze';
import { createMoonJungle } from './moon-jungle';
import { createMorocco } from './morocco';
import { createOdyssey } from './odyssey';
import { createParty } from './party';
import { createRitual } from './ritual';
import { createScriptorium } from './scriptorium';
import { createSciencePo } from './science-po';
import { createSkiBar } from './ski-bar';
import { createStadium } from './stadium';
import { createSuburb } from './suburb';
import { createTunnel } from './tunnel';
import { createWindward } from './windward';
import { createWinter } from './winter';
import type { Decor } from './layer';

/** Construit le décor de chaque univers, à l'échelle demandée. */
export const DECORS: Record<UniverseId, (scale: number) => Decor> = {
  hiver: createWinter,
  cochonat: createCochonat,
  'pays-du-cafe': createCoffeeLand,
  lyon: createLyon,
  peyredragon: createDragonstone,
  'plage-du-maroc': createMorocco,
  'croix-rousse': createCroixRousse,
  ecritoire: createScriptorium,
  meze: createMeze,
  odyssee: createOdyssey,
  'science-po': createSciencePo,
  tunnel: createTunnel,
  'bar-a-jeux': createGameBar,
  rituel: createRitual,
  randonnee: createHike,
  'lune-bleue': createMoonJungle,
  'foret-scintillante': createGlimmerForest,
  stade: createStadium,
  soiree: createParty,
  'prime-time': createSuburb,
  'cringe-sur-saone': createCandyland,
  contrevent: createWindward,
  'apres-ski': createSkiBar,
  famille: createFamily,
  '2026-sans-stan': createBlank,
};
