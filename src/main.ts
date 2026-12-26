import '@fontsource/pirata-one/latin-400.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/press-start-2p/latin-400.css';
import './style.css';
import { setMuted, sounds, unlockAudio } from './audio';
import { formatAmount } from './format';
import { buy, earn, payIncome, playBonus } from './game/economy';
import type { ItemId } from './game/items';
import { load, newGame, save } from './game/save';
import { UNIVERSES, type UniverseId } from './game/universes';
import { boxDestination, currentQuest, nextLocked, tollToPay, unlockNext } from './game/voyage';
import { PIXELS_PER_METER, World, type WorldEvent } from './game/world';
import { BUBBLE_FONT } from './render/bubbles';
import { Scene } from './render/scene';
import { Hud } from './ui/hud';

const SAVE_EVERY_MS = 5000;
/** Au-delà, on considère que le joueur s'est absenté et on lui annonce ses gains. */
const ABSENCE_MS = 60_000;
const LONGEST_FRAME = 0.1;
const PURCHASE_SOUNDS: Partial<Record<ItemId, () => void>> = { 'chaussures-vaches': sounds.moo, chat: sounds.meow };

const state = load(Date.now());
const world = new World();
const stage = document.querySelector<HTMLElement>('#stage')!;
// Les décors contiennent du texte peint : les polices doivent être là avant eux
await Promise.all(['15px "Pirata One"', '600 15px "Barlow Condensed"', BUBBLE_FONT].map((font) => document.fonts.load(font))).catch(() => undefined);
const scene = new Scene(stage.querySelector('canvas')!, state.universe, { locate: () => hud.locatePurse(), receive: () => hud.bumpPurse() });

const hud = new Hud({
  buy(id, quantity) {
    if (!buy(state, id, quantity)) return false;
    (PURCHASE_SOUNDS[id] ?? sounds.buy)();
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
    scene.travel(state.universe);
    save(state);
  },
  visit(universe) {
    if (universe !== state.universe && !scene.traveling) travel(universe);
  },
});

function jump(): void {
  unlockAudio();
  hud.hideHint();
  world.pressJump();
}

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);

window.addEventListener('keydown', (event) => {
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

new ResizeObserver(() => scene.resize()).observe(stage);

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
      if (nextLocked(state) && ++state.toll === tollToPay(state)) hud.toast('Le gardien approche\u00a0! Bats-le pour ouvrir le monde suivant.');
      sounds.kill();
      break;
    case 'box':
      if (event.golden) hud.toast('La boîte dorée du gardien\u00a0! Saute dedans pour ouvrir un nouveau monde.');
      else if (state.unlocked.length === 2) hud.toast('Une boîte magique\u00a0! Saute dedans pour changer de monde.');
      break;
    case 'travel':
      openBox(event.golden);
      break;
    case 'duel':
      if (state.colossi === 0) hud.toast('Un colosse\u00a0! Tape vite pour frapper plus souvent.');
      break;
    case 'hit':
      sounds.hit();
      break;
    case 'fell':
      earn(state, event.value);
      state.colossi++;
      if (world.quest === 'guardian') state.guardianBeaten = true;
      hud.celebrate();
      sounds.fell();
      break;
    case 'jump':
      state.jumps++;
      sounds.jump();
      break;
  }
}

function openBox(golden: boolean): void {
  const destination = golden ? unlockNext(state) : boxDestination(state, state.universe);
  if (destination) travel(destination);
}

function travel(to: UniverseId): void {
  state.universe = to;
  sounds.travel();
  scene.travel(state.universe);
  hud.toast(UNIVERSES.find((universe) => universe.id === state.universe)!.welcome);
  save(state);
}

function payAndAnnounce(): void {
  const now = Date.now();
  const absent = now - state.paidUntil > ABSENCE_MS;
  const gain = payIncome(state, now);
  if (absent && gain >= 1) hud.toast(`Pendant ton absence, tes objets ont rapporté ${formatAmount(gain)} écus.`);
}

let previous = performance.now();

function frame(time: number): void {
  const dt = Math.min(LONGEST_FRAME, Math.max(0, (time - previous) / 1000));
  previous = time;

  payAndAnnounce();
  const from = world.hero.x;
  const bonus = playBonus(state);
  const paced = scene.pace(dt);
  world.quest = currentQuest(state);
  world.boxesLead = boxDestination(state, state.universe) !== undefined;
  for (const event of world.update(scene.traveling ? 0 : paced, scene.viewAhead)) {
    apply('value' in event ? { ...event, value: event.value * bonus } : event);
  }
  state.distance += (world.hero.x - from) / PIXELS_PER_METER;
  state.playTime += dt;

  scene.draw(world, paced, state.levels, world.magicBox?.golden ? nextLocked(state) : boxDestination(state, state.universe));
  hud.render(state, world, dt);
  requestAnimationFrame(frame);
}

setMuted(state.muted);
requestAnimationFrame(frame);
