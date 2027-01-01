import { describe, expect, it } from 'vitest';
import { newGame, parseSave } from '../src/game/save';
import { FIRST_UNIVERSE, UNIVERSES } from '../src/game/universes';
import { currentQuest, localColossi, nextLocked, tollToPay, unlockNext } from '../src/game/voyage';
import { COLOSSI, World } from '../src/game/world';

const [first, second] = UNIVERSES.map(({ id }) => id);

describe('déblocage', () => {
  it('passe par le gardien, puis par sa boîte dorée', () => {
    const state = newGame(0);
    expect(nextLocked(state)).toBe(second);
    state.toll = tollToPay(state) - 1;
    expect(currentQuest(state)).toBe('toll');
    state.toll++;
    expect(currentQuest(state)).toBe('guardian');
    state.guardianBeaten = true;
    expect(currentQuest(state)).toBe('golden-box');
    expect(unlockNext(state)).toBe(second);
    expect(state).toMatchObject({ unlocked: [first, second], toll: 0, guardianBeaten: false });
    expect(currentQuest(state)).toBe('toll');
  });

  it('s’arrête quand tout est ouvert', () => {
    const state = newGame(0);
    while (unlockNext(state));
    expect(state.unlocked).toEqual(UNIVERSES.map(({ id }) => id));
    state.toll = 1e6;
    expect(currentQuest(state)).toBeUndefined();
  });

  it('demande toujours plus d’importuns', () => {
    const state = newGame(0);
    const before = tollToPay(state);
    unlockNext(state);
    expect(tollToPay(state)).toBeGreaterThan(before);
    while (unlockNext(state));
    expect(tollToPay(state)).toBe(30);
  });
});

describe('colosses des mondes', () => {
  const inOrder = UNIVERSES.map(({ id }) => id);
  const at = (universe: (typeof inOrder)[number], unlocked = inOrder.slice(0, inOrder.indexOf(universe) + 1)) => localColossi({ universe, unlocked });

  it('chacun garde son monde, et les précédents y repassent', () => {
    expect(at('cochonat')).toEqual({ guardian: 'sister', roamers: [] });
    expect(at('hiver')).toEqual({ guardian: 'moose', roamers: ['sister', 'president'] });
  });

  it('un gardien ne se confond jamais avec un colosse de passage', () => {
    for (const id of inOrder.slice(0, -1)) {
      const { guardian, roamers } = at(id);
      expect(guardian).toBeDefined();
      expect(roamers).not.toContain(guardian);
    }
  });

  it('tous reviennent une fois le voyage fini', () => {
    expect(new Set(at('cringe-sur-saone').roamers)).toEqual(new Set(Object.keys(COLOSSI)));
    expect(at('cochonat', inOrder).roamers).toEqual(['sister']);
  });
});

describe('sauvegarde du voyage', () => {
  it('garde le monde courant et l’avancée', () => {
    const state = { ...newGame(0), unlocked: [first!, second!], universe: second!, toll: 7, guardianBeaten: true };
    expect(parseSave(JSON.stringify(state), 0)).toEqual(state);
  });

  it('une partie d’avant le déblocage garde ses écus et repart du premier monde', () => {
    expect(parseSave('{"coins":70,"levels":{"chat":2},"universe":"lyon","discovered":["hiver","lyon"]}', 0)).toMatchObject({ coins: 70, levels: { chat: 2 }, universe: FIRST_UNIVERSE, unlocked: [FIRST_UNIVERSE] });
  });

  it('un univers disparu ramène au dernier monde ouvert', () => {
    expect(parseSave('{"coins":70,"universe":"terrasse","unlocked":["terrasse","lyon"]}', 0)).toMatchObject({ coins: 70, universe: 'lyon', unlocked: [FIRST_UNIVERSE, 'lyon'] });
  });

  it('une partie laissée dans un monde encore fermé revient au dernier ouvert', () => {
    const state = { ...newGame(0), unlocked: [first!, second!], universe: UNIVERSES.at(-1)!.id };
    expect(parseSave(JSON.stringify(state), 0)).toEqual({ ...state, universe: second });
  });
});

describe('gardien et boîte dorée dans le monde', () => {
  const firstSight = (world: World, seen: () => boolean): number => {
    for (let time = 0; time < 60; time += 1 / 60) {
      world.update(1 / 60, 0);
      if (seen()) return time;
    }
    return Infinity;
  };

  it('le gardien vient sans attendre son tour', () => {
    const world = new World();
    world.quest = 'guardian';
    expect(firstSight(world, () => world.colossus !== undefined)).toBeLessThan(6);
  });

  it('la boîte dorée revient tant qu’elle est manquée', () => {
    const world = new World();
    world.quest = 'golden-box';
    let boxes = 0;
    for (let time = 0; time < 60; time += 1 / 60) for (const event of world.update(1 / 60, 0)) if (event.type === 'box') boxes++;
    expect(boxes).toBeGreaterThan(2);
  });

  it('aucune boîte sans gardien battu', () => {
    const world = new World();
    expect(firstSight(world, () => world.magicBox !== undefined)).toBe(Infinity);
  });
});
