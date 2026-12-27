import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, followups, MOVES } from './combat.js'

function run(m, ticks, inputs) {
  const events = []
  for (let i = 0; i < ticks; i++) events.push(...step(m, inputs))
  return events
}

const kick = { button: 'kick' }
const dodge = { button: 'dodge' }
const trick = { button: 'trick' }
const up = { ...kick, depth: -1 }
const down = { ...kick, depth: 1 }

function closeMatch() {
  const m = createMatch('pvp')
  run(m, 96)
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  return m
}

test('all 15 routes accept buffered commands for either player, including misses and dodge counters', () => {
  for (const i of [0, 1]) {
    const forward = i ? -1 : 1
    const routes = [
      [[kick, up], 'frente armada'],
      [[kick, kick], 'frente presa'],
      [[{...kick, dir: -forward}, kick], 'queixada presa'],
      [[up, kick, up], 'armada frente armada'],
      [[{depth: 1}, {...kick, dir: forward}, down], 'parafuso compasso'],
      [[kick, trick], 'frente rins'],
      [[up, trick], 'armada pulada'],
      [[{...dodge, depth: 1}, trick], 'lateral batido'],
      [[{...dodge, depth: -1}, trick], 'lateral batido'],
      [[{...dodge, dir: -forward}, trick], 'tras costas'],
      [[{...dodge, dir: forward}, trick], 'baixa bananeira'],
      [[dodge, trick], 'cocorinha macaco'],
      [[trick, dodge], 'au rins'],
      [[dodge, trick, dodge, trick], 'cocorinha macaco rins ponte'],
      [[{...dodge, dir: forward}, trick, dodge], 'baixa bananeira rins'],
      [[trick, dodge, trick], 'au rins ponte'],
    ]
    for (const [keys, expected] of routes) {
      const counter = keys[0].button === 'dodge'
      const m = counter ? closeMatch() : createMatch('pvp')
      if (!counter) run(m, 96)
      const events = []
      keys.forEach((key, index) => {
        const inputs = []
        inputs[i] = key
        if (counter && !index) inputs[1-i] = kick
        events.push(...step(m, inputs))
        if (!index && key.depth && counter) assert.equal(m.players[i].side, key.depth)
      })
      events.push(...run(m, 150))
      const starts = events.filter(e => e.type === 'whiff' && e.player === i)
      assert.equal(starts.map(e => e.move).join(' '), expected)
      if (counter) {
        assert.ok(events.some(e => e.type === 'evade' && e.player === 1-i))
        assert.ok(events.some(e => e.type === 'hit' && e.player === i), expected)
        assert.equal(m.players[i].hp, 100)
      }
      assert.equal(m.players[i].action, 'idle')
    }
  }
})

test('a dodge earns a counter only by avoiding a real threat during this action', () => {
  const m = closeMatch()
  step(m, [dodge, kick])
  assert.deepEqual(followups(m.players[0]), {})
  run(m, 10)
  assert.equal(followups(m.players[0]).au, 'macaco')
  run(m, 40)
  step(m, [dodge])
  step(m, [trick])
  assert.deepEqual(run(m, 60), [])
  const far = createMatch('pvp')
  run(far, 96)
  step(far, [dodge, kick])
  step(far, [trick])
  assert.deepEqual(run(far, 60), [])
})

test('the down-forward roll accepts a brief diagonal but expires while circling', () => {
  for (const i of [0,1]) {
    const dir = i ? -1 : 1
    for (const delay of [3, 25]) {
      const m = closeMatch()
      run(m, delay, {[i]: {depth: 1}})
      step(m, {[i]: {depth: 1, dir}})
      const [event] = step(m, {[i]: {...kick, dir}})
      assert.equal(event.move, delay === 3 ? 'parafuso' : 'martelo')
    }
  }
})

test('hitstop preserves early follow-ups, with at most one hit per kick and no infinite Armada chain', () => {
  const m = closeMatch()
  step(m, [up])
  run(m, MOVES.armada.start)
  const time = m.remaining
  step(m, [kick])
  step(m, [up])
  assert.equal(m.remaining, time)
  const events = run(m, 46)
  assert.deepEqual(events.filter(e => e.type === 'hit').map(e => e.move), ['frente','armada'])
  assert.equal(m.players[0].combo, 3)
  assert.deepEqual(followups(m.players[0]), {})
  assert.equal(m.players[1].hp, 68)
})

test('both players can buffer an ordinary attack during the impact pause without canceling recovery', () => {
  const m = closeMatch()
  step(m, [{ ...kick, dir: 1 }])
  run(m, MOVES.martelo.start)
  step(m, [kick, kick])
  assert.deepEqual(run(m, 15), [])
  const events = run(m, 13)
  assert.deepEqual(events.map(e => [e.type, e.player, e.move]), [['whiff', 1, 'frente'], ['whiff', 0, 'frente']])
})

test('simultaneous kicks trade once regardless of player order', () => {
  const m = closeMatch()
  step(m, [kick, kick])
  assert.deepEqual(run(m, 40).map(hit => hit.player), [0, 1])
  assert.deepEqual(m.players.map(p => p.hp), [92, 92])
})

test('approaching during the backswing of Aú is safe until the return arc', () => {
  const m = createMatch('pvp')
  run(m, 96)
  step(m, [trick])
  assert.deepEqual(run(m, 14), [])
  assert.deepEqual(run(m, 11, [{}, {dir:-1}]), [])
  assert.equal(run(m, 5)[0].move, 'au')
  assert.equal(m.players[1].hp, 92)
})

test('time-out draws give neither side a win, and the next round starts fresh', () => {
  const m = createMatch('pvp')
  run(m, 96 + 3600)
  assert.equal(m.phase, 'finish')
  assert.equal(m.winner, null)
  run(m, 144)
  assert.equal(m.round, 2)
  assert.equal(m.seconds, 60)
  assert.deepEqual(m.players.map(p => p.wins), [0, 0])
})

test('CPU can close out two rounds, ignores P2 controls and stops when the match is over', () => {
  const m = createMatch('cpu')
  run(m, 3600, [{}, dodge])
  assert.equal(m.phase, 'over')
  assert.equal(m.winner, 1)
  assert.equal(m.players[1].wins, 2)
  const before = structuredClone(m)
  step(m, [kick])
  assert.deepEqual(m, before)
})

test('circling reverses world X order without losing range, and kicks push along the new axis', () => {
  const m = closeMatch()
  const [a, b] = m.players
  const distance = () => Math.hypot(a.x - b.x, a.z - b.z)
  const start = distance()
  run(m, 56, [{ depth: 1 }])
  assert.ok(a.x > b.x && a.z > b.z)
  assert.ok(Math.abs(distance() - start) < 1e-8)
  const z = b.z
  step(m, [kick])
  assert.equal(run(m, 30)[0].type, 'hit')
  assert.ok(b.z < z)
})

test('stepping off the kick line avoids a committed strike but not a broad Compasso', () => {
  function sidestep(attack) {
    const m = closeMatch()
    step(m, [attack])
    return run(m, 25, [{}, { depth: 1 }]).map(e => e.type)
  }
  assert.deepEqual(sidestep({...kick,dir:1}), [])
  assert.deepEqual(sidestep(down), ['hit'])
})

test('two fighters pressed against the curved edge stay inside and cannot overlap', () => {
  const m = closeMatch()
  const [a, b] = m.players
  for (let i = 0; i < 180; i++) {
    step(m, [{ dir: 1, depth: -1 }, { dir: -1, depth: -1 }])
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 1.12 - 1e-8)
    for (const p of m.players) assert.ok(Math.hypot(p.x, p.z) <= 3.4 + 1e-8)
  }
  assert.ok(a.z < -3 && b.z < -3)
})
