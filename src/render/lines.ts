import type { ColossusKind, PasserbyKind } from '../game/world';

const DATE = ['On va', 'manger une', 'glace ?'];
const SURFERS = ['Café', 'bientôt ?'];

/** Répliques déjà coupées en lignes. Celles des colosses sont dites par eux ou par leur accompagnateur ; le livre n'a rien à dire. */
export const LINES: Record<PasserbyKind | Exclude<ColossusKind, 'book'>, string[]> = {
  date: DATE,
  'date-on-stilts': DATE,
  adviser: ['Entretien', 'd\'embauche', 'demain 8h !'],
  dancer: ['Cours de', 'pôle', 'demain ?'],
  dentist: ['Je peux réduire', 'la taille de', 'vos dents'],
  physio: ['Demain,', 'course', 'à pied !'],
  seller: ['On a de la', 'déco pour', 'chez vous'],
  listener: ['Tu me fais', 'une playlist ?'],
  writer: ['On va écrire ?'],
  walker: ['On va faire', '10 000 pas ?'],
  banker: ['Des taxes', 'd\'un de vos', '5 comptes'],
  conductor: ['Not my', 'tempo'],
  waiter: ['Je peux', 'me confier', 'à vous ?'],
  'surfer-long-hair': SURFERS,
  'surfer-bun': SURFERS,
  'surfer-cap': SURFERS,
  dragon: ['Netflix', '& chill ?'],
  cyclops: ['A TRICK !'],
  wall: ['...'],
  sister: ['Tu rentres à', 'quelle heure ?'],
  president: ['Tu me', 'ressembles', 'beaucoup', 'gamine...'],
  moose: ['Tabarnouche !'],
  gorilla: ['Un petit', 'café ?'],
  speaker: ['BOUM BOUM', 'BOUM'],
  mouth: ['Et du coup,', 'j\'en étais', 'où ?'],
  die: ['Échec', 'critique !'],
  calendar: ['Rien', 'de prévu'],
  wave: ['T\'as pris', 'ta combi ?'],
  cupid: ['5 P ? J\'en ai', '8 pour toi !'],
  oyster: ['Un petit', 'blanc ?'],
  snake: ['Plus que', '3 heures'],
  navi: ['Je te vois'],
  blackbird: ['Cui cui,', 'ça va ?'],
  crowd: ['On veut', 'ton bonheur'],
  tornado: ['Fffffffff'],
  snowboarder: ['T\'as vu', 'mon 360 ?'],
  stopwatch: ['T\'es en', 'retard !'],
  cake: ['Une petite', 'part ?'],
  host: ['Vu sa taille,', 'vous pensiez', 'avoir', 'rendez-vous', 'avec un', 'enfant ?'],
  jail: ['C.O.U.P.L.E'],
};

/** Ce que lâche l'héroïne après avoir éconduit un importun. */
export const DISMISSALS = [
  ['Ça dégage'],
  ['Et puis quoi', 'encore ?'],
  ['Rien à', 'foutre'],
  ['Mon argent', 'là-dedans ?', 'Mdr'],
  ['Autre chose', 'à foutre'],
  ['Même pas', 'en rêve'],
  ['Va plutôt', 'faire une', 'thérapie'],
];

/** Ce qu'elle dit une fois un colosse à terre. */
export const TRIUMPHS = [
  ['Pfiou, j\'ai', 'fait mon', 'sport'],
  ['Heureusement', 'que j\'ai ma', 'souplesse'],
  ['Il a pas menti', 'sur sa taille', 'lui au moins'],
];

export const ALLERGY = [['Je suis', 'allergique !']];
