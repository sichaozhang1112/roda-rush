import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { finisher } from '../src/finishers.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')

function at(name, beat, side=1, contact='hit') {
  const superMove = finisher(name)
  const frame = superMove.start + beat
  return pose({action:'super', frame, t:frame/superMove.frames, side, face:side, contact, superMove},frame/60)
}

test('the active foot crosses the advertised height and direction on either side of the roda', () => {
  for (const side of [-1,1]) {
    for (const name of ['Reverso','Lagartixa','Foguetinho','Passarinho','Facão','Alma','Manteiga','carnaval']) {
      const {height,sweep} = finisher(name)
      const j = name==='Lagartixa' ? 13 : 12
      const toe = at(name,0,side)[j]
      assert.ok(toe.x > .82, name)
      assert.ok(Math.abs(toe.y-{low:.12,mid:1.05,high:1.45}[height]) < .19, name)
      assert.ok((at(name,4,side)[j].z-toe.z)*sweep > .25, name)
    }
  }
})

test('Lagartixa changes support before reversing the second sweep; Facão only lifts on hit', () => {
  const first = at('Lagartixa',0), transfer = at('Lagartixa',12), second = at('Lagartixa',24)
  assert.ok(first[4].y < .16 && first[5].y > .5 && first[12].y < .11)
  assert.ok(transfer[4].y < .16 && transfer[5].y < .16)
  assert.ok(second[5].y < .16 && second[4].y > .5 && second[13].y < .11)
  assert.ok(second[12].x > .9 && second[12].y < .12 && at('Lagartixa',28)[12].z < second[12].z-.5)
  const lift = at('Facão',14)
  assert.ok(lift[12].y > 1.35 && lift[4].y > .4 && lift[5].y > .4)
  assert.ok(at('Facão',14,1,'evade').slice(12).every(toe=>toe.y < .5))
  const bridge = at('Manteiga',0)
  assert.ok(bridge[4].y < .16 && bridge[5].y < .16 && bridge[13].y < .11)
})

test('Boneca cuts on one palm while Foguetinho pedals with neither foot on the floor', () => {
  for (const name of ['Boneca','Foguetinho']) {
    const first = at(name,0), second = at(name,14)
    assert.ok(first[12].x > .9 && second[13].x > .9)
    assert.ok(first[13].x < .4 && second[12].x < .4)
    assert.ok(first.slice(10).every(j=>j.y > .4))
    if (name==='Boneca') {
      assert.ok(first[4].y < .16 && first[5].y > .6 && first[4].distanceTo(second[4]) < .01)
      assert.ok(first[13].y > 1.9 && second[12].y > 1.9)
    } else assert.ok(first[4].y > 1 && first[5].y > 1)
  }
})

test('the diving flip, head-first spring, low rebound and helicopter have distinct airborne silhouettes', () => {
  const dive = at('Águia',0), peak = at('Águia',-9)
  assert.ok(peak[6].y > 1.8 && dive[12].x > .8 && dive[12].y < 1.2)
  assert.ok(at('Águia',-26)[0].y < at('Águia',-26)[6].y && dive[0].y > dive[6].y)
  const spring = at('Ninho',0)
  assert.ok(at('Ninho',-16)[4].y < .16 && spring[0].x > .55 && spring[12].x < 0)
  assert.ok(at('Passarinho',0)[6].y < 1 && at('Passarinho',12)[12].y < .11)
  assert.ok(at('carnaval',0)[12].distanceTo(at('carnaval',0)[13]) > 1.85)
  assert.ok(at('Alma',0)[4].y > 1 && at('Reverso',0)[4].y < .16)
})
