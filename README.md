# Krep Slayer, le capital du caribou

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
- `src/render/cinema/` : la lumière. La scène est peinte sur six plans, que `lens.ts` envoie à la carte graphique : `skylight.ts` lit le soleil et les teintes dans le ciel du monde, `matter.ts` fabrique les cartes de normales et de rugosité, `shaders.ts` éclaire, `looks.ts` règle chaque monde, `quality.ts` allège quand l'appareil ne suit pas. `?rendu=cinema`, `cinema-doux`, `leger` ou `peint` impose un rendu. L'étiquette git `rendu-peint` marque la version d'avant.
- `src/render/` : images peintes par code, à la résolution de l'écran. `paint.ts` porte la palette et les pinceaux, `characters.ts` l'héroïne, `fencing.ts` ses coups d'épée, `motion.ts` les ressorts, `effects.ts` les particules et les secousses, `farewell.ts` les envols, `wildlife.ts` les herbes et les oiseaux, `icons.ts` les objets de l'échoppe, `pets.ts` les animaux, `passersby.ts` les importuns, `colossi.ts` et `colossi/` les colosses, `lines.ts` les répliques, `bubbles.ts` leurs bulles en 8 bits, `pixel-font.ts` leurs lettres, `magic-box.ts` la boîte dorée, `decor/` les univers.
- `src/ui/` : bourse, échoppe, exploits et carte.
- `public/` : de quoi ajouter le jeu à l'écran d'accueil d'un téléphone, où il s'ouvre sans barre de navigateur.

Un objet de l'échoppe se dévoile quand le précédent atteint le niveau 5 (`REVEAL_LEVEL` dans `src/game/economy.ts`) ; rien ne l'annonce avant. Le catalogue reste donc rangé du moins cher au plus cher.

Un trophée est un pouvoir gagné quand un objet atteint un certain niveau : la liste est dans `src/game/trophies.ts`. Le premier, le sprint, vient des chaussures Décathlon au niveau 5 ; ses réglages (`DASHES`) sont dans `world.ts`. Au niveau 10, ce sprint se fait à vélo, puis au niveau 15 en trottinette électrique, chaque fois un peu plus vite et plus longtemps. Un autre, l'immunité, vient de la seringue EpiPen au niveau 5 : les cacahuètes, qui coûtent 15 % des écus en poche et un malaise de quelques secondes, disparaissent du chemin. Un trophée reste invisible tant qu'il n'est pas gagné.

Le présentateur de « Prime Time » attend que l'héroïne soit devant lui pour parler ; `press.ts` fait surgir la presse derrière lui à cet instant.

Pour ajouter un univers : une ligne dans `src/game/universes.ts`, à sa place dans l'ordre de déblocage, un décor dans `src/render/decor/` (voir `cochonat.ts`) déclaré dans `decor/index.ts`, ses réglages de lumière dans `cinema/looks.ts` et son symbole dans `magic-box.ts`. Son colosse se déclare dans `RESIDENTS`, au même endroit.

Les mondes se débloquent un par un : assez d'importuns éconduits font venir un colosse gardien, dont la boîte dorée ouvre le monde suivant. Chaque monde a le sien (`RESIDENTS`) ; ceux des mondes précédents repassent parfois, sans boîte ni effet sur le déblocage. On revient dans un monde ouvert depuis la carte. Rien ne l'annonce au joueur, exprès. Les règles et les quantités sont dans `src/game/voyage.ts`.

Règles de couleur : l'hiver canadien est bleu et froid, le rouge y marque la menace et la magie. Le jaune vif est réservé aux pièces, et au polo du vendeur de meubles.
