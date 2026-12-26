/** Univers visitables, dans l'ordre où les boîtes magiques y mènent. Un `id` ne change jamais : les sauvegardes s'y réfèrent. */
export const UNIVERSES = [
  { id: 'hiver', name: 'Canada', welcome: 'Retour au Québec' },
  { id: 'cochonat', name: 'Cochonat', welcome: 'Bienvenue à Cochonat\u00a0!' },
  { id: 'pays-du-cafe', name: 'Rwanda', welcome: 'Y’a moins de singes que je pensais' },
  { id: 'lyon', name: 'Lyon', welcome: 'Bienvenue à Lyon\u00a0!' },
  { id: 'plage-du-maroc', name: 'UCPA Maroc', welcome: 'Ça fait cher le cours de surf' },
  { id: 'meze', name: 'Mèze', welcome: 'Sète avec moins de buzz' },
  { id: 'odyssee', name: 'L’Odyssée', welcome: 'Attention aux sirènes' },
  { id: 'science-po', name: 'Science po', welcome: 'Bienvenue à Science po\u00a0!' },
  { id: 'tunnel', name: 'Tunnel', welcome: 'Il a presque fini' },
  { id: 'rituel', name: 'Concert de Sleep Token', welcome: 'J’espère qu’ils vont passer ma préférée' },
  { id: 'famille', name: 'Pluribus', welcome: 'Un peu goofy' },
  { id: 'randonnee', name: 'Randonnée', welcome: 'Vous avez pas ça à Paris hein\u00a0?' },
  { id: 'lune-bleue', name: 'Pandora', welcome: 'Sexy les na’vis...' },
  { id: 'foret-scintillante', name: 'Pays des merles', welcome: 'Attention aux moqueries' },
  { id: 'stade', name: 'Stade d’athlétisme', welcome: '9/9/9 minutes' },
  { id: 'soiree', name: 'Anniversaire de Charlotte', welcome: 'T’as amené les belins\u00a0?' },
  { id: 'contrevent', name: 'La Horde du Contrevent', welcome: 'Baisse la tête et contre' },
  { id: 'apres-ski', name: 'Après-ski', welcome: 'Ne regarde pas le monsieur en peignoir.' },
  { id: '2026-sans-stan', name: '2026 sans Stan', welcome: 'On s’emmerde' },
] as const;

export type UniverseId = (typeof UNIVERSES)[number]['id'];

export function isUniverse(id: unknown): id is UniverseId {
  return UNIVERSES.some((universe) => universe.id === id);
}

export function nextUniverse(current: UniverseId): UniverseId {
  const index = UNIVERSES.findIndex((universe) => universe.id === current);
  return UNIVERSES[(index + 1) % UNIVERSES.length]!.id;
}
