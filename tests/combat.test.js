import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, followups, opening, MOVES, holdTicks } from '../src/combat.js'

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

function waitForOpening(m, target = 1) {
  const defender = m.players[target]
  for (let i = 0; i < 70 && !opening(defender); i++) step(m)
  assert.ok(opening(defender), 'switching guard should expose a gap within a half step')
}

test('the static dummy lets a player rehearse every route with buffered commands', () => {
  const routes = [
    [[kick, up], 'frente armada'],
    [[kick, kick], 'frente presa'],
    [[{...kick, dir: -1}, kick], 'queixada presa'],
    [[up, kick, up], 'armada frente armada'],
    [[{depth: 1}, {...kick, dir: 1}, down], 'parafuso compasso'],
    [[kick, trick], 'frente rins'],
    [[up, trick], 'armada pulada'],
    [[{...dodge, depth: 1}, trick], 'lateral batido'],
    [[{...dodge, depth: -1}, trick], 'lateral batido'],
    [[{...dodge, dir: -1}, trick], 'tras costas'],
    [[{...dodge, dir: 1}, trick], 'baixa bananeira'],
    [[dodge, trick], 'cocorinha macaco'],
    [[trick, dodge], 'au rins'],
    [[dodge, trick, dodge, trick], 'cocorinha macaco rins ponte leao role'],
    [[{...dodge, dir: 1}, trick, dodge], 'baixa bananeira rins'],
    [[trick, dodge, trick], 'au rins ponte leao role'],
    [[{...trick, dir: -1}, trick], 'negativa role'],
    [[{...trick, dir: 1}, kick, trick], 'negativa rasteira role'],
    [[{...trick, depth: 1}, trick], 'rasteira role'],
  ]
  for (const [keys, expected] of routes) {
    const m = createMatch('training')
    const events = keys.flatMap(key => step(m, [key]))
    // Only the final support waits. Buffered handoffs keep their old timing.
    events.push(...run(m, 150))
    const starts = events.filter(e => e.type === 'whiff')
    assert.equal(starts.map(e => e.move).join(' '), expected)
    assert.deepEqual(run(m, holdTicks), [])
    assert.equal(m.players[0].action, 'idle')
  }
})

test('a dodge earns a counter only by avoiding a real threat during this action', () => {
  const m = closeMatch()
  step(m, [{}, trick])
  run(m, 12)
  step(m, [dodge])
  assert.deepEqual(followups(m.players[0]), {})
  step(m, [trick])
  assert.deepEqual(run(m, 12), [{ type: 'evade', player: 1, move: 'au' }])
  assert.equal(followups(m.players[0]).au, 'macaco')
  assert.deepEqual(run(m, 60), [], 'a pre-emptive trick cannot fire after the dodge succeeds')
  step(m, [dodge])
  step(m, [trick])
  assert.deepEqual(run(m, 60), [])
  const far = createMatch('pvp')
  run(far, 96)
  step(far, [{}, trick])
  run(far, 12)
  step(far, [dodge])
  step(far, [trick])
  assert.deepEqual(run(far, 60), [])
})

test('a graze can flow into another kick, but only a hit shortens the next wind-up', () => {
  const m = closeMatch()
  const [attacker, defender] = m.players
  assert.equal(opening(defender), false)
  step(m, [kick])
  assert.deepEqual(run(m, 20), [{ type: 'graze', player: 0, move: 'frente' }])
  assert.equal(defender.hp, 98)
  assert.equal(defender.action, 'idle')
  assert.equal(followups(attacker).frente, 'presa')
  step(m, [kick])
  assert.deepEqual(run(m, 13), [{ type: 'whiff', player: 0, move: 'presa' }])
  assert.equal(attacker.quick, false)

  const timed = closeMatch()
  waitForOpening(timed)
  step(timed, [kick])
  assert.deepEqual(run(timed, 20), [{ type: 'hit', player: 0, move: 'frente' }])
  assert.equal(timed.players[1].hp, 92)
  assert.equal(followups(timed.players[0]).frente, 'presa')
  step(timed, [kick])
  run(timed, 7)
  assert.equal(timed.players[0].action, 'presa')
  assert.equal(timed.players[0].quick, true)
})

test('a missed or evaded kick remains punishable before its next movement', () => {
  for (const evade of [false, true]) {
    const m = createMatch('pvp')
    run(m, 96)
    if (evade) run(m, 16, [{ dir: 1 }, { dir: -1 }])
    step(m, [kick])
    const events = run(m, 12, [kick])
    events.push(...step(m, [kick, evade ? {...dodge, dir: 1} : {}]))
    events.push(...run(m, 13, [kick]))
    assert.deepEqual(events.filter(e => e.player === 0).map(e => e.type), evade ? ['evade'] : [])
    assert.ok(opening(m.players[0]))
    assert.equal(followups(m.players[0]).frente, 'presa')
    assert.deepEqual(run(m, 9), [{ type: 'whiff', player: 0, move: 'presa' }])
    assert.equal(m.players[0].quick, false)
  }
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

test('Armada can continue past three hits but the other player can answer the fourth', () => {
  for (const i of [0,1]) {
    const m = closeMatch()
    waitForOpening(m, 1-i)
    step(m, {[i]: up})
    assert.deepEqual(followups(m.players[i]), {})
    const events = run(m, 28)
    for (const [input, delay] of [[kick, 28], [up, 26]]) {
      assert.ok(m.freeze > 0)
      const time = m.remaining
      step(m, {[i]: input})
      assert.equal(m.remaining, time)
      events.push(...run(m, delay - 1))
    }
    assert.deepEqual(events.filter(e => e.type === 'hit').map(e => e.move), ['armada','frente','armada'])
    assert.equal(m.players[i].combo, 3)
    assert.equal(followups(m.players[i]).frente, 'frente')
    assert.equal(m.players[1-i].hp, 68)
    step(m, {[i]: kick})
    assert.deepEqual(run(m, 29), [{type: 'whiff', player: i, move: 'frente'}])
    assert.equal(m.players[i].from, 'armada')
    assert.equal(m.players[1-i].action, 'idle')
    step(m, {[1-i]: {...dodge, dir: 1}})
    assert.deepEqual(run(m, 8), [{type: 'evade', player: i, move: 'frente'}])
    assert.equal(m.players[1-i].hp, 68)
  }
})

test('hitstop accepts one confirmed link and discards extra taps from either fighter', () => {
  const m = closeMatch()
  waitForOpening(m)
  step(m, [up])
  run(m, 28)
  assert.ok(m.freeze > 0)
  step(m, [kick, kick])
  step(m, [up, kick])
  const events = run(m, 100)
  assert.deepEqual(events.map(e => [e.type, e.player, e.move]), [['whiff', 0, 'frente'], ['hit', 0, 'frente']])
})

test('every technique has a reachable continuation from its own posture, independent of the route in', () => {
  const commands = {
    frente: kick, martelo: {...kick, dir: 1}, queixada: {...kick, dir: -1},
    armada: up, compasso: down, parafuso: {...kick, dir: 1},
    cocorinha: dodge, baixa: {...dodge, dir: 1}, tras: {...dodge, dir: -1},
    lateral: {...dodge, depth: 1}, negativa: {...trick, dir: -1}, rasteira: {...trick, depth: 1}, au: trick,
  }
  const m = createMatch('pvp')
  run(m, 96)
  step(m, [kick])
  const reached = new Map([['frente', m]])
  // Traverse real inputs, including missed openers. Every new pose must
  // lead somewhere without an intermediate idle or walk frame.
  for (const [action, state] of reached) {
    const f = state.players[0]
    for (let i = 0; i < 50 && !Object.keys(followups(f)).length; i++) step(state)
    const exits = Object.entries(followups(f))
    assert.ok(exits.some(([, move]) => move !== action), action)
    for (const [command, move] of exits) {
      const copy = structuredClone(state), actor = copy.players[0]
      if (command === 'parafuso') step(copy, [{depth: 1}])
      step(copy, [commands[command]])
      for (let i = 0; i < 40 && actor.started === f.started; i++) step(copy)
      assert.equal(actor.from, action, action+' → '+move)
      assert.equal(actor.action, move, action+' → '+move)
      if (!reached.has(move)) reached.set(move, copy)
    }
  }
  assert.deepEqual([...reached.keys()].sort(), Object.keys(MOVES).sort())
})

test('Queda de Rins can repeatedly change low support but cannot jump straight to a standing kick', () => {
  for (const i of [0,1]) {
    const m = createMatch('pvp')
    run(m, 96)
    step(m, {[i]: kick})
    run(m, 20)
    step(m, {[i]: trick})
    const f = m.players[i]
    for (let j = 0; j < 40; j++) {
      for (let n = 0; n < 35 && f.action !== 'rins'; n++) step(m)
      assert.equal(f.action, 'rins')
      run(m, 11)
      // A bare kick now extends from the elbow. A standing Martelo still
      // needs a different base and cannot be buffered from this position.
      assert.deepEqual(step(m, {[i]: {...kick, dir:f.face}}), [])
      assert.equal(f.pending.length, 0)
      step(m, {[i]: {...trick, dir: j%2 ? 1 : -1}})
      run(m, 14)
      assert.equal(f.action, 'negativa')
      assert.equal(f.from, 'rins')
      step(m, {[i]: dodge})
      assert.equal(f.from, 'negativa')
    }
    run(m, 10)
    step(m, {[i]: trick})
    assert.deepEqual(run(m, 75).map(e => e.move), ['ponte','leao','role'])
    assert.equal(f.from, 'leao')
    step(m, {[i]: dodge})
    assert.equal(f.from, 'role')
  }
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
  waitForOpening(m)
  step(m, [trick])
  assert.deepEqual(run(m, 26), [])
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

test('the CPU spends more time probing in Ginga than attacking a stationary opponent', () => {
  const m = createMatch('cpu')
  run(m, 96)
  let probing = 0
  for (let i = 0; i < 900; i++) {
    step(m)
    if (!m.players[1].duration) probing++
  }
  assert.ok(probing > 450)
  assert.ok(m.players[0].hp < 100)
})

test('waiting for an opening and confirming hits beats mashing the same kick against the CPU', () => {
  function fight(seed, timed, level) {
    const m = createMatch('cpu',undefined,level)
    m.seed = seed
    const [player, cpu] = m.players
    run(m, 96)
    for (let i = 0; i < 4000 && m.phase === 'fight'; i++) {
      const approach = Math.hypot(cpu.x - player.x, cpu.z - player.z) > 1.4
      const attack = i % 6 === 0 && (!timed || opening(cpu) || followups(player).frente)
      step(m, [approach ? { dir: 1 } : attack ? kick : {}])
    }
    assert.equal(m.phase, 'finish')
    return { won:m.winner===0, ticks:3600-m.remaining }
  }
  // Same approach, kick and six-tick input cadence. Only the decision to
  // hold off changes. Allow individual losses against different CPU choices.
  let timed = 0, mashed = 0
  const rounds = 64
  for (let seed = 257; seed < 257 + rounds; seed++) {
    if (fight(seed, false, 1).won) mashed++
    if (fight(seed, true, 1).won) timed++
  }
  assert.ok(timed > rounds/2 && mashed < rounds/2, `timed ${timed}, mashed ${mashed}`)

  // Slow practice deliberately leaves time to interrupt. Both styles may
  // now win, but reading openings should still finish rounds faster.
  let saved = 0
  for (let seed = 257; seed < 257 + rounds; seed++) {
    const patient = fight(seed,true,0)
    assert.ok(patient.won)
    saved += fight(seed,false,0).ticks - patient.ticks
  }
  assert.ok(saved > 0)
})

test('CPU can close out two rounds, ignores P2 controls and stops when the match is over', () => {
  const m = createMatch('cpu')
  run(m, 8500, [{}, dodge])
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
  waitForOpening(m)
  const z = b.z
  step(m, [kick])
  assert.equal(run(m, 30)[0].type, 'hit')
  assert.ok(b.z < z)
})

test('stepping off the kick line avoids a committed strike but not a broad Compasso', () => {
  function sidestep(attack) {
    const m = closeMatch()
    waitForOpening(m)
    step(m, [attack])
    assert.deepEqual(run(m, 14, [{}, { depth: 1 }]), [])
    return run(m, 25).map(e => e.type)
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
  assert.deepEqual(run(m, 18), [{ type: 'hit', player: 0, move: 'frente' }])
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
  run(m, 17)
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
