import test from 'node:test'
import assert from 'node:assert/strict'
import { resetRoute, trackStep, trackAction, trackFeint, superWindow, superInput } from '../src/supers.js'

const kick = { button:'kick' }
const trick = { button:'trick' }
const dodge = { button:'dodge' }

function fighter(name, face = 1) {
  const f = { profile:{ name }, action:'idle', face }
  resetRoute(f)
  return f
}

function launch(f, input, action) {
  trackAction(f, input, action)
  Object.assign(f, { action, elapsed:0 })
}

test('a step must precede the kick, but holding forward through the knee lift is valid', () => {
  for (const dir of [1,-1]) {
    for (const wait of [0,1,20]) {
      const f = fighter('Corujinha',dir)
      if (wait) trackStep(f, {dir})
      for (let i = 1; i < wait; i++) trackStep(f, {})
      launch(f, {...kick,dir}, 'martelo')
      f.feint = true
      trackFeint(f)
      f.retract = 1
      assert.equal(superInput(f, {...trick, depth:-1}), wait === 1)
      assert.equal(superInput(f, {...trick, depth:1}), false)
    }
  }
})

test('a change of direction for the next chord is allowed, but a substitute attack is not', () => {
  const f = fighter('Montanha')
  trackStep(f, {dir:1})
  trackStep(f, {depth:1})
  launch(f, {...kick,depth:1}, 'compasso')
  assert.equal(f.routeStep, 2)
  for (const name of ['Foguetinho','Águia']) {
    const p = fighter(name)
    trackStep(p, {depth:1})
    launch(p, {...kick,dir:1}, 'martelo')
    assert.equal(p.routeStep, 0, 'an expired roll cannot replace Parafuso')
    const roll = fighter(name)
    trackStep(roll, {depth:1})
    launch(roll, {...kick,dir:1,depth:1}, 'parafuso')
    assert.equal(roll.routeStep, 2, 'a brief down-forward diagonal still performs the real spin')
  }
})

test('the side of a low stance matters even when both commands launch Negativa', () => {
  for (const face of [1,-1]) for (const dir of [1,-1]) {
    const f = fighter('Alma',face)
    launch(f, {...trick,dir}, 'negativa')
    launch(f, trick, 'role')
    launch(f, trick, 'au')
    f.elapsed = 30
    assert.equal(superInput(f, {...kick,depth:-1}), dir === -face)
  }
})

test('a partial string cannot restart inside a chain or survive an uncommanded transfer', () => {
  for (const interruption of [null, {button:'signature'}, dodge]) {
    const f = fighter('Passarinho')
    launch(f, trick, 'au')
    f.routeDamage = 8
    launch(f, interruption, 'role')
    assert.equal(f.routeDamage, 0)
    launch(f, trick, 'au')
    assert.equal(f.routeStep, 0)
  }
})

test('the lion needs an actual feint and a delayed final press, never a queued follow-up', () => {
  const f = fighter('Sessenta')
  trackStep(f, {dir:-1})
  launch(f, {...kick,dir:-1}, 'queixada')
  assert.equal(superWindow(f), false)
  f.feint = true
  trackFeint(f)
  for (let t = 1; t <= 14; t++) {
    f.retract = t
    assert.equal(superInput(f, {...kick, depth:-1}), t >= 6 && t < 14)
  }
  f.retract = 9
  f.pending = [kick]
  assert.equal(superWindow(f), false)
  resetRoute(f)
  f.pending = []
  assert.equal(superWindow(f), false)
})
