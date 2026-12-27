import '@fontsource/pirata-one/latin-400.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/press-start-2p/latin-400.css';
import './style.css';
import { setMuted, sounds, unlockAudio } from './audio';
import { formatAmount } from './format';
import { buy, earn, payIncome, payPoison, playBonus } from './game/economy';
import type { ItemId } from './game/items';
import { load, newGame, save } from './game/save';
import { bestDash, earnedTrophies } from './game/trophies';
import { UNIVERSES, type UniverseId } from './game/universes';
import { currentQuest, localColossi, nextLocked, unlockNext } from './game/voyage';
import { PIXELS_PER_METER, World, type WorldEvent } from './game/world';
import { BUBBLE_FONT } from './render/bubbles';
import { QUALITIES } from './render/cinema/quality';
import { Scene } from './render/scene';
import { hangFrame } from './ui/frame';
import { openHome } from './ui/home';
import { Hud } from './ui/hud';
import { bindPause } from './ui/pause';
import { lockZoom } from './ui/zoom';

const SAVE_EVERY_MS = 5000;
/** Au-delà, on considère que le joueur s'est absenté et on lui annonce ses gains. */
const ABSENCE_MS = 60_000;
const LONGEST_FRAME = 0.1;
const PURCHASE_SOUNDS: Partial<Record<ItemId, () => void>> = { 'chaussures-vaches': sounds.moo, chat: sounds.meow };

lockZoom();
hangFrame(document.querySelector('#frame')!);
const home = openHome();
let playing = false;
void home.started.then(unlockAudio);

const state = load(Date.now());
const world = new World();
const stage = document.querySelector<HTMLElement>('#stage')!;
// Les décors contiennent du texte peint : les polices doivent être là avant eux
await Promise.all(['15px "Pirata One"', '600 15px "Barlow Condensed"', BUBBLE_FONT].map((font) => document.fonts.load(font))).catch(() => undefined);
const scene = new Scene(stage.querySelector('canvas')!, state.universe, { locate: () => hud.locatePurse(), receive: () => hud.bumpPurse() });

const hud = new Hud({
  buy(id, quantity) {
    const trophies = earnedTrophies(state).length;
    if (!buy(state, id, quantity)) return false;
    (PURCHASE_SOUNDS[id] ?? sounds.buy)();
    if (earnedTrophies(state).length > trophies) sounds.trophy();
    save(state);
    return true;
  },
  toggleMute() {
    state.muted = !state.muted;
    setMuted(state.muted);
    save(state);
  },
  reset() {
    Object.assign(state, newGame(Date.now()), { muted: state.muted });
    world.leaveColossus();
    scene.travel(state.universe);
    welcome();
    save(state);
  },
  sprint,
  announce,
  visit(universe) {
    if (universe !== state.universe && !scene.traveling) travel(universe);
  },
  rendering: () => scene.quality,
  changeRendering: () => scene.choose(QUALITIES[(QUALITIES.indexOf(scene.quality) + 1) % QUALITIES.length]!),
});

/** L'héroïne annonce la nouvelle ; les lecteurs d'écran la reçoivent aussi. */
function announce(text: string): void {
  scene.announce(text);
  hud.transcribe(text);
}

function sprint(): void {
  if (!playing || pause.open) return;
  unlockAudio();
  const dash = bestDash(earnedTrophies(state));
  if (dash) world.sprint(dash);
}

function jump(): void {
  if (!playing || pause.open) return;
  unlockAudio();
  world.pressJump();
}

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SPRINT_KEYS = new Set(['ArrowRight', 'KeyD']);

window.addEventListener('keydown', (event) => {
  if (SPRINT_KEYS.has(event.code) && !event.repeat) sprint();
  const onButton = event.code === 'Space' && event.target instanceof HTMLButtonElement;
  if (!JUMP_KEYS.has(event.code) || onButton) return;
  event.preventDefault();
  if (!event.repeat) jump();
});
window.addEventListener('keyup', (event) => {
  if (JUMP_KEYS.has(event.code)) world.releaseJump();
});
stage.addEventListener('pointerdown', jump);
for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, () => world.releaseJump());

/** En pause, plus rien n'avance ni n'est payé. Les gains du temps écoulé tombent à la reprise, comme après une absence. */
let pending = 0;
const pause = bindPause({
  allowed: () => playing,
  freeze() {
    cancelAnimationFrame(pending);
    world.releaseJump();
    save(state);
  },
  resume() {
    previous = performance.now();
    pending = requestAnimationFrame(frame);
  },
});

new ResizeObserver(() => {
  scene.resize();
  // Redimensionner efface l'image, que la pause ne redessine plus
  if (pause.open) scene.draw(world, 0, state.levels, nextLocked(state));
}).observe(stage);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) save(state);
});
window.addEventListener('pagehide', () => save(state));
setInterval(() => save(state), SAVE_EVERY_MS);

function apply(event: WorldEvent): void {
  scene.react(event);
  switch (event.type) {
    case 'coin':
      earn(state, event.value);
      sounds.coin();
      break;
    case 'kill':
      earn(state, event.value);
      state.kills++;
      if (nextLocked(state)) state.toll++;
      sounds.kill();
      break;
    case 'peanuts':
      scene.sicken(event.x, event.y, payPoison(state));
      sounds.poison();
      break;
    case 'box':
      announce('Oh, une boîte dorée\u00a0!');
      break;
    case 'travel':
      travel(unlockNext(state)!);
      break;
    case 'duel':
      break;
    case 'hit':
      sounds.hit();
      break;
    case 'fell':
      earn(state, event.value);
      state.colossi++;
      if (event.guardian) state.guardianBeaten = true;
      hud.celebrate();
      sounds.fell();
      break;
    case 'sprint':
      if (world.ride === 'scooter') sounds.scooter();
      else sounds.sprint();
      if (world.ride === 'bike') sounds.bell();
      break;
    case 'jump':
      state.jumps++;
      sounds.jump();
      break;
  }
}

function welcome(): void {
  announce(UNIVERSES.find((universe) => universe.id === state.universe)!.welcome);
}

function travel(to: UniverseId): void {
  state.universe = to;
  world.leaveColossus();
  sounds.travel();
  scene.travel(state.universe);
  welcome();
  save(state);
}

function payAndAnnounce(): void {
  const now = Date.now();
  const absent = now - state.paidUntil > ABSENCE_MS;
  const gain = payIncome(state, now);
  if (absent && gain >= 1) announce(`Vive le capitalisme, mes objets ont rapporté ${formatAmount(gain).replaceAll(' ', '\u00a0')} écus\u00a0!`);
}

let previous = 0;

function frame(time: number): void {
  const elapsed = Math.max(0, (time - previous) / 1000);
  const dt = Math.min(LONGEST_FRAME, elapsed);
  previous = time;

  payAndAnnounce();
  const from = world.hero.x;
  const bonus = playBonus(state);
  const paced = scene.pace(dt);
  world.quest = currentQuest(state);
  world.allergic = !earnedTrophies(state).includes('immunity');
  Object.assign(world, localColossi(state));
  for (const event of world.update(scene.traveling ? 0 : paced, scene.viewAhead)) {
    apply('value' in event ? { ...event, value: event.value * bonus } : event);
  }
  state.distance += (world.hero.x - from) / PIXELS_PER_METER;
  state.playTime += dt;

  scene.draw(world, paced, state.levels, nextLocked(state));
  hud.render(state, world, dt);
  if (!document.hidden) scene.keepFluid(elapsed);
  pending = requestAnimationFrame(frame);
}

setMuted(state.muted);
await home.started;
playing = true;
previous = performance.now();
if (state.playTime === 0) welcome();
pending = requestAnimationFrame(frame);
home.close();
