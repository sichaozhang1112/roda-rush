import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { battleCamera, battleFov } from '../src/battle-camera.js'
import { createMatch, step } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'

function play(match, i, ...buttons) {
  const held = new Set(), queues = [[],[]]
  for (const n of buttons) pressKey(keys[i][n], held, queues)
  for (const key of keys[i].slice(4)) held.delete(key)
  step(match, { [i]:readInput(keys[i],held,queues[i],match.players[i]) })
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

test('stepping toward the opponent and kicking forward starts Corujinha’s route in either view', () => {
  for (const i of [0,1]) {
    const match = createMatch('pvp',[4,4]) // Corujinha
    match.phase = 'fight'
    const f = match.players[i]
    play(match,i,2)
    assert.equal(f.routeStep,1)
    play(match,i,2,4)
    assert.equal(f.action,'martelo')
    assert.equal(f.routeStep,2)
  }
})

test('training and sparring use the same forward and left axes as battle on both keyboards', () => {
  for (const mode of ['training','drill']) for (const i of [0,1]) {
    const match = createMatch(mode,[0,1],0,i)
    const f = match.players[i], x = f.x
    play(match,i,2)
    assert.ok((f.x-x)*f.face>0)
    assert.equal(f.z,0)
    play(match,i,0)
    assert.ok(f.z*f.face<0)
  }
})

test('lateral dodges start immediately and travel to the player’s own left or right after circling', () => {
  for (const mode of ['cpu','pvp','training','drill']) for (const i of [0,1]) {
    if (mode==='cpu' && i) continue
    for (const angle of [0,1.8,-2.9]) for (const key of [0,1]) {
      const match = createMatch(mode,[0,1],0,i)
      match.phase = 'fight'
      for (const f of match.players) {
        f.x = -f.face*.65*Math.cos(angle)
        f.z = -f.face*.65*Math.sin(angle)
      }
      const camera = new PerspectiveCamera(43,8/9,.1,25)
      battleCamera(camera)(match,i,0)
      camera.updateMatrixWorld()
      const f = match.players[i]
      const screenX = () => new Vector3(f.x,1,f.z).project(camera).x
      const before = screenX()
      play(match,i,key,5)
      assert.equal(f.action,'lateral',mode+' '+keys[i][key])
      for (let tick=0;tick<12;tick++) step(match)
      assert.equal(Math.sign(screenX()-before),key===0 ? -1 : 1)
    }
  }
})

test('forward dodge enters Baixa and backward dodge retreats in both practice lanes and battle', () => {
  for (const mode of ['pvp','training','drill']) for (const i of [0,1]) for (const key of [2,3]) {
    const match = createMatch(mode,[0,1],0,i)
    match.phase = 'fight'
    const f = match.players[i], x = f.x
    play(match,i,key,5)
    assert.equal(f.action,key===2 ? 'baixa' : 'tras')
    assert.equal(Math.sign((f.x-x)*f.face),key===2 ? 1 : -1)
  }
})

test('Martelo is dodged to the local left for 1P and right for 2P in drills and live battles', () => {
  // These seeds make the three CPU levels choose Martelo as their first attack.
  for (const [mode,i,level,seed] of [
    ['cpu',0,0,261], ['cpu',0,1,258], ['cpu',0,2,257],
    ['drill',0], ['drill',1], ['pvp',0], ['pvp',1],
  ]) for (const angle of [0,1.8,-2.9]) {
    const match = createMatch(mode,[0,1],level,i)
    match.phase = 'fight'
    for (const f of match.players) {
      f.x = -f.face*.65*Math.cos(angle)
      f.z = -f.face*.65*Math.sin(angle)
    }
    if (mode==='cpu') match.seed = seed
    if (mode==='drill') {
      match.lesson = 2
      match.think = 0
    }
    if (mode==='pvp') play(match,1-i,2,4)
    const attacker = match.players[1-i]
    for (let tick=0;tick<240 && !attacker.duration;tick++) step(match)
    assert.equal(attacker.action,'martelo')
    for (let tick=0;tick<60 && attacker.frame<7;tick++) step(match)
    for (const correct of [true,false]) {
      const attempt = structuredClone(match)
      play(attempt,i,correct ? i : 1-i,5)
      for (let tick=0;tick<12 && !attempt.players[1-i].contact;tick++) step(attempt)
      assert.equal(attempt.players[1-i].contact, correct ? 'evade' : 'hit',mode+' '+i+' '+angle)
    }
  }
})
