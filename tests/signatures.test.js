import test from 'node:test'
import assert from 'node:assert/strict'
import { roster } from '../src/roster.js'
import { createMatch, step, opening, canSign, MOVES } from '../src/combat.js'

// Fighter guide pp. 2–8. The controls below exercise both sides of the ring.
const cases = [
  ['Mascote', 3, 'frente', 'queixada'],
  ['Suave', 4, 'armada', 'lateral'],
  ['Vizinho', 3, 'frente', 'martelo'],
  ['Espiã', 3, 'lateral', 'martelo'],
  ['Corujinha', 2, 'precise', 'batido'],
  ['Sessenta', 4, 'queixada', 'armada'],
  ['Tchua', 2, 'mirror', 'armada'],
  ['Cochilo', 2, 'queixada', 'cocorinha'],
  ['Montanha', 5, 'compasso', 'presa'],
  ['Boiadeiro', 5, 'martelo', 'parafuso'],
  ['Reverso', 4, 'armada', 'compasso'],
  ['Luneta', 3, 'tip', 'martelo'],
  ['Lagartixa', 2, 'role', 'rasteira'],
  ['Foguetinho', 2, 'martelo', 'pulada'],
  ['Tapa de gata', 2, 'frente', 'tras'],
  ['Passarinho', 1, 'second', 'frente'],
  ['Facão', 4, 'lateral', 'compasso'],
  ['Ninho', 1, 'cocorinha', 'rasteira'],
  ['Minha Velha', 3, 'baixa', 'rasteira'],
  ['Missionária', 3, 'tras', 'queixada'],
  ['Águia', 4, 'parafuso', 'pulada'],
  ['Lampião', 2, 'feint', 'negativa'],
  ['Alma', 2, 'negativa', 'au'],
  ['Muralha', 5, 'cocorinha', 'queixada'],
  ['Manteiga', 3, 'rasteira', 'ponte'],
  ['Boneca', 2, 'bananeira', 'batido'],
  ['carnaval', 3, 'rins', 'macaco'],
  ['Piripiri', 2, 'frente', 'rasteira'],
]

const kick = { button: 'kick' }
const trick = { button: 'trick' }
const dodge = { button: 'dodge' }
const signature = { button: 'signature' }
const sweep = { ...trick, depth: 1 }
const armada = { ...kick, depth: -1 }
const compasso = { ...kick, depth: 1 }

function run(m, count, inputs) {
  for (let i = 0; i < count; i++) step(m, inputs)
}

function until(m, ready) {
  for (let i = 0; i < 90 && !ready(); i++) step(m)
  assert.ok(ready(), m.players.map(f => f.action + ' ' + f.frame + ' ' + f.contact).join(' / '))
}

function match(index, player, steps = 16) {
  const m = createMatch('pvp', player ? [0, index] : [index, 0])
  run(m, 96)
  run(m, steps, [{ dir: 1 }, { dir: -1 }])
  return m
}

function prepare(index, player, valid) {
  const source = cases[index][2]
  const steps = valid && source === 'tip' ? 11 : valid && source === 'second' ? 0 : 16
  const m = match(index, player, steps)
  const f = m.players[player], enemy = m.players[1-player]
  const press = input => step(m, { [player]: input })
  const forward = f.face
  const attacks = {
    frente: kick, queixada: { ...kick, dir: -forward }, armada, compasso,
    martelo: { ...kick, dir: forward }, rasteira: sweep, parafuso: { ...kick, dir: forward },
    tip: { ...kick, dir: -forward }, second: trick, rins: trick,
  }
  if (attacks[source]) {
    // A near Queixada and Aú's first arc are clean hits, but fail the special conditions.
    const hit = valid || source === 'tip' || source === 'second'
    until(m, () => opening(enemy) === hit)
    if (source === 'parafuso') press({ depth: 1 })
    press(attacks[source])
    if (source === 'second' && valid) {
      until(m, () => f.frame >= 18)
      run(m, 12, { [1-player]: { dir: -forward } })
    }
    until(m, () => f.contact)
    assert.equal(f.contact, hit ? 'hit' : 'graze')
    if (source === 'rins') {
      press(dodge)
      until(m, () => f.action === 'rins' && f.frame >= 15)
    }
  } else if (source === 'feint') {
    press(valid ? attacks.queixada : kick)
    run(m, 5)
    press(dodge)
    assert.ok(f.feint)
  } else if (source === 'role' || source === 'negativa') {
    // The same two moves reward different fighters depending on which avoided the sweep.
    const rollFirst = (source === 'role') === valid
    step(m, { [1-player]: sweep })
    if (!rollFirst) run(m, 12)
    press({ ...trick, dir: 1 })
    run(m, 12)
    if (!rollFirst) until(m, () => f.evaded)
    press(trick)
    until(m, () => f.action === 'role' && f.frame >= 14)
    assert.equal(f.evaded, rollFirst)
  } else {
    const side = source === 'tras' ? -forward : forward
    const [attack, response] = {
      lateral: [{ ...kick, dir: -forward }, { ...dodge, depth: -1 }],
      precise: [trick, dodge], cocorinha: [trick, dodge],
      mirror: [valid ? armada : kick, { ...dodge, dir: 1 }],
    }[source] || [side > 0 ? kick : compasso, { ...dodge, dir: side }]
    if (valid || source === 'precise' || source === 'mirror') {
      step(m, { [1-player]: attack })
      if (source === 'precise') run(m, valid ? 23 : 21)
      else run(m, 12)
      press(response)
      until(m, () => f.evaded)
    } else {
      press(response)
      run(m, 8)
    }
    if (source === 'bananeira') {
      if (!valid) until(m, () => !opening(enemy))
      press(trick)
      until(m, () => f.contact)
      assert.equal(f.contact, valid ? 'hit' : 'graze')
    }
  }
  return m
}

for (const [index, [name, power, , destination]] of cases.entries()) {
  test(name + ' earns the specified variant on either side and pays only its 20-point cost', () => {
    assert.equal(roster[index].name, name)
    for (const player of [0, 1]) {
      const miss = prepare(index, player, false)
      const failed = miss.players[player]
      assert.equal(canSign(failed), false)
      const before = failed.stamina
      step(miss, { [player]: signature })
      run(miss, 24)
      assert.equal(failed.signed, false)
      assert.equal(failed.stamina, before)

      const m = prepare(index, player, true)
      const f = m.players[player]
      assert.deepEqual([f.profile.name, f.profile.power, f.profile.stamina], [name, power, 6-power])
      assert.equal(f.maxStamina, 110 - power * 10)
      assert.equal(canSign(f), true)
      const stamina = f.stamina
      const depth = player ? -1 : 1
      if (name === 'Suave') {
        step(m, { [player]: signature })
        assert.equal(f.pending.length, 0, 'Suave must choose a sidestep direction')
      }
      step(m, { [player]: name === 'Suave' ? { ...signature, depth } : signature })
      until(m, () => f.signature)
      assert.equal(f.action, destination)
      assert.equal(f.signature.name, name)
      assert.equal(f.stamina, stamina - 20)
      assert.equal(f.signed, true)
      if (name === 'Suave') assert.equal(f.side, depth)
      if (MOVES[destination].damage) {
        const enemy = m.players[1-player]
        until(m, () => enemy.action !== 'hurt' || f.contact)
        assert.equal(f.contact, '', 'a follow-up must leave time to answer after hitstun')
        until(m, () => f.contact || !f.signature)
        assert.equal(f.contact, 'hit', 'the variant should reach a stationary close opponent')
      }
    }
  })
}

test('a queued public link closes the signature prompt even during hitstop', () => {
  const m = prepare(0, 0, true)
  assert.ok(canSign(m.players[0]))
  step(m, [kick])
  assert.equal(canSign(m.players[0]), false)
  step(m, [signature])
  until(m, () => m.players[0].action === 'presa')
  assert.equal(m.players[0].signed, false)
})

test('Boneca needs a real high dodge as well as a clean handstand hit', () => {
  const m = match(25, 0)
  const [f, enemy] = m.players
  step(m, [{ ...dodge, dir: 1 }])
  run(m, 8)
  until(m, () => opening(enemy))
  step(m, [trick])
  until(m, () => f.contact)
  assert.equal(f.action, 'bananeira')
  assert.equal(f.contact, 'hit')
  assert.equal(canSign(f), false)
})

test('the same Frente can hold distance, chase a retreat, withdraw or challenge a high dodge', () => {
  for (const player of [0, 1]) {
    function exchange(index, reply = {}) {
      const m = prepare(index, player, true)
      const f = m.players[player], enemy = m.players[1-player]
      step(m, { [player]: signature })
      until(m, () => f.signature)
      until(m, () => !enemy.duration)
      assert.equal(f.contact, '', 'opponent must have time to answer the follow-up')
      const contacts = []
      for (let i = 0; i < 48; i++) {
        const input = reply.button && i > 0 ? {} : reply
        for (const e of step(m, { [1-player]: input })) {
          if (e.type !== 'whiff') contacts.push([e.player, e.type, e.move])
        }
      }
      return contacts
    }
    const retreat = { dir: player ? -1 : 1 }
    assert.deepEqual(exchange(0), [[player, 'hit', 'queixada']])
    assert.deepEqual(exchange(0, retreat), [])
    assert.deepEqual(exchange(2, retreat), [[player, 'hit', 'martelo']])
    assert.deepEqual(exchange(2, { depth: 1 }), [])
    assert.deepEqual(exchange(14, kick), [])
    assert.deepEqual(exchange(27, { ...dodge, dir: 1 }), [[player, 'hit', 'rasteira']])
    assert.deepEqual(exchange(27, { ...trick, dir: 1 }), [[player, 'evade', 'rasteira']])
  }
})

test('only clean hits scale with power, while grazes and starting health stay universal', () => {
  for (const [index, [, power]] of cases.entries()) {
    for (const hit of [true, false]) {
      const m = match(index, 0)
      const [f, target] = m.players
      assert.deepEqual([f.hp, target.hp], [100, 100])
      until(m, () => opening(target) === hit)
      step(m, [compasso])
      until(m, () => f.contact)
      const percent = [88, 94, 100, 106, 112][power-1]
      const damage = MOVES.compasso.damage
      assert.equal(target.hp, 100 - Math.round(hit ? damage * percent / 100 : damage / 4))
      assert.equal(f.stamina, f.maxStamina)
    }
  }
})

test('any fighter can withdraw a kick early for free, but only the fox can drop into Negativa on that feint', () => {
  for (const [index, [name]] of cases.entries()) {
    const m = match(index, 0)
    const [f, target] = m.players
    step(m, [{ ...kick, dir: -1 }])
    run(m, 6)
    step(m, [dodge])
    assert.ok(f.feint)
    assert.equal(canSign(f), name === 'Lampião')
    until(m, () => !f.feint)
    assert.equal(canSign(f), false)
    run(m, 30)
    assert.equal(target.hp, 100)
    assert.equal(f.stamina, f.maxStamina)
  }
})

test('an early chord cannot auto-trigger on hit and a confirmed hit cannot be retracted', () => {
  const m = match(0, 0)
  const [f, target] = m.players
  until(m, () => opening(target))
  step(m, [kick])
  run(m, 13)
  step(m, [signature])
  until(m, () => f.contact === 'hit')
  assert.equal(canSign(f), true)
  const hp=target.hp
  step(m, [dodge])
  assert.equal(f.feint, false)
  assert.equal(f.action, 'frente')
  until(m, () => f.action === 'cocorinha')
  assert.equal(target.hp, hp)
  assert.equal(f.stamina, f.maxStamina)
})

test('Vizinho cannot reuse the signature after landing another Frente until returning to Ginga', () => {
  const m = prepare(2, 0, true)
  const [f] = m.players
  step(m, [signature])
  until(m, () => f.signature && f.contact === 'hit')
  // The slower follow-up can outlast hitstun. Confirm the next Ginga opening.
  until(m, () => opening(m.players[1]))
  step(m, [kick])
  until(m, () => f.action === 'frente' && f.contact === 'hit')
  assert.equal(f.signed, true)
  assert.equal(canSign(f), false)
  step(m, [signature])
  until(m, () => !f.duration)
  assert.equal(f.signed, false)
  assert.equal(f.stamina, f.maxStamina - 30)
})

test('a new round preserves the fighters and the score while resetting health and stamina', () => {
  const m = createMatch('pvp', [8, 17])
  run(m, 96)
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  const [f, target] = m.players
  until(m, () => opening(target))
  step(m, [compasso])
  until(m, () => canSign(f))
  step(m, [signature])
  until(m, () => f.signature)
  assert.deepEqual([f.stamina, target.hp], [40, 83])
  m.remaining = 1
  run(m, 145)
  assert.equal(m.round, 2)
  assert.deepEqual(m.players.map(f => [f.profile.name, f.stamina]), [['Montanha', 60], ['Ninho', 100]])
  assert.deepEqual(m.players.map(f => [f.hp, f.wins, f.signed]), [[100, 1, false], [100, 0, false]])
})

test('even a last-frame hit leaves eighteen live ticks to confirm the signature', () => {
  for (const [index,input,move] of [[0,kick,'frente'],[9,{...kick,dir:1},'martelo'],[15,trick,'au'],[24,sweep,'rasteira']]) {
    const m = match(index,0,0), [f,target] = m.players
    until(m, () => opening(target))
    step(m,[input])
    until(m, () => f.frame === MOVES[move].end-1)
    assert.equal(f.contact,'')
    target.x = f.x+1.12
    step(m)
    assert.equal(f.contact,'hit',move)
    run(m,m.freeze+17)
    assert.ok(canSign(f),move)
    step(m,[signature])
    assert.ok(f.signature,move)
  }
})

test('a late successful dodge preserves the counter without extending the dodge itself', () => {
  const m = match(18,0), [f] = m.players
  step(m,[{},kick])
  step(m,[{...dodge,dir:1}])
  until(m, () => f.evaded)
  assert.equal(f.evadeFrame,MOVES.baixa.evade)
  run(m,m.freeze+17)
  assert.ok(canSign(f))
  step(m)
  assert.equal(canSign(f),false)
})
