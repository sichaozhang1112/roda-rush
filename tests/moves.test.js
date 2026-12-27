import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { MOVES } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')
const { fighter } = await import('../src/fighter.js')

test('linking low acrobatics keeps the performer near the floor instead of standing between moves', () => {
  const model = fighter(3)
  const chain = [['macaco',15,16],['rins',0,15],['ponte',0,20]]
  let route = 'cocorinha'
  for (const [action,start,end] of chain) {
    route += '.' + action
    for (let frame=start; frame<end; frame++) {
      model.update({x:0,y:0,z:0,yaw:0,face:1,frame,t:frame/MOVES[action].frames,action,route},frame/60,0)
      assert.ok(model.head.position.y < .9, action+' frame '+frame)
    }
  }
})

test('each playable move leaves Ginga, keeps the feet above ground and rejoins the current beat', () => {
  assert.deepEqual(Object.keys(clips).sort(), Object.keys(MOVES).sort())
  for (const [action,spec] of Object.entries(MOVES)) {
    let excursion = 0
    for (let frame=0; frame<=spec.frames; frame++) {
      const time = frame/60
      const baseline = pose({face:1,action:'idle'},time)
      const p = pose({face:1,action,t:frame/spec.frames,side:1},time)
      assert.equal(p.length,14)
      assert.ok(p.slice(10).every(v=>v.y>=.08),action)
      const delta = Math.max(...p.map((v,i)=>v.distanceTo(baseline[i])))
      if (frame===0 || frame===spec.frames) assert.ok(delta<.01,action)
      excursion = Math.max(excursion,delta)
    }
    assert.ok(excursion>.4,action)
  }
})

test('the kicking foot swings out during combat contact, including both cartwheel arcs', () => {
  for (const [action,m] of Object.entries(MOVES)) {
    if (!m.damage) continue
    const frame = Math.floor((m.start+m.end)/2)
    for (const tick of action==='au' ? [m.start+1,m.end-1] : [frame]) {
      const feet = pose({action,t:tick/m.frames,face:1},0).slice(12)
      assert.ok(feet.some(v=>v.x>.76 && v.y>.68 && Math.abs(v.z)<.4),action)
    }
  }
})

test('the lateral escape leans the torso into the requested direction', () => {
  for (const face of [-1,1]) for (const side of [-1,1]) {
    const p = pose({action:'lateral',t:.5,face,side},0)
    assert.ok(side*(p[0].z+p[1].z)>.4)
  }
})
