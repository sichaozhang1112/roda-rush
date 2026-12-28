import { Vector3 } from 'three'
import { MOVES, holdFrame } from './combat.js'

const ease = u => {
  const t = Math.max(0,Math.min(1,u))
  return t*t*(3-2*t)
}
const axis = new Vector3(0,0,1)

// Each clip starts inside the recorded sequence. Transfer from the actual
// support side before lifting the kicking foot, without inserting Ginga.
export function groundKick(f,sample) {
  const {action,t,side} = f
  const from = f.support || f.from
  if (!['pisao','queixadaChao','passando','rasteiraCostas'].includes(action)) return
  const {start,end,frames,leg} = MOVES[action]
  const frame = t*frames
  const p = sample(action,t,side)
  const foot = 1-leg
  const contact = ease(frame/start)*ease((frames-frame)/(frames-end))

  // Aim the captured high point at the game's mid-line. Rotate the whole
  // kicking leg about the hip so the original chamber and arc stay intact.
  if (action!=='rasteiraCostas') {
    const hip = p[6+leg]
    const pitch = (f.lowTarget ? -.88 : -.36)*ease((p[12+leg].y-.55)/.53)*contact
    for (const j of [8,10,12]) p[j+leg].sub(hip).applyAxisAngle(axis,pitch).add(hip)
  }
  if (action==='queixadaChao') {
    for (const q of p) q.y -= .13*contact
  }

  // The root-centred recordings slide under load. Pin the sole and the
  // supporting palm through contact, letting them turn out on recovery.
  const planted = sample(action,(start+end)/(2*frames),side)
  for (const j of [10+foot,12+foot]) p[j].lerp(planted[j],contact)
  if (action!=='passando') {
    const hand = action==='pisao' ? 4 : 5
    planted[hand].y = .14
    p[hand].lerp(planted[hand],contact)
    // The recorded arm straightens here. Keep the bend on the same side
    // when the larger paw shortens the shoulder-to-floor distance.
    if (action==='pisao') p[2].lerp(p[0].clone().lerp(p[4],.5).add(new Vector3(-.1,0,.05)),contact)
  }
  if (frame<start && (from==='negativa' || from==='role')) {
    const entry = holdFrame[from]/MOVES[from].frames
    // Use the captured turn out of Rolê to rise into Martelo Passando.
    const rise = action==='passando' ? (1-entry)*ease(frame/start) : 0
    const base = sample(from,entry+rise,side)
    for (let j=0; j<p.length; j++) {
      let weight = ease(frame/start)
      if (j>=10) weight = j%2===foot ? ease(frame/6) : ease((frame-5)/(start-5))
      p[j].lerp(base[j],1-weight)
    }
  }
  for (const ankle of [p[10],p[11]]) ankle.y = Math.max(.09,ankle.y)
  return p
}
