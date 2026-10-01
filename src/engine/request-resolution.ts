// Resolving the turn's request after scoring: fulfilled by the line-up, else warded by a Parasol, else its penalty applies.

import { ALTERATION_IDS } from "./alterations";
import { doubleTakeHeld } from "./charms";
import type { GameEvent } from "./events";
import type { ScoredLineUp } from "./line-up";
import { covers } from "./mastery";
import { drawFraction } from "./random";
import { currentRequest, type FulfilledBy, fulfils, type Request, type RequestBonus, type RequestResult } from "./request";
import { strike } from "./scandal";
import { withSleeveItem } from "./sleeves";
import type { RunState, TrickStack } from "./state";

interface Paid {
  readonly state: RunState;
  readonly events: readonly GameEvent[];
}

// What a fulfilled request pays, which lasts for the rest of the encounter.
function payBonus(state: RunState, bonus: RequestBonus): Paid {
  switch (bonus.kind) {
    case "rerolls": {
      const rerollsLeft = state.encounter.rerollsLeft + bonus.count;
      return {
        state: { ...state, encounter: { ...state.encounter, rerollsLeft } },
        events: [{ type: "rerollsGained", count: bonus.count, rerollsLeft }],
      };
    }
    case "parasol": {
      const parasols = state.parasols + 1;
      return { state: { ...state, parasols }, events: [{ type: "parasolGained", parasols }] };
    }
    case "strain": {
      const [left, right] = state.tricks;
      const ease = (stack: TrickStack | null): TrickStack | null =>
        stack !== null && stack.id === bonus.trick && stack.strain > 0 ? { ...stack, strain: stack.strain - 1 } : stack;
      const tricks = [ease(left), ease(right)] as const;
      const changed = tricks.find((stack, slot) => stack !== state.tricks[slot]);
      return {
        state: { ...state, tricks },
        events: changed == null ? [] : [{ type: "strainEased", trick: changed.id, strain: changed.strain }],
      };
    }
    case "alteration": {
      const sleeve = state.sleeves.indexOf(null);
      if (sleeve < 0) return { state, events: [] };
      const drawn = drawFraction(state.generator);
      const alteration = ALTERATION_IDS[Math.floor(drawn.fraction * ALTERATION_IDS.length)] ?? "gilder";
      return {
        state: withSleeveItem({ ...state, generator: drawn.generator }, sleeve, alteration),
        events: [{ type: "alterationGained", sleeve, alteration }],
      };
    }
  }
}

// The turn's request marked with how it went.
function marked(state: RunState, result: RequestResult, via?: FulfilledBy): RunState {
  const { encounter } = state;
  const requests = encounter.requests.map(
    (request, index): Request => (index === encounter.turn - 1 ? { ...request, result, ...(via === undefined ? {} : { via }) } : request),
  );
  return { ...state, encounter: { ...encounter, requests } };
}

interface Resolution {
  readonly state: RunState;
  readonly events: readonly GameEvent[];
  // A failed Snub that no Parasol absorbed: the turn's line-up scores nothing.
  readonly voided: boolean;
  // A failed Heckle that no Parasol absorbed: the player must choose the die that decays.
  readonly decays: boolean;
}

// Resolves the request of the turn just scored, with the Parasols held once the scoring is done, so that a ward the scoring earned wards this turn.
// A Claque used this turn fulfils the request whatever the line-up, and Mastery fulfils it whatever the dice show, counting this turn's scorings; its bonus is paid as for any fulfilled request.
export function resolveRequest(state: RunState, lineUp: ScoredLineUp, coveredBefore: boolean): Resolution {
  const request = currentRequest(state.encounter);
  if (request === undefined) return { state, events: [], voided: false, decays: false };
  const { turn } = state.encounter;
  const type = request.type;

  // In V11's order: a Claque, Mastery held before the turn, the roll, then the star this scoring earned.
  const via: FulfilledBy | undefined =
    state.encounter.claqued === true
      ? "claque"
      : coveredBefore
        ? "mastery"
        : fulfils(request, lineUp.acts, doubleTakeHeld(state))
          ? "lineUp"
          : covers(state, request)
            ? "mastery"
            : undefined;
  if (via !== undefined) {
    const paid = payBonus(marked(state, "fulfilled", via), request.bonus);
    return {
      state: paid.state,
      events: [{ type: "requestFulfilled", turn, request: type, via }, ...paid.events],
      voided: false,
      decays: false,
    };
  }

  const wards = type === "heckle" || type === "snub";
  if (wards && state.parasols > 0) {
    const parasols = state.parasols - 1;
    return {
      state: marked({ ...state, parasols }, "warded"),
      events: [
        { type: "requestWarded", turn, request: type },
        { type: "parasolSpent", parasols },
      ],
      voided: false,
      decays: false,
    };
  }

  const failed = marked(state, "failed");
  const failure: GameEvent = { type: "requestFailed", turn, request: type };
  switch (type) {
    case "wish":
      return { state: failed, events: [failure], voided: false, decays: false };
    case "heckle":
      return { state: failed, events: [failure], voided: false, decays: true };
    case "snub":
      return { state: failed, events: [failure, { type: "lineUpVoided" }], voided: true, decays: false };
    case "scandal": {
      if (request.scandal === undefined) throw new Error("A Scandal request names no effect.");
      const struck = strike(failed, request.scandal);
      return { state: struck.state, events: [failure, ...struck.events], voided: false, decays: false };
    }
  }
}
