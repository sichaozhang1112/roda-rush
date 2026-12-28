import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { MOVES, holdFrame, createMatch, step, followups } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')
const { fighter } = await import('../src/fighter.js')

const strikes = [
  ['chuteChao', 1, 'mid', 0, .96],
  ['cortaCapim', 1, 'low', 1, .10],
  ['escorpiao', 0, 'high', -1, 1.42],
]

function state(action, frame, face = 1) {
  return { action, frame, t:frame/MOVES[action].frames, from:'rins', face, side:0,
    x:0, y:0, z:0, yaw:face===1 ? 0 : Math.PI }
}

test('the kick drives from the existing elbow balance without standing or sliding the palms', () => {
  const base = state('rins', holdFrame.rins)
  const support = pose(base, 0)
  for (const [action, leg] of strikes) {
    const move = MOVES[action]
    const model = fighter(3)
    model.update(base, 0, 0)
    const plant = pose(state(action, move.start), 0)[11-leg]
    assert.equal(move.advance, 0)
    for (let frame=0; frame<=move.end+3; frame+=.5) {
      const f = state(action, frame)
      const p = pose(f, frame/60)
      model.update(f, frame/60, 0)
      assert.ok(model.head.position.y < .65, action)
      for (const i of [4,5]) assert.ok(p[i].distanceTo(support[i]) < .001, action)
      for (const i of [0,1,2,3,6,7,8,9]) {
        const length = p[i].distanceTo(p[i+2])
        assert.ok(Math.abs(length - (i<4 ? .28 : .42)) < .02, action+' joint '+i)
      }
      if (frame>=move.start) {
        assert.ok(plant.y < .11 && p[11-leg].distanceTo(plant) < .001, action)
      }
    }
  }
})

test('the rendered foot reaches the advertised height and sweep on both mirrored rigs', () => {
  for (const face of [1,-1]) {
    const model = fighter(0)
    for (const [action, leg, height, sweep, y] of strikes) {
      const move = MOVES[action]
      assert.deepEqual([move.leg, move.height, move.sweep], [leg, height, sweep])
      let last
      for (let frame=move.start; frame<=move.end; frame++) {
        model.update(state(action, frame, face), frame/60, 0)
        const toe = model.feet[leg]
        assert.ok(toe.x*face > .85 && Math.abs(toe.y-y) < .08, action)
        if (!sweep) assert.ok(Math.abs(toe.z) < .06, 'a straight side kick stays on line')
        else if (last) assert.ok((toe.z-last.z)*sweep > .03, action)
        last = toe.clone()
      }
    }
  }
})

test('a close elbow balance reaches the opponent after the retreat and can transfer back down', () => {
  const inputs = { chuteChao:0, cortaCapim:1, escorpiao:-1 }
  for (const player of [0,1]) for (const [action,depth] of Object.entries(inputs)) {
    const m = createMatch('pvp')
    const f = m.players[player], model = fighter(2)
    const dodge = { button:'dodge' }
    for (let tick=0; tick<112; tick++) step(m, [{ dir:1 }, { dir:-1 }])
    step(m, { [player]:{ button:'trick', dir:f.face } })
    for (let i=0; i<40 && !followups(f).cocorinha; i++) step(m)
    step(m, { [player]:dodge })
    for (let i=0; i<40 && !f.hold; i++) step(m)
    assert.equal(f.action, 'rins')
    model.update(f, m.ticks/60, 0)
    step(m, { [player]:{ button:'kick', depth } })
    assert.equal(f.action, action)
    const exit = action==='chuteChao' ? 'cocorinha' : 'rins'
    let answered = false
    for (let i=0; i<80; i++) {
      model.update(f, m.ticks/60, 0)
      assert.ok(model.head.position.y < .92, action+' → '+exit)
      if (f.action === exit && f.hold) break
      const respond = !answered && (f.contact==='hit' || f.contact==='graze')
      step(m, respond ? { [player]:dodge } : [])
      if (respond) answered = true
    }
    assert.ok(answered, action)
    assert.deepEqual([f.from,f.action], [action,exit])
    assert.ok(f.hold > 0)
  }
})
