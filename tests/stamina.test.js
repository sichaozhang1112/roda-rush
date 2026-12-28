import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, followups, opening } from '../src/combat.js'

const kick = { button: 'kick' }
const dodge = { button: 'dodge' }
const trick = { button: 'trick' }
const signature = { button: 'signature' }

function run(m, ticks, inputs) {
  for (let i = 0; i < ticks; i++) step(m, inputs)
}

function closeMatch() {
  const m = createMatch('pvp', [0, 8])
  run(m, 96)
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  return m
}

test('the same Queixada costs 10 as a follow-up or 20 as a signature, only when it starts', () => {
  for (const sign of [false, true]) {
    const m = closeMatch()
    const [f, enemy] = m.players
    for (let i = 0; i < 70 && !opening(enemy); i++) step(m)
    step(m, [kick])
    run(m, 20)
    assert.equal(f.contact, 'hit')
    assert.equal(f.stamina, f.maxStamina)
    f.stamina = sign ? 20 : 10
    if (!sign) step(m, [signature]) // A failed chord must leave the ordinary route available.
    step(m, [sign ? signature : { ...kick, dir: -1 }])
    assert.equal(f.stamina, sign ? 20 : 10)
    for (let i = 0; i < 30 && f.action === 'frente'; i++) step(m)
    assert.equal(f.action, 'queixada')
    assert.equal(f.signed, sign)
    assert.equal(f.stamina, 0)
    if (!sign) {
      run(m, 5)
      step(m, [dodge])
      assert.ok(f.feint)
      step(m, [dodge])
      run(m, 15)
      assert.equal(f.stamina, 10, 'a retracted follow-up is refunded exactly once')
      assert.equal(enemy.hp, 92)
    }
  }
})

test('empty stamina still allows a low evade, a supported turn and a fresh kick', () => {
  const m = closeMatch()
  const [f] = m.players
  step(m, [{}, { ...trick, depth: 1 }])
  run(m, 12)
  f.stamina = 0
  step(m, [{ ...trick, dir: 1 }])
  run(m, 14)
  assert.equal(f.evaded, true)
  assert.equal(followups(f).frente, undefined, 'no free Rasteira counter')
  step(m, [kick])
  step(m, [trick])
  run(m, 4)
  assert.equal(f.action, 'role')
  assert.equal(f.stamina, 0)
  for (let i = 0; i < 30 && !f.hold; i++) step(m)
  assert.ok(f.hold)
  step(m, [{ ...kick, depth: -1 }])
  assert.equal(f.action, 'role', 'a held follow-up still costs stamina')
  step(m, [{ dir: 1 }])
  step(m)
  step(m, [{ dir: 1 }])
  assert.equal(f.action, 'walk', 'a deliberate step out is free')
  step(m, [kick])
  assert.equal(f.action, 'frente')
  assert.equal(f.stamina, 0)
})

test('walking and idle Ginga share the same uninterrupted half-second recovery delay', () => {
  const m = createMatch('pvp', [8, 15])
  run(m, 96)
  const stamina = () => m.players.map(f => f.stamina)
  for (const f of m.players) f.stamina = 0
  run(m, 15)
  const walk = [{ depth: 1 }, {}]
  run(m, 15, walk)
  assert.deepEqual(stamina(), [0, 0])
  step(m, walk)
  assert.deepEqual(stamina(), [.25, .25])
  run(m, 59, walk)
  assert.deepEqual(stamina(), [15, 15])
  run(m, 360, walk)
  assert.deepEqual(stamina(), [60, 100])
})

test('withdrawing a kick with plain dodge does not also duck an incoming Aú', () => {
  const m = closeMatch()
  const [f, enemy] = m.players
  step(m, [{}, trick])
  run(m, 15)
  step(m, [kick])
  run(m, 5)
  step(m, [dodge])
  assert.ok(f.feint)
  run(m, 4)
  assert.equal(enemy.contact, 'hit')
  assert.equal(f.hp, 91)
})
