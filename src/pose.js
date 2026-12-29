import { Vector3 } from 'three'
import { MOVES, gingaPhase, holdFrame, holdTicks, leanRange, tiltRange } from './combat.js'

import { kickPose } from './super-kicks.js'
import { airPose } from './super-air.js'
import { grapplePose } from './grapples.js'
import { victoryPose } from './victory.js'
import { groundKick } from './ground-kicks.js'
import { elbowKick } from './elbow-kicks.js'

const clips = MOTION_CLIPS
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const v = (x,y,z) => new Vector3(x,y,z)

// Fit the captured contact interval to this attack's active frames. Evasions
// move into their low pose quickly, then hold it until the escape window ends.
function sample(action, t, side) {
  const {keys, frames} = clips[action]
  const move = MOVES[action]
  const a = move.start ? move.start/move.frames : .28
  const b = (move.end || move.evade)/move.frames
  const i = t<a ? 0 : t<b ? 1 : 2
  const times = [0,a,b,1]
  const u = clamp((t-times[i])/(times[i+1]-times[i]))
  const frame = keys[i]+(keys[i+1]-keys[i])*u
  const first = frames[Math.floor(frame)], last = frames[Math.ceil(frame)]
  const p = []
  // The rig already mirrors the local depth axis for player two.
  const mirror = side>0 && (action==='lateral' || action==='negativa' || action==='role')
  for (let j=0; j<14; j++) {
    const k = 3*(mirror ? j^1 : j)
    const joint = v().fromArray(first,k).lerp(v().fromArray(last,k),frame%1).multiplyScalar(.001)
    if (mirror) joint.z *= -1
    p.push(joint)
  }
  if (move.damage) {
    // Step into contact. Tilt high kicks down towards the shorter fighters'
    // faces around the hip, keeping the lengths of both leg segments intact.
    const reach = ease(t/a)*ease((1-t)/(1-b))
    for (let j=0; j<2; j++) {
      const toe = p[12+j], hip = p[6+j]
      const tilt = action==='martelo' ? .65 : .31
      const turn = -tilt*reach*ease((toe.y-1.35)/.35)*ease((toe.x-.28)/.27)
      for (let k=8; k<=12; k+=2) {
        p[k+j].sub(hip).applyAxisAngle(v(0,0,1),turn).add(hip)
      }
    }
    for (const joint of p) joint.x += .17*reach
  }
  return p
}

// These transfers start with weight already on the hands. Skip the standing
// approach, rejoining the capture at its usual contact frame.
const supportedEntry = { Manteiga:9, carnaval:8, Boneca:9, Corujinha:5, Alma:7, Montanha:8, Reverso:9 }

export function stepsIntoKick(f) {
  return f.signature?.name==='Vizinho' || f.signature?.name==='Espiã'
}

function signaturePose(p, f) {
  const {signature,action,t,side} = f
  const {name} = signature
  const move = MOVES[action]
  const frame = t*move.frames, start = move.start || 10, end = move.end || move.evade
  const reach = ease(frame/start)*ease((move.frames-frame)/(move.frames-end))
  const across = (.5-clamp((frame-start)/(end-start)))*reach
  // Rotate the whole kicking leg about its hip. Fold the knee for short arcs.
  function swing(i, yaw, pitch=0) {
    const hip = p[6+i]
    for (let j=8+i; j<=13; j+=2) {
      p[j].sub(hip).applyAxisAngle(v(0,1,0),yaw).applyAxisAngle(v(0,0,1),pitch).add(hip)
    }
  }
  function tuck(i, amount) {
    if (!amount) return
    const hip = p[6+i], knee = p[8+i], ankle = p[10+i], toe = p[12+i]
    const offset = hip.clone().sub(ankle)
    offset.y = 0
    ankle.addScaledVector(offset,amount)
    toe.addScaledVector(offset,amount)
    knee.lerp(hip.clone().lerp(ankle,.5),.8)
  }

  if (name==='Mascote') swing(0,.48*across,.11*reach)
  if (name==='Sessenta') swing(0,.57*across)
  if (name==='Facão') swing(1,-.54*across)
  if (name==='Lagartixa') swing(1,.48*across)
  if (name==='Reverso' || name==='Muralha') {
    const i = name==='Reverso' ? 1 : 0
    swing(i,(i ? .33 : -.31)*across)
    tuck(i,.15*reach)
  }
  if (name==='Luneta' || name==='Missionária') {
    swing(0,0,-.11*reach)
    const leg = p[10].clone().sub(p[6])
    leg.setLength(Math.max(0,.80-leg.length())*reach)
    for (const j of [10,12]) p[j].add(leg)
    p[8].lerp(p[6].clone().lerp(p[10],.5),.88*reach)
    p[13].sub(p[11]).applyAxisAngle(v(0,1,0),.72*reach).add(p[11])
  }
  if (stepsIntoKick(f)) {
    const step = clamp(frame/5)
    const foot = name==='Vizinho' ? v(-.26,0,0) : v(0,0,-side*.23)
    foot.multiplyScalar(1-step)
    foot.y = .18*Math.sin(Math.PI*step)
    p[11].add(foot)
    p[13].add(foot)
    if (step<1) p[9].lerp(p[7].clone().lerp(p[11],.5),.6)
    // Vizinho closes distance with the step and keeps a shorter leg extension.
    if (name==='Vizinho') tuck(0,.11*reach)
    if (name==='Espiã') swing(0,side*.18*reach)
  }
  if (name==='Tapa de gata' || name==='Suave') {
    const lean = name==='Tapa de gata' ? v(-.13,-.06,0) : v(0,-.05,.12*side)
    for (let i=0; i<8; i++) p[i].addScaledVector(lean,reach)
  }
  if (name==='Tchua' || name==='Passarinho') {
    tuck(name==='Tchua' ? 0 : 1,.25*ease((frame-end)/6))
  }
  if (name==='Lampião') tuck(side>0 ? 0 : 1,.25*(1-ease(frame/15)))
  if (name==='Piripiri' || name==='Ninho' || name==='Montanha') {
    const low = name==='Montanha' ? .08 : name==='Piripiri' ? .13 : .19
    for (let j=0; j<8; j++) p[j].y -= low*ease((move.frames-frame)/(move.frames-end))
    if (name==='Ninho') tuck(1,.24*reach)
  }
  if (name==='Águia' || name==='Foguetinho') {
    // The last foot leaves on frame 14 and lands again on frame 29.
    const u = clamp((frame-14)/15), flight = 4*u*(1-u)
    const high = name==='Águia'
    for (const joint of p) joint.y += (high ? .21 : -.11)*flight
    if (high) swing(0,0,-.13*flight)
  }
  if (name==='Boiadeiro' || name==='Águia') {
    const load = .11*Math.sin(Math.PI*clamp(frame/11))
    for (let j=0; j<8; j++) p[j].y -= load
  }
  if (name==='Corujinha') swing(0,0,.64*across)
  if (name==='Boneca') {
    // Change support from the handstand, leaving the other foot overhead.
    p[4].lerp(v(.39,.14,.26),1-ease((frame-end)/7))
    swing(0,0,frame<start ? 1.04-.58*reach : .92*across)
  }
  if (name==='carnaval') {
    const pull = 1-ease(frame/start)
    p[5].lerp(v(-.25,.14,-.32),pull)
    p[3].lerp(p[1].clone().lerp(p[5],.5),.92*pull)
    for (const i of [0,1]) tuck(i,.55*pull)
  }
}

// Roll the captured bridge over one hand and foot. Their local coordinates
// cancel the lateral travel while the free limbs swing over the body.
function leao(t, side) {
  const p = sample('ponte',21/MOVES.ponte.frames,side)
  const {frames,travel,shift} = MOVES.leao
  const u = clamp(t*frames/travel)
  const progress = ease(u), angle = Math.PI*progress
  const turn = Math.cos(angle), lift = Math.sin(angle)
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    const shoulder = p[i] = v(-.36,.54-s*side*.196*lift,s*.196*turn)
    const hip = p[6+i] = v(.08,.63-s*side*.095*lift,s*.095*turn)
    const hand = p[4+i], ankle = p[10+i], toe = p[12+i]
    hand.y = .14
    ankle.y = toe.y = .09
    if (s===side) {
      for (const joint of [hand,ankle,toe]) joint.z -= side*shift*u
    } else {
      hand.lerp(v(-.47,.14,side*.24),progress)
      hand.y += .93*lift
      hand.z += s*.32*Math.sin(2*angle)
      ankle.lerp(v(.38,.09,side*.31),progress)
      ankle.x += .29*lift
      ankle.y += .46*lift
      toe.copy(ankle).add(v(.15,0,s*.1*turn))
    }
    p[2+i] = shoulder.clone().lerp(hand,.5).add(v(.07,0,s*.05*turn))
    p[8+i] = hip.clone().lerp(ankle,.5).add(v(.06*turn,.03*turn-s*side*.06*lift,s*.03*turn+side*.12*lift))
  }
  return p
}

// Recover a bent limb when interpolating between two opposing poses. The
// measured elbow/knee determines which side of the limb it bends towards.
export function bend(a, joint, b, length, transfer=false) {
  const middle = a.clone().lerp(b,.5)
  const axis = b.clone().sub(a).normalize()
  const offset = joint.clone().sub(middle)
  offset.addScaledVector(axis, -offset.dot(axis))
  const radius = Math.sqrt(Math.max(0, length*length - a.distanceToSquared(b)*.25))
  if (transfer || radius > offset.length()) joint.copy(middle).add(offset.setLength(radius))
}

// https://www.capoeirahub.cn/#action/ginga shows a 70-frame cycle at 30 Hz.
// Each half starts in parallel, sends one leg back, plants it and returns.
// Phase is in reference frames so changing actions never restarts the step.
export function ginga(phase) {
  const p = []
  const angle = phase * Math.PI / 35
  const sway = Math.sin(angle)
  const beat = phase % 35
  const back = ease(beat/14) * ease((35-beat)/13)
  const x = .07 - .23*back
  const y = .735 + .084*Math.sin(2*angle)**2
  const z = -.24*sway

  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    const step = s*sway > 0 ? back : 0
    const lift = 4*step*(1-step)
    p[10+i] = v(.24-.79*step, .09+.105*lift, s*(.41-.57*step))
    p[12+i] = p[10+i].clone().add(v(.18,0,s*.055))
    p[6+i] = v(x-.05*s*sway, y-.014*s*sway, z+s*.113)
    p[8+i] = p[6+i].clone().lerp(p[10+i],.5).add(v(.10,0,s*.043))
    bend(p[6+i],p[8+i],p[10+i],.43)

    // The arm on the retreating side guards the face. The other sweeps back
    // for balance. Let the shoulders follow the weight transfer a little later.
    const guard = ease(.5+.72*s*Math.sin(angle-.32))
    const arc = 4*guard*(1-guard)
    const turn = 2*guard-1
    p[i] = v(x+.15+.11*turn, y+.422+.032*turn, z+.08*sway+s*(.205-.025*turn*turn))
    const upper = v(-.17+.45*guard, -.23+.21*guard-.072*arc, s*(.08+.14*arc))
    const lower = v(-.15+.29*guard+.22*arc, -.225+.35*guard, s*(.06-.27*guard+.16*arc))
    p[2+i] = p[i].clone().add(upper.setLength(.30))
    p[4+i] = p[2+i].clone().add(lower.setLength(.28))
  }
  return p
}

// Keep the weight transfer local to the rig. The captured palms and soles
// stay on the floor, even when the player leans against a straight leg.
function balance(p, {action, hold, lean=0, tilt=0}) {
  const hips = p[6].clone().lerp(p[7],.5)
  const spine = p[0].clone().lerp(p[1],.5).sub(hips)
  const shift = v(lean*leanRange,0,tilt*tiltRange)
  // Baixa has a nearly straight rear leg. Pivot more and travel less.
  const travel = action==='baixa' ? .43 : .74
  const axis = spine.clone().cross(shift).multiplyScalar((1-travel)/spine.lengthSq())
  const angle = axis.length()
  axis.normalize()
  shift.multiplyScalar(travel)
  const breath = Math.sin(Math.PI*(hold-1)/(holdTicks-1))**2
  shift.y = .012*breath-.7*shift.lengthSq()

  const supports = [], fixed = new Set()
  for (const i of [0,1,6,7]) {
    const root = p[i], joint = p[i+2], end = p[i+4]
    const toe = i>=6 && p[i+6]
    if (toe ? Math.min(end.y,toe.y)>.13 : end.y>.18) continue
    fixed.add(end)
    if (toe) fixed.add(toe)
    const a = root.distanceTo(joint), b = joint.distanceTo(end)
    const reach = root.distanceTo(end)
    supports.push({root,joint,end,a,b,limit:reach+.68*(a+b-reach)})
  }
  for (const q of p) {
    if (!fixed.has(q)) q.sub(hips).applyAxisAngle(axis,angle).add(hips)
  }
  // Lower the pelvis only as far as needed to retain a bend in each limb.
  for (const {root,end,limit} of supports) {
    const dx = root.x+shift.x-end.x, dz = root.z+shift.z-end.z
    const rise = Math.sqrt(Math.max(0,limit*limit-dx*dx-dz*dz))
    shift.y = Math.min(shift.y,end.y+rise-root.y)
  }
  for (const q of p) if (!fixed.has(q)) q.add(shift)
  for (let i=0; i<2; i++) {
    const root = p[6+i], joint = p[8+i], end = p[10+i], toe = p[12+i]
    const lift = .09-Math.min(end.y,toe.y)
    if (fixed.has(end) || lift<=0) continue
    supports.push({root,joint,end,a:root.distanceTo(joint),b:joint.distanceTo(end)})
    end.y += lift
    toe.y += lift
  }
  // Solve for the elbow or knee on the captured side of the limb,
  // preserving the two measured segment lengths independently.
  for (const {root,joint,end,a,b} of supports) {
    const line = end.clone().sub(root)
    const distance = line.length()
    line.normalize()
    const along = (a*a-b*b+distance*distance)/(2*distance)
    joint.sub(root)
    joint.addScaledVector(line,-line.dot(joint))
    joint.setLength(Math.sqrt(Math.max(0,a*a-along*along)))
    joint.add(root).addScaledVector(line,along)
  }
}

export function pose(f, time) {
  const {action, t} = f
  const phase = f.ginga ?? gingaPhase(f.face,time)
  const p = ginga(phase)
  if (action==='idle' || action==='walk') return p
  let strength = 1
  if (MOVES[action]) {
    // Leão is already chest-down. Join Rolê at the two-hand plant, skipping
    // the seated Negativa entry and easing back into the recorded timing.
    let timeInClip = t
    if (action==='role' && f.from==='leao') {
      const turn = clamp(t*MOVES.role.frames/holdFrame.role)
      timeInClip += 18/MOVES.role.frames*(1-turn)**1.5
    }
    if (action==='compasso' && ['negativa','cocorinha','role','baixa','lateral','presa'].includes(f.from)) {
      // From low support the standing part of the entry has already happened.
      const contact = MOVES.compasso.start/MOVES.compasso.frames
      if (t<contact) timeInClip = (t+contact)/2
    }
    const plant = supportedEntry[f.signature?.name]
    if (plant) {
      const move = MOVES[action]
      const contact = move.start ? move.start/move.frames : .28
      if (t<contact) timeInClip = t+plant/move.frames*(1-t/contact)
    } else if (stepsIntoKick(f)) {
      // Plant the extra step before the other foot leaves the floor.
      const {frames,start} = MOVES.martelo
      const frame = t*frames
      if (frame<start) timeInClip = (frame<5 ? frame/5 : 1+(frame-5)*(start-1)/(start-5))/frames
    }
    const clip = action==='leao' ? leao(t,f.side || 1) :
      MOVES[action].leg!==undefined ? groundKick(f,sample) || elbowKick(f,sample) :
      sample(action,timeInClip,f.side)
    if (f.signature) signaturePose(clip,f)
    // The rig blends a linked move from the actual previous pose. Inserting
    // Ginga here would pull a cartwheel upright before Queda de Rins.
    const entry = f.from ? 1 : ease(t/.16)
    strength = entry*ease((1-t)/.22)
    if (!strength) return p
    p.forEach((joint,i)=>joint.lerp(clip[i],strength))
  } else if (action === 'super' || action === 'caught') {
    if (f.superMove.kind==='throw' || f.superMove.fighter==='Minha Velha') return grapplePose(f,sample)
    const clip = kickPose(f,sample) || airPose(f,sample)
    strength = ease((f.superMove.frames-f.frame)/10)
    p.forEach((joint,i)=>joint.lerp(clip[i],strength))
  } else if (action === 'hurt') {
    const kickback = 1-ease(t)
    p[0].lerp(v(-.29,1.25,.14),kickback)
    p[1].lerp(v(-.11,1.28,-.22),kickback)
    p[2].lerp(v(-.34,.96,.34),kickback)
    p[3].lerp(v(.06,1.01,-.28),kickback)
    p[4].lerp(v(-.08,.83,.35),kickback)
    p[5].lerp(v(.29,1.13,-.17),kickback)
  } else if (action === 'win') {
    const celebration = victoryPose(f,sample)
    p.forEach((joint,i)=>joint.copy(celebration[i]))
  } else if (action === 'ko') {
    const k = ease(t*1.45)
    const end = [[-.54,.17,.18],[-.54,.19,-.18],[-.27,.1,.36],[-.8,.1,-.31],[.01,.10,.42],[-1.1,.1,-.36],
      [-.04,.16,.1],[-.04,.16,-.1],[.34,.38,.2],[.4,.14,-.1],[.61,.09,.22],[.85,.09,-.17]]
    for (let i=0; i<12; i++) p[i].lerp(v(...end[i]),k).y += .14*Math.sin(k*Math.PI)
  }
  for (let i=0; i<2; i++) {
    const ankle = p[10+i], toe = p[12+i]
    // A paw extends past its wrist. Lift the joint for hand plants and
    // flatten the sole near the floor while retaining the kicking foot's arc.
    p[4+i].y = Math.max(.14,p[4+i].y)
    const direction = toe.clone().sub(ankle).setLength(.19)
    const ground = strength*(1-ease((toe.y-.05)/.12))
    ankle.y += (.09-ankle.y)*ground
    direction.y = Math.max(.09-ankle.y,direction.y*(1-ground))
    toe.copy(ankle).add(direction)
    bend(p[6+i], p[8+i], ankle, .402)
    bend(p[i], p[2+i], p[4+i], .266)
  }
  if (f.hold) balance(p,f)
  return p
}
