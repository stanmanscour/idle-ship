import { incomePerSecond, quote, type Quantity } from '../game/economy';
import { ITEMS, type ItemId } from '../game/items';
import { UNIVERSES, type UniverseId } from '../game/universes';
import type { GameState } from '../game/save';
import { coinIcon } from '../render/characters';
import { CALM } from '../render/motion';
import { itemIcon } from '../render/icons';
import { universeIcon } from '../render/magic-box';
import { formatAmount, formatDuration } from '../format';

export interface HudActions {
  /** Renvoie vrai si l'achat a eu lieu. */
  buy(id: ItemId, quantity: Quantity): boolean;
  toggleMute(): void;
  reset(): void;
  visit(universe: UniverseId): void;
}

/** Accès direct à tous les mondes, le temps du développement. À passer à `false` avant la sortie. */
const WORLDS_TAB = true;

const STATS: [label: string, value: (state: GameState) => string][] = [
  ['Écus amassés', (s) => formatAmount(s.totalCoins)],
  ['Importuns éconduits', (s) => formatAmount(s.kills)],
  ['Colosses terrassés', (s) => formatAmount(s.colossi)],
  ['Univers découverts', (s) => `${s.discovered.length} sur ${UNIVERSES.length}`],
  ['Distance', (s) => `${formatAmount(s.distance)} m`],
  ['Sauts', (s) => formatAmount(s.jumps)],
  ['Temps de jeu', (s) => formatDuration(s.playTime)],
];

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

export class Hud {
  private quantity: Quantity = 1;
  private rows: { id: ItemId; level: HTMLElement; icon: HTMLElement; button: HTMLButtonElement; label: HTMLElement; cost: HTMLElement; affordable?: boolean }[] = [];
  private statValues: HTMLElement[] = [];
  private worldButtons = new Map<UniverseId, HTMLButtonElement>();
  private coinImage = coinIcon();
  private toastTimer = 0;
  private resetTimer = 0;

  constructor(private actions: HudActions) {
    for (const image of document.querySelectorAll<HTMLImageElement>('img.coin')) image.src = this.coinImage;
    this.buildItems();
    this.buildStats();
    this.buildWorlds();
    this.bindPanel();
    this.bindReset();
    find('#mute').addEventListener('click', () => actions.toggleMute());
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
      const income = `+${formatAmount(item.incomePerLevel)} écu${item.incomePerLevel > 1 ? 's' : ''}/s`;
      text.append(create('h2', '', item.name), level, create('p', 'about', item.description));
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
      text.append(create('p', 'gain', income));
      row.append(icon, text, button);
      find('#items').append(row);
      this.rows.push({ id: item.id, level, icon, button, label, cost });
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
      toggle.textContent = open ? 'Fermer' : 'Échoppe';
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
    return { x: left + width / 2, y: top + height / 2 };
  }

  bumpPurse(): void {
    nudge(find('#purse p'), [{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'scale(0.98)' }, { transform: 'none' }], 240);
  }

  hideHint(): void {
    find('#hint').hidden = true;
  }

  toast(text: string): void {
    const element = find('#toast');
    element.textContent = text;
    element.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => element.classList.remove('visible'), 5000);
  }

  render(state: GameState): void {
    setText(find('#coins'), formatAmount(state.coins));
    setText(find('#income'), formatAmount(incomePerSecond(state)));
    setText(find('#mute'), state.muted ? 'Son coupé' : 'Son activé');
    for (const row of this.rows) {
      const item = ITEMS.find((candidate) => candidate.id === row.id)!;
      const { count, cost } = quote(item, state.levels[row.id], this.quantity, state.coins);
      setText(row.level, `Niveau ${state.levels[row.id]}`);
      setText(row.label, `Acheter ${count}`);
      setText(row.cost, formatAmount(cost));
      const affordable = cost <= state.coins;
      row.button.disabled = !affordable;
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
