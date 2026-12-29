import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { battleCamera, battleFov } from '../src/battle-camera.js'
import { createMatch, step } from '../src/combat.js'
import { keys, pressKey, readPlayerInput } from '../src/input.js'

function play(match, i, ...buttons) {
  const held = new Set(), queues = [[],[]]
  for (const n of buttons) pressKey(keys[i][n], held, queues)
  for (const key of keys[i].slice(4)) held.delete(key)
  step(match, { [i]:readPlayerInput(match,i,held,queues[i]) })
}

test('both keyboards strafe in their own screen direction after circling, without closing distance', () => {
  for (const [mode,i] of [['cpu',0],['pvp',0],['pvp',1]]) {
    const split = mode === 'pvp'
    const camera = new PerspectiveCamera(battleFov(split), split ? 8/9 : 16/9, .1, 25)
    for (const angle of [0,1.8,Math.PI,-2.9,-.5]) for (const key of [0,1]) {
      const match = createMatch(mode)
      match.phase = 'fight'
      for (const f of match.players) {
        f.x = -f.face*1.22*Math.cos(angle)
        f.z = -f.face*1.22*Math.sin(angle)
      }
      battleCamera(camera)(match,i,0)
      camera.updateMatrixWorld()
      const f = match.players[i], foe = match.players[1-i]
      const screenX = () => new Vector3(f.x,1,f.z).project(camera).x
      const before = screenX()
      play(match,i,key)
      assert.equal(Math.sign(screenX()-before), key===0 ? -1 : 1, keys[i][key])
      if (split) assert.ok(Math.abs(Math.hypot(foe.x-f.x,foe.z-f.z)-2.44)<1e-9)
    }
  }
})

test('up closes distance and down retreats for both fighters, including during a weight shift', () => {
  for (const i of [0,1]) for (const key of [0,1,2,3]) {
    const match = createMatch('pvp')
    match.phase = 'fight'
    const f = match.players[i]
    const sign = key%2 ? 1 : -1
    if (key>=2) {
      const x = f.x
      play(match,i,key)
      assert.equal(Math.sign((f.x-x)*f.face), -sign)
    }
    play(match,i,5)
    for (let tick=0; tick<30 && !f.hold; tick++) step(match)
    assert.ok(f.hold)
    play(match,i,key)
    if (key<2) assert.equal(Math.sign(f.tilt*f.face), sign)
    else assert.equal(Math.sign(f.lean), -sign)
  }
})

test('lateral step keys still start supers and the original directional kick in either view', () => {
  for (const i of [0,1]) {
    const match = createMatch('pvp',[4,4]) // Corujinha
    match.phase = 'fight'
    const f = match.players[i]
    play(match,i,1-i)
    assert.equal(f.routeStep,1)
    play(match,i,1-i,4)
    assert.equal(f.action,'martelo')
    assert.equal(f.routeStep,2)
  }
})

test('training and sparring keep the original side-view controls on both keyboards', () => {
  for (const mode of ['training','drill']) for (const i of [0,1]) {
    const match = createMatch(mode,[0,1],0,i)
    const f = match.players[i], x = f.x
    play(match,i,1-i)
    assert.ok((f.x-x)*f.face>0)
    assert.equal(f.z,0)
    play(match,i,2)
    assert.ok(f.z<0)
  }
})
