import { afterEach, describe, expect, it, vi } from 'vitest';
import { apply, previewLineUp, startRun, type Action, type Applied, type RunState } from '../../src/engine';
import { anEncounter, answerTo, applied } from './fixture';

// Plays a whole encounter from a seed, choosing the round's first offer: each turn rerolls, while rerolls remain, the dice outside the line-up, then commits, and each choice is answered the simple way.
function playEncounter(seed: number): { actions: Action[]; steps: Applied[] } {
  const started = startRun(seed);
  const choose: Action = { type: 'chooseEncounter', index: 0 };
  const entered = applied(apply(started.state, choose));
  const steps: Applied[] = [started, entered];
  const actions: Action[] = [choose];
  let state: RunState = entered.state;
  while (state.phase.kind === 'encounter' || state.phase.kind === 'pending' || state.phase.kind === 'bowChoice') {
    const scoring = new Set(previewLineUp(state).acts.flatMap((act) => act.dice.map((die) => die.die)));
    const idle = state.pool.filter((die) => !scoring.has(die.id)).map((die) => die.id);
    const action: Action =
      state.phase.kind === 'bowChoice'
        ? { type: 'bow' }
        : state.phase.kind === 'pending'
          ? answerTo(state)
          : idle.length > 0 && state.encounter.rerollsLeft > 0 && actions.at(-1)?.type !== 'reroll'
            ? { type: 'reroll', dice: idle }
            : { type: 'commit' };
    const step = applied(apply(state, action));
    actions.push(action);
    steps.push(step);
    state = step.state;
  }
  return { actions, steps };
}

// A copy through JSON, as a saved snapshot would be.
const copyOf = (state: RunState): RunState => JSON.parse(JSON.stringify(state)) as RunState;

function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const inner of Object.values(value)) deepFreeze(inner);
  }
  return value;
}

describe('the engine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('offers starting a run and applying an action as its only entry points, beside pure queries, the default tuning and the Favour and Charm catalogues', async () => {
    const engine = await import('../../src/engine');

    expect(Object.keys(engine).sort()).toEqual([
      'ACT_NAMES',
      'CYCLE_LENGTH',
      'PATRONAGES',
      'ROUNDS',
      'RULES',
      'SPECTACLES',
      'alterationDice',
      'answersRequest',
      'apply',
      'charmByIdentifier',
      'charmCatalogue',
      'charmSlotsOf',
      'currentRequest',
      'defaultTuning',
      'diceBoxes',
      'favourCatalogue',
      'masteryStars',
      'previewFit',
      'previewLineUp',
      'ransomOffer',
      'refreshCost',
      'sellValue',
      'showingValue',
      'size',
      'skipPayout',
      'startRun',
      'trickCatalogue',
      'trickCost',
      'warePrice',
    ]);
  });

  it('gives the same states and events from the same seed and the same actions', () => {
    const first = playEncounter(2026);

    let replay = startRun(2026);
    const replayed = [replay];
    for (const action of first.actions) {
      replay = applied(apply(replay.state, action));
      replayed.push(replay);
    }

    expect(first.actions.some((action) => action.type === 'reroll')).toBe(true);
    expect(replayed).toEqual(first.steps);
  });

  it('plays a whole encounter from a seed to its end', () => {
    const { steps } = playEncounter(11);

    expect(['cleared', 'defeat']).toContain(steps.at(-1)?.state.phase.kind);
  });

  it('reads no clock and no global randomness', () => {
    const forbidden = (): never => {
      throw new Error('The engine must draw only from the generator in its state.');
    };
    vi.spyOn(Math, 'random').mockImplementation(forbidden);
    vi.spyOn(Date, 'now').mockImplementation(forbidden);
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(forbidden);

    expect(() => playEncounter(5)).not.toThrow();
  });

  it('never changes the state it is given', () => {
    const state = deepFreeze(anEncounter({ showing: [3, 3, 6, 2], goal: 100_000 }));
    const before = copyOf(state);

    applied(apply(state, { type: 'reroll', dice: [state.pool[0]!.id] }));
    applied(apply(state, { type: 'commit' }));

    expect(state).toEqual(before);
  });

  it('plays on identically from a state saved as JSON', () => {
    const state = anEncounter({ rolls: [6, 6, 1, 1], goal: 100_000 });
    const commit = { type: 'commit' } as const;

    expect(apply(copyOf(state), commit)).toEqual(apply(state, commit));
  });

  it('leaves the state unchanged when it refuses an action', () => {
    const state = deepFreeze(anEncounter({ rerollsLeft: 0 }));
    const before = copyOf(state);

    const step = apply(state, { type: 'reroll', dice: [state.pool[0]!.id] });

    expect(step).toEqual({ kind: 'rejected', reason: 'noRerollsLeft' });
    expect(state).toEqual(before);
  });
});
