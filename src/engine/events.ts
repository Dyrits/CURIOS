// What happened, in the domain's words and in order, so an interface can replay it and a log can tell it.

import type { Roll } from "./dice";
import type { FavourIdentifier } from "./favours";
import type { RuleIdentifier } from "./jury";
import type { ActDie } from "./line-up";
import type { FulfilledBy, RequestType, ScandalIdentifier } from "./request";
import type { PatronageIdentifier } from "./shop-catalogue";
import type { AlterationIdentifier, SleeveItem } from "./sleeves";
import type { DefeatReason, DieIdentifier, IncomeSource, Offer, TrickIdentifier, Ware, WareKind } from "./state";
import type { TraitEffectValue, TraitIdentifier } from "./traits";
import type { ActKind } from "./tuning";

// What a Charm's effect changed: an act's Applause or Encore, the Éclat by addition or by multiplication, a die's number of retriggers, or the bouquets it paid.
export type CharmEffect = "applause" | "encore" | "eclatAdded" | "eclatMultiplied" | "retrigger" | "bouquets" | "parasols";

export type CharmEvent = Extract<GameEvent, { readonly type: "charmTriggered" | "dieScoredAgain" }>;

export type GameEvent =
  | { readonly type: "runStarted"; readonly seed: number }
  | { readonly type: "roundOffered"; readonly round: number; readonly offers: readonly Offer[] }
  | { readonly type: "encounterStarted"; readonly goal: number; readonly turns: number; readonly rerolls: number }
  | { readonly type: "turnStarted"; readonly turn: number }
  | { readonly type: "diceRolled"; readonly rolls: readonly Roll[] }
  | { readonly type: "rerollSpent"; readonly rerollsLeft: number }
  | { readonly type: "fitChosen"; readonly toRequest: boolean }
  // The cascade of a committed turn: each act as it stands before the Charms, preceded by the trait effects that built it and followed by its muted dice, the Lead act, what the Charms did, the Ensemble, the Steel effects and the Éclat, then the turn's score.
  | {
      readonly type: "actScored";
      readonly act: ActKind;
      readonly dice: readonly ActDie[];
      readonly applause: number;
      readonly encore: number;
      readonly level: number;
      readonly streak: number;
    }
  // What a trait did, in its count; act is the position among the turn's acts of the act it built, when it built one.
  | { readonly type: "traitTriggered"; readonly trait: TraitIdentifier; readonly die: DieIdentifier; readonly act?: number; readonly effect: TraitEffectValue }
  // A die in an act whose face a Jury rule silences: it adds nothing and triggers nothing; act is its position among the turn's acts.
  | { readonly type: "dieMuted"; readonly die: DieIdentifier; readonly act: number }
  // A Glass face that scored broke and lost the Glass trait.
  | { readonly type: "glassShattered"; readonly die: DieIdentifier }
  // The position among the acts told before it of the Lead act.
  | { readonly type: "leadActFound"; readonly lead: number }
  | { readonly type: "ensembleCounted"; readonly ensemble: number }
  // A Charm acting, told after the acts it acts on and the Lead act, in the order it acts: each act's die-triggered Charms by die, then its act Charms, then the hand-wide Charms.
  | {
      readonly type: "charmTriggered";
      // The slot the Charm acted from, which a Mirror's copy has too, and the Charm whose rule ran.
      readonly slot: number;
      readonly charm: string;
      readonly effect: CharmEffect;
      // What it added, or multiplied by, or retriggered, or paid: the number that floats over the Charm.
      readonly count: number;
      // The position, among the acts told, of the act it acted on; a hand-wide Éclat or bouquets effect has none.
      readonly act?: number;
      // The die a die-triggered effect or a retrigger belongs to.
      readonly die?: DieIdentifier;
    }
  // A retriggered die scoring its face × power again, after the retrigger that caused it.
  | { readonly type: "dieScoredAgain"; readonly act: number; readonly die: DieIdentifier; readonly applause: number }
  | { readonly type: "eclatCounted"; readonly eclat: number }
  | { readonly type: "turnScored"; readonly score: number; readonly encounterScore: number }
  // How the turn's request went, told after the cascade and before the turn's score.
  | { readonly type: "requestFulfilled"; readonly turn: number; readonly request: RequestType; readonly via: FulfilledBy }
  // The turn's request is complete before the roll, because Mastery covers it; told right after the turn starts.
  | { readonly type: "requestCovered"; readonly turn: number; readonly request: RequestType }
  // An act's scorings brought it to a new Mastery star, told after the request resolves and before the turn's score.
  | { readonly type: "starEarned"; readonly act: ActKind; readonly stars: number }
  // A Parasol absorbed the failure of a Heckle or a Snub.
  | { readonly type: "requestWarded"; readonly turn: number; readonly request: RequestType }
  | { readonly type: "requestFailed"; readonly turn: number; readonly request: RequestType }
  | { readonly type: "parasolGained"; readonly parasols: number }
  // The shop opened with these wares.
  | { readonly type: "shopOpened"; readonly wares: readonly Ware[] }
  | { readonly type: "wareBought"; readonly ware: number; readonly kind: WareKind; readonly id: string; readonly price: number }
  | { readonly type: "charmSold"; readonly slot: number; readonly charm: string; readonly copies: number; readonly bouquets: number }
  | { readonly type: "shopRefreshed"; readonly cost: number }
  // The ware Nest Egg now keeps, or none.
  | { readonly type: "wareReserved"; readonly ware: number | null }
  | { readonly type: "shopLeft" }
  | { readonly type: "patronageGained"; readonly patronage: PatronageIdentifier }
  // The Wheel promised rerolls to the next encounter.
  | { readonly type: "rerollsPromised"; readonly rerolls: number }
  // The Star added scorings toward an act's Mastery.
  | { readonly type: "scoringsAdded"; readonly act: ActKind; readonly scorings: number }
  // The Magician cleared every Trick's Strain.
  | { readonly type: "strainCleared" }
  // A Trick was used: what it cost in bouquets and the Strain it now stands at.
  | { readonly type: "trickUsed"; readonly slot: number; readonly trick: TrickIdentifier; readonly cost: number; readonly strain: number }
  // A die's showing value changed by a Trick, which counts as that value from now on.
  | { readonly type: "dieShowsValue"; readonly die: DieIdentifier; readonly from: number; readonly to: number; readonly cause: "nudge" | "echo" | "exchange" }
  // A Whistle shifted the values the turn's request names.
  | { readonly type: "requestWhistled"; readonly turn: number; readonly by: number }
  | { readonly type: "trickGained"; readonly trick: TrickIdentifier; readonly slot: number; readonly copies: number }
  | {
      readonly type: "trickReplaced";
      readonly slot: number;
      readonly trick: TrickIdentifier;
      readonly discarded: TrickIdentifier;
      readonly discardedCopies: number;
    }
  // A Charm let the player pay bouquets instead of a Heckle's decay.
  | { readonly type: "ransomPaid"; readonly charm: string; readonly bouquets: number }
  | { readonly type: "parasolSpent"; readonly parasols: number }
  // A Charm let the player pay bouquets instead of a Heckle's decay, in the slot it acts from.
  // What a fulfilled request paid; the counts are those the player holds afterwards.
  | { readonly type: "rerollsGained"; readonly count: number; readonly rerollsLeft: number }
  | { readonly type: "strainEased"; readonly trick: string; readonly strain: number }
  | { readonly type: "alterationGained"; readonly sleeve: number; readonly alteration: AlterationIdentifier }
  // A failed Snub: the turn's line-up scores nothing.
  | { readonly type: "lineUpVoided" }
  | { readonly type: "scandalStruck"; readonly scandal: ScandalIdentifier }
  | { readonly type: "rerollsLost"; readonly count: number; readonly rerollsLeft: number }
  | { readonly type: "eclatDimmed"; readonly amount: number; readonly penalty: number }
  | { readonly type: "bouquetsLost"; readonly bouquets: number }
  | { readonly type: "goalRaised"; readonly goal: number }
  | { readonly type: "dieHidden"; readonly die: DieIdentifier }
  // A Scandal that only touches later turns struck on the turn the encounter ended, so it lands on the next encounter played.
  | { readonly type: "scandalCarried"; readonly scandal: ScandalIdentifier }
  // Every die scored in the line-up.
  | { readonly type: "momentumTriggered" }
  // Sizes are the die's number of active faces, before and after.
  | { readonly type: "dieUpgraded"; readonly die: DieIdentifier; readonly from: number; readonly to: number }
  | { readonly type: "dieDecayed"; readonly die: DieIdentifier; readonly from: number; readonly to: number }
  | { readonly type: "dieRemoved"; readonly die: DieIdentifier }
  | { readonly type: "dieRevived"; readonly die: DieIdentifier }
  | { readonly type: "dieGained"; readonly die: DieIdentifier; readonly size: number }
  | { readonly type: "dieDiscarded"; readonly die: DieIdentifier }
  | { readonly type: "rewardDeclined" }
  // A round was skipped for the Favour it showed, before that Favour's effects.
  | { readonly type: "roundSkipped"; readonly round: number; readonly favour: FavourIdentifier }
  // A Favour took effect; a doubled Favour takes effect twice.
  | { readonly type: "favourGranted"; readonly favour: FavourIdentifier }
  // A Favour's redraw of the Jury of this round, for the Jury rules to answer.
  // The rule of the Jury closing this round, drawn when its cycle opened.
  | { readonly type: "juryDrawn"; readonly round: number; readonly rule: RuleIdentifier }
  | { readonly type: "juryRedrawn"; readonly round: number; readonly from: RuleIdentifier; readonly to: RuleIdentifier }
  // The Eye: a line-up already scored this encounter scores nothing.
  | { readonly type: "lineUpAlreadySeen"; readonly name: string }
  // The Tide: an act scored lost a level.
  | { readonly type: "actLevelLost"; readonly act: ActKind; readonly level: number }
  | { readonly type: "alterationTaken"; readonly alteration: SleeveItem; readonly sleeve: number }
  | { readonly type: "actLeveled"; readonly act: ActKind; readonly level: number }
  // The Charm's stack after the gain: its slot, and its number of copies, 1 for a new stack.
  | { readonly type: "charmGained"; readonly charm: string; readonly slot: number; readonly copies: number }
  | {
      readonly type: "charmReplaced";
      readonly slot: number;
      readonly charm: string;
      readonly discarded: string;
      readonly discardedCopies: number;
    }
  | { readonly type: "charmLetGo"; readonly charm: string }
  | { readonly type: "charmMoved"; readonly from: number; readonly to: number }
  // Copies of a Charm were destroyed after a cleared encounter: the slot it held at that moment, the copies lost and those left, none if the stack is gone.
  | { readonly type: "charmBroke"; readonly slot: number; readonly charm: string; readonly lost: number; readonly copies: number }
  // A Charm changed a die that had just rolled, which now shows another value.
  | {
      readonly type: "dieTurned";
      readonly slot: number;
      readonly charm: string;
      readonly die: DieIdentifier;
      readonly from: number;
      readonly to: number;
    }
  // An Alteration was used before commitment on the showing faces of these dice, and its Sleeve is empty.
  | { readonly type: "alterationUsed"; readonly sleeve: number; readonly alteration: AlterationIdentifier; readonly dice: readonly DieIdentifier[] }
  // A Claque fulfils the turn's request, whatever the line-up, and its Sleeve is empty.
  | { readonly type: "claqueUsed"; readonly sleeve: number }
  | { readonly type: "sleeveFilled"; readonly sleeve: number; readonly item: SleeveItem }
  | { readonly type: "sleeveItemDiscarded"; readonly sleeve: number; readonly item: SleeveItem }
  // The goal was reached before the last turn: the Bow and the Curtain call are offered, with what a Bow would give.
  | { readonly type: "bowOffered"; readonly turn: number; readonly canCurtain: boolean; readonly pay: number; readonly wordOfMouth: number }
  | { readonly type: "bowed"; readonly turn: number; readonly turnsLeft: number }
  // The remaining requests will be played, through the given turn.
  | { readonly type: "curtainCalled"; readonly lastTurn: number }
  // The Bow's Word of mouth, which the next encounter played starts with.
  | { readonly type: "wordOfMouthCarried"; readonly score: number }
  | { readonly type: "wordOfMouthLanded"; readonly score: number }
  // Every request was played and fulfilled or warded: the Ovation's prize is offered.
  | { readonly type: "ovationEarned" }
  | { readonly type: "encounterWon"; readonly score: number; readonly goal: number }
  | { readonly type: "bouquetsGained"; readonly source: IncomeSource; readonly charm?: string; readonly bouquets: number }
  | { readonly type: "encounterLost"; readonly score: number; readonly goal: number }
  | { readonly type: "runWon" }
  | { readonly type: "defeat"; readonly reason: DefeatReason };
