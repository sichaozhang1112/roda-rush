import test from 'node:test'
import assert from 'node:assert/strict'
import { canSign, createMatch, followups, MOVES, opening, step } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'
import { superWindow } from '../src/supers.js'

const dodge = { button: 'dodge' }
const trick = { button: 'trick' }
const negativa = { ...trick, dir: 1 }

function run(m, ticks, inputs) {
  for (let i = 0; i < ticks; i++) step(m, inputs)
}

function until(m, ready, limit = 180) {
  for (let i = 0; i < limit && !ready(); i++) step(m)
  assert.ok(ready(), m.players.map(f => f.action + ' ' + f.frame + ' hold ' + f.hold).join(' / '))
}

function duel(index = 0) {
  const m = createMatch('pvp', [index, 0])
  run(m, 96)
  return m
}

// Keep the keys depressed across the input reader's usual chord grace period.
function lastBeat(m, player, codes) {
  const held = new Set(), queue = [[], []], f = m.players[player]
  for (const code of codes) pressKey(code, held, queue)
  for (let i = 0; i < 4 && queue[player].length; i++) {
    step(m, { [player]: readInput(keys[player], held, queue[player], f) })
  }
  assert.equal(queue[player].length, 0)
}

test('both players have 120 stationary decision ticks, including the last, before returning to Ginga', () => {
  for (const player of [0, 1]) {
    const forward = player ? -1 : 1
    const [left, right, , , kick, , special] = keys[player]
    for (const [action, route, exit, next] of [
      ['cocorinha', [dodge], [special], 'macaco'],
      ['lateral', [{ ...dodge, depth: -1 }], [special], 'batido'],
      ['tras', [{ ...dodge, dir: -forward }], [special], 'costas'],
      ['baixa', [{ ...dodge, dir: forward }], [special], 'bananeira'],
      ['negativa', [negativa], [kick], 'rasteira'],
      ['role', [negativa, trick], [player ? right : left, kick], 'armada'],
      ['rins', [negativa, dodge], [special], 'ponte'],
    ]) {
      const m = duel(), f = m.players[player]
      for (const input of route) {
        if (f.duration) until(m, () => followups(f).au)
        step(m, { [player]: input })
      }
      until(m, () => f.action === action && f.hold === 120)
      const { x, z, frame, t, elapsed } = f
      for (let tick = 0; tick < 120; tick++) {
        if (tick) step(m)
        assert.equal(f.hold, 120 - tick, action)
        assert.equal(f.action, action)
        assert.equal(f.frame, frame, action)
        assert.equal(f.t, t, action)
        assert.equal(f.elapsed, elapsed + tick, action)
        assert.ok(Math.hypot(f.x - x, f.z - z) < 1e-8, action)
        assert.ok(Object.values(followups(f)).includes(next), action)
      }
      const branch = structuredClone(m)
      lastBeat(branch, player, exit)
      const linked = branch.players[player]
      assert.deepEqual([linked.from, linked.action], [action, next])
      step(m)
      assert.equal(f.hold, 0)
      until(m, () => f.action === 'idle', MOVES[action].frames)
      assert.equal(f.hold, 0)
    }
  }
})

test('training can still change support immediately, and Ponte and Leão flow straight into a held Rolê', () => {
  const m = createMatch('training'), [f] = m.players
  step(m, [negativa])
  run(m, 12)
  assert.equal(step(m, [dodge])[0].move, 'rins')
  run(m, 14)
  assert.equal(step(m, [trick])[0].move, 'ponte')
  for (const action of ['ponte', 'leao']) {
    assert.equal(f.action, action)
    until(m, () => {
      if (f.action !== action) return true
      assert.equal(f.hold, 0)
      return false
    }, MOVES[action].frames)
  }
  until(m, () => f.action === 'role' && f.hold === 1)
  lastBeat(m, 0, ['KeyA', 'KeyF'])
  assert.deepEqual([f.action, f.from], ['armada', 'role'])
})

test('holding a direction shifts weight in place, while two fresh taps return to moving Ginga', () => {
  for (const player of [0, 1]) for (const direction of [{ dir: 1 }, { depth: -1 }]) {
    const m = duel(), f = m.players[player]
    step(m, { [player]: dodge })
    until(m, () => f.hold === 120)
    const { x, z } = f
    const input = { [player]: direction }
    run(m, 20, input)
    assert.deepEqual([f.action, f.x, f.z], ['cocorinha', x, z])
    assert.ok(direction.dir ? f.lean * f.face > 0 : f.tilt < 0)
    step(m)
    step(m, input)
    assert.ok(f.hold > 0, 'the long press did not count as the first tap')
    step(m)
    step(m, input)
    assert.deepEqual([f.action, f.hold, f.lean, f.tilt], ['walk', 0, 0, 0])
    assert.ok(Math.hypot(f.x - x, f.z - z) > 0)
  }
})

test('a shift of weight can clear a kick at the edge of its range, but not a sweep at the planted foot', () => {
  for (const player of [0, 1]) {
    const base = duel()
    run(base, 12, [{ dir: 1 }, { dir: -1 }])
    step(base, { [player]: dodge })
    until(base, () => base.players[player].hold === 90)
    for (const [attack, away, damage] of [
      [{ button:'kick' }, false, 8],
      [{ button:'kick' }, true, 0],
      [{ button:'trick', depth:1 }, true, 12],
    ]) {
      const m = structuredClone(base), f = m.players[player]
      step(m, { [1-player]: attack })
      run(m, 30, { [player]: { dir:away ? -f.face : 0 } })
      assert.equal(f.hp, 100-damage)
      assert.equal(f.evaded, false, 'leaving the arc does not earn a quick counter')
    }
  }
})

test('the far shoulder can clear a locked Martelo line for either facing', () => {
  for (const player of [0, 1]) {
    const base = duel(), attacker = base.players[1-player]
    run(base, 14, [{ dir:1 }, { dir:-1 }])
    step(base, { [player]: dodge })
    until(base, () => base.players[player].hold === 90)
    step(base, { [1-player]: { button:'kick', dir:attacker.face } })
    // Aim just inside the near edge of the 30 cm corridor.
    attacker.yaw += attacker.face * .19
    for (const depth of [-1, 0, 1]) {
      const m = structuredClone(base)
      run(m, 28, { [player]: { depth } })
      assert.equal(m.players[player].hp, depth < 0 ? 100 : 89)
    }
  }
})

test('a prolonged crouch is vulnerable to the same Aú that a fresh crouch evades', () => {
  const m = duel()
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  const [f, opponent] = m.players
  step(m, [dodge])
  until(m, () => f.hold === 80)
  assert.ok(opening(f))
  step(m, [{}, trick])
  until(m, () => opponent.contact)
  assert.deepEqual([opponent.contact, f.action, f.hold], ['hit', 'hurt', 0])
  until(m, () => f.action === 'idle')
  assert.equal(f.hold, 0)
})

test('a perfect evade cannot store its signature or fast counter for the entire hold', () => {
  const m = duel(4), [owl] = m.players
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  step(m, [{}, trick])
  until(m, () => m.players[1].frame === MOVES.au.start - 2)
  step(m, [dodge])
  until(m, () => owl.evaded)
  assert.ok(canSign(owl))
  until(m, () => owl.hold === 60)
  assert.equal(canSign(owl), false)
  assert.ok(opening(owl))
  step(m, [{ button: 'signature' }])
  step(m, [trick])
  assert.deepEqual([owl.action, owl.quick], ['macaco', false])
})

test('Alma can carry a fresh low evade into Rolê but cannot revive an expired one', () => {
  const m = duel(22)
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  step(m, [{}, { ...trick, depth: 1 }])
  run(m, 12)
  step(m, [negativa])
  until(m, () => m.players[0].evaded)
  // Negativa's original last supported exit is tick 32. Later movement
  // remains legal, but it must not carry the missed attack to the next pose.
  for (const elapsed of [32, 33, 90]) {
    const branch = structuredClone(m), [alma] = branch.players
    until(branch, () => alma.elapsed === elapsed)
    step(branch, [trick])
    until(branch, () => alma.action === 'role' && alma.hold > 0)
    assert.equal(canSign(alma), elapsed === 32)
    until(branch, () => alma.hold === 60)
    assert.equal(canSign(alma), false)
  }
})

test('Rolê retains ordinary choices after the eighteen-tick super window closes', () => {
  const m = duel(12), [f] = m.players
  step(m, [{ depth: 1 }])
  step(m, [negativa])
  until(m, () => followups(f).au === 'role')
  step(m, [trick])
  until(m, () => superWindow(f))
  run(m, 17)
  assert.ok(superWindow(f))
  step(m)
  assert.equal(superWindow(f), false)
  until(m, () => f.hold === 60)
  assert.equal(superWindow(f), false)
  assert.equal(followups(f).armada, 'armada')
})

test('hitstop on a successful evade preserves the remaining decision ticks', () => {
  const m = duel(), [f] = m.players
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  step(m, [{}, trick])
  run(m, 8)
  step(m, [dodge])
  until(m, () => f.evaded)
  assert.ok(m.freeze > 0 && f.hold > 0)
  const { hold, frame, elapsed } = f
  run(m, m.freeze)
  assert.deepEqual([f.hold, f.frame, f.elapsed], [hold, frame, elapsed])
  step(m)
  assert.equal(f.hold, hold - 1)
})

test('the active trainer can challenge and interrupt a held pose', () => {
  const m = createMatch('drill'), [student, trainer] = m.players
  step(m, [dodge])
  until(m, () => trainer.action === 'compasso')
  assert.ok(student.hold > 0)
  until(m, () => trainer.contact)
  assert.deepEqual([trainer.contact, student.hold], ['hit', 0])
})
