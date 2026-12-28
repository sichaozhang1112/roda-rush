import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fighter } from './fighter.js'
import { audienceShadow } from './crowd.js'

const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=v(0,1,0), tau=Math.PI*2
const ebony=0x371c29, hide=0xffe1a0, brass=0xffbc3c, wood=0xac4823, cord=0xfff0be
const beat=a=>Math.pow(.5+.5*Math.cos(a),3)

function instrument(material) {
  const parts=[]
  function add(g,c) {
    g.deleteAttribute('uv')
    const color=new T.Color(c).convertLinearToSRGB()
    const buffer=new Float32Array(3*g.attributes.position.count)
    for(let k=0;k<buffer.length;k+=3) color.toArray(buffer,k)
    g.setAttribute('color',new T.BufferAttribute(buffer,3))
    parts.push(g)
  }
  function bar(a,b,r,c) {
    const p=a.clone().lerp(b,.5)
    const q=new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize())
    add(new T.CylinderGeometry(r,r,a.distanceTo(b),7).applyQuaternion(q).translate(p.x,p.y,p.z),c)
  }
  function ball(p,w,h,d,c) {
    add(new T.SphereGeometry(1,14,10).scale(w,h,d).translate(p.x,p.y,p.z),c)
  }
  function ring(y,r,h,c,b=r) {
    add(new T.CylinderGeometry(r,b,h,24).translate(0,y,0),c)
  }
  return {bar,ball,ring,add,build:()=>new T.Mesh(mergeGeometries(parts),material)}
}

function berimbau(mat,i) {
  const {add,bar,ball,build}=instrument(mat)
  const low=v(-.104,-.40,0), high=v(-.104,1.22-i*.035,0)
  const arc=new T.QuadraticBezierCurve3(low,v(.36,.30,0),high)
  add(new T.TubeGeometry(arc,30,.022,8,false),0xb9642e)
  bar(low,high,.007,ebony)
  for(const t of [.02,.26,.76,.94]) {
    for(let j=0;j<3;j++) {
      const u=t+j*.014
      bar(arc.getPoint(u),arc.getPoint(u+.014),.025,[brass,[0x139c85,0xe73b23,0x1a5ea9][i],cord][j])
    }
  }
  // The open side of the resonator faces the musician's belly.
  const r=[.177,.219,.155][i]
  ball(v(.008,-.20,-.08),r,r*.95,r,ebony)
  ball(v(.008,-.192,-.069),r*.98,r*.93,r,0xe58626)
  for(let j=-2;j<=2;j++)
    ball(v(.008+j*r*.29,-.20,.088*r/.2-Math.abs(j)*.023),.018,.039,.015,0x793422)
  bar(v(-.11,-.145,0),v(.047,-.145,0),.018,cord)
  ball(v(-.083,.005,.009),.04,.04,.02,brass)
  return build()
}

function pandeiro(mat) {
  const {bar,ring,build}=instrument(mat)
  ring(0,.218,.104,wood)
  for(const s of [-1,1]) ring(s*.053,.225,.018,ebony)
  ring(.067,.212,.014,hide)
  for(let j=0;j<10;j++) {
    const a=j*tau/10
    const at=(r,h)=>v(Math.cos(a)*r,h,Math.sin(a)*r)
    bar(at(.218,0),at(.237,0),.051,ebony)
    bar(at(.23,0),at(.248,0),.039,brass)
    bar(at(.248,0),at(.251,0),.02,cord)
    bar(at(.218,-.064).applyAxisAngle(up,.27),at(.218,.06).applyAxisAngle(up,.27),.011,brass)
  }
  return build()
}

function atabaque(mat) {
  const {ring,bar,build}=instrument(mat)
  ring(.17,.141,.34,wood,.18)
  ring(.44,.212,.48,0xa94924,.132)
  ring(.818,.246,.285,0xc76933,.212)
  for(const [y,r,c] of [[.035,.185,ebony],[.19,.155,brass],[.29,.182,ebony],[.32,.18,brass],
    [.65,.237,ebony],[.88,.253,ebony],[.925,.273,wood],[.96,.274,brass],[.98,.26,hide]]) ring(y,r,.035,c)
  for(let j=0;j<14;j++) {
    const point=(k,r,y)=>v(Math.cos(k*tau/14)*r,y,Math.sin(k*tau/14)*r)
    const base=point(j,.186,.32)
    for(const side of [-.5,.5]) bar(base,point(j+side,.27,.94),.0095,cord)
    bar(point(j,.167,.232),point(j,.2,.38),.023,0x6d2d23)
  }
  return build()
}

function musician(index,slot) {
  const root=new T.Group()
  const a=slot*.184
  root.position.set(4.98*Math.sin(a),0,-4.98*Math.cos(a))
  root.rotation.y=-a
  // Use the game's actual painted mesh sections. Bake the stance once and
  // keep just the two arms and the head articulated at this distance.
  const model=fighter(index)
  const [head,neck,chest,hips,...limbs]=model.audienceParts()
  const mat=head.material
  mat.transparent=true
  head.clear()
  const standing=[]
  function fixed(m,x,y,z,yaw=0) {
    standing.push(m.geometry.rotateY(yaw-Math.PI/2).translate(x,y,z))
  }
  fixed(hips,0,.815,0)
  fixed(chest,0,.815,0)
  fixed(neck,0,1.34,.015)
  head.scale.setScalar(.92)
  root.add(head)
  const arms=[]
  for(let j=0;j<2;j++) {
    const s=j?1:-1
    const [arm,forearm,paw,thigh,shin,foot]=limbs.slice(j*6,j*6+6)
    const hip=v(.109*s,.825,0),knee=v(.157*s,.463,.166),ankle=v(.218*s,.095,.015)
    for(const [piece,from,to,length] of [[thigh,hip,knee,.44],[shin,knee,ankle,.45]]) {
      const axis=to.clone().sub(from)
      const q=new T.Quaternion().setFromUnitVectors(up,axis.clone().normalize())
      standing.push(piece.geometry.rotateY(-Math.PI/2).scale(1,axis.length()/length,1)
        .applyQuaternion(q).translate(from.x,from.y,from.z))
    }
    fixed(foot,ankle.x,ankle.y,ankle.z,s*.29)
    arm.clear()
    forearm.clear()
    forearm.geometry=mergeGeometries([forearm.geometry,paw.geometry.translate(0,.278,0)])
    root.add(arm,forearm)
    const shoulder=v(s*.218,1.19,.02)
    arms.push(hand=>{
      const axis=hand.clone().sub(shoulder)
      const len=axis.length()
      axis.normalize()
      const outer=v(.54*s,-1,-.36)
      outer.addScaledVector(axis,-axis.dot(outer)).normalize()
      const elbow=shoulder.clone().lerp(hand,.475).addScaledVector(outer,Math.sqrt(Math.max(0,.32**2-len*len*.25)))
      for(const [piece,from,to,length] of [[arm,shoulder,elbow,.30],[forearm,elbow,hand,.345]]) {
        const bone=to.clone().sub(from)
        piece.position.copy(from)
        piece.scale.y=bone.length()/length
        piece.quaternion.setFromUnitVectors(up,bone.normalize())
      }
    })
  }
  const body=new T.Mesh(mergeGeometries(standing),mat)
  root.add(body,audienceShadow(.59,.39))
  let play
  if(slot===-2) {
    const drum=atabaque(mat)
    drum.position.z=.46
    root.add(drum)
    play=t=>{
      arms[0](v(-.093,1.23-.17*beat(t),.455))
      arms[1](v(.096,1.20-.14*beat(t+Math.PI),.411))
    }
  } else if(slot===2) {
    const drum=pandeiro(mat)
    root.add(drum)
    play=t=>{
      drum.position.set(.069,1.035+.04*Math.sin(t),.445)
      drum.rotation.set(.91+.15*Math.sin(2*t),.23,.17*Math.sin(t))
      arms[1](v(.204,0,0).applyQuaternion(drum.quaternion).add(drum.position))
      arms[0](v(-.09,.295-.16*beat(t*2),0).applyQuaternion(drum.quaternion).add(drum.position))
    }
  } else {
    const bow=berimbau(mat,slot+1)
    const sticks=instrument(mat)
    sticks.bar(v(-.105,-.038,0),v(.34,.115,0),.0115,0xffd389)
    sticks.ball(v(-.083,-.068,0),.058,.081,.06,0xa95027)
    sticks.ball(v(-.083,-.112,0),.066,.035,.068,brass)
    const stick=sticks.build()
    root.add(bow,stick)
    play=t=>{
      bow.position.set(.116,.991+.029*Math.sin(t*.5),.447+.029*Math.cos(t))
      bow.rotation.set(.06*Math.sin(t),.07,-.17-.076*Math.cos(t*.5))
      const anchor=p=>p.applyQuaternion(bow.quaternion).add(bow.position)
      arms[1](anchor(v(.09,0,0)))
      const strike=beat(t*(slot===1 ? 2 : 1))
      const hand=anchor(v(-.36-.04*(1-strike),.048+.085*(1-strike),.098-.098*strike))
      arms[0](hand)
      stick.position.copy(hand)
      stick.rotation.set(0,.07-.27*(1-strike),.36*(1-strike)-.18)
    }
  }
  return {root,update(time) {
    const t=time*tau*1.72+slot*.19
    head.position.set(.012*Math.sin(t*.5),1.454+.018*Math.cos(t),.041)
    head.rotation.set(0,-Math.PI/2+.112*Math.sin(t*.5),-.115+.054*Math.sin(t),'YXZ')
    play(t)
  }}
}

export function createBand() {
  const root=new T.Group()
  const players=[8,6,5,12,14].map((index,i)=>musician(index,i-2))
  root.add(...players.map(p=>p.root))
  function update(time) {
    for(const p of players) if(p.root.visible) p.update(time)
  }
  update(0)
  return {root,update}
}
