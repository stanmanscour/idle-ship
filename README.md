# Idle Ship

Jeu de plateforme incrémental pour navigateur, dans un Moyen Âge punk. L'héroïne court toute seule, éconduit les importuns et ramasse des écus. Tu sautes, tu achètes, elle rapporte plus.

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
- `src/render/` : images peintes par code, à la résolution de l'écran. `paint.ts` porte la palette et les pinceaux, `characters.ts` l'héroïne, `fencing.ts` ses coups d'épée, `motion.ts` les ressorts, `effects.ts` les particules et les secousses, `farewell.ts` les envols, `wildlife.ts` les herbes et les oiseaux, `icons.ts` les objets de l'échoppe, `pets.ts` les animaux, `passersby.ts` les importuns, `colossi.ts` les colosses, `bubbles.ts` les répliques en 8 bits, `magic-box.ts` la boîte de voyage, `decor/` les univers.
- `src/ui/` : bourse, échoppe, exploits, carte et plein écran. Safari refuse le plein écran sur iPhone : le jeu range alors ses boutons, et `public/manifest.json` permet de l'ajouter à l'écran d'accueil, sans barre de navigateur.

Un objet de l'échoppe se dévoile quand le joueur a amassé en tout la moitié de son prix de départ ; le suivant s'affiche en silhouette. Le catalogue reste donc rangé du moins cher au plus cher.

Pour ajouter un univers : une ligne dans `src/game/universes.ts`, à sa place dans l'ordre de déblocage, un décor dans `src/render/decor/` (voir `cochonat.ts`) déclaré dans `decor/index.ts`, et son symbole dans `magic-box.ts`.

Les mondes se débloquent un par un : assez d'importuns éconduits font venir un colosse gardien, dont la boîte dorée ouvre le monde suivant. Rien ne l'annonce au joueur, exprès. Les règles et les quantités sont dans `src/game/voyage.ts`.

L'onglet « Mondes » donne accès à tous les univers pendant le développement : `WORLDS_TAB` dans `src/ui/hud.ts` le retire.

Règles de couleur : l'hiver canadien est bleu et froid, le rouge y marque la menace et la magie. Le jaune vif est réservé aux pièces, et au polo du vendeur de meubles.
