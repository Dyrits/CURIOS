// Sound: short synthesised tones for rolls, scores and outcomes. Nothing is loaded; an AudioContext makes each one when asked.
// Browsers start audio only after a first gesture, so the context is made on the first tone and a refused start is ignored.

import { Effect, Schema } from "effect";
import { Command } from "foldkit";

import type { GameEvent } from "../engine";
import { Message } from "./message";

export const SoundKind = Schema.Literals([
  "roll",
  "act",
  "ensemble",
  "score",
  "fulfilled",
  "failed",
  "star",
  "buy",
  "win",
  "lose",
  "chip",
  "mult",
  "xmult",
  "coin",
]);
export type SoundKind = typeof SoundKind.Type;

// The sound an event makes, if any.
export const soundOf = (event: GameEvent): SoundKind | undefined => {
  switch (event.type) {
    case "diceRolled":
      return "roll";
    case "actScored":
      return "act";
    case "ensembleCounted":
      return "ensemble";
    // The counts of the cascade: Applause chips, Encore and an added Éclat ring, a multiplier chimes, bouquets are coins.
    case "charmTriggered":
      return event.effect === "applause"
        ? "chip"
        : event.effect === "encore" || event.effect === "eclatAdded"
          ? "mult"
          : event.effect === "eclatMultiplied"
            ? "xmult"
            : event.effect === "bouquets"
              ? "coin"
              : undefined;
    case "dieScoredAgain":
      return "chip";
    // A muted die is refused with the sound of a failure.
    case "dieMuted":
      return "failed";
    case "traitTriggered":
      return "applause" in event.effect
        ? "chip"
        : "encore" in event.effect
          ? "mult"
          : "encoreTimes" in event.effect || "eclatTimes" in event.effect
            ? "xmult"
            : "bouquets" in event.effect
              ? "coin"
              : undefined;
    case "turnScored":
      return "score";
    case "requestFulfilled":
      return "fulfilled";
    case "requestFailed":
    case "lineUpVoided":
    case "scandalStruck":
      return "failed";
    case "starEarned":
      return "star";
    case "wareBought":
    case "charmSold":
      return "buy";
    case "encounterWon":
    case "runWon":
    case "ovationEarned":
      return "win";
    case "defeat":
    case "encounterLost":
      return "lose";
    // Every other event moves the picture or the log and makes no sound; naming them keeps a new event from going unheard unnoticed.
    case "runStarted":
    case "roundOffered":
    case "encounterStarted":
    case "turnStarted":
    case "rerollSpent":
    case "fitChosen":
    case "glassShattered":
    case "leadActFound":
    case "eclatCounted":
    case "requestCovered":
    case "requestWarded":
    case "parasolGained":
    case "parasolSpent":
    case "ransomPaid":
    case "trickUsed":
    case "dieShowsValue":
    case "requestWhistled":
    case "trickGained":
    case "trickReplaced":
    case "shopOpened":
    case "shopRefreshed":
    case "wareReserved":
    case "shopLeft":
    case "patronageGained":
    case "rerollsPromised":
    case "scoringsAdded":
    case "strainCleared":
    case "rerollsGained":
    case "strainEased":
    case "alterationGained":
    case "rerollsLost":
    case "eclatDimmed":
    case "bouquetsLost":
    case "goalRaised":
    case "dieHidden":
    case "scandalCarried":
    case "momentumTriggered":
    case "dieUpgraded":
    case "dieDecayed":
    case "dieRemoved":
    case "dieDiscarded":
    case "dieRevived":
    case "dieGained":
    case "rewardDeclined":
    case "bouquetsGained":
    case "roundSkipped":
    case "favourGranted":
    case "juryDrawn":
    case "juryRedrawn":
    case "lineUpAlreadySeen":
    case "actLevelLost":
    case "alterationTaken":
    case "actLeveled":
    case "charmGained":
    case "charmReplaced":
    case "charmLetGo":
    case "charmMoved":
    case "charmBroke":
    case "dieTurned":
    case "alterationUsed":
    case "claqueUsed":
    case "sleeveFilled":
    case "sleeveItemDiscarded":
    case "bowOffered":
    case "bowed":
    case "curtainCalled":
    case "wordOfMouthCarried":
    case "wordOfMouthLanded":
      return undefined;
  }
};

interface Tone {
  readonly from: number;
  readonly to: number;
  readonly seconds: number;
  readonly wave: OscillatorType;
  readonly volume: number;
  readonly after?: number;
}

// Each sound is one or two tones, sliding in pitch.
export const TONES: Readonly<Record<SoundKind, ReadonlyArray<Tone>>> = {
  roll: [
    { from: 180, to: 90, seconds: 0.07, wave: "square", volume: 0.05 },
    { from: 220, to: 110, seconds: 0.07, wave: "square", volume: 0.04, after: 0.06 },
  ],
  act: [{ from: 440, to: 520, seconds: 0.12, wave: "triangle", volume: 0.09 }],
  ensemble: [{ from: 330, to: 330, seconds: 0.14, wave: "sine", volume: 0.09 }],
  score: [
    { from: 523, to: 523, seconds: 0.12, wave: "triangle", volume: 0.1 },
    { from: 784, to: 784, seconds: 0.2, wave: "triangle", volume: 0.1, after: 0.1 },
  ],
  fulfilled: [{ from: 660, to: 880, seconds: 0.16, wave: "sine", volume: 0.09 }],
  failed: [{ from: 220, to: 110, seconds: 0.28, wave: "sawtooth", volume: 0.06 }],
  star: [
    { from: 880, to: 1175, seconds: 0.14, wave: "sine", volume: 0.08 },
    { from: 1175, to: 1568, seconds: 0.18, wave: "sine", volume: 0.08, after: 0.1 },
  ],
  buy: [
    { from: 600, to: 600, seconds: 0.06, wave: "square", volume: 0.05 },
    { from: 900, to: 900, seconds: 0.09, wave: "square", volume: 0.05, after: 0.06 },
  ],
  win: [
    { from: 523, to: 523, seconds: 0.14, wave: "triangle", volume: 0.1 },
    { from: 659, to: 659, seconds: 0.14, wave: "triangle", volume: 0.1, after: 0.12 },
    { from: 784, to: 1047, seconds: 0.3, wave: "triangle", volume: 0.1, after: 0.24 },
  ],
  chip: [
    { from: 587, to: 600, seconds: 0.12, wave: "triangle", volume: 0.1 },
    { from: 1174, to: 1174, seconds: 0.07, wave: "sine", volume: 0.04 },
  ],
  mult: [
    { from: 392, to: 392, seconds: 0.16, wave: "sine", volume: 0.09 },
    { from: 784, to: 784, seconds: 0.1, wave: "triangle", volume: 0.05 },
  ],
  xmult: [
    { from: 523, to: 523, seconds: 0.3, wave: "triangle", volume: 0.05 },
    { from: 659, to: 659, seconds: 0.3, wave: "triangle", volume: 0.05, after: 0.035 },
    { from: 784, to: 784, seconds: 0.3, wave: "triangle", volume: 0.05, after: 0.07 },
    { from: 1047, to: 1047, seconds: 0.3, wave: "triangle", volume: 0.05, after: 0.105 },
  ],
  coin: [
    { from: 1568, to: 1568, seconds: 0.08, wave: "sine", volume: 0.07 },
    { from: 2093, to: 2093, seconds: 0.18, wave: "sine", volume: 0.06, after: 0.06 },
  ],
  lose: [
    { from: 330, to: 262, seconds: 0.26, wave: "triangle", volume: 0.1 },
    { from: 262, to: 175, seconds: 0.45, wave: "triangle", volume: 0.1, after: 0.22 },
  ],
};

let context: AudioContext | undefined;

const play = (kind: SoundKind): void => {
  try {
    const Context = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (Context === undefined) return;
    context ??= new Context();
    if (context.state === "suspended") void context.resume();
    const start = context.currentTime;
    for (const tone of TONES[kind]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const at = start + (tone.after ?? 0);
      oscillator.type = tone.wave;
      oscillator.frequency.setValueAtTime(tone.from, at);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, tone.to), at + tone.seconds);
      gain.gain.setValueAtTime(tone.volume, at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + tone.seconds);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + tone.seconds + 0.02);
    }
  } catch {
    // A refused or missing audio device is not the game's concern.
  }
};

export const PlaySound = Command.define("PlaySound", {
  args: { kind: SoundKind },
  messages: [Message.CompletedSound],
  execute: ({ kind }) =>
    Effect.sync(() => {
      play(kind);
      return Message.CompletedSound();
    }),
});
