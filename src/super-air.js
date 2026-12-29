import { Vector3 } from 'three'

const v = (x,y,z) => new Vector3(x,y,z)
const {sin,cos,PI} = Math
const clamp = x => Math.max(0,Math.min(1,x))
const ease = x => clamp(x)**2*(3-2*clamp(x))
const arc = (angle,y,r) => v(r*cos(angle),y,r*sin(angle))
const flight = u => 4*clamp(u)*(1-clamp(u))
const mix = (a,b,t) => a.map((p,i)=>p.lerp(b[i],ease(t)))
// Join a capture on the opposite supporting limb without reversing the sweep.
const swapLimbs = p => p.map((_,i)=>p[i^1])

// The hips follow the jump. Rotate the shoulder girdle with the spine before
// placing the limbs, so a full turn passes through the back-facing pose.
function body(x,y,tilt,yaw=0) {
  const p = []
  const spine = arc(yaw,.45*cos(tilt),-.45*sin(tilt))
  for (let i=0; i<2; i++) {
    const side = v(-sin(yaw),0,cos(yaw)).multiplyScalar(i ? -1 : 1)
    p[6+i] = v(x,y,0).addScaledVector(side,.10)
    p[i] = v(x,y,0).add(spine).addScaledVector(side,.196)
  }
  return p
}

// Bend towards the knee or elbow pole, leaving each support point fixed.
function limb(p,j,end,pole) {
  const base = p[j]
  const axis = end.clone().sub(base)
  const radius = Math.sqrt(Math.max(0,(j<2 ? .285 : .425)**2-axis.lengthSq()/4))
  axis.normalize()
  pole.addScaledVector(axis,-axis.dot(pole))
  p[j+2] = base.clone().lerp(end,.5).add(pole.setLength(radius))
  p[j+4] = end
}

function hand(p,i,wrist) {
  limb(p,i,wrist,v(-.25,-.28,i ? -.5 : .5))
}

function foot(p,i,ankle,tip=v(.19,0,0),pole=v(1,.5,i ? -.28 : .28)) {
  limb(p,6+i,ankle,pole)
  p[12+i] = ankle.clone().add(tip.setLength(.19))
}

// Facão brushes the floor with one leg while the folded leg carries the weight.
function sweep(t) {
  const p = body(.10,.42,1.48,-.53)
  const angle = -Math.max(-1.85,Math.min(1.85,(t-1)*.18))
  hand(p,0,v(-.43,.14,.28))
  hand(p,1,v(-.43,.69,-.49))
  foot(p,0,arc(angle,.10,.76).add(v(.12,0,0)),arc(angle,0,.19),v(.45,.42,.36))
  foot(p,1,v(.04,.09,-.22),v(.18,0,-.06),v(.45,.42,-.36))
  return p
}

// One circuit passes through the open V in front, a single-hand transfer,
// the folded-forward straddle behind the palms and the opposite hand.
function flare(f,sample) {
  const {start,period} = f.superMove
  const a = 2*PI*(f.frame-start-2)/period-.66
  const x = sin(a), z = cos(a)
  const spine = v(.91*x,.51*z,-.83*z-.18*x*x).normalize()
  const across = v(-1,.90*x,0).projectOnPlane(spine).normalize()
  const center = v(.05*x,.68+.09*x*x,-.02*z)
  const hips = center.clone().addScaledVector(spine,-.45)
  const p = []
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    p[i] = center.clone().addScaledVector(across,s*.196)
    p[6+i] = hips.clone().addScaledVector(across,s*.10)
    const lift = ease((s*x-.32)/.55)
    const high = p[i].clone().add(v(-s*.29,.39,-.21*z))
    hand(p,i,v(-s*.23,.14,0).lerp(high,lift))
    // Close the horizontal split as one straight leg vaults over the
    // other. The low foot stays clear of the floor and both wrists.
    const plane = a+s*(.66*z+.73-.14*(1-z)**2)
    const pitch = .41*z+.125*z*z+.22*x**4+.62*(s*x)**7
    const leg = arc(PI/2+plane,sin(pitch),cos(pitch))
    foot(p,i,p[6+i].clone().addScaledVector(leg,.85),leg)
  }
  if (f.frame<8) return mix(sample('role',.45,1),p,f.frame/8)
  if (f.frame>8+2*period) return mix(p,sample('negativa',.52,1),(f.frame-8-2*period)/10)
  return p
}

function bridge(t,sample) {
  const p = sample('ponte',.42+.58*ease((t-14)/24))
  const kick = ease((t+15)/14)*ease((17-t)/13)
  const path = arc(.85-1.7*ease((t+6)/14),.11,.60).add(v(.09,0,0))
  foot(p,0,p[10].clone().lerp(path,kick),v(.19,0,.02),v(.26,1,.2))
  return p
}

// Push off the two-hand balance, spin on one palm and split the legs only
// at the top of each descending axe kick.
function musicBox(t) {
  const yaw = PI*(2*ease((t+22)/36)-1)
  const change = ease((t+18)/9)
  const p = body(.07,1.10,PI-.10,yaw)
  hand(p,0,v(.06,.14,.04))
  hand(p,1,p[1].clone().add(arc(yaw-PI/2,.09,.5)).lerp(v(.02,.14,.31),1-change))
  for (let i=0; i<2; i++) {
    const strike = t-14*i
    const lift = PI/2-1.85*ease((strike+8)/11)*ease((13-strike)/9)
    const direction = v(cos(lift),sin(lift),-.1*p[6+i].z)
    foot(p,i,p[6+i].clone().addScaledVector(direction,.84),direction,v(-.2,.1,i ? -.2 : .2))
  }
  return p
}

function spring(t,sample) {
  const load = sample('rins',.44+.5*ease((t+24)/15))
  const tuck = ease((t+24)/10)
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    load[10+i].lerp(v(.03,.09,s*.22),tuck)
    load[12+i].lerp(v(.22,.09,s*.22),tuck)
    load[8+i].lerp(v(.28,.36,s*.25),tuck)
  }
  const rise = flight((t+7)/19)
  const p = body(.06+.15*rise,.54+.32*rise,-.5-.61*rise)
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    hand(p,i,p[i].clone().add(v(-.42,-.20,s*.16)))
    foot(p,i,v(-.4*rise,.09+.25*rise,s*.24))
  }
  return mix(load,p,(t+15)/8)
}

function bicycle(t,low) {
  const jump = low ? flight((t+7)/17) : flight((t+12)/40)
  const p = body(.12,.76+(low ? .14 : .54)*jump,.2+.4*jump)
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1, beat = t-i*14
    // Finish extending before the low kick sweeps through the target.
    const load = low ? ease((beat+14)/8) : ease((beat+9)/9)
    const kick = i && low ? 0 : load*ease((12-beat)/9)
    const ankle = v(-.10*s,.09+.56*jump,s*.22)
    const yaw = -.44+.88*ease((beat+(low?7:5))/13)
    const extension = arc(yaw, low ? 1.05 : 1.42,.80).add(v(.12,0,0))
    foot(p,i,ankle.lerp(extension,kick),arc(yaw,0,.19))
    hand(p,i,p[i].clone().add(v(.21-.57*kick,.08-.29*kick,s*.23)))
  }
  return p
}

function dive(t) {
  const u = clamp((t+24)/34)
  const rise = flight(u)
  const fold = ease((t+23)/24)
  const p = body(.08,.70+.41*(1-u)+.94*rise,PI*(1+fold)+.63*fold,-.8*sin(PI*fold))
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    const reach = i ? .46 : .8
    const pitch = PI/2-(i ? 3.55 : 2.20)*fold
    const leg = arc(s*.38*sin(PI*fold),sin(pitch),cos(pitch)).multiplyScalar(reach)
    const ankle = p[6+i].clone().add(leg)
    const land = ease(t/10)
    ankle.lerp(v(i ? -.24 : .36,.09,s*.24),land)
    ankle.sub(p[6+i]).clampLength(0,.85).add(p[6+i])
    foot(p,i,ankle,leg.lerp(v(.19,0,0),land),v(0,0,s))
    const spread = ease((t+24)/9)
    hand(p,i,p[i].clone().add(v(-.18,-.52+.40*spread,s*.48*spread)))
  }
  return p
}

// Reversão rolls across a hand. Alma rises into a horizontal twist. The
// helicopter opens both legs into a fan before rotating them back underneath.
function spin(t,name,side) {
  const back = name==='Reverso', fan = name==='carnaval'
  const yaw = (back ? -1 : 1)*(ease((t+18)/38)-.5)*2*PI
  const rise = flight((t+17)/38)
  const high = back ? PI-.56 : fan ? PI*.60 : 1.18
  const tilt = high+(PI-high+.34)*(1-ease((t+18)/18))-(back ? .26 : .83)*ease((t-4)/13)
  // Bring the shoulders back to guard while the legs finish their orbit.
  const turn = back ? yaw : yaw+PI*ease((t-5)/12)
  const p = body(.1,(back ? .80 : .82)+(back ? .24 : fan ? .54 : .40)*rise,tilt,turn)
  for (let i=0; i<2; i++) {
    const s = i ? -1 : 1
    const planted = back && s===side
    const wrist = p[i].clone().add(arc(turn+s*1.22,-.02,.53))
    if (planted) wrist.copy(v(.05,.14,side*.04))
    hand(p,i,wrist)
    const pitch = !i ? (back ? .43 : fan ? .11 : .27) : back ? 1.24 : fan ? .38 : -.65
    const angle = yaw+(i ? (fan ? PI : 2.58) : 0)
    const direction = arc(angle,sin(pitch),cos(pitch))
    const ankle = p[6+i].clone().addScaledVector(direction,i && !fan ? .69 : .83)
    foot(p,i,ankle,direction)
  }
  return p
}

export function airPose(f,sample) {
  const {fighter:name,start} = f.superMove
  const t = f.frame-start
  switch (name) {
    case 'Lagartixa': return flare(f,sample)
    case 'Facão': {
      const low = sweep(t)
      if (t < -9) return mix(swapLimbs(sample('compasso',.48-.21*ease(f.frame/17))),low,f.frame/17)
      if (f.contact!=='hit') return mix(low,swapLimbs(sample('rasteira',.59+.41*ease((t-9)/21))),(t-6)/13)
      const high = swapLimbs(sample('compasso',.42+.58*clamp((t-14)/24)))
      for (let i=0; i<2; i++) {
        hand(high,i,high[i].clone().add(v(-.18,.10,i ? -.46 : .46)))
      }
      return mix(low,high,(t-3)/11)
    }
    case 'Manteiga': return bridge(t,sample)
    case 'Boneca':
      return mix(musicBox(t),sample('bananeira',.70+.30*clamp((t-17)/25)),(t-17)/10)
    case 'Ninho': return mix(spring(t,sample),sample('cocorinha',.59+.41*ease((t-17)/19)),(t-10)/9)
    case 'Foguetinho': return mix(sample('baixa',.49),bicycle(t,false),(t+21)/9)
    case 'Passarinho': return mix(swapLimbs(sample('au',.56+.44*ease((t+24)/17))),bicycle(t,true),(t+15)/8)
    case 'Águia':
      if (t < -24) return mix(sample('au',.35),dive(t),(t+30)/6)
      return mix(dive(t),sample('baixa',.50+.50*ease((t-20)/20)),(t-8)/10)
    case 'Reverso':
    case 'Alma':
    case 'carnaval': {
      const entry = name==='Reverso' ? sample('compasso',.13+.18*ease((t+26)/13)) :
        name==='Alma' ? sample('au',.43) : swapLimbs(sample('macaco',.5))
      const turn = mix(entry,spin(t,name,f.side),(t+23)/12)
      const out = ease((t-16)/20)
      if (name==='Reverso') return mix(turn,sample('compasso',.61+.39*out),(t-8)/12)
      return mix(turn,sample('pulada',.71+.29*out),(t-8)/13)
    }
  }
}
