import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, followups, opening, step } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'
import { superWindow } from '../src/supers.js'

// Third edition, p. 9. Exercise the published keys independently of the engine's route table.
const routes = [
  ['Mascote', '日蚀', 46, 'W F W+F G S+F', '↑ J ↑+J K ↓+J', 'walk frente armada feint'],
  ['Suave', '虎尾回马', 48, 'S W+G A+G A+F', '↓ ↑+K →+K →+J', 'walk lateral tras'],
  ['Vizinho', '追月', 47, 'D D+F D+G D+F', '← ←+J ←+K ←+J', 'walk martelo baixa'],
  ['Espiã', '盲侧', 51, 'W D+F G W+G', '↑ ←+J K ↑+K', 'walk martelo feint'],
  ['Corujinha', '飞身十字固', 55, 'D D+F G W+H', '← ←+J K ↑+L', 'walk martelo feint'],
  ['Sessenta', '第六十拍', 52, 'A A+F G W+F', '→ →+J K ↑+J', 'walk queixada feint'],
  ['Tchua', '回声', 50, 'A+G W+G A+F', '→+K ↑+K →+J', 'tras lateral'],
  ['Cochilo', '再睡五分钟', 54, 'G A+H G H A+F', 'K →+L K L →+J', 'cocorinha negativa rins ponte'],
  ['Montanha', '山崩', 58, 'D S+F G D+H', '← ↓+J K ←+L', 'walk compasso feint'],
  ['Boiadeiro', '一线破阵', 51, 'D G D+G D+F', '← K ←+K ←+J', 'walk cocorinha baixa'],
  ['Reverso', '逆潮', 50, 'S W+F G S+H', '↓ ↑+J K ↓+L', 'walk armada feint'],
  ['Luneta', '一寸穿云', 56, 'A A+G G F', '→ →+K K J', 'walk tras cocorinha'],
  ['Lagartixa', '贴地风车', 48, 'S D+H H F', '↓ ←+L L J', 'walk negativa role'],
  ['Foguetinho', '三级点火', 49, 'S D+F D+G W+F', '↓ ←+J ←+K ↑+J', 'walk parafuso baixa'],
  ['Tapa de gata', '猫爪回勾', 46, 'F A+G A+F', 'J →+K →+J', 'frente tras'],
  ['Passarinho', '三点水', 44, 'H H H D+F', 'L L L ←+J', 'au role au'],
  ['Facão', '背鳍破浪', 50, 'W W+G S+F A+F', '↑ ↑+K ↓+J →+J', 'walk lateral compasso'],
  ['Ninho', '破壳', 52, 'G D+H G D+F', 'K ←+L K ←+J', 'cocorinha negativa rins'],
  ['Minha Velha', '请坐', 55, 'A D+G G A+F', '→ ←+K K →+J', 'walk baixa cocorinha'],
  ['Missionária', '长弓', 48, 'W A+G D+F', '↑ →+K ←+J', 'walk tras'],
  ['Águia', '鹰落', 54, 'S D+F H S+F', '↓ ←+J L ↓+J', 'walk parafuso au'],
  ['Lampião', '空帽计', 52, 'A+F G D+H', '→+J K ←+L', 'queixada feint'],
  ['Alma', '月下换影', 46, 'A+H H H W+F', '→+L L L ↑+J', 'negativa role au'],
  ['Muralha', '城门落闩', 56, 'G A+G G D+F', 'K →+K K ←+J', 'cocorinha tras cocorinha'],
  ['Manteiga', '黄油溜冰场', 45, 'S+H G H A+G', '↓+L K L →+K', 'rasteira rins ponte'],
  ['Boneca', '八音盒', 48, 'D+G H W+F', '←+K L ↑+J', 'baixa bananeira'],
  ['carnaval', '压轴大巡游', 49, 'H G G H W+F', 'L K K L ↑+J', 'au rins cocorinha macaco'],
  ['Piripiri', '辣椒三响', 44, 'D F F D+F', '← J J ←+J', 'walk frente presa'],
]

function run(m, ticks, inputs) {
  for (let i = 0; i < ticks; i++) step(m, inputs)
}

function until(m, ready, limit = 90) {
  for (let i = 0; i < limit && !ready(); i++) step(m)
  assert.ok(ready(), m.players.map(f => f.profile.name + ' ' + f.action + ' ' + f.frame).join(' / '))
}

function match(index, player = 0, approach = 16) {
  const m = createMatch('pvp', player ? [0, index] : [index, 0])
  run(m, 96)
  run(m, approach, [{ dir: 1 }, { dir: -1 }])
  run(m, 20) // Release any approach step before beginning the route.
  return m
}

function tap(m, player, chord) {
  const held = new Set(), queues = [[], []]
  for (const key of chord.split('+')) {
    const index = (player ? '←→↑↓JKL' : 'ADWSFGH').indexOf(key)
    pressKey(keys[player][index], held, queues)
  }
  // Release action keys within the tick, retaining the direction for the sampled press.
  for (const code of keys[player].slice(4)) held.delete(code)
  do {
    step(m, { [player]: readInput(keys[player], held, queues[player], m.players[player]) })
  } while (queues[player].length)
}

function stepOut(m, player, key) {
  const f = m.players[player]
  assert.ok(f.hold)
  tap(m, player, key)
  step(m)
  tap(m, player, key)
  assert.equal(f.action, 'walk')
}

function prefix(m, player = 0) {
  const f = m.players[player]
  const route = routes.find(row => row[0] === f.profile.name)
  const commands = route[3+player].split(' ')
  for (const [i, move] of route[5].split(' ').entries()) {
    if (move === 'feint') run(m, 4)
    else if (f.duration) until(m, () => Object.keys(followups(f)).length > 0)
    tap(m, player, commands[i])
    until(m, () => move === 'feint' ? f.feint : f.action === move)
  }
  return commands.at(-1)
}

function start(m, player = 0) {
  const last = prefix(m, player)
  const f = m.players[player]
  until(m, () => superWindow(f) && !m.freeze)
  tap(m, player, last)
  until(m, () => f.action === 'super', 5)
  return f.superMove
}

// Supply the invitation's matching attack from the other keyboard.
const counters = { Tchua: ['W+F', '↑+J'], Cochilo: ['H', 'L'], 'Minha Velha': ['D+F', '←+J'] }

for (const [index, [fighter, name, damage]] of routes.entries()) {
  test(fighter + ' can land ' + name + ' on both sides and retry after a hit or miss', () => {
    for (const player of [0, 1]) {
      const m = match(index, player, fighter === 'Luneta' ? 10 : 16)
      const f = m.players[player], target = m.players[1-player]
      const move = start(m, player)
      assert.deepEqual([move.fighter, move.name, move.damage], [fighter, name, damage])
      assert.ok(move.start >= 24 && move.start <= 30)
      // Only a normal follow-up strike costs stamina. Mascote retracts the second kick.
      const spent = [15, 16, 20, 22, 25, 26, 27].includes(index) ? 10 : 0
      assert.equal(f.stamina, f.maxStamina - spent)
      const hp = target.hp
      assert.equal(f.superBudget, damage - (100 - hp))
      if (counters[fighter]) {
        run(m, 7)
        tap(m, 1-player, counters[fighter][1-player])
      }
      until(m, () => f.frame === move.start - 1)
      assert.equal(target.hp, hp, 'the full wind-up must be readable before contact')
      assert.notEqual(target.action, 'caught')
      until(m, () => f.action !== 'super', 180)
      assert.equal(target.hp, 100 - damage, 'the listed total includes all preceding hits and grazes')
      assert.equal(start(m, player).name, name)

      const far = match(index, player, 0)
      run(far, 18, [{ dir: -1 }, { dir: 1 }])
      start(far, player)
      until(far, () => far.players[player].action !== 'super', 180)
      assert.equal(far.players[1-player].hp, 100)
      assert.equal(start(far, player).name, name)
    }
  })
}

test('each final command has eight live ticks, excluding hitstop, and cannot be stored after the window', () => {
  for (const [index, [fighter]] of routes.entries()) {
    const m = match(index), f = m.players[0]
    const last = prefix(m)
    until(m, () => superWindow(f))
    let ticks = 0
    for (let i = 0; i < 30 && superWindow(f); i++) {
      if (!m.freeze) ticks++
      step(m)
    }
    assert.equal(ticks, 8, fighter)
    tap(m, 0, last)
    for (let i = 0; i < 20; i++) {
      step(m)
      assert.notEqual(f.action, 'super', fighter)
    }
  }
})

test('the final pose alone, a wrong direction, or a flurry of unperformed inputs cannot launch a super', () => {
  for (const sequence of [
    ['D+F', 'G', 'W+H'],
    ['D', 'D+F', 'G', 'S+H'],
  ]) {
    const m = match(4)
    for (const chord of sequence) tap(m, 0, chord)
    assert.notEqual(m.players[0].action, 'super')
  }
  const m = match(27)
  for (const chord of ['D', 'F', 'F', 'D+F']) tap(m, 0, chord)
  run(m, 40)
  assert.notEqual(m.players[0].action, 'super')
})

test('waiting for overlapping fingers does not invent a prior forward step', () => {
  const m = match(4)
  const held = new Set(), queue = [[],[]]
  pressKey('KeyD',held,queue)
  pressKey('KeyF',held,queue)
  for (let i=0;i<6;i++) step(m,[readInput(keys[0],held,queue[0],m.players[0])])
  assert.equal(m.players[0].action,'martelo')
  tap(m,0,'G')
  assert.equal(m.players[0].feint,true)
  tap(m,0,'W+H')
  assert.equal(m.players[0].action,'au','without a prior step the trick is an ordinary feint exit')
})

test('the last legal beat wins over the automatic transition from the bridge', () => {
  for (const i of [0,1]) {
    const m=match(24,i), actor=m.players[i]
    const last=prefix(m,i)
    until(m,()=>actor.frame===21)
    assert.ok(superWindow(actor))
    const skip=structuredClone(m)
    step(skip)
    assert.equal(skip.players[i].action,'leao')
    tap(m,i,last)
    assert.equal(actor.action,'super')
    assert.equal(actor.superMove.fighter,'Manteiga')
  }
})

test('returning to Ginga or getting hit breaks the prefix even when the next pose matches', () => {
  for (const interrupt of [false, true]) {
    const m = match(4)
    const f = m.players[0]
    tap(m, 0, 'D')
    tap(m, 0, 'D+F')
    if (interrupt) {
      tap(m, 1, 'J')
      until(m, () => f.action === 'hurt')
    }
    until(m, () => !f.duration)
    assert.equal(f.routeStep, 0)
    tap(m, 0, 'D+F')
    run(m, 4)
    tap(m, 0, 'G')
    assert.equal(superWindow(f), false)
    tap(m, 0, 'W+H')
    assert.notEqual(f.action, 'super')
  }
})

test('Sessenta must wait through the first part of the feint, and can still act on the final tick', () => {
  for (const tick of [5, 6, 13]) {
    const m = match(5), f = m.players[0]
    const last = prefix(m)
    until(m, () => f.retract === tick)
    tap(m, 0, last)
    assert.equal(f.action === 'super', tick >= 6)
  }
})

test('the ordinary signature chord remains available during a competing super window', () => {
  const m = match(21), f = m.players[0]
  prefix(m)
  assert.ok(superWindow(f))
  tap(m, 0, 'F+H')
  assert.equal(f.action, 'negativa')
  assert.equal(f.signature.name, 'Lampião')
  assert.equal(f.stamina, f.maxStamina - 20)
})

test('a grab catches only an upright opponent, delays damage and releases the victim', () => {
  for (const index of [3, 4, 21, 23]) {
    const m = match(index)
    const [f, target] = m.players
    const move = start(m)
    run(m, move.start, [{}, { dir: -1 }])
    assert.equal(target.action, 'caught', move.fighter)
    assert.equal(target.hp, 100)
    run(m, 46, [{}, { button: 'kick' }])
    assert.equal(target.action, 'caught')
    assert.equal(f.hp, 100)
    assert.equal(target.hp, 100)
    assert.deepEqual(step(m), [{ type: 'hit', player: 0, move: 'super' }])
    if (move.fighter === 'Corujinha') {
      run(m, 9)
      assert.equal(f.frame, move.start + 56, 'extra hitstop would extend the nine-tick hold')
    }
    until(m, () => f.action !== 'super', 180)
    assert.equal(target.hp, 100 - routes[index][2], move.fighter)
    assert.notEqual(target.action, 'caught')
    if (move.fighter === 'Espiã') assert.ok(f.x > target.x, 'the throw should exchange positions')
  }
})

test('Vizinho grabs on tick 26 and deals the balance of 47 once, finishing a KO only on release', () => {
  for (const player of [0, 1]) for (const first of [0, 3, 11]) {
    // From farther away Martelo misses, but the low step brings the throw into range.
    const m = match(2, player, first ? 16 : 7)
    const f = m.players[player], target = m.players[1-player]
    const lethal = first === 11
    if (lethal) target.hp = 47
    const hp = target.hp
    if (first) until(m, () => opening(target) === lethal)
    const move = start(m, player)
    assert.equal(move.kind, 'throw')
    assert.deepEqual([target.hp, f.superBudget], [hp - first, 47 - first])
    run(m, 25)
    assert.equal(target.action, 'idle', 'Martelo must release the defender before the grab')
    assert.deepEqual(step(m), [{ type: 'grab', player, move: 'super' }])
    for (let tick = 1; tick <= 70; tick++) {
      const events = step(m, { [1-player]: { button: 'kick' } })
      assert.deepEqual(events, tick === 47 ? [{ type: 'hit', player, move: 'super' }] : [])
      assert.equal(target.hp, hp - (tick < 47 ? first : 47))
      assert.equal(m.freeze, 0)
      if (tick < 70) assert.deepEqual([m.phase, f.action, target.action], ['fight', 'super', 'caught'])
    }
    assert.equal(m.grab, null)
    assert.deepEqual([m.phase, m.winner, f.action, target.action],
      lethal ? ['finish', player, 'win', 'ko'] : ['fight', null, 'idle', 'idle'])
  }
})

test('a retreat, sidestep or crouch beats Vizinho’s grab and the solo roll leaves time to punish', () => {
  for (const player of [0, 1]) for (const escape of ['retreat', 'sidestep', 'crouch']) {
    const m = match(2, player)
    const f = m.players[player], target = m.players[1-player]
    const move = start(m, player)
    const hp = target.hp
    run(m, 10)
    if (escape === 'crouch') tap(m, 1-player, player ? 'G' : 'K')
    else {
      const key = escape === 'retreat' ? (player ? 'A' : '→') : (player ? 'W' : '↑')
      for (let i = 0; i < 16; i++) tap(m, 1-player, key)
    }
    until(m, () => f.frame === 27)
    assert.equal(m.grab, null)
    assert.equal(target.hp, hp)
    const distance = Math.hypot(f.x - target.x, f.z - target.z)
    assert.equal(distance > move.reach, escape === 'retreat', escape)
    if (escape === 'crouch') {
      stepOut(m, 1-player, player ? 'D' : '←')
      assert.equal(f.action, 'super')
      tap(m, 1-player, player ? 'F' : 'J')
      run(m, 19)
      assert.equal(f.action, 'super', 'the counter must reach before the missed throw recovers')
      assert.deepEqual(step(m), [{ type: 'hit', player: 1-player, move: 'frente' }])
      assert.deepEqual([f.action, f.hp], ['hurt', 92])
    }
  }
})

test('Vizinho still has the ordinary Frente to Martelo signature on the two-button chord', () => {
  for (const player of [0, 1]) {
    const m = match(2, player)
    const f = m.players[player]
    until(m, () => opening(m.players[1-player]))
    tap(m, player, player ? 'J' : 'F')
    until(m, () => f.contact === 'hit')
    tap(m, player, player ? 'J+L' : 'F+H')
    until(m, () => f.signature)
    assert.deepEqual([f.signature.name, f.action, f.superMove], ['Vizinho', 'martelo', null])
    until(m, () => f.contact === 'hit')
  }
})

test('Corujinha can be ducked and punished, and can retry immediately after a hit or a miss', () => {
  const m = match(4)
  const [f, target] = m.players
  start(m)
  run(m, 10)
  tap(m, 1, 'K')
  until(m, () => f.frame === 27)
  stepOut(m, 1, '←')
  assert.equal(target.hp, 100)
  assert.equal(f.action, 'super')
  tap(m, 1, 'J')
  until(m, () => f.action === 'hurt')
  until(m, () => !target.duration && !f.duration)
  start(m)
  until(m, () => f.action !== 'super', 180)
  assert.equal(target.hp, 45)
  const next = start(m)
  assert.equal(next.name, '飞身十字固')
  assert.equal(f.stamina, f.maxStamina)
})

test('counter poses require a committed kick at the right height during the invitation', () => {
  for (const [index, answer, wrong] of [[6, '↑+J', 'L'], [7, 'L', '↑+J'], [18, '←+J', '↓+L']]) {
    for (const response of [answer, wrong, null]) {
      const m = match(index)
      const [f, target] = m.players
      const move = start(m)
      run(m, 7)
      if (response) tap(m, 1, response)
      until(m, () => f.action !== 'super', 180)
      assert.equal(target.hp, response === answer ? 100 - routes[index][2] : 100, move.fighter)
      if (response === answer) assert.equal(f.hp, 100)
    }
  }
})

test('Lagartixa hits once per full circle and leaves enough time to answer the second', () => {
  for (const player of [0,1]) for (const defense of ['none','mid','wrong side','low','retreat']) {
    const m = match(12,player)
    const f = m.players[player], target = m.players[1-player]
    const move = start(m,player)
    const hits = []
    for (let i=0; i<160 && f.action === 'super'; i++) {
      const next = f.frame+1
      const response = {
        mid: { button:'dodge', depth:1 },
        'wrong side': { button:'dodge', depth:-1 },
        low: { button:'trick', dir:1 },
      }[defense]
      const input = defense==='retreat' && next>=60 ? {dir:f.face} : next===78 ? response : {}
      for (const e of step(m,{[1-player]: input})) if (e.type==='hit') hits.push([next,target.hp])
      if (next===45) assert.equal(target.duration,0)
      assert.equal(m.freeze,0,'the legs keep circling through contact')
    }
    assert.equal(move.period,56)
    assert.deepEqual(hits, ['mid','retreat'].includes(defense) ? [[26,84]] : [[26,84],[82,52]], defense)
    assert.equal(f.action,'idle')
  }
})

test('both passes are evadable on the same side when the defender steps back onto the line', () => {
  for (const player of [0,1]) {
    const m = match(12,player)
    const f = m.players[player], target = m.players[1-player]
    const move = start(m,player)
    const dodge = player ? 'S+G' : '↓+K'
    run(m,move.start-5)
    tap(m,1-player,dodge)
    until(m,()=>target.evaded)
    until(m,()=>f.frame===52)
    stepOut(m,1-player,player ? 'W' : '↑')
    run(m,14,{[1-player]:{depth:-1}})
    until(m,()=>f.frame===77)
    tap(m,1-player,dodge)
    assert.equal(target.evaded,false)
    until(m,()=>target.evaded)
    assert.equal(f.frame,82)
    assert.equal(target.hp,100)
  }
})

test('Luneta pushes at close range but only the tip of the kick deals full damage', () => {
  for (const [approach, hp] of [[16, 100], [10, 44]]) {
    const m = match(11, 0, approach)
    const [f, target] = m.players
    start(m)
    const before = target.x
    until(m, () => f.action !== 'super', 180)
    assert.equal(target.hp, hp)
    assert.ok(target.x > before)
  }
})
