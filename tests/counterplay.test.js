import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, feintKicks, followups, MOVES, step } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'

// Spell out the intended responses independently of the game's link table.
const routes = {
  cocorinha: ['G', { F:'frente', 'W+F':'martelo', 'S+F':'queixada', 'D+F':'compasso', 'D+H':'rasteira', H:'macaco', 'S+H':'negativa' }],
  lateral: ['A+G', { F:'frente', 'W+F':'martelo', 'S+F':'queixada', 'A+F':'armada', 'D+F':'compasso', H:'batido', G:'cocorinha' }],
  tras: ['S+G', { F:'frente', 'W+F':'martelo', 'S+F':'queixada', 'A+F':'armada', 'D+F':'compasso', H:'costas', G:'cocorinha' }],
  baixa: ['W+G', { F:'presa', 'W+F':'martelo', 'A+F':'armada', 'D+F':'compasso', 'D+H':'rasteira', H:'bananeira', G:'cocorinha' }],
  negativa: ['W+H', { F:'rasteira', 'W+F':'pisao', 'S+F':'queixadaChao', 'D+F':'compasso', H:'role', G:'rins' }],
  role: ['W+H H', { F:'rasteira', 'W+F':'passando', 'S+F':'rasteiraCostas', 'A+F':'armada', 'D+F':'compasso', H:'au', G:'cocorinha' }],
  rins: ['W+H G', { F:'chuteChao', 'D+F':'cortaCapim', 'A+F':'escorpiao', H:'ponte', G:'cocorinha', 'S+H':'negativa', 'W+H':'negativa' }],
}

function run(m, ticks, inputs) {
  for (let i=0; i<ticks; i++) step(m, inputs)
}

function until(m, ready) {
  for (let i=0; i<180 && !ready(); i++) step(m)
  assert.ok(ready(), m.players.map(f => f.action+' '+f.elapsed).join(' / '))
}

function duel(index = 0) {
  const m = createMatch('pvp', [index,index])
  run(m, 96)
  return m
}

// Use the real press queue. W means forward, mapped to ↑ on player two.
function press(m, player, chord, hold = false) {
  const held = new Set(), queues = [[],[]], list = keys[player]
  for (const key of chord.split('+')) {
    const index = (player ? 'DAWSFGH' : 'ADWSFGH').indexOf(key)
    pressKey(list[index], held, queues)
  }
  if (!hold) for (const key of list.slice(4)) held.delete(key)
  do {
    step(m, { [player]: readInput(list, held, queues[player], m.players[player]) })
  } while (queues[player].length)
}

function enter(m, player, route) {
  const f = m.players[player]
  for (const input of route.split(' ')) {
    if (f.duration) until(m, () => followups(f).au)
    press(m, player, input)
  }
}

for (const [action, [route, responses]] of Object.entries(routes)) {
  test(action+' lets either side choose a paid attack or free transfer through the last hold tick', () => {
    for (const i of [0,1]) {
      const base = duel()
      enter(base, i, route)
      press(base, i, 'F')
      until(base, () => base.players[i].hold)
      assert.equal(base.players[i].action, action, 'a premature tap cannot bank a counter')
      for (const delay of [0,119]) {
        run(base, delay)
        assert.equal(base.players[i].hold, 120-delay)
        for (const [key, move] of Object.entries(responses)) {
          const m = structuredClone(base), f = m.players[i]
          const label = 'P'+(i+1)+' '+action+' '+key+' at tick '+delay
          const attack = !['negativa','cocorinha','role','rins','ponte'].includes(move)
          f.stamina = attack ? 10 : 0
          press(m, i, key)
          assert.deepEqual([f.from,f.action,f.stamina], [action,move,0], label)
          if (move === 'negativa') assert.equal(f.side, key[0] === 'W' ? f.face : -f.face, label)
          assert.equal(f.quick, false, label+' without an incoming leg')
          if (!attack) continue
          const tired = structuredClone(base), defender = tired.players[i]
          defender.stamina = 9
          press(tired, i, key)
          assert.deepEqual([defender.action,defender.stamina,defender.pending.length], [action,9,0], label)
        }
      }
    }
  })
}

test('a rejected follow-up cannot fire as a free opener when the stance ends', () => {
  for (const i of [0,1]) {
    const m = duel(), f = m.players[i]
    enter(m, i, 'W+H G')
    until(m, () => f.hold === 1)
    f.stamina = 0
    press(m, i, 'F')
    until(m, () => f.action !== 'rins')
    assert.equal(f.action, 'idle')
    assert.equal(f.pending.length, 0)
    step(m)
    assert.equal(f.action, 'idle')
    press(m, i, 'F')
    assert.deepEqual([f.action,f.from,f.stamina], ['frente','',0])
  }
})

test('all seven real evades earn a fast counter that expires during the two-second hold', () => {
  for (const i of [0,1]) for (const [action,[route, responses]] of Object.entries(routes)) {
    const base = duel(), f = base.players[i]
    run(base, 16, [{dir:1}, {dir:-1}])
    const attack = {
      cocorinha:'H', lateral:'W+F', tras:i?'F':'D+F', baixa:i?'D+F':'F',
      negativa:'D+H', role:'D+H', rins:'H',
    }[action]
    press(base, 1-i, attack)
    if (!route.includes(' ')) run(base, 12)
    // A positive low sweep calls for forward on 1P and back on 2P.
    enter(base, i, i ? route.replace('W+H','S+H') : route)
    until(base, () => f.evaded)
    assert.equal(f.action, action)
    for (const quick of [true,false]) {
      const m = structuredClone(base), actor = m.players[i]
      if (!quick) until(m, () => actor.hold === 1)
      press(m, i, 'F')
      until(m, () => actor.action === responses.F)
      assert.equal(actor.stamina, actor.maxStamina-10)
      const start = MOVES[actor.action].start
      run(m, feintKicks.includes(actor.action) ? Math.max(start,18) : start)
      assert.equal(actor.quick, quick, action)
      if (quick) assert.equal(actor.frame, start, action)
      else assert.ok(actor.frame < start, action+' must wind up again after waiting')
    }
  }
})

test('only the eighteen final ticks of a complete route override an ordinary counter', () => {
  for (const i of [0,1]) for (const [index,walk,route,key,first,move] of [
    [12, 'D', 'W+H H', 'F', 14, 'rasteira'],
    [2, 'W', 'W+F W+G', 'W+F', 10, 'martelo'],
  ]) {
    for (const complete of [false,true]) {
      const base = duel(index)
      if (complete) press(base, i, walk)
      enter(base, i, route)
      const support = index === 12 ? 'role' : 'baixa'
      until(base, () => base.players[i].action === support)
      for (let offset=-1; offset<=18; offset++) {
        const m = structuredClone(base), f = m.players[i]
        run(m, first+offset)
        const superMove = complete && offset >= 0 && offset < 18
        f.stamina = superMove ? 0 : 10
        // A held key must be judged on the actual press, before chord grace.
        press(m, i, key, true)
        assert.deepEqual([f.from,f.action,f.stamina], [support,superMove?'super':move,0],
          f.profile.name+' / '+complete+' / '+offset)
      }
    }
  }
})
