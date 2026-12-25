/** Univers visitables, dans l'ordre où les boîtes magiques y mènent. Un `id` ne change jamais : les sauvegardes s'y réfèrent. */
export const UNIVERSES = [
  { id: 'hiver', name: 'Hiver canadien', welcome: 'Retour dans l’hiver canadien.' },
  { id: 'cochonat', name: 'Cochonat', welcome: 'Bienvenue à Cochonat\u00a0!' },
  { id: 'pays-du-cafe', name: 'Pays du café avec ma pote là', welcome: 'Bienvenue au Pays du café avec ma pote là\u00a0!' },
  { id: 'lyon', name: 'Lyon', welcome: 'Bienvenue à Lyon\u00a0!' },
  { id: 'plage-du-maroc', name: 'Plage du Maroc', welcome: 'Bienvenue à la plage du Maroc\u00a0!' },
  { id: 'meze', name: 'Mèze', welcome: 'Bienvenue à Mèze\u00a0!' },
  { id: 'odyssee', name: 'L’Odyssée', welcome: 'Bienvenue dans L’Odyssée\u00a0!' },
  { id: 'science-po', name: 'Science po', welcome: 'Bienvenue à Science po\u00a0!' },
  { id: 'tunnel', name: 'Tunnel', welcome: 'Bienvenue dans le Tunnel. Il a presque fini.' },
  { id: 'rituel', name: 'Le Rituel', welcome: 'Bienvenue au Rituel. Ne réveille personne.' },
  { id: 'famille', name: 'La Famille', welcome: 'Bienvenue dans La Famille. Nous t’attendions tous.' },
  { id: 'randonnee', name: 'Randonnée', welcome: 'Bienvenue en Randonnée. Assieds-toi, les étoiles arrivent.' },
  { id: 'lune-bleue', name: 'Lune bleue', welcome: 'Bienvenue sur la Lune bleue. Le sol s’allume sous tes pas.' },
  { id: 'foret-scintillante', name: 'Forêt scintillante', welcome: 'Bienvenue dans la Forêt scintillante. Les merles sont en récréation.' },
  { id: 'stade', name: 'Stade d’athlétisme', welcome: 'Bienvenue au Stade d’athlétisme. Allez Claire\u00a0!' },
  { id: 'soiree', name: 'Soirée', welcome: 'Bienvenue à la Soirée. Pose ton manteau sur le tas.' },
  { id: 'contrevent', name: 'La Horde du Contrevent', welcome: 'Le vent se lève. Baisse la tête et contre.' },
  { id: 'apres-ski', name: 'Après-ski', welcome: "Bienvenue à l'Après-ski. Ne regarde pas le monsieur en peignoir." },
  { id: '2026-sans-stan', name: '2026 sans Stan', welcome: '2026 sans Stan. Il n’y a rien à voir.' },
] as const;

export type UniverseId = (typeof UNIVERSES)[number]['id'];

export function isUniverse(id: unknown): id is UniverseId {
  return UNIVERSES.some((universe) => universe.id === id);
}

export function nextUniverse(current: UniverseId): UniverseId {
  const index = UNIVERSES.findIndex((universe) => universe.id === current);
  return UNIVERSES[(index + 1) % UNIVERSES.length]!.id;
}
