# Idle Ship

Jeu de plateforme incrémental pour navigateur, dans un Moyen Âge punk. Le héros court tout seul, tranche ce qu'il touche et ramasse des écus. Tu sautes, tu achètes, il court mieux.

## Lancer

```sh
npm install
npm run dev     # jeu en local
npm test        # tests de l'économie, de la sauvegarde et de la course
npm run build   # site statique dans dist/
```

## Héberger

Importer le dépôt dans Vercel suffit : Vite est détecté, il n'y a ni serveur ni variable d'environnement. La partie est gardée dans le `localStorage` du navigateur, sous la clé `idle-ship:save`.

## S'y retrouver

- `src/game/` : règles, sans affichage. `items.ts` est le catalogue de l'échoppe, `world.ts` la course et ses motifs.
- `src/render/` : pixel art dessiné par code. `sprites.ts` pour les personnages et les icônes, `decor/` pour le ciel, la ville et le chemin.
- `src/ui/` : bourse, échoppe et exploits.
