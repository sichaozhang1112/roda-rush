import { CubicInterpolant, Vector3 } from 'three'

const v = (x,y,z=0) => new Vector3(x,y,z)
const mix = (a,b,t) => a+(b-a)*t
function beat(frame,start,end) {
  const u = Math.max(0,Math.min(1,(frame-start)/(end-start)))
  return u*u*(3-2*u)
}

// Each rig faces its own +X. Both rigs share depth, including on a rotating
// throw, so a grip can be specified once and reflected for the other player.
const opposite = (point,d) => v(d-point.x,point.y,point.z)
const pair = fn => [fn(1),fn(-1)]

function body(hip,lean,yaw,hands,feet) {
  return {hip,lean,yaw,hands,feet}
}

// Keep a planted endpoint at floor height. The bend plane follows the torso
// through an inversion instead of always sending the knee toward the camera.
function limb(base,end,pole,length,floor) {
  end.y = Math.max(floor,end.y)
  const axis = end.clone().sub(base)
  if (axis.length()>2*length) {
    if (end.y===floor && Math.abs(axis.y)<2*length) {
      const y = axis.y
      axis.setY(0).setLength(Math.sqrt(4*length*length-y*y)).setY(y)
    } else axis.setLength(2*length)
    end.copy(base).add(axis)
  }
  const bend = Math.sqrt(Math.max(0,length*length-axis.lengthSq()/4))
  axis.normalize()
  pole.addScaledVector(axis,-axis.dot(pole)).setLength(bend)
  const middle = base.clone().lerp(end,.5)
  if (middle.y+pole.y<.07) {
    // A landing stops the elbow or knee against the ground. Rotate the
    // bend around the limb axis to keep both segment lengths unchanged.
    const tangent = axis.clone().cross(v(0,1)).normalize()
    const up = tangent.clone().cross(axis)
    const y = (.07-middle.y)/up.y
    const span = Math.sqrt(Math.max(0,bend*bend-y*y))
    return middle.addScaledVector(up,y).addScaledVector(tangent,pole.dot(tangent)>0 ? span : -span)
  }
  return middle.add(pole)
}

function axes(lean,yaw,bank=0) {
  const up = v(Math.sin(lean)*Math.cos(yaw),Math.cos(lean),Math.sin(lean)*Math.sin(yaw))
  const side = v(-Math.sin(yaw),0,Math.cos(yaw))
  if (bank) {
    const axis = v(1,0)
    up.applyAxisAngle(axis,bank)
    side.applyAxisAngle(axis,bank)
  }
  return {up,side}
}

function joints({hip,lean,yaw,bank,hands,feet},release) {
  // Stand back up only after the landing silhouette has read.
  hip.lerp(v(0,.76),release)
  lean = mix(lean,.24,release)
  yaw *= 1-release
  const {up,side} = axes(lean,yaw,bank)
  const front = up.clone().cross(side)
  const p = []
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    p[i] = hip.clone().addScaledVector(up,.456).addScaledVector(side,.196*s)
    p[6+i] = hip.clone().addScaledVector(side,.10*s)
    const hand = p[4+i] = hands[i].lerp(v(.37,1.04+.19*s,.23*s),release)
    const foot = p[10+i] = feet[i].lerp(v(.2*s,.09,.32*s),release)
    const elbow = side.clone().multiplyScalar(s).addScaledVector(up,.25).addScaledVector(front,-.25)
    // Keep the elbows outside the grip as the rolling shoulder passes under it.
    if (bank) elbow.z += 1.5*s*Math.abs(bank)
    p[2+i] = limb(p[i],hand,elbow,.29,.14)
    p[8+i] = limb(p[6+i],foot,front.clone().addScaledVector(side,.45*s),.419,.09)
    const toe = foot.clone().sub(p[8+i]).setLength(.19)
    toe.lerp(v(.18,0,.055*s),1-beat(foot.y,.09,.35)).setLength(.19)
    p[12+i] = foot.clone().add(toe)
    p[12+i].y = Math.max(.09,p[12+i].y)
  }
  return p
}

function owl(t,d,miss,caught) {
  const tuck = beat(t,-26,-6), launch = beat(t,0,13)
  const flip = beat(t,10,23), fold = beat(t,18,40), fall = beat(t,27,47)
  const grip = v(d*.42,1.12+.14*launch-.37*flip-.45*fall,.04)
  if (caught) {
    // Keep the standing partner on both feet until the owl is upside down.
    return body(v(.05-.09*fold,.80-.16*fold,-.05),.24+1.18*fold,-.42*fold,
      [opposite(grip,d),v(.38+.24*fold,1.12-.83*fold,-.36)],
      [v(.18,.09,.36),v(-.15,.09,-.36)])
  }
  if (miss) {
    // The hands miss the grip. Carry the lifted knee into a solo forward roll.
    const dive = beat(t,0,15), vault = Math.sin(Math.PI*dive)
    return body(v(.18+.22*dive,.72+.34*vault,.22*dive),.20+1.7*dive,.58*dive,
      pair(s=>v(.62,1.12-.98*dive,.28*s)),
      [v(.2-.56*dive,.48+.36*dive,.15),v(-.16,.09+.64*dive,-.22)])
  }
  // Knee up, side-on flight, inverted hang, then the back reaches the floor.
  const hip = v(.18*tuck+(d*.46-.18)*launch,.78-.06*tuck+.64*launch-1.15*fall,.13*flip)
  const lean = .20-1.72*launch-1.27*flip+1.22*fall
  const yaw = 1.02*launch-.82*flip-.2*fall
  const hands = pair(s=>v(.30,1.17,.38*s).lerp(v(.22,1.22,.12*s),tuck)
    .lerp(grip.clone().add(v(-.025*s,0,.056*s)),beat(t,-6,4)))
  const feet = pair(s=>{
    const arc = beat(t,s===1 ? 0 : 4,s===1 ? 16 : 20)
    return v(s===1 ? .20 : -.16,s===1 ? .09+.39*tuck : .09,s*.22)
      .lerp(v(d*.73,1.98+.09*s,.34*s),arc)
      .lerp(v(d*.80+.08*s,.76+.11*s,.25*s),fall)
  })
  return body(hip,lean,yaw,hands,feet)
}

// 追月: time from the grip, hip XYZ relative to the pair midpoint, forward
// pitch, then each ankle's X offset and height. The wolf also banks the
// shoulders, turns around the grip and scissors the legs on separate arcs.
function flight(keys) {
  return new CubicInterpolant(keys.map(k=>k[0]),keys.flatMap(k=>k.slice(1)),keys[0].length-1)
}

const wolf = flight([
  // Hip and pitch         Ankles X/Y          Yaw, bank, ankle Z offsets
  [ 0,-.48,.74,-.08, .35,  .24,.09,-.20,.09,   0,   0,    .16,-.16],
  [ 6,-.42,.74,-.30,1.18,  .18,.09,-.63,.91,  .67,-.48,  .35,-.42],
  [10,-.32,.95,-.51,1.68, -.40,.79,-.51,1.49, .68,-.72,  .18,-.37],
  [14,-.17,1.11,-.63,2.32,-.37,1.80,-.34,1.70,.33,-.98,  .15,-.27],
  [17,-.01,1.12,-.68,3.12, .09,1.94,-.47,1.56,-.16,-1.02,-.16,-.37],
  [21, .14,.84,-.58,4.28,  .28,.92, .36,1.12,-1.0,-.48, -.56,-.34],
  [26, .12,.34,-.43,5.25,  .48,.10, .24,.21, -.42,-.34,  .05,-.25],
  [31, .04,.22,-.23,4.97,  .26,.58, .31,.27,   0,   0,    .16,-.16],
  [35,-.04,.22,-.20,4.87,  .02,.87, .26,.52,   0,   0,    .16,-.16],
  [39,-.05,.22,-.20,4.84,  .23,.43, .34,.16,   0,   0,    .16,-.16],
  [43, .08,.22,-.24,4.81,  .43,.23, .32,.11,   0,   0,    .16,-.16],
  [47, .32,.21,-.27,4.79,  .64,.09, .56,.09,   0,   0,    .16,-.16],
])
const partner = flight([
  [ 0,-.52,.78, .07, .12, .21,.09,-.18,.09],
  [14,-.52,.78, .16, .10, .21,.09,-.18,.09],
  [21,-.52,.78, .18, .16, .21,.09,-.18,.09],
  [26,-.49,.74, .19, .47, .18,.09,-.21,.09],
  [31,-.41,.74, .20,1.12, .10,.09,-.43,.34],
  [35,-.22,1.02,.21,1.86,-.50,.95,-.68,1.11],
  [39, .02,1.10,.23,2.83, .09,1.86,-.54,1.45],
  [43, .46,.82, .35,3.98, .46,1.29, .34,1.09],
  [47, .96,.23, .43,5.03, .47,.14, .61,.24],
])

function moon(t,d,miss,caught) {
  const a = wolf.evaluate(t), b = partner.evaluate(t)
  const [x,y,z,pitch,ax,ay,bx,by,yaw=0,bank=0,az=.16,bz=-.16] = caught ? b : a
  const hip = v(d/2+x,y,z)
  const feet = [v(hip.x+ax,ay,z+az),v(hip.x+bx,by,z+bz)]
  const reach = beat(t,-19,0)
  const grip = pair(s=>v(.29,.91,.31*s).lerp(v(d/2,1.19,.196*s),reach))
  if (t<0 && !caught) {
    hip.y -= .16*(1-reach)
    return body(hip,.70-.35*reach,0,grip,feet)
  }
  if (miss) {
    const u = beat(t,0,21)
    const roll = pitch - 2*Math.PI
    hip.x = .14+.53*u
    hip.y -= .18*beat(t,3,11)*(1-beat(t,20,26))
    hip.z = -.08-.1*u
    feet[0].z = hip.z+.16
    feet[1].z = hip.z-.16
    const hands = pair(s=>grip[s>0?0:1].lerp(v(.91,.14,.26*s),beat(t,0,10)))
    return body(hip,roll,0,hands,feet)
  }
  if (caught) {
    const plant = 1-beat(t,26,31)
    feet[0].lerp(v(d/2-.31,.09,.32),plant)
    feet[1].lerp(v(d/2-.70,.09,0),plant)
  }
  // Pair the wrists between corresponding shoulders. As the wolf turns,
  // the two grips tilt together while the standing player's feet stay put.
  const [wx,wy,wz,wa] = a
  const [px,py,pz,pa] = b
  const {up,side} = axes(wa,a[8],a[9])
  const shoulder = v(d/2+wx,wy,wz).addScaledVector(up,.456)
  const other = v(d/2-px-.456*Math.sin(pa),py+.456*Math.cos(pa),pz)
  const hands = pair(s=>{
    const hold = shoulder.clone().addScaledVector(side,.196*s).lerp(other.clone().add(v(0,0,.196*s)),.5)
    const h = caught ? opposite(hold,d) : hold
    return h.lerp(v(hip.x-.08,.14,z+.42*s),beat(t,39,47))
  })
  // One sole supports the other hip as the second pair of feet leaves.
  if (!caught) feet[0].lerp(v(d/2-px,py-.13,pz-.11),beat(t,26,31)*(1-beat(t,35,40)))
  return {hip,lean:pitch-2*Math.PI,yaw,bank,hands,feet}
}

function seated(t,d,miss,caught) {
  const invite = beat(t,-26,-6), sit = beat(t,1,26), tip = beat(t,11,47)
  // The bait only catches a pursuing mid kick. The caught ankle follows the
  // seated player's hands while the other foot stays down.
  const ankle = v(d*.54-.13*sit,.84-.44*sit,.12)
  if (caught) {
    return body(v(.06,.79-.59*tip),-.18-1.20*tip,.23*tip,
      pair(s=>v(.3-.68*tip,1.12-.98*tip,s*(.24+.16*tip))),
      [opposite(ankle,d),v(-.10+.56*tip,.09,-.28)])
  }
  const hands = pair(s=>v(.32+.22*invite,.94-.12*invite,.4*s)
    .lerp(miss ? v(.05,.14,.36*s) : ankle.clone().add(v(.04*s,0,.08*s)),beat(t,0,8)))
  return body(v(.08,.5-.08*invite-.22*sit),.5-.26*sit,0,hands,
    pair(s=>v(.20+.27*sit,.09,.26*s)))
}

function standing(t,d,miss,caught,name) {
  const rhino = name==='Muralha', fox = name==='Lampião'
  const enter = beat(t,-26,0), close = beat(t,0,12), turn = beat(t,10,32)
  const fall = beat(t,28,47), rise = turn*(1-fall)
  const knee = Math.sin(Math.PI*enter)
  const height = rhino ? .48+.29*close : .78-.17*enter
  if (miss) {
    const lunge = beat(t,0,12)
    return body(v(.25+.13*lunge,height-.24*lunge,rhino ? 0 : fox ? -.24 : .24),
      .39+.64*lunge,(fox ? -.8 : .48)*lunge,
      pair(s=>v(.71-.10*lunge,.95-.71*lunge,s*(.35-.23*lunge))),
      [v(.47,.09,.27),v(-.12,.09,-.32)])
  }
  const depth = rhino ? .29 : fox ? -.36 : .35
  const pivot = v(.05+.26*enter+(rhino ? .04 : .15)*close-.15*fall,
    height+(rhino ? .08 : -.14)*rise-.14*fall,depth*enter)
  // A side trip, a low passing step and a planted shoulder lift have
  // different fulcrums. The receiver follows that fulcrum before release.
  const load = v(.03+.15*close+(rhino ? .31 : .13)*rise-.15*fall,
    .78+(rhino ? .59 : fox ? .17 : .08)*rise-.56*fall,-depth*(.3*close+.6*turn))
  const tilt = fox ? .20+1.34*turn : .20-(rhino ? 1.61 : 1.20)*turn-(rhino ? .14 : .53)*fall
  const twist = fox ? .69*turn : -.55*turn
  if (caught) {
    const legs = pair(s=>v(.14*s,.09,.28*s)
      .lerp(v(.49+.12*s,rhino ? 1.81+.14*s : .52+.33*s,s*.34),turn)
      .lerp(v(fox ? -.54 : .57,.10,.31*s),fall))
    return body(load,tilt,twist,pair(s=>v(.42,1.10,.22*s)
      .lerp(v(.35,load.y+.33,.49*s),turn)
      .lerp(v(fox ? .51 : -.22,.14,.47*s),fall)),legs)
  }
  const arms = pair(s=>{
    const open = rhino ? v(.40,.91,.70*s) : v(.48,1.09,.35*s)
    if (fox && s===1) open.lerp(v(.28,1.56,.08),knee)
    const hold = opposite(load,d).add(v(-.05,rhino ? .08 : .24,.20*s))
    return open.lerp(hold,beat(t,-7,12)).lerp(v(.49,.47,.4*s),fall)
  })
  const feet = rhino ? [v(.35,.09,.53),v(.19,.09,.04)] :
    [v(.10+.37*enter+.33*close,.09+.40*knee,depth+.14),v(-.12+.26*close,.09,depth-.29)]
  return body(pivot,.18+.30*enter+.55*fall,(fox ? .58 : rhino ? .22 : -.39)*enter+(rhino ? 1.1 : .48)*turn,arms,feet)
}

export function grapplePose(f,sample) {
  const {fighter,start,end,frames,kind} = f.superMove
  // Stay in the invitation until the full counter window has elapsed.
  let t = f.frame-start
  if (kind==='bait' && !f.grabbed && t>0) t = Math.max(0,f.frame-end)*36/(frames-end)
  const d = f.grabbed ? f.grabDistance : 1.25
  const miss = !f.grabbed && t>0, caught = f.action==='caught'
  const move = fighter==='Vizinho' ? moon : fighter==='Corujinha' ? owl : fighter==='Minha Velha' ? seated : standing
  const state = move(t,d,miss,caught,fighter)
  if (miss && move!==moon && t<8) {
    const start = move(0,d,false,false,fighter), hold = 1-beat(t,0,8)
    state.hip.lerp(start.hip,hold)
    state.lean = mix(state.lean,start.lean,hold)
    state.yaw = mix(state.yaw,start.yaw,hold)
    for (let i=0; i<2; i++) {
      state.hands[i].lerp(start.hands[i],hold)
      state.feet[i].lerp(start.feet[i],hold)
    }
  }
  // Hold the impact silhouette on ticks 47 through 55, then disengage.
  const release = miss ? beat(t,17,36) : beat(t,55,70)
  if (move===moon && !miss) state.hip.z += (caught ? .44 : -.44)*Math.sin(Math.PI*release)
  const p = joints(state,release)
  if (move===owl && miss) {
    const roll = sample('role',.30+.7*beat(t,8,36),-1)
    p.forEach((joint,j)=>joint.lerp(roll[j],beat(t,7,17)))
    for (const j of [4,5,10,11,12,13]) p[j].y = Math.max(j<6 ? .14 : .09,p[j].y)
  }
  if (f.side<0) return p.map((_,i)=>{
    const joint = p[i^1]
    joint.z *= -1
    return joint
  })
  return p
}
