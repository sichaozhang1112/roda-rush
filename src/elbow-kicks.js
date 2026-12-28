import { Vector3 } from 'three'
import { MOVES, holdFrame } from './combat.js'

const v = (x,y,z) => new Vector3(x,y,z)
const mid = (a,b) => a.clone().lerp(b,.5)
function ease(t) {
  const u = Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}

// Preserve the measured bend plane while the hands and supporting foot
// stay fixed. The two segments meet over the midpoint of the chord.
function bend(p,j,length) {
  const a = p[j], b = p[j+4], joint = p[j+2]
  const axis = b.clone().sub(a).normalize()
  const center = mid(a,b)
  joint.sub(center)
  joint.addScaledVector(axis,-axis.dot(joint))
  joint.setLength(Math.sqrt(Math.max(0,length*length-a.distanceToSquared(b)/4))).add(center)
}

export function elbowKick(f,sample) {
  const {action,t,side} = f
  const {start,end,frames,leg} = MOVES[action]
  const frame = t*frames
  const high = action==='escorpiao', low = action==='cortaCapim'
  const support = 1-leg
  const release = ease((frame-end-4)/(frames-end-5))
  const load = ease(frame/8)*(1-release)
  const drive = ease(frame/start)*(1-release)
  // Use Queda de Rins (capture 26) for the planted entry and recovery.
  const p = sample('rins',(holdFrame.rins+10*release)/MOVES.rins.frames,0)
  const kick = sample(action,t,side)
  const hip = mid(p[6],p[7])
  const offset = mid(kick[6],kick[7]).sub(hip)
  if (action==='chuteChao') offset.y = .10
  offset.multiplyScalar(drive)
  hip.add(offset)
  const chest = mid(p[0],p[1])
  const shift = chest.clone().sub(hip).setLength(.456).add(hip).sub(chest)
  for (let i=0; i<2; i++) {
    p[6+i].add(offset)
    p[i].add(shift)
    p[4+i].y = .14
    if (i===1) p[3].lerp(hip,.35*drive)
    bend(p,i,.28)
  }

  // Pin the bracing ankle at its captured contact position, leaving room
  // beside the supporting leg for the sweep to pass.
  const plant = sample(action,(start+end)/(2*frames),side)[10+support]
  plant.y = .09
  plant.z += .16
  if (high) plant.x -= .13
  p[10+support].lerp(plant,load)
  p[12+support].lerp(plant.add(v(.17,0,.08)),load)
  bend(p,6+support,.42)

  const ankle = kick[10+leg], toe = kick[12+leg]
  const tip = toe.clone().sub(ankle).setLength(.19)
  if (high) {
    // Capture 216 tucks the heel over the hip. Drive the hook across the
    // centre line at head height before following its descending arc.
    const snap = ease((frame-start+7)/7)*(1-ease((frame-end)/6))
    ankle.x += (.82-ankle.x)*snap
    ankle.y += .08*snap
    ankle.z += (.65*ankle.z-.13)*snap
    tip.lerp(v(.18,.06,-.02),snap)
  } else if (low) {
    // Keep the lateral arc from capture 47 just clear of the floor.
    ankle.x += .10*drive
    ankle.y = Math.max(.10,ankle.y-.08*drive)
    tip.y = Math.max(.09-ankle.y,tip.y)
  } else {
    // Capture 209 starts the push seated. The elbow balance
    // raises its horizontal line to the opponent's middle.
    ankle.y += .32*drive
    kick[8+leg].y += .32*drive
  }
  p[8+leg].lerp(kick[8+leg],load)
  p[10+leg].lerp(ankle,load)
  p[12+leg].lerp(ankle.add(tip),load)
  // The original stance rotates farther than the planted pelvis can.
  // Limit the reach without changing the path of the foot around the hip.
  const reach = p[10+leg].clone().sub(p[6+leg])
  if (reach.length()>.836) {
    const correction = reach.clone().setLength(.836).sub(reach)
    p[10+leg].add(correction)
    p[12+leg].add(correction)
  }
  bend(p,6+leg,.42)
  return p
}
