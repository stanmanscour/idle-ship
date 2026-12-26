import type { GameState } from '../game/save';
import { universeName, UNIVERSES, type UniverseId } from '../game/universes';
import { currentQuest, nextLocked, tollToPay } from '../game/voyage';
import { drawChart } from '../render/chart';
import type { Point } from '../render/paint';
import { portraitIcon } from '../render/portrait';
import { universeVignette } from '../render/vignette';

/** Place minimale d'une étape, en pixels CSS. */
const STOP = { width: 178, height: 206 };
/** Centre du médaillon dans sa case. */
const MEDALLION_Y = 82;
const VIGNETTE_PIXELS = 240;

/** Ce qu'il reste à faire pour ouvrir le monde suivant. */
function describeQuest(state: GameState): string {
  switch (currentQuest(state)) {
    case 'guardian':
      return 'Bats son gardien';
    case 'golden-box':
      return 'Saute dans la boîte dorée';
    default:
      return `${state.toll} ${state.toll > 1 ? 'importuns' : 'importun'} sur ${tollToPay(state)}`;
  }
}

/** Carte des mondes : ceux qui sont ouverts, le prochain en silhouette, les autres sous la brume. */
export class WorldMap {
  private dialog = document.querySelector<HTMLDialogElement>('#map')!;
  private chart = this.dialog.querySelector<HTMLElement>('#chart')!;
  private canvas = this.dialog.querySelector('canvas')!;
  private list = this.dialog.querySelector('ol')!;
  private vignettes = new Map<UniverseId, HTMLCanvasElement>();
  private pin = portraitIcon('proud', false);
  /** Ce que montre la carte affichée ; elle n'est refaite que si cela change. */
  private shown = '';

  constructor() {
    document.querySelector('#open-map')!.addEventListener('click', () => {
      this.shown = '';
      this.dialog.showModal();
    });
    this.dialog.querySelector('#close-map')!.addEventListener('click', () => this.dialog.close());
    // Rien de ce qui se passe sur la carte ne doit faire sauter l'héroïne
    this.dialog.addEventListener('keydown', (event) => event.stopPropagation());
  }

  render(state: GameState): void {
    if (!this.dialog.open) return;
    const quest = nextLocked(state) ? describeQuest(state) : '';
    const view = [state.universe, state.unlocked.length, quest, this.chart.clientWidth].join();
    if (view !== this.shown) {
      const opening = this.shown === '';
      this.shown = view;
      this.build(state, quest);
      if (opening) this.list.querySelector('.here, .mystery')?.scrollIntoView({ block: 'center' });
    }
    this.paintNextVignette();
  }

  private build(state: GameState, quest: string): void {
    const columns = Math.max(2, Math.floor(this.chart.clientWidth / STOP.width));
    const width = this.chart.clientWidth;
    const rows = Math.ceil(UNIVERSES.length / columns);
    const next = nextLocked(state);
    const stops = [...UNIVERSES.map(({ id }) => id).filter((id) => state.unlocked.includes(id)), ...(next ? [next] : [])];
    const places = UNIVERSES.map((_, i): Point => {
      const row = Math.floor(i / columns);
      // Une ligne sur deux se lit de droite à gauche, comme un sentier
      const column = row % 2 ? columns - 1 - (i % columns) : i % columns;
      return [((column + 0.5) * width) / columns, row * STOP.height + MEDALLION_Y + (column % 2 ? 14 : 0)];
    });
    this.list.replaceChildren(...stops.map((id, i) => this.buildStop(id, places[i]!, id === next ? quest : undefined, id === state.universe)));
    this.paintChart(width, rows * STOP.height + 20, places.slice(0, stops.length), places.slice(stops.length), next !== undefined);
  }

  private buildStop(id: UniverseId, [x, y]: Point, quest: string | undefined, here: boolean): HTMLLIElement {
    const stop = document.createElement('li');
    stop.style.left = `${x}px`;
    stop.style.top = `${y}px`;
    const medallion = document.createElement('div');
    medallion.className = 'medallion';
    const name = document.createElement('p');
    if (quest !== undefined) {
      stop.className = 'mystery';
      medallion.textContent = '?';
      name.textContent = '???';
      const detail = document.createElement('span');
      detail.textContent = quest;
      name.append(detail);
    } else {
      name.textContent = universeName(id);
      medallion.dataset.universe = id;
      const vignette = this.vignettes.get(id);
      if (vignette) medallion.append(vignette);
    }
    stop.append(medallion, name);
    if (here && quest === undefined) {
      stop.className = 'here';
      const pin = document.createElement('img');
      pin.src = this.pin;
      pin.alt = 'Tu es ici';
      medallion.after(pin);
    }
    return stop;
  }

  private paintChart(width: number, height: number, known: readonly Point[], hidden: readonly Point[], mystery: boolean): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(Math.max(height, this.chart.clientHeight) * ratio);
    this.canvas.style.height = `${this.canvas.height / ratio}px`;
    const ctx = this.canvas.getContext('2d')!;
    ctx.scale(ratio, ratio);
    drawChart(ctx, width, this.canvas.height / ratio, known, hidden, mystery);
  }

  /** Un décor est long à peindre : un seul par image, pour ne pas figer le jeu. */
  private paintNextVignette(): void {
    const empty = this.list.querySelector<HTMLElement>('[data-universe]:empty');
    if (!empty) return;
    const id = empty.dataset.universe as UniverseId;
    const vignette = universeVignette(id, VIGNETTE_PIXELS);
    this.vignettes.set(id, vignette);
    empty.append(vignette);
  }
}
