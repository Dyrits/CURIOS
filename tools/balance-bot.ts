// Balance bot: plays many seeded runs through the engine's public entry points and queries, and reports what happened.
// Usage: npm run bot -- [runs] [policy] [goal scale] [price scale]
//   policy at the goal: 'clean' (default) calls the Curtain call while an Ovation is still possible and bows otherwise; 'bow' always bows; 'curtain' always calls it.
// It plays like a human and holds no rules of its own. Rolls: while the turn's request is unanswered and the pool could answer it, keep the dice that build toward it and reroll the rest, up to 3 rerolls; otherwise keep the scoring dice and reroll the others, spending about its share of the rerolls left per turn left, and none once the turn's score reaches the goal.
// Fit: a Snub always, a Heckle or Scandal unless only the score reaches the goal, a Wish when it costs at most a fifth of the score. A Claque is used when the roll would still miss a Heckle, Snub or Scandal.
// Shop: skip it, and collect the payout, when holding fewer bouquets than the cheapest Charm; otherwise buy, one at a time, the ware that raises the mean score of its pool the most per bouquet over fixed draws. It never refreshes, sells or buys a Patronage.

import {
  type Action,
  type ActKind,
  answersRequest,
  apply,
  type Curio,
  charmCatalogue,
  charmSlotsOf,
  currentRequest,
  defaultTuning,
  type GameEvent,
  type PendingChoice,
  previewFit,
  previewLineUp,
  type Request,
  type RequestPart,
  type RunState,
  showingValue,
  size,
  startRun,
  type Ware,
  warePrice,
} from "../src/engine";

const RUNS = Number(process.argv[2] ?? 200);
const POLICY = process.argv[3] ?? "clean";
const GOAL_SCALE = process.argv[4] === undefined ? undefined : Number(process.argv[4]);
const PRICE_SCALE = process.argv[5] === undefined ? undefined : Number(process.argv[5]);

// The bot's own generator, kept apart from the engine's.
let botSeed = 12345;
const random = (): number => {
  botSeed = (botSeed * 16807) % 2147483647;
  return botSeed / 2147483647;
};
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;

const activeFaces = (die: Curio) => die.faces.filter((face) => face.active);
const sizeOf = size;
const valueOf = showingValue;
const bySize = (left: Curio, right: Curio): number => sizeOf(left) - sizeOf(right);
const bump = (tally: Record<string, number>, key: string, by = 1): void => {
  tally[key] = (tally[key] ?? 0) + by;
};

interface Tallies {
  bouquetsEarned: Record<string, number>;
  bouquetsSpent: Record<string, number>;
  bought: Record<string, number>;
  ovationChoices: Record<string, number>;
  fit: Record<string, number>;
  bowTurns: Record<string, number>;
  encounters: { cleared: number; curtain: number; bowed: number; ovations: number };
  requests: { fulfilled: number; failed: number; warded: number; byMastery: number; byClaque: number };
  claques: number;
  wordOfMouth: number[];
  stars: Record<string, Record<number, number>>;
  skips: number;
  visits: number;
}

const tally: Tallies = {
  bouquetsEarned: {},
  bouquetsSpent: {},
  bought: {},
  ovationChoices: {},
  fit: {},
  bowTurns: {},
  encounters: { cleared: 0, curtain: 0, bowed: 0, ovations: 0 },
  requests: { fulfilled: 0, failed: 0, warded: 0, byMastery: 0, byClaque: 0 },
  claques: 0,
  wordOfMouth: [],
  stars: {},
  skips: 0,
  visits: 0,
};

// Applies an action the bot chose, counts what its events say, and returns the next state.
function act(state: RunState, action: Action): RunState {
  const step = apply(state, action);
  if (step.kind === "rejected") throw new Error(`The bot chose ${JSON.stringify(action)}, which the engine refused: ${step.reason}.`);
  count(step.events, state);
  return step.state;
}

function count(events: readonly GameEvent[], before: RunState): void {
  for (const event of events) {
    switch (event.type) {
      case "bouquetsGained":
        bump(tally.bouquetsEarned, event.source, event.bouquets);
        break;
      case "wareBought":
        bump(tally.bouquetsSpent, event.kind, event.price);
        bump(tally.bought, event.kind === "spectacle" || event.kind === "charm" ? event.id : event.kind);
        break;
      case "ransomPaid":
        bump(tally.bouquetsSpent, "ransom", event.bouquets);
        break;
      case "shopRefreshed":
        bump(tally.bouquetsSpent, "refresh", event.cost);
        break;
      case "requestFulfilled":
        tally.requests.fulfilled++;
        if (event.via === "mastery") tally.requests.byMastery++;
        if (event.via === "claque") tally.requests.byClaque++;
        break;
      case "requestWarded":
        tally.requests.warded++;
        break;
      case "requestFailed":
        tally.requests.failed++;
        break;
      case "ovationEarned":
        tally.encounters.ovations++;
        break;
      case "wordOfMouthCarried":
        tally.wordOfMouth.push(event.score / Math.max(1, before.encounter.goal));
        break;
      case "starEarned": {
        const rounds = (tally.stars[event.act] ??= {});
        rounds[event.stars] = Math.min(rounds[event.stars] ?? Infinity, before.round);
        break;
      }
      case "bowed":
        bump(tally.bowTurns, String(event.turn));
        tally.encounters.bowed++;
        break;
      case "curtainCalled":
        tally.encounters.curtain++;
        break;
      case "encounterWon":
        tally.encounters.cleared++;
        break;
      default:
        break;
    }
  }
}

// ---------------------------------------------------------------- rolls

// The dice to keep while aiming for a request's parts, or null when the request names none.
function keepFor(state: RunState, request: Request): readonly number[] | null {
  if (request.need.kind !== "parts") return null;
  const dice = state.pool
    .filter((die) => !state.encounter.hidden.includes(die.id))
    .map((die) => ({
      id: die.id,
      value: valueOf(die),
      wild: die.faces[die.showing]?.traits.includes("wild") ?? false,
      can: new Set(activeFaces(die).map((face) => face.value)),
    }));
  const used = new Set<number>();
  const keep: number[] = [];
  const free = () => dice.filter((die) => !used.has(die.id));
  const take = (die: { id: number }) => {
    used.add(die.id);
    keep.push(die.id);
  };
  const top = Math.max(0, ...dice.flatMap((die) => [...die.can]));
  const weight = (part: RequestPart): number => (part.kind === "straight" ? 100 : part.kind === "kind" ? part.count : 0);
  for (const part of [...request.need.parts].sort((left, right) => weight(right) - weight(left))) {
    if (part.kind === "kind") {
      let best: { value: number; have: typeof dice } | undefined;
      for (let value = 1; value <= 12; value++) {
        if (part.value !== undefined && value !== part.value) continue;
        const able = free().filter((die) => die.wild || die.can.has(value));
        if (able.length < part.count) continue;
        const have = able.filter((die) => die.wild || die.value === value).slice(0, part.count);
        if (best === undefined || have.length > best.have.length || (have.length === best.have.length && value > best.value)) best = { value, have };
      }
      if (best === undefined) return [];
      best.have.forEach(take);
    } else if (part.kind === "straight") {
      const length = part.length ?? 4;
      let best: { start: number; have: typeof dice } | undefined;
      const first = part.from ?? 1;
      const last = part.from ?? 12 - length + 1;
      for (let start = first; start <= last && start + length - 1 <= top; start++) {
        const have: typeof dice = [];
        for (let value = start; value < start + length; value++) {
          const die = free().find((candidate) => !have.includes(candidate) && (candidate.value === value || candidate.wild));
          if (die !== undefined) have.push(die);
        }
        if (best === undefined || have.length > best.have.length || (have.length === best.have.length && start > best.start)) best = { start, have };
      }
      if (best === undefined || free().length < length) return [];
      best.have.forEach(take);
    } else {
      const die = free()
        .filter((candidate) => part.value === undefined || candidate.value === part.value || candidate.wild)
        .sort((left, right) => right.value - left.value)[0];
      if (die !== undefined) take(die);
    }
  }
  return keep;
}

function playTurn(start: RunState): RunState {
  let state = start;
  const request = currentRequest(state.encounter);
  let chased = 0;
  let rerolled = 0;
  while (state.encounter.rerollsLeft > 0) {
    const lineUp = previewLineUp(state);
    const scoreDone = state.encounter.score + lineUp.score >= state.encounter.goal;
    let keep: readonly number[] | null = null;
    if (request !== undefined && !answersRequest(state) && chased < 3) {
      keep = keepFor(state, request);
      if (keep !== null && keep.length === 0) keep = null;
      if (keep !== null) chased++;
    }
    if (keep === null) {
      if (scoreDone) break;
      const turnsLeft = state.encounter.turns - state.encounter.turn + 1;
      const share = Math.ceil(state.encounter.rerollsLeft / turnsLeft);
      if (rerolled >= share) break;
      keep = lineUp.acts.flatMap((scored) => scored.dice.map((die) => die.die));
    }
    const kept = new Set(keep);
    const dice = state.pool.map((die) => die.id).filter((id) => !kept.has(id));
    if (dice.length === 0) break;
    state = act(state, { type: "reroll", dice });
    rerolled++;
  }
  const fit = previewFit(state);
  if (fit?.toRequest === true && request !== undefined) {
    const now = previewLineUp(state).score;
    const goalOnlyByScore = state.encounter.score + now >= state.encounter.goal && state.encounter.score + fit.lineUp.score < state.encounter.goal;
    const fits = request.type === "snub" || (request.type !== "wish" && !goalOnlyByScore) || fit.lineUp.score >= 0.8 * now;
    bump(tally.fit, fits ? "request" : "score");
    if (fits) state = act(state, { type: "fit", toRequest: true });
  }
  if (request !== undefined && request.type !== "wish" && !answersRequest(state)) {
    const sleeve = state.sleeves.indexOf("claque");
    if (sleeve >= 0) {
      state = act(state, { type: "useClaque", sleeve });
      tally.claques++;
    }
  }
  return state;
}

// ---------------------------------------------------------------- choices

function mostScored(state: RunState, options?: readonly ActKind[]): ActKind {
  const acts = options ?? (Object.keys(state.tuning.acts) as ActKind[]);
  return [...acts].sort((left, right) => (state.scorings[right] ?? 0) - (state.scorings[left] ?? 0))[0] as ActKind;
}

// The bot's answer to the first pending choice.
function answerTo(state: RunState, choice: PendingChoice): Action {
  const smallest = [...state.pool].sort(bySize)[0];
  const growing = [...state.pool]
    .filter((die) => sizeOf(die) < 12)
    .sort(bySize)
    .at(-1);
  switch (choice.type) {
    case "heckle":
      return { type: "answer", choice: { kind: "heckle", die: smallest?.id ?? 0 } };
    case "momentum":
      return growing !== undefined
        ? { type: "answer", choice: { kind: "momentum", upgrade: growing.id } }
        : { type: "answer", choice: choice.canRevive ? { kind: "momentum", revive: true } : { kind: "momentum", upgrade: 0 } };
    case "ovation": {
      const full = state.pool.length >= state.tuning.poolLimit;
      const take = !full ? "die" : choice.canUpgrade ? "upgrades" : "bouquets";
      bump(tally.ovationChoices, take);
      return { type: "answer", choice: { kind: "ovation", take } };
    }
    case "dieUpgrade":
      return { type: "answer", choice: growing === undefined ? { kind: "dieUpgrade", decline: true } : { kind: "dieUpgrade", die: growing.id } };
    case "fullPool":
      return {
        type: "answer",
        choice:
          smallest !== undefined && sizeOf(smallest) <= (choice.reward.kind === "newDie" ? choice.reward.size : 4)
            ? { kind: "fullPool", discard: smallest.id }
            : { kind: "fullPool", decline: true },
      };
    case "actLevel":
      return { type: "answer", choice: { kind: "actLevel", act: mostScored(state, choice.options) } };
    case "alteration":
      return { type: "answer", choice: { kind: "alteration", take: choice.options[0] ?? "claque" } };
    case "trick":
      return { type: "answer", choice: { kind: "trick", take: pick(choice.options) } };
    case "trickSlot":
      return { type: "answer", choice: { kind: "trickSlot", decline: true } };
    case "charmSlot":
      return { type: "answer", choice: { kind: "charmSlot", decline: true } };
    case "fullSleeves":
      return { type: "answer", choice: { kind: "fullSleeves", letGo: true } };
  }
}

// ---------------------------------------------------------------- shop

// Fixed draws of a face for each die, the same for every ware compared.
const DRAWS = Array.from({ length: 24 }, () => Array.from({ length: 12 }, () => random()));

// The mean score of the pool over the fixed draws, outside any request.
function meanScore(state: RunState): number {
  const open: RunState = { ...state, encounter: { ...state.encounter, requests: [], hidden: [], score: 0, mutedValues: state.encounter.mutedValues ?? [] } };
  let sum = 0;
  for (const draw of DRAWS) {
    const pool = state.pool.map((die, index) => {
      const active = die.faces.flatMap((face, at) => (face.active ? [at] : []));
      return { ...die, showing: active[Math.floor((draw[index] ?? 0) * active.length)] ?? 0 };
    });
    sum += previewLineUp({ ...open, pool }).score;
  }
  return sum / DRAWS.length;
}

// Each way to buy a ware, with the choice it needs.
function purchases(state: RunState, ware: Ware, index: number): readonly Action[] {
  if (ware.kind === "level") return (ware.options ?? []).map((act) => ({ type: "buy", ware: index, act }));
  if (ware.kind === "charm" && !state.charms.some((stack) => stack.id === ware.id) && state.charms.length >= charmSlotsOf(state)) {
    return state.charms.map((_, replaceCharm) => ({ type: "buy", ware: index, replaceCharm }));
  }
  if (ware.kind === "spectacle" && ware.id === "twins") {
    const largest = [...state.pool].sort(bySize).at(-1);
    const smallest = [...state.pool].sort(bySize)[0];
    return largest === undefined
      ? []
      : [
          {
            type: "buy",
            ware: index,
            copy: largest.id,
            ...(state.pool.length >= state.tuning.poolLimit && smallest !== undefined ? { discard: smallest.id } : {}),
          },
        ];
  }
  return [{ type: "buy", ware: index }];
}

const SCORING_WARES = new Set(["charm", "level", "oracle", "twins"]);

function shop(start: RunState): RunState {
  let state = start;
  for (let guard = 0; guard < 10; guard++) {
    const { phase } = state;
    if (phase.kind !== "shop") break;
    const base = meanScore(state);
    let best: { action: Action; rate: number } | undefined;
    phase.shop.wares.forEach((ware, index) => {
      if (ware.sold || !SCORING_WARES.has(ware.kind === "spectacle" ? ware.id : ware.kind)) return;
      const price = warePrice(state, phase.shop, ware);
      if (state.bouquets < price) return;
      for (const action of purchases(state, ware, index)) {
        const step = apply(state, action);
        if (step.kind === "rejected") continue;
        const gain = meanScore(step.state) - base;
        const rate = gain / Math.max(1, price);
        if (gain > 0.02 * base && (best === undefined || rate > best.rate)) best = { action, rate };
      }
    });
    if (best === undefined) break;
    state = act(state, best.action);
  }
  return state;
}

// ---------------------------------------------------------------- runs

interface Result {
  readonly state: RunState;
  readonly shopsSpent: readonly number[];
}

const cheapestCharm = (state: RunState): number => Math.min(...[...charmCatalogue.values()].map((charm) => charm.price)) * state.tuning.shop.priceScale;

function ovationStillPossible(state: RunState): boolean {
  const { encounter } = state;
  return encounter.requests.slice(0, encounter.turn).every((request) => request.result === "fulfilled" || request.result === "warded");
}

function play(seed: number): Result {
  const tuning = defaultTuning();
  const scaled = {
    ...tuning,
    goal: { ...tuning.goal, scale: GOAL_SCALE ?? tuning.goal.scale },
    shop: { ...tuning.shop, priceScale: PRICE_SCALE ?? tuning.shop.priceScale },
  };
  let state = startRun(seed, scaled).state;
  const shopsSpent: number[] = [];
  for (let step = 0; step < 20000; step++) {
    const { phase } = state;
    if (phase.kind === "victory" || phase.kind === "defeat") return { state, shopsSpent };
    if (phase.kind === "roundChoice") {
      state = act(state, { type: "chooseEncounter", index: 0 });
    } else if (phase.kind === "encounter") {
      state = act(playTurn(state), { type: "commit" });
    } else if (phase.kind === "pending") {
      state = act(state, answerTo(state, phase.choices[0] as PendingChoice));
    } else if (phase.kind === "bowChoice") {
      const call = phase.canCurtain && (POLICY === "curtain" || (POLICY === "clean" && ovationStillPossible(state)));
      state = act(state, call ? { type: "curtainCall" } : { type: "bow" });
    } else if (phase.kind === "cleared") {
      if (state.bouquets < cheapestCharm(state)) {
        tally.skips++;
        state = act(state, { type: "skipShop" });
      } else {
        tally.visits++;
        const before = state.bouquets;
        state = act(state, { type: "toShop" });
        state = shop(state);
        shopsSpent.push(before - state.bouquets);
        state = act(state, { type: "leaveShop" });
      }
    } else {
      throw new Error(`The bot has nothing to do in the ${phase.kind} phase.`);
    }
  }
  throw new Error(`The run of seed ${seed} did not end.`);
}

// ---------------------------------------------------------------- report

const results: Result[] = [];
for (let index = 0; index < RUNS; index++) results.push(play(1000 + index * 7919));

const avg = (values: readonly number[]): number => (values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length);
const median = (values: readonly number[]): number | string =>
  values.length === 0 ? "-" : ([...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] as number);
const f1 = (value: number): string => (Math.round(value * 10) / 10).toString();
const share = (record: Record<string, number>): string =>
  Object.entries(record)
    .map(([key, value]) => `${key} ${f1(value / RUNS)}`)
    .join(", ");

const won = results.filter((result) => result.state.phase.kind === "victory").length;
const lost = results.filter((result) => result.state.phase.kind === "defeat");
const lostAt: Record<string, number> = {};
const why: Record<string, number> = {};
for (const { state } of lost) {
  const { round } = state;
  bump(lostAt, round <= 5 ? "1-5" : round === 6 ? "6 (Jury)" : round < 12 ? "7-11" : round === 12 ? "12 (Jury)" : round < 18 ? "13-17" : "18 (Academy)");
  bump(why, state.phase.kind === "defeat" && state.phase.reason === "emptyPool" ? "empty pool" : "goal missed");
}
const tuning = defaultTuning();
console.log(
  `Runs ${RUNS}, policy ${POLICY}, goal scale ${GOAL_SCALE ?? tuning.goal.scale}, price scale ${PRICE_SCALE ?? tuning.shop.priceScale}: won ${won}; defeats by round ${JSON.stringify(lostAt)}`,
);
console.log(`Defeats by cause: ${JSON.stringify(why)}; rounds reached, median ${median(results.map((result) => result.state.round))}`);
console.log(
  `Shops: ${f1(tally.visits / RUNS)} visited and ${f1(tally.skips / RUNS)} skipped per run; ${f1(avg(results.flatMap((result) => result.shopsSpent)))} bouquets spent per visit`,
);
console.log(`Bouquets earned per run by source: ${share(tally.bouquetsEarned)}`);
console.log(`Bouquets spent per run by kind: ${share(tally.bouquetsSpent)}`);
console.log(`Wares bought, per run: ${share(tally.bought)}`);
console.log(
  `Bows by turn ${JSON.stringify(tally.bowTurns)}; Curtain calls ${tally.encounters.curtain}, Bows ${tally.encounters.bowed}, encounters cleared ${tally.encounters.cleared}`,
);
console.log(`Word of mouth: ${f1(100 * avg(tally.wordOfMouth))}% of the goal on average when carried`);
console.log(
  `Pool at run end: ${f1(avg(results.map((result) => result.state.pool.length)))} dice on average; left over at run end ${f1(avg(results.map((result) => result.state.bouquets)))} bouquets`,
);
console.log(
  `Ovations: ${tally.encounters.ovations} in ${tally.encounters.cleared} cleared encounters (${f1((100 * tally.encounters.ovations) / Math.max(1, tally.encounters.cleared))}%), ${f1(tally.encounters.ovations / RUNS)} per run; choices ${JSON.stringify(tally.ovationChoices)}`,
);
console.log(
  `Requests per run: ${f1(tally.requests.fulfilled / RUNS)} fulfilled (${f1(tally.requests.byMastery / RUNS)} by Mastery, ${f1(tally.requests.byClaque / RUNS)} by a Claque), ${f1(tally.requests.warded / RUNS)} warded, ${f1(tally.requests.failed / RUNS)} missed`,
);
console.log(
  `Fit offered ${(tally.fit["request"] ?? 0) + (tally.fit["score"] ?? 0)} times: fitted to the request ${tally.fit["request"] ?? 0}, kept the score ${tally.fit["score"] ?? 0}; Claques used ${f1(tally.claques / RUNS)} per run`,
);
console.log("Stars: median round each was first earned in any run");
for (const [act, rounds] of Object.entries(tally.stars))
  console.log(`  ${act.padEnd(16)} ${[1, 2, 3].map((star) => `star ${star} round ${rounds[star] ?? "-"}`).join("   ")}`);
