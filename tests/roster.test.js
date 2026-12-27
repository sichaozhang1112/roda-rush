import test from 'node:test'
import assert from 'node:assert/strict'
import { roster, columns, nextChoice } from '../src/roster.js'
import clips from '../assets/motion/moves.json' with { type: 'json' }

globalThis.MOTION_CLIPS = clips
const { fighter } = await import('../src/fighter.js')

test('every selected name identifies one playable model, including the original Tchua', () => {
  const names=roster.map(r=>r.name.normalize('NFC').toLowerCase())
  assert.equal(new Set(names).size,names.length)
  assert.ok(names.includes('tchua'))
  assert.ok(!names.includes('tchau tchau!'))
  for (const [i,character] of roster.entries()) {
    const model=fighter(i)
    const vertices=model.head.geometry.getAttribute('position')
    assert.ok(vertices.count>0 && vertices.array.every(Number.isFinite),character.name)
    for (const face of [1,-1]) {
      model.update({x:0,y:0,z:0,yaw:face===1?0:Math.PI,face,action:'idle',frame:30},1.02,0)
      assert.ok(model.head.position.y>1,character.name)
    }
  }
})

test('both keyboard layouts can cross the short last row without selecting empty slots', () => {
  for (let i=0;i<roster.length;i++) {
    assert.equal(nextChoice(i,1),(i+1)%roster.length)
    assert.equal(nextChoice(nextChoice(i,1),0),i)
    const below=nextChoice(i,3)
    const expected=i+columns<roster.length ? i+columns : i%columns
    assert.equal(below,expected)
    assert.equal(nextChoice(below,2),i)
  }
})
