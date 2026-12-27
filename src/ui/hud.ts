import { incomePerSecond, quote, revealedCount, type Quantity } from '../game/economy';
import { ITEMS, type ItemId } from '../game/items';
import { universeName, UNIVERSES, type UniverseId } from '../game/universes';
import { bestDash, earnedTrophies, TROPHIES, type TrophyId } from '../game/trophies';
import type { GameState } from '../game/save';
import type { Dash, World } from '../game/world';
import type { Quality } from '../render/cinema/quality';
import { coinIcon } from '../render/characters';
import { CALM } from '../render/motion';
import { bikeIcon } from '../render/bike';
import { scooterIcon } from '../render/scooter';
import { itemIcon } from '../render/icons';
import { universeIcon } from '../render/magic-box';
import { MOODS, portraitIcon, type Mood } from '../render/portrait';
import { formatAmount, formatCounter, formatDuration } from '../format';
import { bindFullscreen } from './fullscreen';
import { WorldMap } from './world-map';

export interface HudActions {
  /** Renvoie vrai si l'achat a eu lieu. */
  buy(id: ItemId, quantity: Quantity): boolean;
  sprint(): void;
  announce(text: string): void;
  toggleMute(): void;
  reset(): void;
  visit(universe: UniverseId): void;
  rendering(): Quality;
  /** Passe au rendu suivant, pour comparer. */
  changeRendering(): void;
}

/** Accès direct à tous les mondes, le temps du développement. À passer à `false` avant la sortie. */
const WORLDS_TAB = true;
const RENDERINGS: Record<Quality, string> = { cinema: 'cinéma', 'cinema-doux': 'cinéma allégé', leger: 'léger', peint: 'peinture d’origine' };

const STATS: [label: string, value: (state: GameState) => string][] = [
  ['Écus amassés', (s) => formatAmount(s.totalCoins)],
  ['Importuns éconduits', (s) => formatAmount(s.kills)],
  ['Colosses terrassés', (s) => formatAmount(s.colossi)],
  ['Mondes débloqués', (s) => `${s.unlocked.length} sur ${UNIVERSES.length}`],
  ['Distance', (s) => `${formatAmount(s.distance)} m`],
  ['Sauts', (s) => formatAmount(s.jumps)],
  ['Temps de jeu', (s) => formatDuration(s.playTime)],
];

const DASH_LABELS: Record<Dash, string> = { run: 'Sprint', bike: 'Vélo', scooter: 'Trotti' };

/** Un engin a son propre dessin ; les autres trophées reprennent celui de leur objet. */
function trophyIcon(id: TrophyId | Dash, item: ItemId): string {
  if (id === 'bike') return bikeIcon();
  return id === 'scooter' ? scooterIcon() : itemIcon(item);
}

const RESET_LABEL = 'Effacer ma partie';
const RESET_CONFIRM = 'Tout effacer\u00a0? Clique encore';

function find<T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T {
  return root.querySelector<T>(selector)!;
}

function create<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

/** Secondes de fierté après un colosse, et rythme des clignements d'yeux. */
const PRIDE_TIME = 5;
const BLINK_EVERY = 4.3;
const BLINK_TIME = 0.14;

/** Joue une petite animation, en interrompant la précédente. */
function nudge(element: Element, keyframes: Keyframe[], duration: number): void {
  if (CALM) return;
  for (const animation of element.getAnimations()) animation.cancel();
  element.animate(keyframes, { duration, easing: 'ease-out' });
}

/** Évite de toucher au DOM à chaque image quand rien n'a changé. */
function setText(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

function setImage(image: HTMLImageElement, source: string): void {
  if (image.src !== source) image.src = source;
}

export class Hud {
  private quantity: Quantity = 1;
  private rows: { id: ItemId; row: HTMLElement; level: HTMLElement; icon: HTMLElement; button: HTMLButtonElement; label: HTMLElement; cost: HTMLElement; affordable?: boolean }[] = [];
  /** Objets à portée de bourse au dernier affichage. */
  private offers: number | undefined;
  /** Nombre d'objets dévoilés au dernier affichage. */
  private revealed: number | undefined;
  /** Trophées gagnés au dernier affichage. */
  private trophies: TrophyId[] | undefined;
  private statValues: HTMLElement[] = [];
  private worldButtons = new Map<UniverseId, HTMLButtonElement>();
  private coinImage = coinIcon();
  private portraits = Object.fromEntries(MOODS.map((mood) => [mood, [portraitIcon(mood, false), portraitIcon(mood, true)]])) as Record<Mood, [open: string, closed: string]>;
  private mood: Mood = 'bored';
  private pride = 0;
  private clock = 0;
  private placed: UniverseId | undefined;
  private map: WorldMap;
  private resetTimer = 0;

  constructor(private actions: HudActions) {
    for (const image of document.querySelectorAll<HTMLImageElement>('img.coin')) image.src = this.coinImage;
    this.map = new WorldMap((universe) => actions.visit(universe));
    this.buildItems();
    this.buildStats();
    this.buildWorlds();
    this.bindPanel();
    this.bindReset();
    this.bindSprint();
    find('#mute').addEventListener('click', () => actions.toggleMute());
    bindFullscreen(find('#fullscreen'));
    // Sans cela, Espace rejouerait le dernier bouton cliqué au lieu de faire sauter l'héroïne.
    document.addEventListener('pointerup', () => {
      requestAnimationFrame(() => (document.activeElement as HTMLElement | null)?.blur());
    });
  }

  private buildItems(): void {
    for (const item of ITEMS) {
      const row = create('li');
      const icon = create('img', 'icon');
      icon.src = itemIcon(item.id);
      icon.alt = '';
      const text = create('div', 'text');
      const level = create('p', 'level');
      text.append(level, create('h2', '', item.name));
      const gain = create('p', 'gain', `+${formatAmount(item.incomePerLevel)}`);
      gain.append(create('span', '', ' par s'));
      const button = create('button', 'buy');
      button.type = 'button';
      const label = create('span');
      const price = create('span', 'price');
      const cost = create('span');
      const coin = create('img', 'coin');
      coin.src = this.coinImage;
      coin.alt = 'écus';
      price.append(cost, coin);
      button.append(label, price);
      button.addEventListener('click', () => {
        if (!this.actions.buy(item.id, this.quantity)) return;
        nudge(button, [{ transform: 'none' }, { transform: 'translateY(5px) scale(0.96)' }, { transform: 'none' }], 200);
        nudge(icon, [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-10deg) scale(1.15)' }, { transform: 'translateY(0) scale(1.1, 0.85)' }, { transform: 'none' }], 420);
        nudge(level, [{ transform: 'none' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 240);
      });
      row.append(icon, text, gain, button);
      find('#items').append(row);
      this.rows.push({ id: item.id, row, level, icon, button, label, cost });
    }

    const choices = document.querySelectorAll<HTMLButtonElement>('[data-quantity]');
    const select = (choice: HTMLButtonElement) => {
      const value = choice.dataset.quantity;
      this.quantity = value === 'max' ? 'max' : value === '10' ? 10 : 1;
      for (const row of this.rows) row.affordable = undefined;
      for (const other of choices) other.setAttribute('aria-pressed', String(other === choice));
    };
    for (const choice of choices) choice.addEventListener('click', () => select(choice));
    select(choices[0]!);
  }

  private buildStats(): void {
    for (const [label] of STATS) {
      const value = create('dd');
      this.statValues.push(value);
      find('#stats dl').append(create('dt', '', label), value);
    }
  }

  private buildWorlds(): void {
    if (!WORLDS_TAB) {
      find('[data-tab="worlds"]').remove();
      find('#worlds').remove();
      return;
    }
    const rendering = find('#rendering');
    const showRendering = () => (rendering.textContent = `Rendu\u00a0: ${RENDERINGS[this.actions.rendering()]}`);
    rendering.addEventListener('click', () => {
      this.actions.changeRendering();
      showRendering();
    });
    find('[data-tab="worlds"]').addEventListener('click', showRendering);
    showRendering();
    for (const { id, name } of UNIVERSES) {
      const button = create('button');
      button.type = 'button';
      const icon = create('img');
      icon.src = universeIcon(id);
      icon.alt = '';
      button.append(icon, name);
      button.addEventListener('click', () => this.actions.visit(id));
      const row = create('li');
      row.append(button);
      find('#worlds ul').append(row);
      this.worldButtons.set(id, button);
    }
  }

  private bindPanel(): void {
    const game = find('#game');
    const toggle = find('#toggle');
    const setOpen = (open: boolean) => {
      game.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      find('span', toggle).textContent = open ? 'Fermer' : 'Échoppe';
    };
    toggle.addEventListener('click', () => setOpen(!game.classList.contains('open')));
    setOpen(window.innerWidth >= 900);

    const tabs = document.querySelectorAll<HTMLButtonElement>('[data-tab]');
    const show = (tab: HTMLButtonElement) => {
      for (const other of tabs) {
        other.setAttribute('aria-pressed', String(other === tab));
        find(`#${other.dataset.tab}`).hidden = other !== tab;
      }
    };
    for (const tab of tabs) tab.addEventListener('click', () => show(tab));
    show(tabs[0]!);
  }

  private bindSprint(): void {
    const button = find('#sprint');
    // Dès l'appui, même si l'autre pouce est en train de sauter
    button.addEventListener('pointerdown', () => this.actions.sprint());
    // Au clavier, un clic arrive sans appui
    button.addEventListener('click', ({ detail }) => {
      if (detail === 0) this.actions.sprint();
    });
  }

  private bindReset(): void {
    const button = find('#reset');
    button.textContent = RESET_LABEL;
    button.addEventListener('click', () => {
      const confirmed = button.textContent === RESET_CONFIRM;
      clearTimeout(this.resetTimer);
      button.textContent = confirmed ? RESET_LABEL : RESET_CONFIRM;
      if (confirmed) this.actions.reset();
      else this.resetTimer = window.setTimeout(() => (button.textContent = RESET_LABEL), 4000);
    });
  }

  /** Centre du compteur d'écus, en pixels CSS. */
  locatePurse(): { x: number; y: number } {
    const { left, top, width, height } = find('#purse .coin').getBoundingClientRect();
    const stage = find('#stage').getBoundingClientRect();
    return { x: left - stage.left + width / 2, y: top - stage.top + height / 2 };
  }

  bumpPurse(): void {
    nudge(find('#purse .coin'), [{ transform: 'none' }, { transform: 'scale(1.25)' }, { transform: 'scale(0.96)' }, { transform: 'none' }], 240);
  }

  /** Écrit pour les lecteurs d'écran ce que l'héroïne vient de dire dans sa bulle. */
  transcribe(text: string): void {
    find('#transcript').textContent = text;
  }

  /** L'héroïne savoure sa victoire sur un colosse. */
  celebrate(): void {
    this.pride = PRIDE_TIME;
  }

  private renderPortrait({ dueling, poison }: World, dt: number): void {
    this.clock += dt;
    this.pride = Math.max(0, this.pride - dt);
    const mood: Mood = poison > 0 ? 'sick' : dueling ? 'angry' : this.pride > 0 ? 'proud' : 'bored';
    const portrait = find<HTMLImageElement>('#portrait');
    if (mood !== this.mood) nudge(portrait, [{ transform: 'none' }, { transform: 'scale(1.14) rotate(-4deg)' }, { transform: 'scale(0.97)' }, { transform: 'none' }], 340);
    this.mood = mood;
    setImage(portrait, this.portraits[mood][this.clock % BLINK_EVERY < BLINK_TIME ? 1 : 0]);
  }

  private renderPlace(universe: UniverseId): void {
    if (universe === this.placed) return;
    const place = find('#place');
    find<HTMLImageElement>('img', place).src = universeIcon(universe);
    setText(find('span', place), universeName(universe));
    if (this.placed) nudge(place, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 400);
    this.placed = universe;
  }

  /** Ne montre que les objets dévoilés : rien n'annonce les suivants. */
  private renderCatalogue(state: GameState): void {
    const count = revealedCount(state);
    if (count === this.revealed) return;
    this.rows.forEach(({ row, icon }, i) => {
      row.hidden = i >= count;
      if (this.revealed === undefined || i < this.revealed || i >= count) return;
      nudge(icon, [{ transform: 'scale(0) rotate(-25deg)' }, { transform: 'scale(1.35) rotate(8deg)' }, { transform: 'scale(0.94)' }, { transform: 'none' }], 620);
      nudge(row, [{ background: 'var(--snow)' }, { background: 'transparent' }], 900);
    });
    // Un signe sur le bouton, au cas où l'échoppe serait fermée
    if (this.revealed !== undefined && count > this.revealed) this.beckon();
    this.revealed = count;
  }

  /** Le bouton de l'échoppe s'agite : il y a du nouveau à l'intérieur. */
  private beckon(): void {
    nudge(find('#toggle'), [{ transform: 'none' }, { transform: 'scale(1.16) rotate(-4deg)' }, { transform: 'scale(1.06) rotate(3deg)' }, { transform: 'scale(0.97)' }, { transform: 'none' }], 520);
  }

  /** Range les trophées gagnés dans les exploits, et annonce ceux qui viennent de l'être. */
  private renderTrophies(state: GameState): void {
    const earned = earnedTrophies(state);
    if (earned.length === this.trophies?.length) return;
    const list = find('#trophies');
    list.hidden = earned.length === 0;
    list.replaceChildren(...TROPHIES.filter(({ id }) => earned.includes(id)).map(({ id, name, item, level }) => {
      const row = create('li');
      const icon = create('img');
      icon.src = trophyIcon(id, item);
      icon.alt = '';
      const text = create('div');
      text.append(create('h2', '', name), create('p', '', `${ITEMS.find((candidate) => candidate.id === item)!.name}, niveau ${level}`));
      row.append(icon, text);
      return row;
    }));
    const sprint = find('#sprint');
    const dash = bestDash(earned);
    sprint.hidden = !dash;
    if (dash) {
      const label = DASH_LABELS[dash];
      sprint.setAttribute('aria-label', dash === 'run' ? label : `Sprint : ${label}`);
      find<HTMLImageElement>('img', sprint).src = trophyIcon(dash, 'chaussures-decathlon');
      find('span', sprint).textContent = label;
    }
    const before = this.trophies;
    this.trophies = earned;
    if (!before) return;
    for (const { id, cheer } of TROPHIES) if (earned.includes(id) && !before.includes(id)) this.actions.announce(cheer);
    if (dash !== bestDash(before)) nudge(sprint, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.3) rotate(8deg)' }, { transform: 'scale(0.94)' }, { transform: 'none' }], 700);
  }

  private renderSprint({ sprintCharge, sprinting, dueling }: World): void {
    const button = find<HTMLButtonElement>('#sprint');
    if (button.hidden) return;
    const ready = sprintCharge >= 1;
    if (ready && !dueling && button.dataset.ready === 'false') nudge(button, [{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'scale(0.97)' }, { transform: 'none' }], 360);
    button.dataset.ready = String(ready && !dueling);
    button.setAttribute('aria-disabled', String(!ready || dueling));
    button.classList.toggle('running', sprinting);
    button.style.setProperty('--charge', sprintCharge.toFixed(2));
  }

  private renderOffers(state: GameState): void {
    const offers = ITEMS.slice(0, this.revealed).filter((item) => quote(item, state.levels[item.id], 1, state.coins).cost <= state.coins).length;
    if (offers === this.offers) return;
    const badge = find('#offers');
    badge.textContent = String(offers);
    badge.title = offers > 1 ? `${offers} objets à ta portée` : 'Un objet à ta portée';
    badge.hidden = offers === 0;
    if (this.offers !== undefined && offers > this.offers) this.beckon();
    this.offers = offers;
  }

  render(state: GameState, world: World, dt: number): void {
    this.renderPortrait(world, dt);
    this.renderPlace(state.universe);
    this.renderCatalogue(state);
    this.renderOffers(state);
    this.renderTrophies(state);
    this.renderSprint(world);
    this.map.render(state);
    setText(find('#coins'), formatCounter(state.coins));
    setText(find('#income'), formatAmount(incomePerSecond(state)));
    find('#mute').setAttribute('aria-label', state.muted ? 'Remettre le son' : 'Couper le son');
    find('#mute').classList.toggle('muted', state.muted);
    for (const row of this.rows.slice(0, this.revealed)) {
      const item = ITEMS.find((candidate) => candidate.id === row.id)!;
      const { count, cost } = quote(item, state.levels[row.id], this.quantity, state.coins);
      setText(row.level, `Niveau ${state.levels[row.id]}`);
      setText(row.label, `Acheter ${count}`);
      setText(row.cost, formatAmount(cost));
      const affordable = cost <= state.coins;
      row.button.disabled = !affordable;
      const fill = `${Math.floor(Math.min(1, state.coins / cost) * 200) / 2}%`;
      if (row.button.style.getPropertyValue('--fill') !== fill) row.button.style.setProperty('--fill', fill);
      // Vient de passer à portée de bourse
      if (affordable && row.affordable === false) {
        const wiggle = [0, -12, 11, -8, 6, 0].map((angle) => ({ transform: `rotate(${angle}deg)` }));
        nudge(row.icon, wiggle, 600);
      }
      row.affordable = affordable;
    }
    for (const [id, button] of this.worldButtons) {
      const current = String(id === state.universe);
      if (button.getAttribute('aria-pressed') !== current) button.setAttribute('aria-pressed', current);
    }
    STATS.forEach(([, value], i) => setText(this.statValues[i]!, value(state)));
  }
}
