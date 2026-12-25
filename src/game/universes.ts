/** Univers visitables, dans l'ordre où les boîtes magiques y mènent. Un `id` ne change jamais : les sauvegardes s'y réfèrent. */
export const UNIVERSES = [
  { id: 'hiver', welcome: 'Retour dans l’hiver rouge.' },
  { id: 'cochonat', welcome: 'Bienvenue à Cochonat\u00a0!' },
  { id: 'pays-du-cafe', welcome: 'Bienvenue au Pays du café avec ma pote là\u00a0!' },
] as const;

export type UniverseId = (typeof UNIVERSES)[number]['id'];

export function isUniverse(id: unknown): id is UniverseId {
  return UNIVERSES.some((universe) => universe.id === id);
}

export function nextUniverse(current: UniverseId): UniverseId {
  const index = UNIVERSES.findIndex((universe) => universe.id === current);
  return UNIVERSES[(index + 1) % UNIVERSES.length]!.id;
}
