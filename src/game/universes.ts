import type { ColossusKind } from './world';

/** Univers, dans l'ordre où ils se débloquent. Un `id` ne change jamais : les sauvegardes s'y réfèrent. `welcome` : ce que dit l'héroïne en arrivant. */
export const UNIVERSES = [
  { id: 'cochonat', name: 'Cochonat', welcome: 'Coucou maman et papa' },
  { id: 'science-po', name: 'Science po', welcome: 'Je suis sûrement la plus intelligente de la pièce' },
  { id: 'hiver', name: 'Canada', welcome: 'Retour au Québec' },
  { id: 'pays-du-cafe', name: 'Rwanda', welcome: 'Y’a moins de singes que je pensais' },
  { id: 'lyon', name: 'Lyon', welcome: 'Au moins il y\u00a0a Claudie...' },
  { id: 'peyredragon', name: 'Peyredragon', welcome: 'Daemon 🤤🤤' },
  { id: 'rituel', name: 'Concert de Sleep Token', welcome: 'J’espère qu’ils vont passer ma préférée' },
  { id: 'tunnel', name: 'Tunnel', welcome: 'Il a presque fini' },
  { id: 'bar-a-jeux', name: 'Bar à jeux', welcome: 'Quelqu’un a ouvert une fenêtre\u00a0?' },
  { id: '2026-sans-stan', name: '2026 sans Stan', welcome: 'On s’emmerde' },
  { id: 'plage-du-maroc', name: 'UCPA Maroc', welcome: 'Ça fait cher le cours de surf' },
  { id: 'croix-rousse', name: 'Croix-Rousse', welcome: 'Ça grimpe, ces pentes\u00a0!' },
  { id: 'ecritoire', name: 'Mon roman', welcome: 'Quelqu’un a un stylo\u00a0?' },
  { id: 'odyssee', name: 'L’Odyssée', welcome: 'Elles sont où les sirènes (je\u00a0suis\u00a0bi)\u00a0?' },
  { id: 'meze', name: 'Mèze', welcome: 'Sète avec moins de buzz' },
  { id: 'randonnee', name: 'Randonnée', welcome: 'Vous avez pas ça à Paris hein\u00a0?' },
  { id: 'lune-bleue', name: 'Pandora', welcome: 'Sexy les na’vis...' },
  { id: 'foret-scintillante', name: 'Pays des merles', welcome: 'Attention aux moqueries' },
  { id: 'famille', name: 'Pluribus', welcome: 'Un peu goofy' },
  { id: 'contrevent', name: 'La Horde du Contrevent', welcome: 'Baisse la tête et contre' },
  { id: 'apres-ski', name: 'Après-ski', welcome: 'Je ne regarde pas le monsieur en peignoir' },
  { id: 'stade', name: 'Stade d’athlétisme', welcome: '9/9/9 minutes' },
  { id: 'soiree', name: 'Anniversaire de Charlotte', welcome: 'T’as amené les belins\u00a0?' },
  { id: 'prime-time', name: 'Prime Time', welcome: 'C’est calme. Trop calme' },
  { id: 'cringe-sur-saone', name: 'Cringe-Sur-Saône', welcome: 'C’est quoi cette merde encore\u00a0?' },
] as const;

export type UniverseId = (typeof UNIVERSES)[number]['id'];

export const FIRST_UNIVERSE: UniverseId = UNIVERSES[0].id;

/** Colosse de chaque monde : son gardien, qui peut ensuite revenir de passage dans les mondes suivants. */
export const RESIDENTS: Record<UniverseId, ColossusKind> = {
  cochonat: 'sister',
  'science-po': 'president',
  hiver: 'moose',
  'pays-du-cafe': 'gorilla',
  lyon: 'wall',
  peyredragon: 'dragon',
  rituel: 'speaker',
  tunnel: 'mouth',
  'bar-a-jeux': 'die',
  '2026-sans-stan': 'calendar',
  'plage-du-maroc': 'wave',
  'croix-rousse': 'cupid',
  ecritoire: 'book',
  odyssee: 'cyclops',
  meze: 'oyster',
  randonnee: 'snake',
  'lune-bleue': 'navi',
  'foret-scintillante': 'blackbird',
  famille: 'crowd',
  contrevent: 'tornado',
  'apres-ski': 'snowboarder',
  stade: 'stopwatch',
  soiree: 'cake',
  'prime-time': 'host',
  'cringe-sur-saone': 'jail',
};

export function isUniverse(id: unknown): id is UniverseId {
  return UNIVERSES.some((universe) => universe.id === id);
}

export function universeName(id: UniverseId): string {
  return UNIVERSES.find((universe) => universe.id === id)!.name;
}
