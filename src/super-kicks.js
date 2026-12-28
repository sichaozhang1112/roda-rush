import { Vector3 } from 'three'
import { MOVES } from './combat.js'

const v = (x,y,z) => new Vector3(x,y,z)
const clamp = x => Math.max(0,Math.min(1,x))
const ease = x => clamp(x)**2*(3-2*clamp(x))
const beat = (t,rise,fall) => ease(1+t/rise)*ease(1-t/fall)

function mix(p,q,u) {
  p.forEach((joint,i)=>joint.lerp(q[i],u))
  // Preserve shoulder and hip width through a half-turn.
  for (const j of [0,6]) {
    const axis = p[j].clone().sub(p[j+1]).setLength(j===0?.196:.098)
    const centre = p[j].clone().lerp(p[j+1],.5)
    p[j].copy(centre).add(axis)
    p[j+1].copy(centre).sub(axis)
  }
  return p
}

// The rig solves the final joint bends. Give each knee and elbow a pole so
// it folds on the intended side even at the reversal of a kick.
function foot(p,i,ankle,toe,bend) {
  p[8+i] = p[6+i].clone().lerp(ankle,.5).add(bend.setLength(.01))
  p[10+i] = ankle
  p[12+i] = ankle.clone().add(toe.setLength(.19))
}

function stance(x,y,lean,turn) {
  const p = []
  const hip = v(x,y,0)
  const shoulder = hip.clone().add(v(Math.sin(lean),Math.cos(lean),0).multiplyScalar(.456))
  const across = v(Math.cos(lean)*Math.sin(turn),-Math.sin(lean)*Math.sin(turn),Math.cos(turn))
  for (const i of [0,1]) {
    const s = i ? -1 : 1
    p[6+i] = hip.clone().addScaledVector(across,s*.098)
    p[i] = shoulder.clone().addScaledVector(across,s*.196)
    p[2+i] = p[i].clone().add(v(.10*s,-.22,0)).addScaledVector(across,.13*s)
    p[4+i] = p[2+i].clone().add(v(.21,.17*s,0)).addScaledVector(across,-.08*s)
    foot(p,i,v(x+s*.27,.09,.17*s),v(1,0,s*.3),v(.07,0,s*.04))
  }
  return p
}

// Carry the knee forward before the heel leaves the chamber. Keep the
// other sole on its spot as the hips turn away from a back kick.
function thrust(t,back,point=false) {
  const push = beat(t,9,11)
  const turn = beat(t,15,21)
  const p = stance(.09+(point?.22:.25)*push,.72+.14*turn,
    back ? -.46-.61*turn : -.08-.51*turn,back ? .68+2.46*turn : .23*turn)
  const load = beat(t,15,16)
  const ankle = v(.04+.22*load+.83*push,.09+.41*load+.58*push,.23*(1-load))
  foot(p,0,ankle,point ? v(1,.1*load,0) : v(.25,.9*load,0),v(.06,.05,.02))
  foot(p,1,v(.22,.09,-.13+.25*turn*Number(back)),v(1-2*turn*Number(back),0,-.42),v(.04,0,-.04))
  if (back) {
    for (let i=0;i<2;i++) {
      const s = i ? -1 : 1
      p[2+i] = p[i].clone().add(v(-.21,-.08,-s*.14))
      p[4+i] = p[2+i].clone().add(v(-.22,.12,-s*.12))
    }
  }
  return p
}

// The hips follow one flight arc. Pedal under them by folding one knee
// as the opposite leg extends, then land on the leg that kicked first.
function bicycle(t,late) {
  const u = clamp((t+(late?15:8))/(late?26:30))
  const air = 4*u*(1-u)
  const p = stance(.13+.11*air,.74+(late?.38:.32)*air,-.19-.62*air,.16)
  for (const i of [0,1]) {
    const s = i ? -1 : 1
    const offset = t-(late ? (i?-9:0) : i*14)
    const drive = beat(offset,8,9)*(late && i ? .42 : 1)
    const ankle = v(.12-.24*air,.09+.55*air,s*.16)
    ankle.lerp(v(1.01,1.12+.11*Number(late),.22*Math.sin(offset*.3)),drive)
    foot(p,i,ankle,v(.96,.19*drive,.12*s),v(.06,.07,s*.035))
    p[4+i] = p[i].clone().add(v(.22-.57*drive,.06-.17*drive,.18*s))
    p[2+i] = p[i].clone().lerp(p[4+i],.5).add(v(-.05,-.13,.08*s))
  }
  return p
}

export function kickPose(f,sample) {
  const {fighter,start} = f.superMove
  const t = f.frame-start
  const clip = (name,time) => sample(name,clamp(time),f.side)
  // Align the centre of the recorded sweep with the first impact.
  function sweep(name,lead,tail) {
    const move = MOVES[name]
    const strike = (move.start+move.end)/(2*move.frames)
    return clip(name,t<0 ? strike*(1+t/lead) : strike+(1-strike)*t/tail)
  }

  if (fighter==='Mascote') {
    const p = sweep('compasso',start,33)
    // Compasso sem mão. Counterbalance over the pivot foot with outspread
    // arms instead of dropping both paws to the floor.
    const lift = beat(t,18,24)
    for (let i=0;i<2;i++) {
      const s = i ? -1 : 1
      p[i].add(v(-.17*lift,.23*lift,0))
      p[2+i].lerp(p[i].clone().add(v(-.17,-.12,-s*.19)),lift)
      p[4+i].lerp(p[i].clone().add(v(-.39,-.11,-s*.36)),lift)
      p[4+i].y = Math.max(.33,p[4+i].y)
    }
    return p
  }
  if (fighter==='Suave' || fighter==='Luneta' || fighter==='Missionária') {
    const aim = fighter==='Luneta'
    const p = clip(aim?'cocorinha':'tras',.43)
    const strike = thrust(t,fighter==='Suave',aim)
    if (fighter==='Missionária') {
      const stride = beat(t+10,8,10)
      const step = strike[11].clone().add(v(-.4*stride,.16*stride,0))
      foot(strike,1,step,v(1,0,-.42),v(.07,0,-.04))
    }
    return mix(p,strike,ease((t+(aim?13:21))/10))
  }
  if (fighter==='Vizinho' || fighter==='Piripiri') {
    const late = fighter==='Piripiri'
    const p = clip(late?'presa':'baixa',late?.73:.38)
    return mix(p,bicycle(t,late),ease((t+(late?21:18))/9))
  }
  if (fighter==='Sessenta') {
    const p = sweep('armada',18,23)
    return f.contact==='hit' ? mix(p,thrust(t-14,false),ease((t-4)/10)) : p
  }
  if (fighter==='Tapa de gata') {
    const p = sweep('queixada',19,25)
    const hook = p.map((_,i)=>p[i^1].multiply(v(1,1,-1)))
    // Hook the heel back under the thigh immediately after crossing centre.
    const curl = beat(t-7,7,10)
    for (const j of [11,13]) hook[j].lerp(hook[7],.48*curl)
    return mix(clip('tras',.39),hook,ease((t+22)/11))
  }
  if (fighter==='Montanha' || fighter==='Boiadeiro') {
    const bull = fighter==='Boiadeiro'
    const load = beat(t+9,13,9)
    const drive = beat(t,9,7)
    const p = bull ? stance(.11+.10*drive,.67-.19*load,.59+.57*drive,.05) :
      stance(.06+.39*drive,.72-.16*load+.08*drive,.54*load-.56*drive,1.52*drive)
    if (bull) {
      // Two pawing steps, then lift the head past the point of impact.
      const paw = 2*Math.PI*clamp(f.frame/(start-5))
      const step = p[11].clone().add(v(.21*Math.sin(2*paw),.13*Math.sin(paw)**2,0))
      foot(p,1,step,v(1,0,-.3),v(.07,0,-.04))
    }
    return f.contact==='hit' ? mix(p,thrust(t-14,!bull),ease((t-4)/10)) : p
  }
  if (fighter==='Tchua' || fighter==='Cochilo') {
    const bird = fighter==='Tchua'
    const recover = ease((t-28)/12)
    const p = bird ? stance(0,.75,.09,0) : clip('ponte',.45+.55*recover)
    const answer = f.countered ? ease(t/12)*ease((20-t)/5) : 0
    const hook = f.countered ? beat(t-23,6,12) : 0
    const power = answer+hook
    if (bird) {
      for (const i of [0,1]) {
        const s = i ? -1 : 1
        const spread = ease(f.frame/18)*(1-.78*power)*(1-recover)
        p[2+i].lerp(p[i].clone().add(v(.02,-.02,.3*s)),spread)
        p[4+i].lerp(p[i].clone().add(v(.05,.08,.56*s)),spread)
      }
      p[6].x += .19*power
      p[6].y += .13*power
    }
    const ankle = p[10].clone()
    if (!bird) ankle.lerp(v(.15,.86,.36),.78*ease(f.frame/20)*(1-recover))
    const arc = (bird?-.24:.24)*(Math.sin((t-12)*.35)*answer-Math.sin((t-23)*.35)*hook)
    ankle.lerp(v(bird?.84:.79,bird?1.38:1.07,arc),power)
    foot(p,0,ankle,v(1,power*.23,0),v(.05,.08,.05))
    return p
  }
}
