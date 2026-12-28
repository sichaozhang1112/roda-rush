import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, MOVES, step } from '../src/combat.js'
import { cpu } from '../src/cpu.js'

function duel(level, seed) {
  const m = createMatch('cpu', [0,0], level)
  m.seed = seed
  for (let i = 0; i < 96; i++) step(m)
  // Start in reach, so the first decision isn't just walking up to the player.
  m.players[0].x = -.65
  m.players[1].x = .65
  return m
}

test('the three initiative delays vary within the selected pace without changing fighter stats', () => {
  for (const [level, [min,max]] of [[60,120],[30,60],[12,30]].entries()) {
    const intervals = new Set()
    for (let seed = 257; seed < 273; seed++) {
      const m = duel(level, seed), [player, bot] = m.players
      assert.deepEqual([bot.profile, bot.hp, bot.stamina], [player.profile, player.hp, player.stamina])
      while (bot.action === 'idle' && m.ticks <= max) step(m)
      assert.ok(m.ticks >= min && m.ticks <= max, level+' decided at '+m.ticks)
      intervals.add(m.ticks)
    }
    assert.ok(intervals.size > 4)
  }
})

test('a repeated seed produces the same inputs without inspecting queued commands or changing a fighter', () => {
  const a = duel(2,258)
  step(a, [{ button:'kick', depth:1 }])
  const b = structuredClone(a)
  const before = structuredClone(a.players)
  for (const key of ['pending','roll','down']) {
    Object.defineProperty(b.players[0], key, { get() { assert.fail('read unpublished '+key) } })
  }
  for (let i = 0; i < 24; i++) assert.deepEqual(cpu(a), cpu(b))
  assert.deepEqual(a.players, before)
})

test('a fresh round keeps the selected level and clears reactions to the previous exchange', () => {
  for (const level of [0,1,2]) {
    const m = duel(level,257)
    step(m, [{ button:'kick' }])
    m.remaining = 1
    step(m)
    assert.equal(m.phase,'finish')
    assert.ok(m.cpu)
    for (let i=0; i<144; i++) step(m)
    assert.deepEqual([m.round,m.difficulty,m.cpu], [2,level,null])
  }
})

test('a held guard leaves time to read in practice, but exposes the same target sooner in a duel', () => {
  for (const level of [0,1,2]) {
    const m = duel(level,257), [target,bot] = m.players
    if (!level) for (let i = 0; i < 65; i++) step(m)
    step(m, [{ button:'dodge' }])
    for (let i = 0; i < 120 && !bot.duration; i++) step(m)
    assert.ok(MOVES[bot.action]?.damage)
    assert.ok(target.hold > 0)
    assert.equal(target.hold <= 60, level === 0)
  }
})

test('a high left sweep draws a readable low dodge and a delayed reply through the normal links', () => {
  for (const level of [0,1,2]) {
    const delays = []
    for (let seed = 257; seed < 273; seed++) {
      const m = duel(level, seed), bot = m.players[1]
      step(m, [{ button:'kick', depth:1 }])
      let avoided
      for (let t = 1; t <= 65; t++) {
        for (const e of step(m)) {
          if (e.type === 'evade') {
            assert.equal(bot.action, 'baixa')
            assert.equal(bot.side, -1)
            avoided = t
          }
          if (avoided && e.player === 1 && e.type === 'whiff' && bot.from === 'baixa') {
            assert.ok(MOVES[e.move].damage)
            assert.equal(bot.stamina, bot.maxStamina-10)
            delays.push(t-avoided)
          }
        }
      }
    }
    assert.ok(delays.length && delays.length < 16, 'a visible attack can still catch the CPU')
    assert.ok(Math.min(...delays) > 3, 'hitstop alone is not a considered response')
    if (level === 2) assert.ok(Math.max(...delays)-Math.min(...delays) >= 6)
  }
})

test('the same low sweep can draw a direct counter or a change of support before the reply', () => {
  const replies = new Set()
  for (let seed = 257; seed < 321; seed++) {
    const m = duel(2,seed), bot = m.players[1]
    step(m, [{ button:'trick', depth:1 }])
    let avoided = false
    for (let t = 0; t < 120; t++) {
      const events = step(m)
      if (events.some(e => e.type === 'evade')) {
        assert.deepEqual([bot.action,bot.side], ['negativa',1])
        avoided = true
      }
      if (avoided && events.some(e => e.player === 1 && e.type === 'hit')) {
        replies.add(bot.from+'.'+bot.action)
        assert.equal(bot.stamina, bot.maxStamina-10)
        break
      }
    }
  }
  for (const route of [
    'negativa.rasteira','negativa.pisao','negativa.queixadaChao',
    'role.passando','role.rasteiraCostas',
    'rins.chuteChao','rins.cortaCapim','rins.escorpiao',
  ]) assert.ok(replies.has(route),route)
})

test('the CPU reads height and direction from the actual ground kick, not its standing command', () => {
  for (const [button, direction, strike, guard, side] of [
    ['trick',{ dir:-1 },'rasteiraCostas','negativa',-1],
    ['dodge',{ depth:1 },'cortaCapim','negativa',1],
    ['dodge',{ depth:-1 },'escorpiao','baixa',-1],
  ]) {
    const m = duel(0,260), [player,bot] = m.players
    for (let i = 0; i < 5; i++) step(m, [{ dir:1 }])
    step(m, [{ button:'trick', dir:1 }])
    for (let i = 0; i < 12; i++) step(m)
    step(m, [{ button }])
    for (let i = 0; i < 16; i++) step(m)
    step(m, [{ button:'kick', ...direction }])
    for (let i = 0; i < 45 && !player.contact; i++) step(m)
    assert.deepEqual([player.action, player.contact, bot.action, bot.side], [strike,'evade',guard,side])
  }
})

test('a feint buys one change of line, not repeated cancels before contact', () => {
  const m = duel(2,261), [player,bot] = m.players
  for (let t = 0; t < 60 && !bot.feint; t++) step(m)
  assert.ok(bot.feint)
  const first = bot.action
  for (let t = 0; t < 14 && bot.feint; t++) step(m)
  const reply = bot.action
  assert.ok(MOVES[reply]?.damage)
  assert.notEqual(MOVES[first].sweep,MOVES[reply].sweep)
  assert.equal(bot.stamina,bot.maxStamina)
  assert.equal(player.hp,100)
  for (let t = 0; t < 40 && !bot.contact; t++) {
    step(m)
    assert.equal(bot.action,reply)
    assert.equal(bot.feint,false)
  }
  assert.ok(bot.contact)
})

test('slow practice uses different kicks with breathing room, while faster exchanges change sweep and feint', () => {
  const times = []
  for (const level of [0,1,2]) {
    const kicks = new Set()
    let chain = 0, longest = 0, reversals = 0, feints = 0, ginga = 0, ticks = 0
    for (let seed = 257; seed < 265; seed++) {
      const m = duel(level, seed), bot = m.players[1]
      while (m.phase === 'fight') {
        if (!m.freeze) {
          ticks++
          if (!bot.duration) ginga++
        }
        const feint = bot.feint
        for (const e of step(m)) {
          if (e.type !== 'whiff' || !e.player || !MOVES[e.move]?.damage) continue
          kicks.add(e.move)
          const from = MOVES[bot.from]
          chain = from?.damage ? chain+1 : 1
          longest = Math.max(longest, chain)
          if (from?.sweep * MOVES[e.move].sweep < 0) reversals++
        }
        if (bot.feint && !feint) feints++
      }
      assert.equal(m.winner, 1)
    }
    assert.ok(kicks.size >= 4)
    assert.equal(longest, level ? 3 : 2)
    assert.equal(feints > 0, level === 2)
    if (level) assert.ok(reversals > 0)
    times.push(ginga/ticks)
  }
  assert.ok(times[0] > .5 && times[0] > times[1] && times[1] > times[2])
})
