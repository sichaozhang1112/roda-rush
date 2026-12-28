import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { finisher } from '../src/finishers.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')

function at(fighter,offset,face=1,contact='hit',countered=false) {
  const superMove = finisher(fighter)
  const frame = superMove.start+offset
  const f = { action:'super', superMove, frame, face, side:face, contact, countered,
    duration:superMove.frames, t:frame/superMove.frames }
  return pose(f,frame/60)
}

test('the three high sweeps follow the telegraph, and the hands-free Compasso keeps its paws off the ground', () => {
  for (const face of [-1,1]) {
    for (const [name,foot] of [['Mascote',13],['Sessenta',12],['Tapa de gata',13]]) {
      const p = at(name,0,face)
      assert.ok(p[foot].x>.8 && p[foot].y>1.35,name)
      assert.ok(p[foot^1].y<.12,name)
      assert.ok((at(name,4,face)[foot].z-p[foot].z)*finisher(name).sweep>.18,name)
    }
    for (let t=-10; t<=16; t++) {
      const p = at('Mascote',t,face)
      assert.ok(p[4].y>.3 && p[5].y>.3 && p[12].y<.12)
    }
  }
})

test('the back kick turns away, the long step drives the heel, and Luneta extends the toe', () => {
  const back = at('Suave',0), heel = at('Missionária',0), point = at('Luneta',0)
  assert.ok(back[0].z<back[1].z && heel[0].z>heel[1].z)
  for (const p of [back,heel,point]) {
    assert.ok(p[10].x>1 && p[10].y>.9 && p[10].y<1.2)
    assert.ok(p[13].y<.12)
  }
  assert.ok(heel[12].y>heel[10].y+.14 && point[12].x>heel[12].x+.1)
})

test('the bicycle switches feet mid-flight and Piripiri pauses before launching', () => {
  const first = at('Vizinho',0), second = at('Vizinho',14)
  assert.ok(first[12].x>1 && second[13].x>1)
  assert.ok(first[13].x<.4 && second[12].x<.4)
  for (const p of [first,second,at('Piripiri',0)]) assert.ok(p[12].y>.3 && p[13].y>.3)
  assert.ok(at('Piripiri',-19)[12].y<.14)
})

test('the hip and head lead the two charges and a missed charge cannot play a phantom follow-up', () => {
  const hip = at('Montanha',0), head = at('Boiadeiro',0)
  assert.ok(hip[6].x>hip[0].x+.15 && head[0].x>head[6].x+.35)
  for (const name of ['Montanha','Boiadeiro','Sessenta']) {
    assert.ok(at(name,14)[12].x>1,name)
    assert.ok(at(name,14,1,'evade')[12].x<.8,name)
  }
})

test('bait stays open without a capture, then kicks twice while the bridge bears weight on both hands', () => {
  const wings = at('Tchua',10,1,'')
  assert.ok(wings[4].z-wings[5].z>1.4)
  for (const name of ['Tchua','Cochilo']) {
    for (const t of [12,23]) {
      const wait = at(name,t,1,''), kick = at(name,t,1,'',true)
      assert.ok(wait[12].x<.55 && kick[12].x>.9)
      if (name==='Cochilo') assert.ok(kick[4].y<.16 && kick[5].y<.16 && kick[13].y<.12)
    }
  }
})
