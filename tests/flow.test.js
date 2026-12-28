import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { createMatch, step, MOVES, canCancel, cancellations, followups } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { fighter } = await import('../src/fighter.js')
const kick = {button:'kick'}, dodge = {button:'dodge'}, trick = {button:'trick'}

function until(m, ready, limit=100) {
  for (let i=0; i<limit && !ready(); i++) step(m)
  assert.ok(ready(),m.players.map(f=>f.action+' '+f.frame).join(' / '))
}

test('every ordinary attack can change course up to its first live frame, including the first leg of Aú', () => {
  for (const i of [0,1]) {
    const base = createMatch('pvp')
    until(base,()=>base.phase==='fight')
    const forward = base.players[i].face
    const inputs = {
      frente:kick, martelo:{...kick,dir:forward}, queixada:{...kick,dir:-forward},
      armada:{...kick,depth:-1}, compasso:{...kick,depth:1}, parafuso:{...kick,dir:forward},
      au:trick, rasteira:{...trick,depth:1}, cocorinha:dodge, baixa:{...dodge,dir:forward},
      lateral:{...dodge,depth:1}, tras:{...dodge,dir:-forward}, negativa:{...trick,dir:forward},
    }
    const reached = new Map()
    step(base,{[i]:kick})
    reached.set('frente',base)
    for (const [action,state] of reached) {
      const move=MOVES[action], f=state.players[i]
      if (move.damage) {
        const before=structuredClone(state), attacker=before.players[i]
        while (attacker.frame < move.start) {
          assert.ok(canCancel(attacker),action)
          const next=structuredClone(before)
          step(next)
          if (next.players[i].frame >= move.start) {
            assert.equal(canCancel(next.players[i]),false,action)
            assert.equal(cancellations(attacker).baixa,'baixa',action)
            step(before,{[i]:inputs.baixa})
            assert.deepEqual([attacker.from,attacker.action],[action,'baixa'])
            assert.equal(before.players[1-i].hp,100)
            break
          }
          step(before)
        }
      }
      until(state,()=>Object.keys(followups(f)).length)
      for (const [command,target] of Object.entries(followups(f))) {
        if (reached.has(target)) continue
        const next=structuredClone(state)
        if (command==='parafuso') step(next,{[i]:{depth:1}})
        step(next,{[i]:inputs[command]})
        until(next,()=>next.players[i].action===target)
        reached.set(target,next)
      }
    }
    assert.deepEqual([...reached.keys()].sort(),Object.keys(MOVES).sort())
  }
})

test('turning from Rolê into a kick preserves the previous world-space support, even after circling', () => {
  for (const i of [0,1]) {
    const m=createMatch('training',undefined,0,i), f=m.players[i], model=fighter(0)
    step(m,{[i]:{...trick,dir:f.face}})
    until(m,()=>f.hold)
    step(m,{[i]:trick})
    until(m,()=>f.hold)
    model.update(f,0,0)
    const before=model.feet.map(v=>v.clone())
    const yaw=f.yaw
    step(m,{[i]:{...kick,dir:f.face}})
    assert.equal(f.action,'passando')
    assert.ok(Math.abs(yaw-f.yaw)>.4,'the opponent is now off the old axis')
    model.update(f,1/60,0)
    model.feet.forEach((v,j)=>assert.ok(v.distanceTo(before[j])<.001))
  }
})

test('a low fighter stays on the point of impact through hitstop before reacting', () => {
  const m=createMatch('pvp'), [f,other]=m.players, model=fighter(0)
  until(m,()=>m.phase==='fight')
  for (let t=0;t<16;t++) step(m,[{dir:1},{dir:-1}])
  step(m,[{...trick,dir:1}])
  until(m,()=>f.hold===80)
  step(m,[{},kick])
  until(m,()=>other.frame===MOVES.frente.start-.5)
  model.update(f,0,0)
  const head=()=>model.head.getWorldPosition(model.head.position.clone())
  const point=head()
  assert.ok(point.y<1)
  step(m)
  assert.equal(f.action,'hurt')
  assert.ok(m.freeze>0)
  do {
    model.update(f,m.ticks/60,1)
    assert.ok(head().distanceTo(point)<.001)
    step(m)
  } while (!f.frame)
  for (let i=0;i<8;i++) {
    const prev=head()
    model.update(f,m.ticks/60,0)
    assert.ok(head().distanceTo(prev)<.4)
    step(m)
  }
  assert.ok(head().y>point.y+.25)
})

test('the planted elbow reaches the practice target without a second retreat, but respects distance', () => {
  for (const i of [0,1]) for (const depth of [0,-1,1]) {
    for (const close of [true,false]) {
      const m=createMatch('training',undefined,0,i), f=m.players[i]
      if (!close) for (let n=0;n<8;n++) step(m,{[i]:{dir:-f.face}})
      step(m,{[i]:{...trick,dir:f.face}})
      until(m,()=>f.hold)
      const position=[f.x,f.z]
      step(m,{[i]:dodge})
      until(m,()=>f.hold)
      assert.deepEqual([f.x,f.z],position)
      step(m,{[i]:{...kick,depth}})
      const move=MOVES[f.action]
      until(m,()=>f.frame===move.start)
      if (depth===1) assert.equal(m.training.lastDamage,0,'the first edge of a sweep has not yet crossed the centre')
      until(m,()=>f.frame>move.end)
      assert.equal(m.training.lastDamage,close ? move.damage : 0)
    }
  }
})

test('the planted push kick takes its torso line at launch and does not track a later change of stance', () => {
  const m=createMatch('pvp')
  until(m,()=>m.phase==='fight')
  step(m,[{...trick,dir:1},{...trick,dir:-1}])
  until(m,()=>m.players.every(f=>f.hold))
  step(m,[{},dodge])
  until(m,()=>m.players[1].hold)
  step(m,[{...kick,dir:1}])
  const f=m.players[0]
  assert.equal(f.action,'pisao')
  assert.ok(f.lowTarget)
  step(m,[{},dodge])
  until(m,()=>f.frame===MOVES.pisao.start)
  const model=fighter(0)
  model.update(f,0,0)
  assert.ok(model.feet[1].y>.5 && model.feet[1].y<.8)
  model.update({...f,lowTarget:false},0,0)
  assert.ok(model.feet[1].y>1)
})
