import test from 'node:test'
import assert from 'node:assert/strict'

// The browser bundle supplies captured attacks. Locomotion must run on its own.
globalThis.MOTION_CLIPS = {}
const { ginga, pose } = await import('../src/pose.js')

test('Ginga alternates the retreating leg, guarding arm and weight-bearing side', () => {
  const parallel = ginga(0)
  for (const i of [0,1]) {
    const base = ginga(17 + i*35)
    const rear = base[10+i], support = base[11-i]
    assert.ok(support.x - rear.x > .65)
    assert.ok(rear.distanceTo(parallel[10+i]) > .7)
    assert.ok(support.distanceTo(parallel[11-i]) < .001)
    assert.ok((base[6].z + base[7].z)*support.z > 0)
    assert.ok(base[4+i].y > base[i].y && base[4+i].x > base[i].x)
    assert.ok(base[5-i].x < base[1-i].x)
  }
})

test('no-input and moving fighters follow the same unbroken step through the loop', () => {
  for (const face of [1,-1]) {
    let previous
    for (let tick=0; tick<=140; tick++) {
      const t = tick/60
      const p = pose({face, action:'idle'}, t)
      const walk = pose({face, action:'walk'}, t)
      assert.ok(p[10].distanceTo(walk[10]) < .001)
      assert.ok(p[11].distanceTo(walk[11]) < .001)
      assert.ok(p[10].distanceTo(p[11]) > .4)
      if (previous) {
        assert.ok([10,11].some(i => p[i].y < .1 && p[i].distanceTo(previous[i]) < .001))
        assert.ok(p.every((joint,i) => joint.distanceTo(previous[i]) < .11))
      }
      previous = p
    }
  }
})
