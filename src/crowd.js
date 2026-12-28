import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fighter } from './fighter.js'

const v=(x,y,z)=>new T.Vector3(x,y,z)
const up=v(0,1,0)

// Share a soft contact patch, but keep it under each actor's visibility flag.
const shade=new T.CircleGeometry(1,16).rotateX(-Math.PI/2)
const color=[]
for(let k=0;k<shade.attributes.position.count;k++) color.push(.063,.016,.077,k?0:.58)
shade.setAttribute('color',new T.Float32BufferAttribute(color,4))
export function audienceShadow(width,depth=width) {
  const patch=new T.Mesh(shade,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
  patch.scale.set(width,1,depth)
  patch.position.y=.008
  return patch
}

// Keep the actual animal heads, uniforms and paws. Each spectator uses one
// draw call, with a rigid matrix for each moving piece of the fighter.
function spectator(index) {
  const model=fighter(index)
  const parts=model.audienceParts()
  const bones=parts.map(()=>new T.Matrix4())
  const geo=mergeGeometries(parts.map((part,i)=>{
    const g=part.geometry
    g.setAttribute('joint',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(i),1))
    return g
  }))
  geo.boundingSphere=new T.Sphere(v(0,.92,0),1.42)
  const paint=new T.ShaderMaterial({
    vertexColors:true,
    transparent:true,
    uniforms:{ bones:{value:bones},fade:{value:1} },
    vertexShader:`attribute float joint;
      uniform mat4 bones[16];
      varying vec3 tint;
      void main(){
        mat4 bone=bones[int(joint)];
        vec3 n=normalize(normalMatrix*mat3(bone)*normal);
        float shade=dot(n,normalize(vec3(-.48,.81,.48)));
        float light=.52+.19*step(-.24,shade)+.22*step(.21,shade);
        tint=mix(color*light,vec3(.28,.23,.36),.14);
        tint+=vec3(.22,.12,.035)*smoothstep(.14,.69,n.y-n.z);
        gl_Position=projectionMatrix*modelViewMatrix*bone*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 tint;
      uniform float fade;
      void main(){gl_FragColor=vec4(tint,fade);}`
  })
  const mesh=new T.Mesh(geo,paint)
  const width=parts[2].scale.clone()
  const dir=v(),rot=new T.Quaternion(),scale=v(),angle=new T.Euler()
  function joint(i,a,rx=0,ry=0,rz=0,size=1) {
    rot.setFromEuler(angle.set(rx,ry,rz,'ZYX'))
    bones[i].compose(a,rot,scale.setScalar(size))
  }
  function bone(i,a,b,length) {
    dir.subVectors(b,a)
    scale.set(1,dir.length()/length,1)
    rot.setFromUnitVectors(up,dir.normalize())
    bones[i].compose(a,rot,scale)
  }

  const hip=v(),shoulders=v(),head=v(),s=v(),elbow=v(),wrist=v(),knee=v(),ankle=v()
  const bend=v()
  function animate(t,cheer,seat,style,phase) {
    const beat=t*10.807+phase*.065
    const swing=Math.sin(t*3.02+phase)
    const bounce=.5+.5*Math.cos(beat-.6)
    const tilt=.10+.057*swing+.045*bounce-.13*cheer
    const reach=Math.max(cheer,style===1 ? .82+.12*swing : style===2 ? .5+.45*swing : 0)
    const clap=Math.pow(.5-.5*Math.cos(beat),.68)
    hip.set(.03*swing,seat?.155+.014*bounce:.855+.047*bounce+.038*cheer,.052*swing)
    shoulders.copy(hip)
    shoulders.x+=.45*Math.sin(tilt)
    shoulders.y+=.45*Math.cos(tilt)
    shoulders.z+=.042*swing
    head.copy(shoulders)
    head.x+=.058+.02*bounce
    head.y+=.215
    joint(0,head,.10*swing,.11*Math.sin(2.1*t+phase),.03-.095*bounce+.16*cheer,1.06)
    joint(1,s.lerpVectors(head,shoulders,.5))
    bone(2,hip,shoulders,.451)
    bones[2].scale(width)
    joint(3,hip)
    for(let j=0;j<2;j++) {
      const side=1-2*j,i=4+6*j
      s.copy(shoulders)
      s.z+=side*.221
      s.y+=.025*side*swing
      const fist=reach*(j===0 || style!==1 ? 1:cheer)
      const high=style===3?.22:style===4?-.16:0
      wrist.set(
        .42-.27*fist+.04*clap,
        .04+high+.05*swing+.46*fist+.06*fist*Math.sin(beat+side),
        side*((-.155+.404*clap)*(1-fist)+(.215+.09*swing)*fist)
      )
      if(high>0) wrist.y-=high*fist
      dir.copy(wrist).normalize()
      bend.set(-.18,-1,side*.64).addScaledVector(dir,-bend.dot(dir)).normalize()
      elbow.copy(s).addScaledVector(wrist,.52)
      elbow.addScaledVector(bend,Math.sqrt(Math.max(.001,.30**2-.26*wrist.lengthSq())))
      wrist.add(s)
      bone(i,s,elbow,.30)
      bone(i+1,elbow,wrist,.28)
      joint(i+2,wrist,side*.19*fist,0,-.34+.28*fist)
      s.copy(hip)
      s.z+=side*.11
      if(seat) {
        knee.set(.35,.18,side*.44)
        ankle.set(.51+.08*side,.095,-side*.04)
      } else {
        knee.set(.18+side*.07,.47,side*.235)
        ankle.set(side*.12,.082,side*.229)
      }
      bone(i+3,s,knee,.44)
      bone(i+4,knee,ankle,.45)
      joint(i+5,ankle,0,seat?side*1.28:-side*.18)
    }
  }
  return {mesh,animate}
}

export function createCrowd() {
  const root=new T.Group(),actors=[]
  const rows=[
    [27,21,7,26,4,13,15,3],
    [9,18,20,11,2,16,19,10]
  ]
  for(let row=0;row<2;row++) {
    rows[row].forEach((index,j)=>{
      const side=row?1:-1
      const seat=(row?j===1||j===5:j===2||j===4)
      const style=(j*3+row*2)%5
      const phase=index*2.39
      const angle=.505+j*.136+.008*Math.sin(phase)
      const radius=seat?4.78:5.13+.14*Math.sin(phase)
      const actor=spectator(index)
      const {mesh}=actor
      const anchor=new T.Group()
      anchor.position.set(side*radius*Math.sin(angle),0,-radius*Math.cos(angle))
      mesh.rotation.y=-Math.PI/2-side*angle*.86
      mesh.scale.setScalar((seat?.91:.85)+.048*Math.cos(phase))
      anchor.add(mesh,audienceShadow(seat?.49:.41))
      root.add(anchor)
      actors.push({anchor,actor,seat,style,phase})
    })
  }
  function update(time,cheer=0) {
    for(const {anchor,actor,seat,style,phase} of actors) {
      if(anchor.visible) actor.animate(time,cheer,seat,style,phase)
    }
  }
  update(0)
  return {root,update}
}
