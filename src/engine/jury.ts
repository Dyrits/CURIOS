// The Jury rules: the rule each cycle's Jury sits under, drawn without repetition, and the Academy's.

import type { GameEvent } from './events';
import { FIRST_JURY_ROUND } from './layout';
import { drawFraction } from './random';
import type { RunState } from './state';

export type JuryRuleIdentifier = 'weight' | 'crook' | 'miser' | 'wall' | 'needle' | 'eye' | 'fog' | 'tide' | 'flint' | 'blank';

// The rule a Jury or the Academy sits under.
export type RuleIdentifier = JuryRuleIdentifier | 'academy';

interface Rule {
  readonly id: RuleIdentifier;
  readonly name: string;
  readonly description: string;
}

export const RULES: Readonly<Record<RuleIdentifier, Rule>> = {
  weight: { id: 'weight', name: 'The Weight', description: '1s and 2s score nothing.' },
  crook: { id: 'crook', name: 'The Crook', description: 'Odd values score nothing.' },
  miser: { id: 'miser', name: 'The Miser', description: 'Only 1 reroll this encounter.' },
  wall: { id: 'wall', name: 'The Wall', description: 'The goal is doubled.' },
  needle: { id: 'needle', name: 'The Needle', description: 'Only 3 turns.' },
  eye: { id: 'eye', name: 'The Eye', description: 'A line-up already scored this encounter scores nothing.' },
  fog: { id: 'fog', name: 'The Fog', description: 'One die lands hidden each roll.' },
  tide: { id: 'tide', name: 'The Tide', description: 'Each act scored loses a level.' },
  flint: { id: 'flint', name: 'The Flint', description: 'Base Applause and Encore are halved.' },
  blank: { id: 'blank', name: 'The Blank', description: 'Face traits are disabled.' },
  academy: { id: 'academy', name: 'The Academy', description: 'Huge goal, half the rerolls.' },
};

const JURY_RULE_IDS = Object.keys(RULES).filter((id): id is JuryRuleIdentifier => id !== 'academy');

// The rules of the first cycle's Jury that would end the run too soon or start it unfairly.
const NEVER_ROUND_6: readonly JuryRuleIdentifier[] = ['eye', 'tide'];


interface Drawn {
  readonly state: RunState;
  readonly events: readonly GameEvent[];
}

// Draws the rule of the Jury closing a cycle, never one already drawn this run, and never The Eye or The Tide for round 6.
export function drawJuryRule(state: RunState, juryRound: number): { readonly state: RunState; readonly rule: JuryRuleIdentifier } {
  const pool = JURY_RULE_IDS.filter((id) => !state.juryUsed.includes(id) && !(juryRound === FIRST_JURY_ROUND && NEVER_ROUND_6.includes(id)));
  const from = pool.length > 0 ? pool : JURY_RULE_IDS;
  const drawn = drawFraction(state.generator);
  const rule = from[Math.floor(drawn.fraction * from.length)] ?? 'weight';
  return {
    rule,
    state: {
      ...state,
      generator: drawn.generator,
      juryUsed: [...state.juryUsed, rule],
      juryRules: { ...state.juryRules, [juryRound]: rule },
    },
  };
}

// Makes sure the cycle's Jury has its rule, known from the cycle's start: the last cycle's is the Academy, the others' are drawn.
export function withJuryRule(state: RunState, juryRound: number, academy: boolean): Drawn & { readonly rule: RuleIdentifier } {
  const known = state.juryRules[juryRound];
  if (known !== undefined) return { state, events: [], rule: known };
  if (academy) {
    return {
      state: { ...state, juryRules: { ...state.juryRules, [juryRound]: 'academy' } },
      events: [{ type: 'juryDrawn', round: juryRound, rule: 'academy' }],
      rule: 'academy',
    };
  }
  const drawn = drawJuryRule(state, juryRound);
  return { state: drawn.state, events: [{ type: 'juryDrawn', round: juryRound, rule: drawn.rule }], rule: drawn.rule };
}
