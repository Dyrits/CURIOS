// Dice: face sets, their power, and rolling them with the state's generator.

import { type Generator, rollFace } from "./random";
import type { Curio, DieIdentifier, Face } from "./state";

export interface Roll {
  readonly die: DieIdentifier;
  readonly value: number;
}

// Sizes grow and shrink two faces at a time.
const STEP = 2;
export const SMALLEST_SIZE = 4;
export const LARGEST_SIZE = 12;
// Face values stay between these, whatever reshapes a die.
export const LOWEST_VALUE = 1;
export const HIGHEST_VALUE = 12;

const newFace = (value: number, appearedAt: number): Face => ({ value, traits: [], active: true, appearedAt });

// A bare die of faces 1 to its size, without traits.
// Each face appeared at the size where a die growing from a D4 would have taken it: faces 1 to 4 at D4, 5 and 6 at D6, and so on.
export function newDie(id: DieIdentifier, sides: number): Curio {
  const faces = Array.from({ length: sides }, (_, index) => {
    const value = index + 1;
    return newFace(value, Math.max(SMALLEST_SIZE, value + (value % 2)));
  });
  return { id, faces, traits: [], showing: 0 };
}

export const newD6 = (id: DieIdentifier): Curio => newDie(id, 6);

// A die's size is its number of active faces: D4, D6, D8, D10 or D12.
export function size(die: Curio): number {
  return die.faces.filter((face) => face.active).length;
}

// The multiplier on a die's own showing value: 0 for a D4 up to 4 for a D12.
export function power(die: Curio): number {
  return Math.max(0, (size(die) - 4) / 2);
}

export function showingFace(die: Curio): Face {
  const face = die.faces[die.showing];
  if (face === undefined) throw new Error(`Die ${die.id} shows face ${die.showing}, which it does not have.`);
  return face;
}

// The value the showing face counts as: the one an Echo or an Exchange lent it, else its own.
export const showingValue = (die: Curio): number => {
  const face = showingFace(die);
  return face.borrowed ?? face.value;
};

// The die with its showing face changed, and every other face as it was.
export const changeShowingFace = (die: Curio, change: (face: Face) => Face): Curio => ({
  ...die,
  faces: die.faces.map((face, index) => (index === die.showing ? change(face) : face)),
});

// Rolls the chosen dice in pool order, keeping the others unchanged.
export function rollDice(
  pool: readonly Curio[],
  chosen: ReadonlySet<DieIdentifier>,
  generator: Generator,
): { pool: readonly Curio[]; generator: Generator; rolls: readonly Roll[] } {
  let current = generator;
  const rolls: Roll[] = [];
  const rolled = pool.map((die) => {
    if (!chosen.has(die.id)) return die;
    const active = die.faces.flatMap((face, index) => (face.active ? [index] : []));
    const landed = rollFace(
      current,
      active.map((index) => die.faces[index]?.value ?? 0),
    );
    current = landed.generator;
    const next = { ...die, showing: active[landed.face] ?? 0 };
    rolls.push({ die: die.id, value: showingValue(next) });
    return next;
  });
  return { pool: rolled, generator: current, rolls };
}

// One size step down: the highest-value active faces are deactivated, without choice, and keep their traits.
// Callers remove a D4 instead of downgrading it.
export function downgraded(die: Curio): Curio {
  const hidden = die.faces
    .flatMap((face, index) => (face.active ? [{ index, value: face.value }] : []))
    .sort((a, b) => b.value - a.value || b.index - a.index)
    .slice(0, STEP)
    .map(({ index }) => index);
  const faces = die.faces.map((face, index) => (hidden.includes(index) ? { ...face, active: false } : face));
  const showing = faces[die.showing]?.active ? die.showing : faces.findIndex((face) => face.active);
  return { ...die, faces, showing };
}

// One size step up: faces the die held at the new size are reactivated as they were, lowest value first; any others are new.
// Callers refuse a D12.
export function upgraded(die: Curio): Curio {
  const target = size(die) + STEP;
  const returning = die.faces
    .flatMap((face, index) => (!face.active && face.appearedAt <= target ? [{ index, value: face.value }] : []))
    .sort((a, b) => a.value - b.value || a.index - b.index)
    .slice(0, STEP)
    .map(({ index }) => index);
  const created = STEP - returning.length;
  const faces = [
    ...die.faces.map((face, index) => (returning.includes(index) ? { ...face, active: true } : face)),
    ...Array.from({ length: created }, (_, offset) => newFace(target - created + offset + 1, target)),
  ];
  return { ...die, faces };
}

// A removed die comes back as a bare D4 that remembers nothing of what it carried.
// The die with the values an Echo or an Exchange lent its faces given back.
export const unborrowed = (die: Curio): Curio => ({
  ...die,
  faces: die.faces.map(({ borrowed: _lent, ...face }) => face),
});

export const revived = (die: Curio): Curio => newDie(die.id, SMALLEST_SIZE);
