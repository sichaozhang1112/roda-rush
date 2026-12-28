import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { roster } from '../src/roster.js'
import { victoryDetails } from '../src/victory.js'
import { createMatch, step } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')

function winner(name,frame,face=1) {
  return {action:'win', profile:{name}, frame, t:frame/144, face, x:-.7*face,z:0,yaw:face===1?0:Math.PI}
}

const at = (name,frame) => pose(winner(name,frame),frame/60)
const details = (name,frame) => victoryDetails(winner(name,frame))
const difference = (a,b) => Math.max(...a.map((joint,i)=>joint.distanceTo(b[i])))

test('round wins by damage or the bell always use the selected winner, draws never celebrate',()=>{
  for (const i of [0,1]) for (const byTime of [true,false]) for (const [slot,character] of roster.entries()) {
    const m=createMatch('pvp',i?[0,slot]:[slot,0])
    for (let n=0;n<112;n++) step(m,[{dir:1},{dir:-1}])
    m.players[1-i].hp=byTime?85:1
    if(byTime) m.remaining=1
    step(m,{[i]:{button:'kick'}})
    for(let n=0;n<40 && m.phase==='fight';n++) step(m)
    const f=m.players[i]
    assert.deepEqual([m.winner,f.action,f.profile.name,f.duration],[i,'win',character.name,144])
    for(let tick=1;tick<144;tick++) {
      step(m)
      assert.equal(f.frame,tick)
      assert.equal(m.phase,'finish')
    }
    step(m)
    assert.equal(m.phase,'intro')
  }
  for (const byTime of [true,false]) {
    const m=createMatch('pvp')
    for(let n=0;n<112;n++) step(m,[{dir:1},{dir:-1}])
    if(byTime) m.remaining=1
    else for(const f of m.players) f.hp=1
    step(m,[{button:'kick'},{button:'kick'}])
    for(let n=0;n<40 && m.phase==='fight';n++) step(m)
    assert.equal(m.phase,'finish')
    assert.equal(m.winner,null)
    assert.ok(m.players.every(f=>f.action!=='win'))
  }
})

test('both sides settle for 21 ticks, perform a distinct celebration, then hold every joint and accessory through 144',()=>{
  for (const face of [1,-1]) {
    const endings = []
    for (const {name} of roster) {
      const start = pose(winner(name,0,face),0)
      const end = pose(winner(name,93,face),93/60)
      assert.ok(difference(start,end)>.2,name)
      for (const other of endings) assert.ok(difference(end,other)>.05,name)
      endings.push(end)
      for (let frame=0;frame<=144;frame++) {
        const f = winner(name,frame,face)
        const p = pose(f,frame/60)
        const detail = victoryDetails(f)
        assert.equal(p.length,14)
        assert.ok(p.every(joint=>joint.toArray().every(Number.isFinite)),name)
        assert.ok(p.slice(10).every(joint=>joint.y>=.08),name)
        assert.ok(p[4].y>=.14 && p[5].y>=.14,name)
        assert.ok(Object.values(detail).every(Number.isFinite),name)
        if (frame<=21 || frame>=93) {
          assert.ok(difference(p,frame<=21 ? start : end)<1e-8,name)
          assert.deepEqual(detail,victoryDetails(winner(name,frame<=21 ? 0 : 93,face)))
        }
      }
    }
  }
})

test('the owl looks both ways before opening its wings directly to the camera',()=>{
  for (const face of [1,-1]) {
    const check = frame => victoryDetails(winner('Corujinha',frame,face))
    assert.ok(check(43).headRoll*check(59).headRoll<-.25)
    assert.ok(Math.abs(check(93).headYaw-.49+Math.PI/2+.41*face)<1e-6)
  }
  const folded = at('Corujinha',51), open = at('Corujinha',93)
  assert.ok(open[6].y-folded[6].y>.4)
  assert.ok(open[4].distanceTo(open[5])>1.4)
})

test('the fox flicks its falling hat off a lifted toe and the peacock fans only after the turn',()=>{
  const toe = at('Lampião',68)[12]
  assert.ok(toe.y>.28 && details('Lampião',68).hatLift < -1)
  assert.ok(details('Lampião',86).hatLift>0)
  assert.ok(Math.abs(details('Lampião',93).hatLift)<1e-8)
  assert.equal(details('carnaval',70).tailFan,0)
  assert.equal(details('carnaval',93).tailFan,1)
})

test('the spirit pivots on one hand, the corgi bridges on two, and the poodle holds an asymmetric handstand',()=>{
  for (let frame=38;frame<=66;frame++) {
    const p = at('Alma',frame)
    assert.ok(p[4].distanceTo(at('Alma',38)[4])<.001)
    assert.ok(p[4].y<.15 && p[5].y>.6)
  }
  const bridge = at('Manteiga',57)
  assert.ok(bridge[4].y<.15 && bridge[5].y<.15 && bridge[6].y>.6)
  const inverted = at('Boneca',93)
  assert.ok(inverted[4].y<.15 && inverted[5].y>.6)
  assert.ok(inverted[10].y-inverted[11].y>.4)
})

test('the rabbit saves height for the third hop and the macaw imitates the actual preceding recovery',()=>{
  const soles = frame => Math.min(...at('Foguetinho',frame).slice(10).map(v=>v.y))
  for (const frame of [31,48]) assert.ok(soles(frame)>.18 && soles(frame)<soles(71)-.25)
  for (const frame of [21,38,55,93]) assert.ok(soles(frame)<.1)
  const echo = winner('Tchua',31)
  assert.ok(difference(pose({...echo,mimic:'frente'},0),pose({...echo,mimic:'negativa'},0))>.3)
})
