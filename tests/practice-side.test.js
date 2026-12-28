import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step, defense, MOVES } from '../src/combat.js'

const kick = { button:'kick' }
const trick = { button:'trick' }
const empty = { lastDamage:0, comboDamage:0, best:0 }
function run(m, ticks, inputs) {
  for (let i = 0; i < ticks; i++) step(m, inputs)
}

test('each practice keeps the real keyboard slot, fighter power, score and hitstop independent', () => {
  const picks = [8,15]
  const left = createMatch('training',picks)
  const right = createMatch('training',picks,0,1)
  const both = [{ ...kick, dir:1 }, { ...kick, dir:-1 }]
  for (const m of [left,right]) {
    const i = m === left ? 0 : 1
    assert.equal(m.student,i)
    assert.deepEqual(m.players.map(p=>p.profile.name),['Montanha','Passarinho'])
    assert.equal(m.players[i].practice,true)
    assert.equal(m.players[1-i].dummy,true)
    assert.deepEqual(step(m,both), [{ type:'whiff', player:i, move:'martelo' }])
  }
  run(left,MOVES.martelo.start)
  assert.deepEqual(left.training,{ lastDamage:12, comboDamage:12, best:1 })
  assert.deepEqual(right.training,empty)
  assert.equal(right.freeze,0)
  const paused = structuredClone(left)
  run(right,MOVES.martelo.start)
  assert.deepEqual(right.training,{ lastDamage:10, comboDamage:10, best:1 })
  assert.deepEqual(left,paused)
})

test('walking into or around either dummy never displaces it or runs down the clock', () => {
  for (const i of [0,1]) {
    const m = createMatch('training',undefined,0,i)
    const f = m.players[i], dummy = m.players[1-i]
    const start = [dummy.x,dummy.z]
    run(m,45,{ [i]:{ dir:f.face }, [1-i]:kick })
    run(m,60,{ [i]:{ depth:1 }, [1-i]:trick })
    assert.ok((f.x-dummy.x)*f.face > 0)
    assert.ok(Math.abs(Math.hypot(f.x-dummy.x,f.z-dummy.z)-1.12)<1e-8)
    run(m,3700,[kick,kick])
    assert.ok(m.training.best >= 2)
    assert.deepEqual([dummy.x,dummy.z],start)
    assert.deepEqual([f.hp,dummy.hp,m.phase,m.remaining],[100,100,'fight',3600])
  }
})

test('an owl throw scores once on landing for either student without moving the planted dummy', () => {
  for (const i of [0,1]) {
    const m = createMatch('training',i ? [0,4] : [4,0],0,i)
    const dir = m.players[i].face, dummy = m.players[1-i]
    const start = [dummy.x,dummy.z]
    step(m,{ [i]:{ dir } })
    step(m,{ [i]:{ ...kick, dir } })
    run(m,4)
    step(m,{ [i]:{ button:'dodge' } })
    step(m,{ [i]:{ ...trick, depth:-1 } })
    run(m,26)
    assert.equal(m.grab.player,i)
    run(m,46)
    assert.deepEqual(m.training,empty)
    assert.deepEqual(step(m),[{ type:'hit', player:i, move:'super' }])
    run(m,23)
    assert.deepEqual(m.training,{ lastDamage:55, comboDamage:55, best:1 })
    assert.equal(m.grab,null)
    assert.deepEqual([dummy.x,dummy.z],start)
  }
})

test('both trainers close distance and teach the same sweeps while the two students counter from opposite sides', () => {
  for (const i of [0,1]) {
    const m = createMatch('drill',undefined,0,i)
    const f = m.players[i], trainer = m.players[1-i]
    run(m,12,{ [i]:{ dir:-f.face } })
    const exchanges = []
    let answer
    for (let t = 0; t < 800 && exchanges.length < 10; t++) {
      const move = MOVES[trainer.action]
      const input = move?.damage && trainer.frame === move.start-4 ? defense(move) : answer
      answer = undefined
      for (const e of step(m,{ [i]:input, [1-i]:kick })) {
        if (e.type === 'evade') {
          assert.equal(e.player,1-i)
          exchanges.push(e.move)
          answer = move.height === 'low' ? kick : trick
        } else if (e.type === 'hit') {
          assert.equal(e.player,i)
          exchanges.push(e.move)
          assert.equal(m.training.lastDamage,MOVES[e.move].damage)
        }
      }
    }
    assert.deepEqual(exchanges,['compasso',i?'bananeira':'costas','frente',i?'costas':'bananeira',
      'martelo','batido','au','macaco','rasteira','rasteira'])
    const score = structuredClone(m.training)
    run(m,3700,{ [1-i]:kick })
    assert.deepEqual(m.training,score)
    assert.deepEqual([f.hp,trainer.hp,m.phase,m.remaining],[100,100,'fight',3600])
  }
})
