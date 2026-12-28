import { Vector3 } from 'three'

const v = (x,y,z) => new Vector3(x,y,z)
const up = v(0,1,0)
const tau = Math.PI*2
const clamp = t => Math.max(0,Math.min(1,t))

// The finish lasts 144 simulation ticks. Hold the ready stance for 21,
// perform for 72 and leave both the skeleton and accessories on the last key.
function timing(f) {
  const t = Math.max(0,Math.min(72,f.frame-21))
  const phase = (a,b) => clamp((t-a)/(b-a))
  const go = (a,b) => {
    const u = phase(a,b)
    return u*u*(3-2*u)
  }
  const beat = (a,b,n=1) => .5-.5*Math.cos(tau*n*phase(a,b))
  const wave = (a,b,n=1) => Math.sin(tau*n*phase(a,b))
  const hop = (a,b) => 4*phase(a,b)*(1-phase(a,b))
  const name = f.profile.name
  // +X faces the opponent, +Z the audience on both mirrored rigs.
  const audience = Math.PI/2+.41*f.face
  const center = Math.atan2(-f.z,-f.x)-f.yaw
  const inward = Math.atan2(Math.sin(center),Math.cos(center))*f.face
  let turn = .49
  switch (name) {
    case 'Suave': turn += (audience-Math.PI-.49)*go(38,65); break
    case 'carnaval': turn += (audience-Math.PI-.49)*go(30,46); break
    case 'Reverso': turn += -1.85*go(2,43)+Math.PI*go(44,68); break
    case 'Boneca': turn += tau*go(4,34); break
    case 'Alma': turn += tau*go(16,47); break
    case 'Manteiga': turn -= .15*go(8,23); break
    case 'Missionária':
    case 'Águia': {
      const bow = name==='Missionária'
      const aim = Number.isFinite(inward) && Math.hypot(f.x,f.z)>.15 ? inward : 0
      turn += (aim-.49)*go(0,bow?37:39)
      if (bow) turn += Math.PI*(go(0,13)-go(13,37))
      break
    }
    case 'Mascote': case 'Lampião': case 'Cochilo': case 'Tchua': break
    default: turn += (audience-.49)*go(0,18)*(['Facão','Lagartixa','Minha Velha','Foguetinho'].includes(name) ? .37 : .79)
  }
  return {name,phase,go,beat,wave,hop,turn,audience}
}

export function victoryDetails(f) {
  const {name,go,beat,wave,hop,turn,audience} = timing(f)
  const d = { headYaw:.49-turn, headPitch:0, headRoll:0 }
  switch (name) {
    case 'Mascote':
      d.headYaw += .42*go(32,51)
      d.headPitch = -.52*beat(47,71)-.08*go(51,69)
      break
    case 'Suave':
    case 'carnaval':
      d.headYaw -= 2.26*go(48,70)
      d.headRoll = -.27*go(51,70)
      if (name==='carnaval') d.tailFan = go(50,64)
      break
    case 'Vizinho':
      d.headRoll = .57*(go(23,31)-go(40,50))
      d.headPitch = .92*go(42,63)
      break
    case 'Espiã':
      d.headRoll = .67*go(52,69)
      d.headYaw -= .25*go(57,69)
      break
    case 'Corujinha':
      d.headRoll = f.face*.6*(go(13,21)-2*go(24,36)+go(41,50))
      d.headYaw = (.49-audience)*go(0,17)
      d.headPitch = -.11*go(45,59)
      break
    case 'Sessenta': d.headPitch = -.34*beat(55,72)-.12*go(60,69); break
    case 'Tchua': d.headRoll = -.69*go(54,69); break
    case 'Cochilo':
      d.headPitch = .52*beat(5,23)+.4*beat(41,55)
      d.headRoll = .45*go(23,38)-.83*go(51,70)
      d.headYaw -= .83*go(20,35)-2.02*go(53,71)
      break
    case 'Montanha': d.headPitch = .58*beat(24,57); break
    case 'Boiadeiro':
      d.hatTilt = .18*beat(22,42)-.26*go(45,59)
      d.headPitch = -.38*go(45,67)
      break
    case 'Luneta':
      d.headYaw += .56*wave(19,56)
      d.headPitch = .13*go(8,23)-.8*go(54,69)
      break
    case 'Lagartixa': d.headPitch = .48*go(2,18); break
    case 'Foguetinho': d.headPitch = -.55*go(57,69); break
    case 'Tapa de gata':
      d.headRoll = .3*wave(2,34,2)
      d.headYaw = (.49-turn)*(1-go(6,15))+(.49-audience)*go(33,41)
      break
    case 'Passarinho': d.headRoll = .35*go(46,60); break
    case 'Facão': d.headPitch = .43*beat(39,65); break
    case 'Ninho': {
      const slip = go(26,37)-go(45,63)
      d.hatLift = .12*hop(17,32)-.12*slip
      d.hatTilt = -.64*slip
      d.headRoll = .35*wave(29,60)
      break
    }
    case 'Minha Velha': d.headRoll = .21*go(33,49); break
    case 'Missionária': case 'Águia': d.headPitch = -.4*beat(37,72); break
    case 'Lampião': {
      const stretch = go(16,32)-go(48,68)
      d.hatForward = .32*stretch
      d.hatSide = .645*stretch
      d.hatLift = .15*beat(8,26)-.48*go(16,32)-.68*go(32,47)+1.16*go(47,67)+.37*hop(47,67)
      d.hatSpin = tau*go(47,67)
      d.headPitch = -.55*beat(19,52)+.2*beat(49,68)
      break
    }
    case 'Alma': d.ghost = go(12,26)-go(45,64); break
    case 'Muralha': d.headPitch = -.13*go(39,58); break
    case 'Manteiga': d.tailWag = .95*wave(49,72,3); break
    case 'Piripiri':
      d.crest = .43*wave(50,70,2)+.26*go(56,69)
      d.headRoll = .26*wave(50,70,2)
      break
  }
  return d
}

// Solve the two equal-length segments around the desired bend plane. Wrists
// use the lower pole, knees the forward one, even when the torso turns.
function joint(root,tip,pole,length) {
  const axis = tip.clone().sub(root)
  const radius = Math.sqrt(Math.max(0,length*length-axis.lengthSq()/4))
  axis.normalize()
  pole.addScaledVector(axis,-pole.dot(axis)).setLength(radius)
  return root.clone().lerp(tip,.5).add(pole)
}

export function victoryPose(f, sample) {
  const {name,phase,go,beat,wave,hop,turn} = timing(f)
  const hip = v(0,.825,0)
  const ankles = [v(.04,.09,.234),v(-.04,.09,-.234)]
  const hands = [v(.15,-.46,.32),v(.15,-.46,-.32)]
  let lean = .07, tilt = 0, twist = 0, roll = 0, lift = 0, tiptoe = 0
  let clip, weight = 0
  const pair = (x,y,z,k) => {
    hands[0].lerp(v(x,y,z),k)
    hands[1].lerp(v(x,y,-z),k)
  }
  const sit = k => {
    hip.y -= .635*k
    lean -= .15*k
    for (let j=0;j<2;j++) ankles[j].lerp(v(.62,.09,j?-.29:.29),k)
  }
  // Each gesture is keyed from its support, in metres relative to the hips
  // or the shoulder centre. Captures supply the inverted transfers.
  switch (name) {
    case 'Mascote': {
      const draw = tau*go(0,35)
      hip.z -= .09*beat(0,38)
      hip.y -= .065*beat(0,38)
      ankles[0].x += .245*Math.sin(draw)
      ankles[0].z += .14*(1-Math.cos(draw))
      ankles[0].z -= .12*go(35,46)
      ankles[0].y += .105*beat(35,47)
      hands[0].lerp(v(.19,-.09,-.035),go(30,47))
      lean += .23*beat(48,71)
      break
    }
    case 'Suave': {
      roll = .34*wave(0,25)
      const brush = go(19,30)-go(40,53)
      hands[0].lerp(v(.12,.05,-.15-.19*go(30,40)),brush)
      twist = .48*go(44,65)
      hands[1].lerp(v(-.02,-.44,-.41),go(45,66))
      break
    }
    case 'Vizinho': {
      hands[0].lerp(v(.09,.42,.48+.18*wave(4,26,2)),go(0,6))
      hands[0].lerp(v(.04,.2,.27),go(24,31))
      pair(.15,-.43,.5,go(42,59))
      lean -= .34*go(40,62)
      hip.y -= .08*beat(31,54)
      break
    }
    case 'Espiã': {
      const crouch = go(0,8)-go(27,37)
      hip.y -= .41*crouch
      lean += .73*crouch
      hip.z -= .23*go(4,19)
      for (let i=0;i<2;i++) {
        ankles[i].y += .12*beat(3+i*11,14+i*11)
        ankles[i].z -= .23*go(3+i*11,14+i*11)
      }
      pair(.23,.23,.094,go(25,41))
      for (const hand of hands) hand.z += .265*go(50,66)
      tilt -= .11*go(51,67)
      break
    }
    case 'Corujinha': {
      const fold = go(0,13)-go(42,51)
      hip.y -= .46*fold
      lean += .42*fold
      pair(.28,-.15,-.14,fold)
      pair(.04,.21,.729,go(42,53))
      break
    }
    case 'Sessenta': {
      const clap = beat(21,63,3), together = go(16,25)
      hands[0].lerp(v(.56,-.06-.2*go(9,17),.27),go(0,8))
      pair(.373,-.08,.38-.31*clap,together)
      pair(.33,-.15,.08,go(57,64))
      lean += .13*go(59,71)
      break
    }
    case 'Tchua': {
      // Echo the closing guard before amplifying it with both wings.
      const echo = beat(18,58,2)
      const mimic = f.mimic==='leao' ? 'ponte' : f.mimic || 'frente'
      clip = sample(mimic,.69+.23*go(3,20),-1)
      weight = go(0,8)-go(12,21)
      pair(.29,.02+.34*echo,.1+.46*echo,go(0,10))
      twist = .5*wave(4,58,3)
      tilt = .14*go(57,69)
      hands[1].lerp(v(.32,-.25,-.43),go(55,67))
      break
    }
    case 'Cochilo': {
      const curl = go(0,11)
      const lie = go(20,36), startle = beat(41,56)
      hip.y -= .56*curl
      lean += .16*curl-1.53*lie+.68*startle
      roll = .99*lie-1.98*go(52,70)
      pair(.38,-.18,.17,curl)
      hands[0].lerp(v(.26,.18,.12),beat(4,23))
      hands[1].lerp(v(-.2,-.05,-.17),lie)
      hands[0].lerp(v(.15,-.14,.31),lie)
      for (const foot of ankles) foot.x += .29*curl+.15*lie
      break
    }
    case 'Montanha': {
      const gather = go(0,14)-go(16,34)
      hip.y -= .38*gather
      lean += .87*gather-.25*beat(24,53)
      pair(.26,-.42,.42,gather)
      pair(.16,.52,.56,go(13,33)-go(45,58))
      roll = .21*wave(49,69,2)
      pair(.04,-.33,.57,go(46,58))
      break
    }
    case 'Boiadeiro': {
      const paw = Math.PI*go(0,24)
      ankles[1].x += .35*Math.sin(paw)
      ankles[1].z -= .12*(1-Math.cos(paw))
      hip.z += .1*beat(0,24)
      pair(.16,.36,.21,go(17,32))
      pair(.31,.065,.25,go(42,66))
      lean += .81*go(41,65)
      break
    }
    case 'Reverso': {
      clip = sample('au',1-phase(0,47),1)
      weight = go(0,9)-go(37,48)
      hip.y -= .17*beat(39,56)
      pair(.22,-.12,.68,go(46,68))
      break
    }
    case 'Luneta': {
      pair(.21,.24,.135,go(1,13))
      pair(.235,.34,.106,go(15,23))
      twist = .55*wave(19,56)
      pair(.28,-.29,.33,go(54,68))
      lean += .61*go(54,69)
      break
    }
    case 'Lagartixa': {
      const low = go(0,13)
      hip.y -= .43*low
      lean += 1.29*low
      hip.z = .33*(go(12,21)-go(23,33))
      for (let i=0;i<2;i++) {
        ankles[i].x -= .35*low
        ankles[i].z += .33*(go(11+4*i,18+4*i)-go(22+4*i,29+4*i))
        ankles[i].y += .09*beat(11+4*i,18+4*i)+.09*beat(22+4*i,29+4*i)
        hands[i].lerp(v(.19,-.346,(i?-1:1)*.35),low)
        hands[i].y += .1*beat(15-4*i,22-4*i)+.1*beat(26-4*i,33-4*i)
      }
      hands[0].lerp(v(.25,.27,.44+.13*wave(43,68,2)),go(38,46))
      break
    }
    case 'Foguetinho': {
      const small = hop(4,16)+hop(21,33), big = hop(39,61)
      lift = .115*small+.435*big
      hip.y -= .12*(beat(0,7)+beat(14,23)+beat(31,42))+.18*big+.48*go(56,67)
      lean += .97*go(58,68)
      pair(.17,.26,.55,big)
      pair(.27,.12,.23,go(57,66))
      break
    }
    case 'Tapa de gata': {
      sit(go(1,20))
      const wash = beat(8,34,2)
      hands[0].lerp(v(.2,.02+.31*wash,.11),go(0,9))
      hands[0].lerp(v(.17,.33,.51+.12*wave(43,68,2)),go(36,44))
      lean += .43*(go(3,13)-go(32,42))
      break
    }
    case 'Passarinho': {
      lift = .092*(hop(3,14)+hop(18,29)+hop(33,44))
      ankles[0].y += .27*(beat(0,17)+go(30,43))
      ankles[1].y += .27*beat(15,32)
      ankles[0].x += .31*go(31,45)
      hip.z += -.17*go(28,47)-.14*wave(0,31)
      pair(.08,.05,.71,go(1,21))
      pair(-.21,-.23,.14,go(40,51))
      lean += .29*go(41,54)
      break
    }
    case 'Facão': {
      const slide = go(10,42)
      hip.y -= .36*(go(0,12)-go(37,45))
      hip.x += .26*beat(11,42)
      hip.z += .48*slide
      for (const foot of ankles) {
        foot.x += hip.x
        foot.z += hip.z
      }
      lean += .57*beat(0,42)-.27*beat(40,61)
      hands[0].lerp(v(.04,.537,.03),go(0,12))
      hands[1].lerp(v(-.22,-.23,-.56),go(22,42))
      lift = .32*hop(42,65)
      break
    }
    case 'Ninho': {
      const shell = go(0,12)-go(15,24)
      hip.y -= .45*shell
      lean += .39*shell
      pair(.15,.32,.16,shell)
      pair(.12,.32,.65,go(14,22))
      pair(.15,.2,.19,go(33,43))
      pair(.15,.36,.18,go(43,62))
      break
    }
    case 'Minha Velha': {
      sit(go(0,29))
      hands[0].lerp(v(.232,.26,.035),beat(22,43))
      hands[0].lerp(v(.07,-.21-.3*beat(42,70,2),.48),go(37,44))
      hands[1].lerp(v(.24,-.37,-.18),go(13,30))
      tilt += .087*go(40,50)
      break
    }
    case 'Missionária': {
      lift = .28*hop(12,39)
      hip.y -= .14*(beat(0,17)+beat(35,49))
      ankles[0].x += .32*beat(12,40)
      ankles[1].x -= .32*beat(12,40)
      for (const foot of ankles) foot.z *= 1-.56*go(20,40)
      pair(.04,.08,.715,go(3,18))
      pair(.22,-.08,.066,go(29,48))
      lean += .59*go(48,68)
      break
    }
    case 'Águia': {
      const bow = beat(18,63)
      hip.y -= .4*bow
      lean += 1.04*bow
      pair(.04,.11-.5*bow,.73,go(0,17))
      pair(-.13,-.24,.235,go(49,69))
      break
    }
    case 'Lampião': {
      const flick = beat(39,57)
      hands[0].lerp(v(.175,.35,.21),go(0,10))
      hands[0].lerp(v(.529,-.075,.28),go(13,30))
      hands[0].lerp(v(.22,-.27,.51),go(34,48))
      hands[1].lerp(v(-.14,-.35,-.31),go(12,29))
      lean += .42*beat(12,41)
      ankles[0].x += .46*flick
      ankles[0].y += .29*flick
      hip.z -= .13*flick
      break
    }
    case 'Alma': {
      clip = sample('negativa',.46,1)
      weight = go(0,16)-go(46,60)
      clip[5].set(.12,.81,-.63)
      clip[4].set(0,.14,0)
      clip[3] = joint(clip[1],clip[5],v(-.5,-1,-.2),.286)
      clip[2] = joint(clip[0],clip[4],v(-.4,-1,.4),.286)
      clip[10].y += .23*beat(14,48)
      clip[12].y += .23*beat(14,48)
      pair(.255,.1,.44,go(44,56))
      pair(.22,.015,.064,go(59,70))
      break
    }
    case 'Muralha': {
      ankles[0].y += .17*beat(0,14)
      ankles[1].y += .17*beat(14,28)
      hip.y -= .09*(beat(10,20)+beat(24,34))
      pair(.2,-.07,.52,go(10,25))
      pair(.32,-.02,.073,go(27,37))
      pair(.22,-.08,-.17,go(42,59))
      hands[0].y += .078*go(45,59)
      hands[1].y -= .078*go(45,59)
      break
    }
    case 'Manteiga': {
      const glide = go(0,17)
      hip.x += .36*glide-.32*go(19,32)
      for (let j=0;j<2;j++) ankles[j].x += .36*go(j*5,14+j*5)+.25*beat(14,33)
      pair(.2,.32,.56,go(14,23))
      sit(go(39,58))
      pair(.15,-.4,.35,go(42,60))
      const arch = go(20,34)-go(39,57)
      const bridge = sample('ponte',.52,1)
      hip.lerp(bridge[6].clone().lerp(bridge[7],.5),arch)
      lean += (-2.1-lean)*arch
      for (let j=0;j<2;j++) {
        hands[j].lerp(v(-.12,-.31,j?-.13:.2),arch)
        ankles[j].lerp(bridge[10+j],arch)
      }
      break
    }
    case 'Boneca': {
      tiptoe = .096*(go(0,6)-go(31,41))
      for (const foot of ankles) foot.z *= 1-.49*go(0,8)
      pair(.13,.44,.22,go(0,10))
      clip = sample('bananeira',.55*phase(31,62),1)
      weight = go(31,43)
      const lock = go(49,68)
      clip[4].lerp(v(.06,.14,-.13),lock)
      clip[5].lerp(v(.63,.7,.26),lock)
      clip[2] = joint(clip[0],clip[4],v(-.4,0,-1),.286)
      clip[3] = joint(clip[1],clip[5],v(-.3,-.3,1),.286)
      clip[11].lerp(v(.27,1.36,.35),lock)
      clip[13].lerp(v(.14,1.26,.44),lock)
      clip[9] = joint(clip[7],clip[11],v(.8,0,-1),.42)
      break
    }
    case 'carnaval': {
      ankles[0].y += .14*beat(1,13)+.14*beat(25,37)
      ankles[1].y += .14*beat(13,25)
      hip.z = .115*wave(0,37,1.5)
      pair(.06,.03,.65,go(20,39))
      pair(.23,-.23,.4,go(44,61))
      twist = .63*go(52,67)
      break
    }
    case 'Piripiri': {
      ankles[0].y += .14*(beat(0,8)+beat(16,24))
      ankles[1].y += .14*beat(8,16)
      hip.y -= .18*(beat(19,29)+beat(46,59))
      lift = .34*hop(25,51)
      ankles[0].y += .16*hop(25,51)
      ankles[1].y += .19*hop(25,51)
      pair(.07,.29,.65,go(19,31))
      pair(.19,-.12,.45,go(46,60))
      roll = .185*wave(50,70,2)
      break
    }
  }

  const shoulder = hip.clone().add(v(Math.sin(lean),Math.cos(lean),tilt).setLength(.45))
  const axis = shoulder.clone().sub(hip).normalize()
  const across = v(0,0,1).applyAxisAngle(axis,twist).applyAxisAngle(v(axis.y,-axis.x,0).normalize(),roll)
  const p = []
  for (let i=0;i<2;i++) {
    const s = i?-1:1
    const a = p[i] = shoulder.clone().addScaledVector(across,s*.196)
    const h = p[6+i] = hip.clone().add(v(0,0,s*.106))
    const w = p[4+i] = shoulder.clone().add(hands[i])
    w.y = Math.max(.14,w.y)
    const foot = p[10+i] = ankles[i]
    foot.y += tiptoe
    p[12+i] = foot.clone().add(v(.18,-tiptoe,s*.05))
    p[2+i] = joint(a,w,v(-.17,-1,1.25*s),.286)
    p[8+i] = joint(h,foot,v(1,.38,.23*s),.42)
  }
  for (let j=0;j<p.length;j++) {
    p[j].y += lift
    if (clip && weight) p[j].lerp(clip[j],weight)
    p[j].applyAxisAngle(up,-turn)
    p[j].y = Math.max(j===4 || j===5 ? .14 : .09,p[j].y)
  }
  return p
}
