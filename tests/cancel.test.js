import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, MOVES, opening, followCost, signatureCost } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'
import { superWindow } from '../src/supers.js'

function run(m, ticks, inputs) {
  const events = []
  for (let n = 0; n < ticks; n++) events.push(...step(m, inputs))
  return events
}

function until(m, ready) {
  for (let n = 0; n < 100 && !ready(); n++) step(m)
  assert.ok(ready(), m.players.map(p => p.action + ' at ' + p.frame).join(' / '))
}

function lastWindupTick(m, f) {
  const { start } = MOVES[f.action]
  // Normal wind-ups advance half a clip frame per tick through frame 12.
  until(m, () => f.frame === start - (start <= 12 ? .5 : 1))
}

function duel(i, fighter = 0) {
  const m = createMatch('pvp', i ? [0, fighter] : [fighter, 0])
  run(m, 96)
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  run(m, 20) // Let the approach expire before entering any super commands.
  return m
}

// Write the commands once in 1P notation. Both keyboards pass through the
// real input reader, including a queued side step and the chord grace period.
function tap(m, i, chord, hold = false) {
  const held = new Set(), queues = [[], []], list = keys[i]
  for (const key of chord.split('+')) pressKey(list[(i ? 'DAWSFGH' : 'ADWSFGH').indexOf(key)], held, queues)
  if (!hold) for (const code of list.slice(4)) held.delete(code)
  const events = []
  for (let n = 0; n < 4; n++) {
    const input = readInput(list, held, queues[i], m.players[i])
    events.push(...step(m, { [i]: input }))
    if (!queues[i].length) break
  }
  assert.equal(queues[i].length, 0, chord)
  return events
}

const kicks = [
  ['F', 'frente'], ['W+F', 'martelo'], ['S+F', 'queixada'],
  ['A+F', 'armada'], ['D+F', 'compasso'], ['D W+F', 'parafuso'],
]

test('a wind-up can change its mind through the last pre-contact tick without landing the original kick', () => {
  for (const i of [0, 1]) for (const late of [false, true]) {
    for (const [chord, move] of [...kicks, ['H', 'au'], ['D+H', 'rasteira']]) {
      const m = duel(i), f = m.players[i], enemy = m.players[1-i]
      for (const key of chord.split(' ')) tap(m, i, key)
      assert.equal(f.action, move)
      if (late) lastWindupTick(m, f)
      const events = tap(m, i, 'S+G')
      assert.equal(f.action, 'tras', move)
      assert.equal(f.feint, false)
      assert.equal(f.evaded, false, 'retreating without an incoming kick earns no counter')
      assert.equal(f.pending.length, 0)
      events.push(...run(m, 48))
      assert.deepEqual(events.map(e => [e.type, e.move]), [['whiff', 'tras']])
      assert.equal(enemy.hp, 100)
    }
  }
})

test('changing a standing opener starts a fresh wind-up, not its contact-only follow-up', () => {
  for (const i of [0, 1]) for (const [next, expected] of [['A+F', 'armada'], ['H', 'au'], ['W+H', 'negativa']]) {
    const m = duel(i), f = m.players[i]
    tap(m, i, 'F')
    run(m, 6)
    const events = tap(m, i, next, true)
    assert.equal(f.action, expected)
    assert.ok(!f.quick)
    assert.equal(f.stamina, f.maxStamina)
    events.push(...run(m, 65))
    assert.deepEqual([...new Set(events.map(e => e.move))], [expected])
    assert.equal(events.filter(e => e.type === 'hit' || e.type === 'graze').length, Number(!!MOVES[expected].damage))
  }
})

test('on the last wind-up tick a lateral chord or an overlapping finger must beat the outgoing kick', () => {
  for (const i of [0, 1]) for (const [chord, move, held] of [
    ['D+F', 'compasso', false], ['D+G', 'lateral', false], ['A+F', 'armada', true], ['H', 'au', true],
  ]) {
    const m = duel(i), f = m.players[i]
    tap(m, i, 'F')
    lastWindupTick(m, f)
    const events = tap(m, i, chord, held)
    assert.equal(f.action, move, chord)
    assert.equal(m.players[1-i].hp, 100, 'the displaced Frente cannot hit or graze')
    assert.deepEqual(events.map(e => e.move), [move])
    assert.equal(f.pending.length, 0)
  }
})

test('plain dodge retracts all six kicks; the next tap can attack, duck or cartwheel even late in the feint', () => {
  for (const i of [0, 1]) for (const [chord, move] of kicks) {
    const attack = move === 'frente' ? ['W+F', 'martelo'] : ['F', 'frente']
    for (const [next, expected] of [attack, ['G', 'cocorinha'], ['H', 'au']]) {
      const m = duel(i), f = m.players[i]
      for (const key of chord.split(' ')) tap(m, i, key)
      run(m, 5)
      tap(m, i, 'G')
      assert.equal(f.action, move)
      assert.ok(f.feint)
      if (next !== 'G') until(m, () => f.retract === 18)
      tap(m, i, next)
      assert.equal(f.action, expected, move + ' feint into ' + next)
      assert.ok(!f.feint && !f.pending.length)
      assert.ok(run(m, 48).every(e => e.move === expected))
    }
  }
})

test('a held kick or trick in the last two feint ticks still uses the planted foot', () => {
  for (const i of [0, 1]) for (const retract of [17, 18]) for (const [key, move] of [['F', 'rasteira'], ['H', 'role']]) {
    const m = duel(i), f = m.players[i]
    tap(m, i, 'W+H')
    until(m, () => f.hold)
    tap(m, i, 'D+F')
    run(m, 3)
    tap(m, i, 'G')
    assert.ok(f.feint)
    until(m, () => f.retract === retract)
    tap(m, i, key, true)
    // Falling through to neutral would turn these into Frente and Aú.
    assert.equal(f.action, move, key + ' at retraction tick ' + retract)
    assert.equal(f.stamina, f.maxStamina - (key === 'F' ? followCost : 0))
    assert.equal(f.pending.length, 0)
  }
})

test('a directional cancel defends only against the matching sweep on each side', () => {
  for (const i of [0, 1]) for (const right of [true, false]) {
    const m = duel(i), f = m.players[i]
    tap(m, 1-i, 'F')
    run(m, 9)
    tap(m, i, 'A+F')
    run(m, 4)
    tap(m, i, right === !i ? 'W+G' : 'S+G')
    assert.equal(f.feint, false)
    const contacts = run(m, 24)
    assert.deepEqual(contacts, [{ type: right ? 'evade' : 'hit', move: 'frente', player: 1-i }])
    assert.equal(f.hp, right ? 100 : 92)
  }
})

test('mashing the same kick cannot restart or bank it, but confirming a hit still earns Presa', () => {
  for (const i of [0, 1]) {
    const m = duel(i), f = m.players[i]
    until(m, () => opening(m.players[1-i]))
    tap(m, i, 'F')
    const start = f.started
    for (let n = 0; n < 19; n++) {
      tap(m, i, 'F')
      assert.equal(f.started, start)
      assert.equal(f.pending.length, 0)
    }
    assert.deepEqual(step(m), [{ type: 'hit', player: i, move: 'frente' }])
    tap(m, i, 'F')
    assert.equal(f.action, 'frente', 'a confirmed link must still respect hitstop')
    until(m, () => f.action === 'presa')
    assert.ok(f.quick)
    assert.equal(f.stamina, f.maxStamina - followCost)
  }
})

test('the active frame closes cancellation even on a miss, so H or L follows the existing elbow route', () => {
  for (const i of [0, 1]) {
    const m = createMatch('pvp'), f = m.players[i]
    run(m, 96)
    tap(m, i, 'F')
    until(m, () => f.frame === MOVES.frente.start)
    assert.ok(!f.contact)
    tap(m, i, 'H')
    assert.equal(f.action, 'frente')
    until(m, () => f.action === 'rins')
    assert.ok(!f.quick)
  }
})

test('a delayed attack press cannot leak out after the opponent interrupts its wind-up', () => {
  for (const i of [0, 1]) {
    const m = duel(i), f = m.players[i]
    tap(m, 1-i, 'F')
    run(m, 12)
    tap(m, i, 'A+F')
    run(m, 5)
    // Contact arrives while the reader waits for the other half of a chord.
    tap(m, i, 'H', true)
    assert.equal(f.action, 'hurt')
    assert.equal(f.pending.length, 0)
    assert.deepEqual(run(m, 50), [])
    assert.equal(f.action, 'idle')
  }
})

test('a paid follow-up can be replaced at zero reserve, but its speed and refund cannot be duplicated', () => {
  for (const i of [0, 1]) {
    const m = duel(i), f = m.players[i]
    until(m, () => opening(m.players[1-i]))
    f.stamina = followCost
    tap(m, i, 'F')
    until(m, () => f.contact === 'hit')
    tap(m, i, 'S+F')
    until(m, () => f.action === 'queixada')
    assert.ok(f.quick)
    assert.equal(f.stamina, 0)
    tap(m, i, 'A+F')
    assert.equal(f.action, 'armada')
    assert.ok(!f.quick)
    assert.equal(f.stamina, 0)
    tap(m, i, 'G')
    assert.ok(f.feint)
    assert.equal(f.stamina, followCost)
    tap(m, i, 'G')
    assert.equal(f.action, 'cocorinha')
    assert.equal(f.stamina, followCost)
  }
})

test('a replacement must respect the support that launched a ground attack', () => {
  for (const i of [0, 1]) for (const [entry, attacks, exit] of [
    ['', [['F','rasteira'], ['W+F','pisao'], ['S+F','queixadaChao'], ['D+F','compasso']], 'rins'],
    ['H', [['F','rasteira'], ['W+F','passando'], ['S+F','rasteiraCostas'], ['A+F','armada'], ['D+F','compasso']], 'cocorinha'],
    ['G', [['F','chuteChao'], ['D+F','cortaCapim'], ['A+F','escorpiao']], 'cocorinha'],
  ]) {
    for (const [key, attack] of attacks) {
      const m = duel(i), f = m.players[i]
      tap(m, i, 'W+H')
      until(m, () => f.hold)
      if (entry) {
        tap(m, i, entry)
        until(m, () => f.hold)
      }
      tap(m, i, key)
      assert.equal(f.action, attack)
      run(m, 4)
      if (!entry) {
        tap(m, i, 'A+F')
        assert.equal(f.action, attack, 'Negativa cannot jump directly into Armada')
        assert.equal(f.pending.length, 0)
      }
      // Past the ordinary feint window, G must return to the original support tree.
      lastWindupTick(m, f)
      tap(m, i, 'G')
      assert.equal(f.action, exit, attack)
      assert.equal(f.stamina, f.maxStamina)
      assert.equal(m.players[1-i].hp, 100)
    }
  }
})

test('reversing a feint cannot leave a stored super, and a launched super cannot be withdrawn', () => {
  for (const i of [0, 1]) for (const interrupt of [true, false]) {
    const m = duel(i, 4), f = m.players[i]
    tap(m, i, 'W')
    tap(m, i, 'W+F')
    run(m, 4)
    tap(m, i, 'G')
    assert.ok(superWindow(f))
    if (interrupt) {
      tap(m, i, 'F')
      assert.equal(f.action, 'frente')
      assert.equal(f.routeStep, 0)
      tap(m, i, 'A+H')
      assert.notEqual(f.action, 'super')
      assert.ok(run(m, 50).every(e => e.move !== 'super'))
    } else {
      tap(m, i, 'A+H')
      tap(m, i, 'S+G')
      assert.equal(f.action, 'super')
      assert.equal(f.pending.length, 0)
    }
  }
})

test('a signature remains spent even if the player changes their mind before contact', () => {
  for (const i of [0, 1]) {
    const m = duel(i), f = m.players[i]
    until(m, () => opening(m.players[1-i]))
    tap(m, i, 'F')
    until(m, () => f.contact === 'hit')
    tap(m, i, 'F+H')
    until(m, () => f.signature)
    tap(m, i, 'S+G')
    assert.equal(f.action, 'tras')
    assert.ok(f.signed)
    assert.equal(f.stamina, f.maxStamina - signatureCost)
  }
})

test('rapid rehearsal against either static dummy still buffers the full combo', () => {
  for (const i of [0, 1]) {
    const m = createMatch('training', undefined, 0, i)
    tap(m, i, 'A+F')
    tap(m, i, 'F')
    tap(m, i, 'A+F')
    assert.equal(m.players[i].action, 'armada')
    run(m, 85)
    assert.deepEqual(m.training, { lastDamage: 12, comboDamage: 32, best: 3 })
  }
})
