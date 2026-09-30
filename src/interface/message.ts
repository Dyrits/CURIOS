import { Schema } from 'effect'
import { defineMessageUnion } from 'foldkit/message'

export const Placement = Schema.Struct({
  die: Schema.Number,
  x: Schema.Number,
  y: Schema.Number,
  angle: Schema.Number,
  fromX: Schema.Number,
  fromY: Schema.Number,
  fromAngle: Schema.Number,
})

export const Message = defineMessageUnion({
  TickedFrame: { deltaTime: Schema.Number },
  ClickedStage: { x: Schema.Number, y: Schema.Number },
  MovedPointerOverStage: { x: Schema.Number, y: Schema.Number },
  ToggledDie: { die: Schema.Number },
  ClickedReroll: {},
  ClickedCommit: {},
  ClickedNewRun: {},
  ClickedOffer: { index: Schema.Number },
  ClickedSkipShop: {},
  ClickedSkipRound: {},
  ClickedFit: { toRequest: Schema.Boolean },
  ChoseUpgrade: { die: Schema.Number },
  ChoseRevive: {},
  ChoseDiscard: { die: Schema.Number },
  ChoseDecline: {},
  ChoseAlteration: { take: Schema.String },
  ChoseAlterationReplacing: { take: Schema.String, sleeve: Schema.Literals([0, 1]) },
  DeclinedAlteration: {},
  ChoseActLevel: { act: Schema.String },
  ChoseDieUpgrade: { die: Schema.Number },
  DeclinedDieUpgrade: {},
  ChoseCharmReplaced: { slot: Schema.Number },
  DeclinedCharm: {},
  ChoseHeckleDie: { die: Schema.Number },
  MovedCharm: { from: Schema.Number, to: Schema.Number },
  ClickedUseAlteration: { sleeve: Schema.Number },
  ClickedUseClaque: { sleeve: Schema.Number },
  ChoseSleeveReplaced: { sleeve: Schema.Number },
  LetSleeveItemGo: {},
  CompletedPlaceDice: { placements: Schema.Array(Placement) },
  CompletedDrawSeed: { seed: Schema.Number },
})
export type Message = typeof Message.Type
