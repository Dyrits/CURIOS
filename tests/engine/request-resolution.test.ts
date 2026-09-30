// A turn's request resolves after scoring: fulfilled by the line-up, else warded by a Parasol, else its penalty applies.
import { describe, expect, it } from 'vitest';
import { apply, previewLineUp, startRun, type Action, type Request, type RunState } from '../../src/engine';
import { newDie } from '../../src/engine/dice';
import { withForcedValues } from '../../src/engine/random';
import { anEncounter, applied, enteringAnEncounter, showingValues } from './fixture';
import { aRequest, pair, straight, type RequestOptions } from './request-fixture';

const commit: Action = { type: 'commit' };
const forced = (values: readonly number[]) => withForcedValues(startRun(1).state.generator, values);
const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);

// 1 2 3 4 2 plays a Straight of 4 with a die left over, so no Momentum interferes: it fulfils a request for a Straight.
const fulfilsStraight = [1, 2, 3, 4, 2];
// 1 1 3 6 plays a Pair and a High die with a die left over: it misses a request for a Straight.
const missesStraight = [1, 1, 3, 6];

// The state of turn `turn`, whose request is the given one, with the goal out of reach unless asked otherwise.
function onTurn(turn: number, request: Request, options: { showing?: readonly number[]; goal?: number; parasols?: number; bouquets?: number } = {}): RunState {
  const wish = aRequest('wish', [pair]);
  return anEncounter({
    showing: options.showing ?? missesStraight,
    goal: options.goal ?? 1_000_000,
    turn,
    requests: [...Array.from({ length: turn - 1 }, () => wish), request, wish],
    ...(options.parasols === undefined ? {} : { parasols: options.parasols }),
    ...(options.bouquets === undefined ? {} : { bouquets: options.bouquets }),
  });
}

const firstTurn = (request: Request, options: Parameters<typeof onTurn>[2] = {}) => onTurn(1, request, options);
const committed = (state: RunState) => applied(apply(state, commit));
const resultOf = (state: RunState, turn = 1) => state.encounter.requests[turn - 1]?.result;

describe('a fulfilled request', () => {
  it('is fulfilled by the line-up automatically, and marked so', () => {
    const request = aRequest('heckle', [straight]);
    const { state, events } = committed(firstTurn(request, { showing: fulfilsStraight }));

    expect(resultOf(state)).toBe('fulfilled');
    expect(events).toContainEqual({ type: 'requestFulfilled', turn: 1, request: 'heckle', via: 'lineUp' });
    expect(state.phase.kind).toBe('encounter');
  });

  it('is told after the cascade and before the turn scores', () => {
    const { events } = committed(firstTurn(aRequest('snub', [straight]), { showing: fulfilsStraight }));

    const order = typesOf(events);
    expect(order.indexOf('eclatCounted')).toBeLessThan(order.indexOf('requestFulfilled'));
    expect(order.indexOf('requestFulfilled')).toBeLessThan(order.indexOf('turnScored'));
  });

  it('reads a request naming no act: two acts, or a count of scoring dice', () => {
    const twoActs = aRequest('wish', { kind: 'acts', count: 2 });
    const threeDice = aRequest('wish', { kind: 'dice', count: 3 });
    const fourDice = aRequest('wish', { kind: 'dice', count: 4 });

    // A Pair and a High die are two acts and three dice.
    expect(resultOf(committed(firstTurn(twoActs)).state)).toBe('fulfilled');
    expect(resultOf(committed(firstTurn(threeDice)).state)).toBe('fulfilled');
    expect(resultOf(committed(firstTurn(fourDice)).state)).toBe('failed');
  });

  describe('pays its bonus for the rest of the encounter', () => {
    it('two rerolls from a Wish', () => {
      const wish = aRequest('wish', [straight], { bonus: { kind: 'rerolls', count: 2 } });
      const { state, events } = committed(firstTurn(wish, { showing: fulfilsStraight }));

      expect(state.encounter.rerollsLeft).toBe(8);
      expect(events).toContainEqual({ type: 'rerollsGained', count: 2, rerollsLeft: 8 });
      expect(applied(apply(state, { type: 'reroll', dice: [state.pool[0]?.id ?? 0] })).state.encounter.rerollsLeft).toBe(7);
    });

    it('a Parasol, kept until a failed Heckle or Snub uses it', () => {
      const request = aRequest('wish', [straight], { bonus: { kind: 'parasol' } });
      const { state, events } = committed(firstTurn(request, { showing: fulfilsStraight, parasols: 1 }));

      expect(state.parasols).toBe(2);
      expect(events).toContainEqual({ type: 'parasolGained', parasols: 2 });
    });

    it('one less Strain on the named Trick held, and only on it', () => {
      const request = aRequest('heckle', [straight], { bonus: { kind: 'strain', trick: 'nudge' } });
      const strained = { ...firstTurn(request, { showing: fulfilsStraight }), tricks: [{ id: 'nudge', copies: 1, strain: 2 }, null] as const };
      const { state, events } = committed(strained);

      expect(state.tricks[0]?.strain).toBe(1);
      expect(events).toContainEqual({ type: 'strainEased', trick: 'nudge', strain: 1 });
    });

    it('eases no Strain below zero, or of a Trick not held', () => {
      const request = aRequest('heckle', [straight], { bonus: { kind: 'strain', trick: 'nudge' } });
      const relaxed = committed(firstTurn(request, { showing: fulfilsStraight }));
      const none = committed({ ...firstTurn(request, { showing: fulfilsStraight }), tricks: [null, null] });

      expect(relaxed.state.tricks[0]?.strain).toBe(0);
      expect(typesOf(relaxed.events)).not.toContain('strainEased');
      expect(typesOf(none.events)).not.toContain('strainEased');
    });

    it('a free Alteration if a Sleeve is empty', () => {
      const request = aRequest('wish', [straight], { bonus: { kind: 'alteration' } });
      const state = firstTurn(request, { showing: fulfilsStraight });
      const filled = committed({ ...state, sleeves: [null, 'gilder'] });

      expect(filled.state.sleeves[0]).not.toBeNull();
      expect(filled.state.sleeves[1]).toBe('gilder');
      expect(filled.events).toContainEqual(expect.objectContaining({ type: 'alterationGained', sleeve: 0 }));

      const full = committed({ ...state, sleeves: ['gilder', 'emboss'] });
      expect(full.state.sleeves).toEqual(['gilder', 'emboss']);
      expect(typesOf(full.events)).not.toContain('alterationGained');
    });
  });
});

describe('a Wish that is not fulfilled', () => {
  it('has no penalty, and no ward is spent on it', () => {
    const { state, events } = committed(firstTurn(aRequest('wish', [straight]), { parasols: 1 }));

    expect(resultOf(state)).toBe('failed');
    expect(state.parasols).toBe(1);
    expect(state.phase.kind).toBe('encounter');
    expect(events).toContainEqual({ type: 'requestFailed', turn: 1, request: 'wish' });
    expect(state.encounter.score).toBe(previewLineUp(firstTurn(aRequest('wish', [straight]))).score);
  });
});

describe('a failed Heckle', () => {
  const heckle = aRequest('heckle', [straight]);

  it('asks which die decays, and the turn goes on once it is answered', () => {
    const { state } = committed(firstTurn(heckle));

    expect(resultOf(state)).toBe('failed');
    expect(state.phase).toEqual({ kind: 'pending', choices: [{ type: 'heckle' }] });
    expect(state.encounter.turn).toBe(1);

    const answered = applied(apply(state, { type: 'answer', choice: { kind: 'heckle', die: 2 } }));
    const decayed = answered.state.pool.find((die) => die.id === 2);
    expect(decayed?.faces.filter((face) => face.active).map((face) => face.value)).toEqual([1, 2, 3, 4]);
    expect(answered.events).toContainEqual({ type: 'dieDecayed', die: 2, from: 6, to: 4 });
    expect(answered.state.phase.kind).toBe('encounter');
    expect(answered.state.encounter.turn).toBe(2);
    expect(answered.state.pool.filter((die) => die.id !== 2).every((die) => die.faces.every((face) => face.active))).toBe(true);
  });

  it('destroys a D4 instead, which waits among the removed dice', () => {
    const dice = [newDie(1, 4), newDie(2, 6), newDie(3, 6), newDie(4, 6)];
    const state = { ...firstTurn(heckle), pool: dice.map((die, index) => ({ ...die, showing: index === 0 ? 0 : [0, 0, 2, 5][index] ?? 0 })) };
    const asked = committed(state).state;

    const { state: after, events } = applied(apply(asked, { type: 'answer', choice: { kind: 'heckle', die: 1 } }));

    expect(after.pool.map((die) => die.id)).toEqual([2, 3, 4]);
    expect(after.removed.map((die) => die.id)).toEqual([1]);
    expect(events).toContainEqual({ type: 'dieRemoved', die: 1 });
  });

  it('accepts only a die of the pool, or another kind of answer is refused', () => {
    const { state } = committed(firstTurn(heckle));

    expect(apply(state, { type: 'answer', choice: { kind: 'heckle', die: 99 } })).toEqual({ kind: 'rejected', reason: 'dieNotInPool' });
    expect(apply(state, { type: 'answer', choice: { kind: 'momentum', revive: true } })).toEqual({ kind: 'rejected', reason: 'wrongAnswer' });
    expect(apply(state, commit)).toEqual({ kind: 'rejected', reason: 'choicePending' });
  });

  it('comes before a Momentum choice the same turn', () => {
    const state = firstTurn(aRequest('heckle', [straight]), { showing: [1, 1, 2, 2] });
    const { state: asked } = committed(state);

    expect(asked.phase).toEqual({
      kind: 'pending',
      choices: [{ type: 'heckle' }, { type: 'momentum', canUpgrade: true, canRevive: false }],
    });
    const next = applied(apply(asked, { type: 'answer', choice: { kind: 'heckle', die: 1 } })).state;
    expect(next.phase).toEqual({ kind: 'pending', choices: [{ type: 'momentum', canUpgrade: true, canRevive: false }] });
  });

  it('ends the run once, when it destroys the last die', () => {
    const lone = { ...firstTurn(heckle, { showing: [1] }), pool: [newDie(1, 4)] };
    const asked = committed(lone).state;

    const { state, events } = applied(apply(asked, { type: 'answer', choice: { kind: 'heckle', die: 1 } }));

    expect(state.phase).toEqual({ kind: 'defeat', reason: 'emptyPool' });
    expect(events.filter((event) => event.type === 'defeat')).toHaveLength(1);
  });
});

describe('a failed Snub', () => {
  const snub = aRequest('snub', [straight]);

  it('makes the turn score nothing', () => {
    const state = firstTurn(snub, { showing: missesStraight });
    expect(previewLineUp(state).score).toBeGreaterThan(0);

    const { state: after, events } = committed(state);

    expect(after.encounter.score).toBe(0);
    expect(resultOf(after)).toBe('failed');
    expect(events).toContainEqual({ type: 'lineUpVoided' });
    expect(events).toContainEqual({ type: 'turnScored', score: 0, encounterScore: 0 });
  });

  it('cannot reach the goal, however good the line-up', () => {
    const { state } = committed(firstTurn(snub, { goal: 1 }));

    expect(state.phase.kind).toBe('encounter');
  });
});

describe('a Parasol', () => {
  it('wards a failed Heckle: no die decays, and the Parasol is spent', () => {
    const { state, events } = committed(firstTurn(aRequest('heckle', [straight]), { parasols: 2 }));

    expect(resultOf(state)).toBe('warded');
    expect(state.parasols).toBe(1);
    expect(state.phase.kind).toBe('encounter');
    expect(state.pool.every((die) => die.faces.every((face) => face.active))).toBe(true);
    expect(events).toContainEqual({ type: 'requestWarded', turn: 1, request: 'heckle' });
    expect(events).toContainEqual({ type: 'parasolSpent', parasols: 1 });
  });

  it('wards a failed Snub: the line-up keeps its score', () => {
    const request = aRequest('snub', [straight]);
    const { state } = committed(firstTurn(request, { parasols: 1 }));

    expect(resultOf(state)).toBe('warded');
    expect(state.parasols).toBe(0);
    expect(state.encounter.score).toBe(previewLineUp(firstTurn(request)).score);
  });

  it('is kept when the request is fulfilled', () => {
    const { state } = committed(firstTurn(aRequest('heckle', [straight]), { showing: fulfilsStraight, parasols: 1 }));

    expect(state.parasols).toBe(1);
  });

  it('is spent on one request at a time, so a second failure is not warded', () => {
    const snub = aRequest('snub', [straight]);
    const state = anEncounter({
      showing: missesStraight,
      rolls: missesStraight,
      goal: 1_000_000,
      parasols: 1,
      requests: [snub, snub],
    });
    const first = committed(state).state;

    const second = committed(first).state;

    expect([resultOf(second, 1), resultOf(second, 2)]).toEqual(['warded', 'failed']);
    expect(second.encounter.score).toBe(first.encounter.score);
  });

  it('never wards a Scandal', () => {
    const scandal = aRequest('scandal', [straight], { scandal: 'critics' });
    const { state } = committed(firstTurn(scandal, { parasols: 1, goal: 300 }));

    expect(resultOf(state)).toBe('failed');
    expect(state.parasols).toBe(1);
    expect(state.encounter.goal).toBe(330);
  });
});

describe('a failed Scandal', () => {
  const scandal = (effect: RequestOptions['scandal']) => aRequest('scandal', [straight], { scandal: effect ?? 'withdrawn' });

  it.each([
    ['withdrawn', 10, 7],
    ['withdrawn', 2, 0],
  ] as const)('takes 3 bouquets (%s, holding %i leaves %i)', (effect, held, left) => {
    const { state, events } = committed(firstTurn(scandal(effect), { bouquets: held }));

    expect(state.bouquets).toBe(left);
    expect(events).toContainEqual({ type: 'scandalStruck', scandal: 'withdrawn' });
    expect(events).toContainEqual({ type: 'bouquetsLost', bouquets: Math.min(3, held) });
  });

  it('raises the goal by 10%, to the nearest ten', () => {
    const { state, events } = committed(firstTurn(scandal('critics'), { goal: 300 }));

    expect(state.encounter.goal).toBe(330);
    expect(events).toContainEqual({ type: 'goalRaised', goal: 330 });
  });

  it('costs 2 rerolls, never more than are left', () => {
    const many = committed(firstTurn(scandal('grumble')));
    const few = committed({ ...firstTurn(scandal('grumble')), encounter: { ...firstTurn(scandal('grumble')).encounter, rerollsLeft: 1 } });

    expect(many.state.encounter.rerollsLeft).toBe(4);
    expect(many.events).toContainEqual({ type: 'rerollsLost', count: 2, rerollsLeft: 4 });
    expect(few.state.encounter.rerollsLeft).toBe(0);
  });

  it('takes half a point of Éclat off every later turn with Whispers', () => {
    const { state } = committed({ ...firstTurn(scandal('whispers')), generator: forced(missesStraight) });

    expect(previewLineUp(state).eclat).toBe(0.5);
    const undimmed = previewLineUp({ ...state, encounter: { ...state.encounter, eclatPenalty: 0 } });
    expect(previewLineUp(state).score).toBe(Math.floor(undimmed.score / 2));
  });

  it('hides a die on the next turn with Stage fright, until that turn is committed', () => {
    const { state, events } = committed(firstTurn(scandal('fright')));

    expect(state.encounter.hidden).toHaveLength(1);
    expect(state.pool.map((die) => die.id)).toContain(state.encounter.hidden[0]);
    expect(events).toContainEqual({ type: 'dieHidden', die: state.encounter.hidden[0] });

    const again = committed(state).state;
    expect(again.encounter.hidden).toEqual([]);
  });
});

describe('a Scandal on the last turn', () => {
  const finalTurn = (effect: NonNullable<RequestOptions['scandal']>, goal = 1) =>
    onTurn(6, aRequest('scandal', [straight], { scandal: effect }), { goal });

  it.each(['grumble', 'whispers', 'fright'] as const)('carries over to the next encounter when %s only touches later turns', (effect) => {
    const { state, events } = committed(finalTurn(effect));

    expect(state.phase.kind).toBe('cleared');
    expect(state.carried).toEqual([effect]);
    expect(events).toContainEqual({ type: 'scandalCarried', scandal: effect });
  });

  it.each(['withdrawn', 'critics'] as const)('does not carry over when %s is felt at once', (effect) => {
    const { state } = committed(finalTurn(effect));

    expect(state.carried).toEqual([]);
  });

  it('lands on the next encounter played: two rerolls fewer', () => {
    const cleared = committed(finalTurn('grumble')).state;
    const next = enteringAnEncounter(applied(apply(cleared, { type: 'skipShop' })).state);

    expect(next.state.encounter.rerollsLeft).toBe(next.state.tuning.rerolls - 2);
    expect(next.state.carried).toEqual([]);
  });

  it('lands on the next encounter played: Whispers dim its Éclat from the first turn', () => {
    const cleared = committed(finalTurn('whispers')).state;
    const next = enteringAnEncounter(applied(apply(cleared, { type: 'skipShop' })).state).state;

    expect(next.encounter.eclatPenalty).toBe(0.5);
    expect(previewLineUp(next).eclat).toBe(0.5);
  });

  it('lands on the next encounter played: Stage fright hides a die on its first roll', () => {
    const cleared = committed(finalTurn('fright')).state;
    const next = enteringAnEncounter(applied(apply(cleared, { type: 'skipShop' })).state);

    expect(next.state.encounter.hidden).toHaveLength(1);
    expect(next.events).toContainEqual(expect.objectContaining({ type: 'dieHidden' }));
  });

  it('is not carried when it strikes before the last turn and the encounter goes on', () => {
    const { state } = committed(onTurn(2, aRequest('scandal', [straight], { scandal: 'grumble' })));
    expect(state.carried).toEqual([]);
    expect(state.encounter.carrying).toEqual([]);
  });

  it('is carried when the goal ends the encounter on the turn it struck', () => {
    const { state } = committed(onTurn(3, aRequest('scandal', [straight], { scandal: 'grumble' }), { goal: 1 }));

    expect(state.phase.kind).toBe('cleared');
    expect(state.carried).toEqual(['grumble']);
  });
});

describe('the played requests of an encounter', () => {
  it('keep their results turn by turn', () => {
    let state = anEncounter({
      showing: fulfilsStraight,
      goal: 1_000_000,
      requests: [aRequest('wish', [straight]), aRequest('wish', [{ kind: 'straight', length: 8 }]), aRequest('wish', [pair])],
    });
    state = committed(state).state;
    state = { ...state, pool: anEncounter({ showing: fulfilsStraight }).pool };
    state = committed(state).state;

    expect(state.encounter.requests.map((request) => request.result)).toEqual(['fulfilled', 'failed', undefined]);
    expect(showingValues(state)).toHaveLength(5);
  });
});
