// What the interface says about the engine's content, in words: the names and descriptions the player reads.
// The rules themselves stay in the engine; this only labels them.

import type { ActKind, AlterationId, Request, RequestBonus, RequestType, ScandalId, TrickId } from '../engine'

export const ACT_NAMES: Readonly<Record<ActKind, string>> = {
  highDie: 'High die',
  pair: 'Pair',
  threeOfAKind: 'Three of a kind',
  fourOfAKind: 'Four of a kind',
  fiveOfAKind: 'Five of a kind',
  sixOfAKind: 'Six of a kind',
  sevenOfAKind: 'Seven of a kind',
  eightOfAKind: 'Eight of a kind',
  straightOf4: 'Straight of 4',
  straightOf5: 'Straight of 5',
  straightOf6: 'Straight of 6',
  straightOf7: 'Straight of 7',
  straightOf8: 'Straight of 8',
}

export const actName = (act: string): string => ACT_NAMES[act as ActKind] ?? act

export const KIND_NAMES: Readonly<Record<string, string>> = {
  matinee: 'Matinée',
  soiree: 'Soirée',
  gala: 'Gala',
  jury: 'Jury',
  academy: 'The Academy',
}

export const REQUEST_NAMES: Readonly<Record<RequestType, string>> = {
  wish: 'Wish',
  heckle: 'Heckle',
  snub: 'Snub',
  scandal: 'Scandal',
}

export const ALTERATION_TEXT: Readonly<Record<AlterationId, { readonly name: string; readonly description: string }>> = {
  gilder: { name: 'Gilder', description: 'Gilds the showing face of up to 2 dice: a Gilded face earns 1 bouquet when it scores.' },
  glazier: { name: 'Glazier', description: 'Makes the showing face of 1 die Glass: it doubles its act’s Encore, and may shatter.' },
  azure: { name: 'Azure', description: 'Makes the showing face of up to 2 dice Bright: +25 Applause.' },
  ember: { name: 'Ember', description: 'Makes the showing face of up to 2 dice Fervent: +4 Encore.' },
  wildcard: { name: 'Wildcard', description: 'Makes the showing face of 1 die Wild: it counts as any value.' },
  anvil: { name: 'Anvil', description: 'Makes the showing face of 1 die Steel: left out of the line-up, it multiplies Éclat by 1.5.' },
  emboss: { name: 'Emboss', description: 'Raises the showing face of up to 2 dice by 1.' },
  file: { name: 'File', description: 'Lowers the showing face of up to 2 dice by 1.' },
  transfer: { name: 'Transfer', description: 'The first die’s showing face takes the value the second die shows.' },
  etcher: { name: 'Etcher', description: 'Etches the showing face of 1 die: it counts twice toward its act’s Mastery.' },
  awning: { name: 'Awning', description: 'Makes the showing face of 1 die Sheltering: its act grants 1 Parasol, once per encounter.' },
}

export const SCANDAL_TEXT: Readonly<Record<ScandalId, { readonly name: string; readonly description: string }>> = {
  grumble: { name: 'The crowd grumbles', description: 'lose 2 rerolls' },
  whispers: { name: 'Whispers in the stalls', description: '−0.5 Éclat for the rest of the encounter' },
  withdrawn: { name: 'Bouquets withdrawn', description: 'lose 3 bouquets' },
  fright: { name: 'Stage fright', description: 'one die lands hidden next turn' },
  critics: { name: 'The critics sharpen their pens', description: 'the goal rises by 10%' },
}

export const TRAIT_TEXT: Readonly<Record<string, { readonly name: string; readonly description: string }>> = {
  gilded: { name: 'Gilded', description: 'Earns 1 bouquet each time its die scores.' },
  glass: { name: 'Glass', description: 'Doubles its act’s Encore, and may shatter after scoring.' },
  bright: { name: 'Bright', description: '+25 Applause to its act.' },
  fervent: { name: 'Fervent', description: '+4 Encore to its act.' },
  wild: { name: 'Wild', description: 'Counts as whatever value the line-up needs.' },
  steel: { name: 'Steel', description: 'Left out of the line-up, multiplies Éclat by 1.5.' },
  etched: { name: 'Etched', description: 'Counts twice toward its act’s Mastery.' },
  sheltering: { name: 'Sheltering', description: 'Its act grants 1 Parasol, once per encounter.' },
  eager: { name: 'Eager', description: 'Counts as scoring for Momentum when left out.' },
  frugal: { name: 'Frugal', description: 'Earns 1 bouquet when left out of the line-up.' },
  tempered: { name: 'Tempered', description: '+2 Applause for each Trick that targeted it this encounter.' },
  weathered: { name: 'Weathered', description: '+4 Applause while it is a D4.' },
  metronome: { name: 'Metronome', description: 'Adds a step to its act’s streak.' },
}

export const TRICK_ICONS: Readonly<Record<TrickId, string>> = { nudge: 'N', echo: 'E', exchange: 'X', whistle: 'W' }

// What the crowd asks, in words.
export function needText(request: Request): string {
  const { need } = request
  switch (need.kind) {
    case 'acts':
      return `include ${need.count === 2 ? 'two' : String(need.count)} acts`
    case 'dice':
      return `score at least ${need.count} dice`
    case 'parts':
      return `include ${need.parts
        .map(part => {
          if (part.kind === 'high') return `a High die${part.value === undefined ? '' : ` of ${part.value}`}`
          if (part.kind === 'straight') {
            const length = part.length ?? 4
            return part.from === undefined
              ? `a Straight of ${length} or more`
              : `a Straight from ${part.from} to ${part.from + length - 1} or longer`
          }
          const name = ({ 2: 'a Pair', 3: 'a Three of a kind', 4: 'a Four of a kind', 5: 'a Five of a kind' } as Record<number, string>)[part.count] ?? `${part.count} of a kind`
          return `${part.exactly === true ? 'exactly ' : ''}${name}${part.value === undefined ? '' : ` of ${part.value}s`}${part.exactly === true ? '' : ' or more'}`
        })
        .join(' and ')}`
  }
}

export function bonusText(bonus: RequestBonus): string {
  switch (bonus.kind) {
    case 'rerolls':
      return `+${bonus.count} ${bonus.count === 1 ? 'reroll' : 'rerolls'}`
    case 'parasol':
      return 'a Parasol'
    case 'alteration':
      return 'a free Alteration'
    case 'strain':
      return `−1 Strain on ${bonus.trick[0]?.toUpperCase()}${bonus.trick.slice(1)}`
  }
}

// What failing it costs, by the request's type.
export function penaltyText(request: Request): string {
  switch (request.type) {
    case 'wish':
      return 'no penalty'
    case 'heckle':
      return 'a die decays'
    case 'snub':
      return 'the turn scores nothing'
    case 'scandal':
      return request.scandal === undefined ? 'a Scandal strikes' : SCANDAL_TEXT[request.scandal].description
  }
}

export function masteryText(request: Request): string {
  return request.mastery.map(({ act, stars }) => `${actName(act)} ${'★'.repeat(stars)}`).join(' and ')
}

// The keywords a tooltip may name, defined at its bottom.
export const KEYWORDS: Readonly<Record<string, string>> = {
  Applause: 'What an act’s dice add: the base Applause of the act and each die’s value times its power. Shown in yellow.',
  Encore: 'What an act multiplies its Applause by: its number of dice, more for level and streak. Shown in red.',
  Ensemble: 'The number of acts in the line-up: the sum of all acts is multiplied by it.',
  Éclat: 'The multiplier Charms and traits build over the whole turn, starting at ×1. Shown in blue.',
  Act: 'A scoring group of dice: a pair, a three of a kind, a straight. A die belongs to at most one act.',
  Mastery: 'A star for every so many scorings of an act, up to three. A request printing it is answered without the roll.',
  Strain: 'A Trick’s usage level: a use is free at Strain 0 and costs 2^Strain bouquets, then Strain rises by one. Each encounter lowers it by one.',
  Parasol: 'Wards one failed Heckle or Snub, is spent automatically and lasts until used.',
  Ward: 'A Parasol absorbing a failed Heckle or Snub.',
  Bouquets: 'The run’s currency, earned by clearing encounters and spent in the shop.',
  Fit: 'Switches the line-up to the best arrangement that answers the request, and back.',
  Muted: 'A value a Jury rule silences: it adds nothing and triggers nothing.',
  Momentum: 'When every die scores, upgrade a die or bring one back.',
  Sleeve: 'Holds an Alteration or a Claque until it is used, before committing.',
  Trick: 'Bends a roll: Nudge, Echo, Exchange or Whistle. Copies in a stack add a step or a target.',
  Charm: 'Triggers in slot order, left to right; copies stack in one slot.',
  Claque: 'Makes the turn’s request count as fulfilled, whatever the roll.',
}
