import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { MOVES, holdFrame, holdTicks } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')
const { fighter } = await import('../src/fighter.js')
const stances = ['cocorinha','lateral','baixa','tras','negativa','role','rins']

function stance(action,side=1,from='') {
  const frame = holdFrame[action]
  return { action, frame, t:frame/MOVES[action].frames, side, face:1, from }
}

test('weight transfers preserve planted palms, soles and bone lengths on both supporting sides', () => {
  for (const action of stances) for (const side of [-1,1]) {
    for (const from of action==='role' ? ['negativa','leao'] : ['']) {
      const f = stance(action,side,from)
      const base = pose(f,0)
      const anchors = [4,5,10,11,12,13].filter(i=>base[i].y<=.15)
      assert.ok(anchors.length>=2,action)
      for (const lean of [-1,1]) for (const tilt of [-1,1]) {
        const p = pose({...f,hold:holdTicks/2,lean,tilt},0)
        assert.ok(p.slice(10).every(q=>q.y>=.09-1e-8),action)
        for (const i of anchors) assert.ok(p[i].distanceTo(base[i])<1e-8,action+' plant '+i)
        for (const i of [0,1,2,3,6,7,8,9,10,11]) {
          const length = base[i].distanceTo(base[i+2])
          assert.ok(Math.abs(p[i].distanceTo(p[i+2])-length)<1e-7,action+' bone '+i)
        }
      }
    }
  }
})

test('forward lean follows the opponent but near-side movement stays screen-relative after circling', () => {
  const model = fighter(0)
  const angle = 2.4
  for (const action of stances) for (const face of [1,-1]) {
    const f = {...stance(action,face),face,yaw:angle+(face===1?0:Math.PI),x:.8,y:0,z:-.7,hold:holdTicks/2}
    function head(lean,tilt) {
      model.update({...f,lean,tilt},0,0)
      assert.deepEqual(model.root.position.toArray(),[f.x,f.y,f.z])
      return model.head.getWorldPosition(model.head.position.clone())
    }
    const forward = head(1,0).sub(head(-1,0))
    const near = head(0,1).sub(head(0,-1))
    const c = Math.cos(angle), s = Math.sin(angle)
    assert.ok((c*forward.x+s*forward.z)*face>.10,action)
    assert.ok(c*near.z-s*near.x>.10,action)
  }
})

test('one breath starts and ends on the captured pose without moving during hitstop', () => {
  for (const action of stances) {
    const f = stance(action)
    const base = pose(f,0)
    const chest = pose({...f,hold:holdTicks/2},0)
    assert.ok(chest[0].y>base[0].y+.005 && chest[0].y<base[0].y+.02,action)
    const frozen = pose({...f,hold:holdTicks/2},1)
    assert.ok(frozen.every((p,i)=>p.distanceTo(chest[i])<1e-8),action)
    for (const hold of [holdTicks,1]) {
      assert.ok(pose({...f,hold},2).every((p,i)=>p.distanceTo(base[i])<1e-8),action)
    }
  }
})
