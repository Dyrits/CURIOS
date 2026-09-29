// Dice: face sets, their power, and rolling them with the state's generator.

import { rollFace, type Generator } from './random';
import type { Curio, DieId } from './state';

export interface Roll {
  readonly die: DieId;
  readonly value: number;
}

export function newD6(id: DieId): Curio {
  return { id, faces: [1, 2, 3, 4, 5, 6].map((value) => ({ value })), showing: 0 };
}

// A die's size is its number of faces: D4, D6, D8, D10 or D12.
export function size(die: Curio): number {
  return die.faces.length;
}

// The multiplier on a die's own showing value: 0 for a D4 up to 4 for a D12.
export function power(die: Curio): number {
  return Math.max(0, (size(die) - 4) / 2);
}

export function showingValue(die: Curio): number {
  const face = die.faces[die.showing];
  if (face === undefined) throw new Error(`Die ${die.id} shows face ${die.showing}, which it does not have.`);
  return face.value;
}

// Rolls the chosen dice in pool order, keeping the others unchanged.
export function rollDice(
  pool: readonly Curio[],
  chosen: ReadonlySet<DieId>,
  generator: Generator,
): { pool: readonly Curio[]; generator: Generator; rolls: readonly Roll[] } {
  let current = generator;
  const rolls: Roll[] = [];
  const rolled = pool.map((die) => {
    if (!chosen.has(die.id)) return die;
    const landed = rollFace(current, die.faces.map((face) => face.value));
    current = landed.generator;
    const next = { ...die, showing: landed.face };
    rolls.push({ die: die.id, value: showingValue(next) });
    return next;
  });
  return { pool: rolled, generator: current, rolls };
}
