import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { createMatch, step, followups, opening, MOVES } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { fighter } = await import('../src/fighter.js')

function run(m, ticks, inputs) {
  const events = []
  for (let i = 0; i < ticks; i++) events.push(...step(m, inputs))
  return events
}

function circle() {
  const m = createMatch('pvp')
  run(m, 96)
  run(m, 13, [{ dir: 1 }, { dir: -1 }])
  run(m, 56, [{ depth: 1 }])
  assert.ok(m.players[0].x > m.players[1].x)
  return m
}

const kick = { button: 'kick' }
const trick = { button: 'trick' }
const dodge = { button: 'dodge' }
const replies = {
  left: { ...dodge, dir: -1 }, right: { ...dodge, dir: 1 },
  far: { ...dodge, depth: -1 }, near: { ...dodge, depth: 1 }, centre: dodge,
  lowLeft: { ...trick, dir: -1 }, lowRight: { ...trick, dir: 1 },
}

test('after circling, only matching height and sweep earns a counter, even if a wrong dodge leaves the arc', () => {
  for (const player of [0, 1]) {
    const defender = 1 - player
    for (const [move, input, answer, counter] of [
      ['compasso', { ...kick, depth: 1 }, 'left', player ? 'costas' : 'bananeira'],
      ['frente', kick, 'right', player ? 'bananeira' : 'costas'],
      ['martelo', { ...kick, dir: player ? -1 : 1 }, 'near', 'batido'],
      ['au', trick, 'centre', 'macaco'],
      ['rasteira', { ...trick, depth: 1 }, 'lowRight', 'rasteira'],
    ]) {
      for (const [name, reply] of Object.entries(replies)) {
        const m = circle()
        const target = m.players[defender]
        const respond = reply.button === 'trick' ? kick : trick
        step(m, { [player]: input })
        run(m, 10)
        step(m, { [defender]: reply })
        // Both players try to queue a follow-up before contact.
        step(m, { [defender]: respond, [player]: kick })
        const type = name === answer ? 'evade' : 'hit'
        assert.deepEqual(run(m, 20), [{ type, player, move }], `P${player+1} ${move} vs ${name}`)
        if (type === 'hit') {
          assert.equal(target.hp, 100 - MOVES[move].damage)
          assert.deepEqual(followups(target), {})
          continue
        }
        assert.equal(target.hp, 100)
        assert.equal(followups(target)[respond === kick ? 'frente' : 'au'], counter)
        assert.deepEqual(followups(m.players[player]), {})
        step(m, { [defender]: respond })
        assert.deepEqual(run(m, 40), [{ type: 'hit', player: defender, move: counter }])
      }
    }
  }
})

test('a delayed Presa reverses the first kick and lets the defender answer to the far side', () => {
  for (const player of [0, 1]) {
    const defender = 1 - player
    const m = circle()
    for (let i = 0; i < 70 && !opening(m.players[defender]); i++) step(m)
    step(m, { [player]: kick })
    assert.deepEqual(run(m, 20), [{ type: 'hit', player, move: 'frente' }])
    // Delay the link so the defender can recover before the second contact.
    run(m, m.freeze + MOVES.frente.stun - 7)
    step(m, { [player]: kick })
    run(m, 6)
    step(m, { [defender]: replies.far })
    assert.deepEqual(run(m, 10), [{ type: 'evade', player, move: 'presa' }])
    assert.equal(followups(m.players[defender]).au, 'batido')
  }
})

test('a matching dodge must still be active on contact and within reach to earn an answer', () => {
  const { right } = replies
  for (const player of [0, 1]) {
    const defender = 1 - player
    for (const delay of [0, 1]) {
      const m = circle()
      // Frente arrives after 20 ticks. Dodging at launch expires one tick too soon.
      if (delay) step(m, { [player]: kick })
      step(m, { [player]: delay ? {} : kick, [defender]: right })
      const type = delay ? 'evade' : 'hit'
      assert.deepEqual(run(m, 20), [{ type, player, move: 'frente' }])
    }
    const far = createMatch('pvp')
    run(far, 96)
    step(far, { [player]: kick })
    run(far, 10)
    step(far, { [defender]: right })
    assert.deepEqual(run(far, 16), [])
    assert.deepEqual(followups(far.players[defender]), {})
  }
})

test('a kick cannot hit the position a defender vacated before the wind-up', () => {
  for (const defender of [0, 1]) {
    const m = circle()
    step(m, { [defender]: defender ? replies.right : replies.left })
    run(m, 9)
    const [a,b] = m.players
    assert.ok(Math.hypot(a.x-b.x, a.z-b.z) > MOVES.frente.reach + MOVES.frente.advance)
    step(m, { [1-defender]: kick })
    assert.deepEqual(run(m, 40), [])
  }
})

test('a planted Negativa can turn out on either side, but cannot sweep without an evade', () => {
  for (const player of [0, 1]) for (const dir of [-1, 1]) {
    const m = createMatch('pvp')
    run(m, 96)
    const f = m.players[player]
    step(m, { [player]: { ...trick, dir } })
    step(m, { [player]: trick })
    run(m, 11)
    assert.deepEqual(followups(f), { au: 'role' })
    assert.deepEqual(step(m, { [player]: kick }), [])
    assert.equal(step(m, { [player]: trick })[0].move, 'role')
    run(m, 45)
    assert.ok(f.z * dir > .8)
    assert.equal(f.action, 'idle')
  }
})

test('Negativa can answer a low sweep, then turn out while the hand still supports the body', () => {
  for (const delay of [0, 22]) {
    const m = circle()
    const f = m.players[0]
    step(m, [{}, { ...trick, depth: 1 }])
    run(m, 13)
    step(m, [replies.lowRight])
    assert.equal(run(m, 13)[0].type, 'evade')
    step(m, [{ ...kick, dir: 1 }])
    assert.deepEqual(run(m, 18).map(e => e.type), ['whiff', 'hit'])
    run(m, m.freeze + delay)
    step(m, [trick])
    run(m, 3)
    assert.equal(f.action, delay ? 'rasteira' : 'role')
  }
})

test('the required sweep follows the striking foot through contact on both mirrored rigs', () => {
  for (const face of [1, -1]) {
    const model = fighter(0)
    for (const [action, m] of Object.entries(MOVES)) {
      if (!m.damage || !m.sweep) continue
      const feet = frame => {
        model.update({ x: 0, y: 0, z: 0, yaw: face === 1 ? 0 : Math.PI, face, action, frame, t: frame/m.frames }, 0, 0)
        return model.feet.map(v => v.clone())
      }
      const start = feet(m.start)
      const [a, b] = feet((m.start + m.end) / 2)
      const foot = face * (a.x - b.x) > 0 ? 0 : 1
      assert.equal(Math.sign(feet(m.end)[foot].z - start[foot].z), m.sweep, action)
    }
  }
})
