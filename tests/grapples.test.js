import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { finisher } from '../src/finishers.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')

const middle = (p,i) => p[i].clone().lerp(p[i+1],.5)
const hip = p => middle(p,6)
const shoulders = p => middle(p,0)

// Put both rigs in the thrower's coordinates to check actual contacts.
function pair(name,t,side=1,d=1.25) {
  const superMove = finisher(name)
  const f = { superMove, frame:superMove.start+t, side, grabbed:true, grabDistance:d }
  const actor = pose({...f,face:1,action:'super'},0)
  const victim = pose({...f,face:-1,action:'caught'},0)
  return [actor,victim.map(j=>j.setX(d-j.x))]
}

test('the owl turns sideways, inverts before the partner bends and holds the cross for nine ticks', () => {
  for (const side of [-1,1]) for (const d of [1.12,1.4]) {
    const frames = t => pair('Corujinha',t,side,d)
    const [flying,standing] = frames(13)
    assert.ok(Math.abs(shoulders(flying).y-hip(flying).y)<.1)
    assert.ok(Math.abs(shoulders(flying).z-hip(flying).z)>.25)
    assert.ok(shoulders(standing).y-hip(standing).y>.4)
    const [inverted] = frames(23)
    assert.ok(hip(inverted).y-shoulders(inverted).y>.4)
    assert.ok(inverted[10].y>1.7 && inverted[11].y>1.7)
    const [back,bent] = frames(47)
    assert.ok(hip(back).y<.23 && shoulders(back).y<.23)
    assert.ok(shoulders(bent).y<.8 && hip(bent).y>.55)
    for (let t=8; t<=55; t++) {
      const [a,b] = frames(t)
      const wrist = b[side>0 ? 4 : 5]
      assert.ok(a[4].distanceTo(wrist)<.20 && a[5].distanceTo(wrist)<.20)
      if (t>=47) assert.deepEqual([a,b],[back,bent])
    }
    assert.ok(hip(frames(56)[0]).y>hip(back).y)
  }
})

test('the rhino lifts from planted feet, the fox passes to the other side and the seated catch follows the ankle', () => {
  const [plant] = pair('Muralha',0)
  const [lift,air] = pair('Muralha',29)
  for (const j of [10,11]) {
    assert.ok(lift[j].distanceTo(plant[j])<.01)
    assert.ok(air[j].y>1.4)
  }
  assert.ok(hip(air).y>1.25)
  assert.ok(hip(pair('Lampião',14)[0]).z*hip(pair('Espiã',14)[0]).z<0)
  for (const side of [-1,1]) for (const t of [10,26,47]) {
    const [a,b] = pair('Minha Velha',t,side)
    const foot = b[side>0 ? 10 : 11]
    assert.ok(a[4].distanceTo(foot)<.12 && a[5].distanceTo(foot)<.12)
    if (t===47) assert.ok(hip(a).y<.22 && hip(b).y<.22)
  }
})

test('throws clear the floor, stay within limb reach and land differently when the grab misses', () => {
  for (const name of ['Corujinha','Espiã','Lampião','Muralha','Minha Velha']) {
    for (let t=0; t<=70; t++) for (const p of pair(name,t)) {
      assert.ok(p.every(j=>j.y>=.069),name)
      for (const i of [0,1,2,3,6,7,8,9]) {
        assert.ok(Math.abs(p[i].distanceTo(p[i+2])-(i<4 ? .29 : .419))<.001,name)
      }
    }
    const superMove = finisher(name)
    const miss = frame => pose({face:1,side:-1,action:'super',frame,superMove,grabbed:false},0)
    if (superMove.kind==='bait') assert.deepEqual(miss(superMove.start),miss(superMove.end))
    for (let tick=0; tick<=superMove.frames; tick++) {
      const p = miss(tick)
      assert.ok(p.slice(10).every(j=>j.y>=.08),name)
    }
    const recovered = miss(superMove.frames)
    assert.ok(shoulders(recovered).y>1.1,name)
    if (name==='Corujinha') {
      const roll = miss(superMove.start+18)
      assert.ok(roll[4].y<.16 && roll[5].y<.16)
    }
  }
})
