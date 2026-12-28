import test from 'node:test'
import assert from 'node:assert/strict'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { MOVES } from '../src/combat.js'
import { signatures } from '../src/signatures.js'

globalThis.MOTION_CLIPS = clips
const { pose } = await import('../src/pose.js')
const { fighter } = await import('../src/fighter.js')

test('linking low acrobatics keeps the performer near the floor instead of standing between moves', () => {
  for (let [from,...chain] of [
    ['cocorinha',['macaco',15,16],['rins',0,15],['ponte',0,20]],
    ['',['negativa',12,18],['role',0,27]],
    ['rins',['ponte',16,22],['leao',0,21],['role',0,27]],
    ['rins',['negativa',12,18],['role',0,18],['compasso',0,15]],
    ['',['negativa',12,18],['rasteira',0,20],['role',0,27]]
  ]) {
    const model = fighter(3)
    for (const [action,start,end] of chain) {
      for (let frame=start; frame<end; frame++) {
        model.update({x:0,y:0,z:0,yaw:0,face:1,side:1,frame,t:frame/MOVES[action].frames,action,from},frame/60,0)
        assert.ok(model.head.position.y < (action==='rasteira' ? 1 : .9), action+' frame '+frame)
        if (action==='leao' && frame>=MOVES.leao.travel) {
          const facing = model.head.position.clone().set(1,0,0).applyQuaternion(model.head.quaternion)
          assert.ok(facing.y<-.9)
        }
      }
      from = action
    }
  }
})

test('Leão pivots over a planted hand and foot, then bears weight on all fours facing down', () => {
  const {travel,shift,frames,evade} = MOVES.leao
  for (const side of [-1,1]) {
    const pivot = side===1 ? 0 : 1
    const bridge = pose({action:'ponte',face:1,side,t:21/MOVES.ponte.frames},0)
    for (let frame=0; frame<=evade; frame++) {
      const p = pose({action:'leao',from:'ponte',face:1,side,t:frame/frames},0)
      for (const j of [4+pivot,10+pivot]) {
        const z = p[j].z+side*shift*Math.min(1,frame/travel)
        assert.ok(Math.abs(z-bridge[j].z)<.01 && p[j].y<.15)
      }
      const spine = p[0].clone().lerp(p[1],.5).sub(p[6].clone().lerp(p[7],.5))
      const chest = spine.cross(p[0].clone().sub(p[1])).normalize()
      if (frame===0) assert.ok(chest.y>.8)
      if (frame===travel/2) assert.ok(Math.abs(chest.y)<.1 && p[5-pivot].y>.8 && p[11-pivot].y>.4)
      if (frame>=travel) {
        assert.ok(chest.y<-.9)
        assert.ok([4,5,10,11].every(j=>p[j].y<.15))
      }
    }
  }
})

test('Negativa and Rolê share the supporting hand on the chosen side', () => {
  for (const face of [-1,1]) for (const side of [-1,1]) {
    for (const [action,frame] of [['negativa',20],['role',8]]) {
      const p = pose({action,t:frame/MOVES[action].frames,face,side},0)
      const hand = p[side>0 ? 4 : 5]
      assert.ok(hand.y < .16 && hand.z*side > .2,action)
    }
  }
})

test('each playable move leaves Ginga, keeps the feet above ground and rejoins the current beat', () => {
  assert.deepEqual([...Object.keys(clips),'leao'].sort(), Object.keys(MOVES).sort())
  for (const [action,spec] of Object.entries(MOVES)) {
    let excursion = 0
    for (let frame=0; frame<=spec.frames; frame++) {
      const time = frame/60
      const baseline = pose({face:1,action:'idle'},time)
      const p = pose({face:1,action,t:frame/spec.frames,side:1},time)
      assert.equal(p.length,14)
      assert.ok(p.slice(10).every(v=>v.y>=.08),action)
      const delta = Math.max(...p.map((v,i)=>v.distanceTo(baseline[i])))
      if (frame===0 || frame===spec.frames) assert.ok(delta<.01,action)
      excursion = Math.max(excursion,delta)
    }
    assert.ok(excursion>.4,action)
  }
})

test('the kicking foot swings out during combat contact, including both cartwheel arcs', () => {
  for (const [action,m] of Object.entries(MOVES)) {
    if (!m.damage || m.height==='low') continue
    const frame = Math.floor((m.start+m.end)/2)
    for (const tick of action==='au' ? [m.start+1,m.end-1] : [frame]) {
      const feet = pose({action,t:tick/m.frames,face:1},0).slice(12)
      assert.ok(feet.some(v=>v.x>.76 && v.y>.68 && Math.abs(v.z)<.4),action)
    }
  }
})

test('Rasteira sweeps along the floor in the advertised direction with a hand and foot planted', () => {
  const m = MOVES.rasteira
  assert.equal(m.height,'low')
  let previous
  for (let frame=m.start; frame<=m.end; frame++) {
    const p = pose({action:'rasteira',t:frame/m.frames,face:1},0)
    const toe = p[13]
    assert.ok(p[4].y < .16 && p[12].y < .11)
    assert.ok(toe.x > .8 && toe.y < .12)
    if (previous) assert.ok((toe.z-previous.z)*m.sweep > .05)
    previous = toe
  }
})

test('the lateral escape leans the torso into the requested direction', () => {
  for (const face of [-1,1]) for (const side of [-1,1]) {
    const p = pose({action:'lateral',t:.5,face,side},0)
    assert.ok(side*(p[0].z+p[1].z)>.4)
  }
})

function variant(name, frame, face=1) {
  const signature = signatures.find(s=>s.name===name)
  const {from,to:action} = signature
  return pose({action,from,signature,face,side:face,t:frame/MOVES[action].frames},0)
}

test('signature arcs keep their sweep direction and show the difference between cover and reach', () => {
  function arc(name) {
    const move = signatures.find(s=>s.name===name).to
    const {start,end} = MOVES[move]
    const i = move==='compasso' ? 13 : 12
    return variant(name,end)[i].z-variant(name,start)[i].z
  }
  assert.ok(arc('Mascote')>.8 && arc('Muralha')>0 && arc('Muralha')<.4)
  assert.ok(arc('Facão')<-.95 && arc('Reverso')<0 && arc('Reverso')>-.6)
  for (const face of [-1,1]) {
    const step = variant('Vizinho',3,face)
    assert.ok(step[12].y<.1 && step[13].y>step[12].y+.07)
    const long = variant('Luneta',13,face), chase = variant('Vizinho',13,face)
    assert.ok(long[12].x>chase[12].x+.1)
    assert.ok(long[13].y<.1 && chase[13].y<.1)
    const low = variant('Piripiri',18,face)
    assert.ok(low[4].y<.16 && low[13].y<.1 && low[7].y<.65)
    assert.ok(variant('Ninho',18,face)[13].x<low[13].x-.1)
  }
})

test('Águia jumps higher than Foguetinho and both land on the captured support foot', () => {
  for (const face of [-1,1]) {
    const high = variant('Águia',21,face), low = variant('Foguetinho',21,face)
    assert.ok(high[6].y>low[6].y+.3)
    assert.ok(high[13].y>low[13].y+.3 && low[13].y>.15)
    for (const name of ['Águia','Foguetinho']) {
      assert.ok(variant(name,14,face)[13].y<.1)
      assert.ok(variant(name,29,face)[13].y<.1)
    }
  }
})

test('inverted signatures keep hand support through the transfer and Boneca cuts down on one hand', () => {
  for (const face of [-1,1]) {
    for (let frame=0; frame<=10; frame++) {
      for (const name of ['Manteiga','carnaval']) {
        const p = variant(name,frame,face)
        assert.ok(p[4].y<.16 && p[5].y<.16,name)
      }
      assert.ok(variant('Montanha',frame,face)[4].y<.16)
    }
    const start = variant('Boneca',10,face), end = variant('Boneca',17,face)
    assert.ok(start[4].y<.16 && end[4].y<.16 && end[5].y>.4)
    assert.ok(start[12].y-end[12].y>.6 && end[13].y>1.7)
  }
})
