import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, followups, defense, MOVES } from '../src/combat.js'

test('the active trainer requires a real evade and punishes a wrong direction or height', () => {
  for (const wrong of [{ dir: 1 }, { depth: -1 }]) {
    const m = createMatch('drill')
    const [student, trainer] = m.players
    step(m, [{ button: 'dodge' }])
    for (let i = 0; i < 8; i++) step(m)
    assert.deepEqual(followups(student), {})
    assert.deepEqual(step(m, [{ button: 'trick' }]), [])
    for (let i = 0; i < 180 && !trainer.contact; i++) {
      const ready = trainer.action === 'compasso' && trainer.frame === MOVES.compasso.start - 4
      step(m, [ready ? { button: 'dodge', ...wrong } : {}])
    }
    assert.equal(student.action, 'hurt')
    assert.equal(trainer.contact, 'hit')
    assert.equal(m.freeze, MOVES.compasso.stop)
  }
})

test('P2 cannot override the drill, and receiving hits never scores or ends practice', () => {
  const m = createMatch('drill'), baseline = createMatch('drill')
  let hits = 0
  for (let i = 0; i < 4200; i++) {
    step(baseline)
    for (const e of step(m, [{}, { button: 'dodge', dir: 1 }])) {
      if (e.type === 'hit') hits++
    }
  }
  assert.ok(hits > 10)
  assert.deepEqual(m, baseline)
  assert.deepEqual(m.training, { lastDamage: 0, comboDamage: 0, best: 0 })
  assert.deepEqual([m.phase, m.remaining, m.players[0].hp], ['fight', 3600, 100])
})

test('reading successive attacks earns counters and records only the student’s damage', () => {
  const m = createMatch('drill')
  const [student, trainer] = m.players
  const counters = { compasso: 'costas', frente: 'bananeira', martelo: 'batido', au: 'macaco', rasteira: 'rasteira' }
  const hits = []
  let answer, incoming
  for (let i = 0; i < 1600; i++) {
    const attack = MOVES[trainer.action]
    const input = attack?.damage && trainer.frame === attack.start - 4 ? defense(attack) : answer
    answer = undefined
    for (const e of step(m, [input])) {
      if (e.type === 'evade') {
        incoming = e.move
        answer = { button: attack.height === 'low' ? 'kick' : 'trick' }
      } else if (e.type === 'hit') {
        assert.equal(e.player, 0)
        assert.equal(e.move, counters[incoming], incoming)
        hits.push(incoming)
        const damage = MOVES[e.move].damage
        assert.deepEqual(m.training, { lastDamage: damage, comboDamage: damage, best: 1 })
      }
    }
  }
  for (const move of Object.keys(counters)) {
    assert.ok(hits.filter(name => name === move).length >= 2, move)
  }
  assert.deepEqual([student.hp, trainer.hp], [100, 100])
})
