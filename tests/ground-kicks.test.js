import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { MOVES, holdFrame } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')
const { fighter } = await import('../src/fighter.js')

// Origin, contact leg, planted wrist (if used), sweep seen from the camera.
const kicks = [
  ['pisao','negativa',1,4,0],
  ['queixadaChao','negativa',0,5,1],
  ['passando','role',1,null,1],
  ['rasteiraCostas','role',1,5,-1],
]

test('both supports enter the ground kicks in place and rejoin the current Ginga on recovery', () => {
  for (const [action,from] of kicks) for (const side of [-1,1]) {
    const f = { action, from, side, face:1 }
    const {frames,start} = MOVES[action]
    const base = pose({action:from,side,face:1,t:holdFrame[from]/MOVES[from].frames},0)
    const first = pose({...f,t:0},0)
    assert.ok(first.every((q,i)=>q.distanceTo(base[i])<1e-7),action)
    const replaced = pose({...f,from:'rasteira',support:from,t:0},0)
    assert.ok(replaced.every((q,i)=>q.distanceTo(base[i])<1e-7),action+' retained support after a cancel')
    for (let frame=0; frame<=frames; frame++) {
      const p = pose({...f,frame,t:frame/frames},frame/60)
      assert.ok(p.slice(10).every(q=>q.y>=.09-1e-7),action+' feet at '+frame)
      assert.ok(Math.min(...p.slice(10).map(q=>q.y))<.12,action+' support at '+frame)
      if (frame<=start/3) assert.ok((p[0].y+p[1].y)/2<1.05,action+' rose before transferring weight')
    }
    const last = pose({...f,t:1},frames/60)
    const step = pose({face:1,action:'idle'},frames/60)
    assert.ok(last.every((q,i)=>q.distanceTo(step[i])<1e-7),action)
  }
})

test('contact preserves the planted sole and palm and follows the declared height and screen direction', () => {
  const model = fighter(0)
  for (const [action,from,leg,hand,sweep] of kicks) {
    const {start,end,frames} = MOVES[action]
    assert.equal(MOVES[action].leg,leg)
    assert.equal(MOVES[action].sweep,sweep)
    for (const face of [-1,1]) for (const side of [-1,1]) {
      let support, previous
      for (let frame=start; frame<=end; frame++) {
        const f = { action,from,face,side,frame,t:frame/frames,x:0,y:0,z:0,yaw:face===1?0:Math.PI }
        const p = pose(f,0)
        support ??= p
        for (const j of [11-leg,13-leg,hand]) {
          if (j===null) continue
          assert.ok(p[j].y<=.15 && p[j].distanceTo(support[j])<1e-7,action+' plant '+j)
        }
        model.update(f,frame/60,0)
        const toe = model.feet[leg]
        assert.ok(face*toe.x>.69,action)
        assert.ok(action==='rasteiraCostas' ? toe.y<.13 : Math.abs(toe.y-1.05)<.20,action)
        if (!sweep) assert.ok(Math.abs(toe.z)<.10,action)
        const screen = Math.cos(.41)*toe.x+Math.sin(.41)*toe.z
        if (sweep && previous!==undefined) assert.ok((screen-previous)*sweep>0,action+' face '+face)
        previous = screen
      }
    }
  }
})
