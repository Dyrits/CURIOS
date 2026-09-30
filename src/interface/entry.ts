// Boots the runtime. The seed comes from the address, `?seed=42`, so a run can be replayed, or from the clock.

import { Effect } from 'effect'
import { Runtime } from 'foldkit'

import { Message } from './message'
import { Model } from './model'
import { Flags, init, subscriptions, update } from './update'
import { view } from './view'

const seedFromAddress = (): number => {
  const asked = Number(new URLSearchParams(window.location.search).get('seed'))
  return Number.isInteger(asked) && asked > 0 ? asked : Date.now() % 2 ** 31
}

const application = Runtime.makeApplication({
  Model,
  Flags,
  init,
  update,
  view,
  subscriptions,
  container: document.getElementById('root'),
  devTools: { Message, excludeFromHistory: ['TickedFrame', 'MovedPointerOverStage'] },
})

Runtime.run(application, { flags: Effect.sync(() => ({ seed: seedFromAddress() })) })
