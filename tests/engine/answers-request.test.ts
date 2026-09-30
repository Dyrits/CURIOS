import { describe, expect, it } from 'vitest';
import { answersRequest } from '../../src/engine';
import { aRoll } from './line-up-fixture';
import { aRequest, pair, straight } from './request-fixture';

describe('whether the line-up answers the turn’s request', () => {
  it('is true when the dice make what the request asks, and false when they do not', () => {
    expect(answersRequest(aRoll({ showing: [3, 3, 1], request: aRequest('heckle', [pair]) }))).toBe(true);
    expect(answersRequest(aRoll({ showing: [3, 3, 1], request: aRequest('heckle', [straight]) }))).toBe(false);
  });

  it('is true when the crowd asks nothing of the turn', () => {
    expect(answersRequest(aRoll({ showing: [3, 1] }))).toBe(true);
  });

  it('is true when a Claque was used, or Mastery covers the request', () => {
    const state = aRoll({ showing: [3, 1], request: aRequest('heckle', [straight]) });

    expect(answersRequest({ ...state, encounter: { ...state.encounter, claqued: true } })).toBe(true);
    expect(answersRequest({ ...state, scorings: { straightOf4: 12 } })).toBe(true);
  });
});
