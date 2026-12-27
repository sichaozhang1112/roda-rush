import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, followups, MOVES } from '../src/combat.js'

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

test('training starts at kicking distance, uses real hitstop and remembers the last combo after recovery', () => {
  const m = createMatch('training')
  const [p, dummy] = m.players
  assert.equal(m.phase, 'fight')
  assert.deepEqual(m.training, { lastDamage: 0, comboDamage: 0, best: 0 })
  step(m, [kick])
  assert.deepEqual(run(m, MOVES.frente.start), [{ type: 'hit', player: 0, move: 'frente' }])
  assert.equal(dummy.action, 'hurt')
  assert.equal(dummy.duration, MOVES.frente.stun)
  assert.equal(m.freeze, MOVES.frente.stop)
  step(m, [kick])
  assert.equal(dummy.frame, 0)
  run(m, 18)
  assert.equal(p.combo, 2)
  assert.deepEqual(m.training, { lastDamage: 13, comboDamage: 21, best: 2 })
  run(m, m.freeze + MOVES.presa.stun - 1)
  assert.equal(p.combo, 2)
  step(m)
  assert.equal(dummy.action, 'idle')
  assert.equal(p.combo, 0)
  run(m, p.duration - p.frame)
  step(m, [down])
  run(m, MOVES.compasso.start - 1)
  assert.equal(m.training.comboDamage, 21)
  step(m)
  assert.deepEqual(m.training, { lastDamage: 15, comboDamage: 15, best: 2 })
})

test('the dummy stays planted, faces a circling player and ignores player two even during hitstop', () => {
  const m = createMatch('training')
  const [p, dummy] = m.players
  assert.equal(dummy.dummy, true)
  const start = [dummy.x, dummy.z]
  const hostile = { ...kick, dir: -1, depth: 1 }
  assert.deepEqual(run(m, 50, [{ dir: 1 }, hostile]), [])
  assert.equal(dummy.frame, 0)
  assert.equal(dummy.pending.length, 0)
  for (let i = 0; i < 100; i++) {
    step(m, [{ depth: 1 }, hostile])
    assert.deepEqual([dummy.x, dummy.z], start)
    const dx = p.x - dummy.x, dz = p.z - dummy.z
    assert.ok(Math.abs(Math.hypot(dx, dz) - 1.12) < 1e-8)
    assert.ok(dx * Math.cos(dummy.yaw) + dz * Math.sin(dummy.yaw) > 1.11)
  }
  assert.ok(p.x > dummy.x)
  run(m, 36, [{ dir: -1 }, hostile])
  step(m, [kick])
  assert.deepEqual(run(m, 40, [{}, hostile]), [])
  assert.equal(m.training.lastDamage, 0)
  run(m, 48, [{ dir: 1 }])
  const events = run(m, 4800, [kick, hostile])
  assert.ok(events.filter(e => e.type === 'hit').length > 50)
  assert.ok(events.every(e => e.player === 0))
  assert.deepEqual([dummy.x, dummy.z], start)
  assert.deepEqual(m.players.map(f => [f.hp, f.wins]), [[100, 0], [100, 0]])
  assert.deepEqual([m.phase, m.round, m.winner, m.remaining], ['fight', 1, null, 3600])
})

test('training opens every dodge counter at frame eight without fabricating a hit or evade', () => {
  for (const [input, counter] of [
    [dodge, 'macaco'], [{ ...dodge, dir: 1 }, 'bananeira'],
    [{ ...dodge, dir: -1 }, 'costas'], [{ ...dodge, depth: 1 }, 'batido'],
  ]) {
    const m = createMatch('training')
    const player = m.players[0]
    step(m, [input])
    assert.deepEqual(run(m, 7), [])
    assert.deepEqual(followups(player), {})
    assert.deepEqual(step(m), [])
    assert.equal(followups(player).au, counter)
    assert.equal(player.evaded, false)
    assert.equal(m.training.lastDamage, 0)
    assert.deepEqual(step(m, [trick]), [{ type: 'whiff', player: 0, move: counter }])
    assert.equal(run(m, MOVES[counter].start)[0].type, 'hit')
  }
})
