import * as T from 'three'
import { battleCamera, battleFov } from './battle-camera.js'
import { fighter } from './fighter.js'
import { dummy } from './dummy.js'
import { MOVES } from './combat.js'
import { roster } from './roster.js'
import { victoryDetails } from './victory.js'
import { createArena } from './terraces.js'
import { createBand } from './band.js'
import { createCrowd } from './crowd.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const tau = 2*Math.PI
const v = (x,y,z) => new T.Vector3(x,y,z)

function texture(w,h,paint) {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  paint(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

function tiles(c) {
  // The two cameras must see the same floor pattern.
  let seed = 4389
  const random = () => (seed = seed*16807%2147483647)/2147483647
  c.fillStyle='#a35e4e'
  c.fillRect(0,0,2048,2048)
  for(let i=0;i<24;i++) for(let j=-1;j<18;j++) {
    const x=(j+(i%2)*.5)*120, y=i*87
    c.fillStyle='hsl('+(19+random()*7)+' 66% '+(64+random()*9)+'%)'
    c.fillRect(x+1,y+1,117,84)
    c.fillStyle='#ffe4a8'
    c.fillRect(x+1,y+1,117,2)
    c.fillRect(x+1,y+1,2,84)
  }
  c.translate(1024,1024)
  const ring=(r,w,color)=>{
    c.beginPath()
    c.arc(0,0,r,0,tau)
    c.lineWidth=w
    c.strokeStyle=color
    c.stroke()
  }
  const white='#fff4c3', blue='#236581', yellow='#ffbe29'
  ring(521,95,blue)
  ring(570,6,white)
  ring(545,5,white)
  ring(477,7,white)
  ring(504,4,yellow)
  ring(454,5,white)
  ring(246,7,white)
  ring(217,4,white)
  ring(194,26,'#c05235')
  ring(184,7,white)
  ring(60,99,white)
  ring(54,62,yellow)
  ring(19,38,blue)
  for(let i=0;i<64;i++) {
    c.rotate(tau/64)
    c.fillStyle=i%2?yellow:white
    c.beginPath()
    c.moveTo(-22,510)
    c.lineTo(22,510)
    c.lineTo(0,540)
    c.fill()
    if(i%2) continue
    c.beginPath()
    c.moveTo(-12,112)
    c.lineTo(12,112)
    c.lineTo(0,i%4?139:173)
    c.fill()
  }
  for(let i=0;i<52000;i++) {
    c.fillStyle=random()<.4?'#6a30251f':'#ffdaa33b'
    c.fillRect((random()-.5)*2048,(random()-.5)*2048,random()*9,random()*5)
  }
  const sun=c.createRadialGradient(0,-360,20,0,-360,1250)
  sun.addColorStop(0,'#fff4be98')
  sun.addColorStop(.45,'#ffb02f08')
  sun.addColorStop(1,'#301448a8')
  c.fillStyle=sun
  c.fillRect(-1024,-1024,2048,2048)
}

function terrace(scene) {
  const ground=new T.CircleGeometry(6.1,128)
  const floor=new T.Mesh(ground,new T.MeshBasicMaterial({map:texture(2048,2048,tiles)}))
  floor.rotation.x=-Math.PI/2
  scene.add(floor)
  const shade=new T.Mesh(ground,new T.ShadowMaterial({color:0x2c123d,opacity:.51}))
  shade.rotation.x=-Math.PI/2
  shade.position.y=.002
  shade.receiveShadow=true
  scene.add(shade)

  // Keep the parapet low and well outside the playable circle so it never
  // blocks a fighter when the camera passes behind it.
  const colors=new Map()
  const segments=28, radius=6, arc=tau/segments
  const width=2*radius*Math.sin(arc/2), inset=radius*Math.cos(arc/2)
  function brick(angle,x,y,r,w,h,d,c) {
    if(!colors.has(c)) colors.set(c,[])
    const box=new T.BoxGeometry(w,h,d).translate(x,y,-r).rotateY(angle)
    colors.get(c).push(box)
  }
  for(let i=0;i<segments;i++) {
    const angle=i*arc
    brick(angle,0,.24,radius,.205,.45,.22,0xe46c4c)
    brick(angle,0,.43,radius,.24,.06,.25,0xb54e47)
    brick(angle,0,.48,radius,.262,.042,.27,0xffcf82)
    brick(angle,0,.215,radius-.116,.14,.29,.013,0xffaa6a)
    const mid=angle+arc/2
    brick(mid,0,.026,inset,width+.04,.06,.32,0x894557)
    brick(mid,0,.073,inset,width+.04,.038,.32,0xffc17c)
    brick(mid,0,.35,inset,width,.036,.066,0x342332)
    brick(mid,0,.38,inset,width,.022,.082,0xffac59)
    for(let j=-2;j<=2;j++) {
      const x=j*width/6
      brick(mid,x,.218,inset,.028,.26,.032,0x302539)
      brick(mid,x,.211,inset,.052,.06,.054,0x634353)
      brick(mid,x,.238,inset,.054,.017,.062,0xe29d57)
    }
  }
  for(const [color,parts] of colors) {
    scene.add(new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({color})))
  }
}

// The original bay wraps with its reflection. The three new paintings
// keep their single moon, rainbow or church inside one panel as we turn.
function panorama(bg) {
  const panels=[1,-1].map(sign=>{
    const panel=document.createElement('div')
    Object.assign(panel.style,{position:'absolute',width:'120%',height:'100%',
      backgroundImage:'var(--panorama)',backgroundSize:'100% 100%',scale:sign+' 1'})
    bg.appendChild(panel)
    return panel
  })
  return (angle,tilt,venue)=>{
    const offset=-1/12-(venue ? .072*Math.sin(angle) : angle*2/tau)
    panels.forEach((panel,i)=>{
      const x=((offset+i+1)%2+2)%2-1
      panel.style.translate=(x*100)+'% 0'
    })
    bg.style.transform='translateY('+((.28-tilt)*126)+'%)'
  }
}

// Each performance has a seat on either side of the circle. Switch at
// the tangent so a person never stands between the camera and the game.
export function seatSide(x,z,angle) {
  return z*Math.cos(angle)-x*Math.sin(angle)>0 ? -1 : 1
}

export function stage(canvas,player=0) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(35,16/9,.1,25)
  const follow=battleCamera(camera)
  const bay=new T.Group()
  terrace(bay)
  const arenas=[bay]
  const skyLight=new T.HemisphereLight(0xfff8ef,0xe3c3ff,2.45)
  scene.add(bay,skyLight)
  const sun=new T.DirectionalLight(0xffdd9b,1.65)
  sun.position.set(-2,7,-4)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:18})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536,1536)
  sun.shadow.bias=-.0004
  scene.add(sun)
  const tones=[
    [0xfff8ef,0xe3c3ff,0xffdd9b,2.45,1.65],
    [0xcedfff,0xd2aafc,0xffe7cb,2.1,1.17],
    [0xfff9eb,0xf5d79c,0xffefbe,2.45,1.65],
    [0xffe7dd,0xffacca,0xffd19b,2.35,1.52],
  ]
  let venue=0
  function setVenue(index) {
    if(venue===index) return
    if(!arenas[index]) {
      arenas[index]=createArena(index-1)
      scene.add(arenas[index])
    }
    arenas[venue].visible=false
    venue=index
    arenas[index].visible=true
    const [top,low,warm,ambient,direct]=tones[index]
    skyLight.color.setHex(top)
    skyLight.groundColor.setHex(low)
    skyLight.intensity=ambient
    sun.color.setHex(warm)
    sun.intensity=direct
  }
  const fighters=[], feet=[], cache=[new Map(),new Map()]
  function modelFor(index,i) {
    if(!cache[i].has(index)) {
      const model=index===-1 ? dummy() : fighter(index)
      model.root.children.forEach(m=>m.castShadow=true)
      cache[i].set(index,model)
    }
    return cache[i].get(index)
  }
  function setFighters(indices) {
    indices.forEach((index,i)=>{
      if(fighters[i]) scene.remove(fighters[i].root)
      fighters[i]=modelFor(index,i)
      feet[i]=fighters[i].feet
      scene.add(fighters[i].root)
    })
  }
  // The first court supplies selection and HUD portraits for both students.
  const studio=new T.Scene(), lens=new T.PerspectiveCamera(33,1,.1,4)
  if(!player) renderer.setSize(192,192,false)
  function portrait(model,offset=v(.4,0,1.14)) {
    studio.add(model.root)
    model.update({x:0,y:0,z:0,yaw:0,face:1,frame:30,t:.5,action:'idle'},1.02,0)
    const target=model.head.getWorldPosition(v())
    lens.position.copy(target).add(offset)
    lens.lookAt(target)
    renderer.render(studio,lens)
    studio.remove(model.root)
    return canvas.toDataURL()
  }
  const portraits=player ? [] : roster.map((_,index)=>portrait(modelFor(index,0)))
  const dummyPortrait=player ? null : portrait(modelFor(-1,1),v(1.04,.05,.62))
  const blob=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#24132fcb')
    g.addColorStop(1,'#24132f00')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  function shadow(w,h) {
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}))
    mesh.rotation.x=-Math.PI/2
    scene.add(mesh)
    return mesh
  }
  const shadows=[0,1].map(()=>[shadow(1.45,1.05),shadow(.56,.35),shadow(.56,.35)])
  // Alma's afterimage is a delayed visual rig. It never enters combat.
  const echoes=[]
  function echo(f,i) {
    const weight=f.profile.name!=='Alma'?0:f.action==='win'?victoryDetails(f).ghost:
      f.action==='super'?Math.min(1,f.frame/12,(f.duration-f.frame)/18):0
    if(echoes[i]) echoes[i].root.visible=!!weight
    if(!weight) return
    if(!echoes[i]) {
      const model=fighter(roster.findIndex(r=>r.name==='Alma'))
      const glow=new T.MeshBasicMaterial({color:0x7dffff,transparent:true,depthWrite:false})
      model.root.traverse(node=>{
        if(!node.isMesh) return
        if(node.material.side===T.BackSide) node.visible=false
        else node.material=glow
      })
      echoes[i]={...model,glow}
      scene.add(model.root)
    }
    const trail=echoes[i]
    trail.glow.opacity=.18*weight
    trail.update({...f,frame:Math.max(0,f.frame-6),x:f.x-.31*weight*Math.cos(f.yaw),z:f.z-.31*weight*Math.sin(f.yaw)},time-.1,0)
  }
  const sky=panorama(canvas.parentElement.querySelector('.sky'))
  const view=.41
  const band=createBand(), crowd=createCrowd()
  band.root.scale.y=.85
  crowd.root.scale.y=.87
  scene.add(band.root,crowd.root)
  const seats=[...band.root.children,...crowd.root.children].map(actor=>{
    const {x,z}=actor.position.clone().applyAxisAngle(v(0,1,0),-view)
    const paint=actor.children.find(c=>c.material.isShaderMaterial).material
    const shade=actor.children.find(c=>c.material.isMeshBasicMaterial).material
    return {actor,x,z,yaw:actor.rotation.y-view,fade:paint.uniforms.fade,shade}
  })
  const frustum=new T.Frustum(), projection=new T.Matrix4(), bounds=new T.Sphere(v(),1.45)
  let beat=0
  function audience(angle,dt,cheer) {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const nx=-Math.sin(angle), nz=Math.cos(angle)
    for(const seat of seats) {
      const {actor,x,z}=seat
      const sign=seatSide(x,z,angle)
      actor.position.set(sign*x,0,sign*z)
      actor.rotation.y=seat.yaw+(sign<0 ? Math.PI : 0)
      bounds.center.set(actor.position.x,1,actor.position.z)
      // At the rim the tangent itself can be on screen. Fade the whole
      // performer, instrument and contact shadow before changing sides.
      const depth=Math.abs(x*nx+z*nz)
      actor.visible=depth>.1 && frustum.intersectsSphere(bounds)
      if(actor.visible) seat.fade.value=seat.shade.opacity=T.MathUtils.smoothstep(depth,.1,1.24)
    }
    beat+=dt
    band.update(beat)
    crowd.update(beat,cheer)
  }
  let x=0, z=0, yaw=0, distance=5, lift=0, room=0, time=0, split=false
  function framePlayers(m,dt,shake,battle) {
    if(battle) {
      const {angle,tilt}=follow(m,player,dt,shake)
      sky(angle-1,venue ? .308+(tilt-.28)*.5 : tilt,venue)
      return angle
    }
    if(m.phase==='select') {
      camera.position.set(0,1.3,6.06)
      camera.lookAt(0,.76,0)
      sky(0,venue ? .26 : .19,venue)
      return 0
    }
    // Training keeps the side view and reserves space for the move list.
    const [a,b]=m.players
    const span=Math.hypot(b.x-a.x,b.z-a.z)
    const axis=Math.atan2(b.z-a.z,b.x-a.x)
    const snap=m.ticks<=6
    const smooth=snap ? 1 : 1-Math.exp(-dt*11)
    // Follow the shortest turn across the +/-pi seam. Bound lag so rapid
    // opposing sidesteps cannot put one player directly behind the other.
    const lag=Math.atan2(Math.sin(yaw-axis),Math.cos(yaw-axis))*Math.exp(-dt*18)
    yaw=snap ? axis : axis+T.MathUtils.clamp(lag,-.16,.16)
    const moon=m.players.find(f=>f.action==='super' && f.superMove.fighter==='Vizinho')
    const profile=moon ? T.MathUtils.smoothstep(moon.frame,0,26)*(1-T.MathUtils.smoothstep(moon.frame,moon.duration-15,moon.duration)) : 0
    const angle=yaw+view-.17*profile
    const rightX=Math.cos(angle), rightZ=Math.sin(angle)
    const special=m.players.some(f=>f.action==='super')
    // Only the student's moves open a branch list. In a narrow court keep
    // the ordinary stance close, leaving extra space for airborne finishers.
    const choosing=MOVES[m.players[m.student].action]
    room+=((choosing ? 1 : 0)-room)*smooth
    const padding=split ? (special ? 2.78 : 1.82) : 2.36
    const zoom=Math.max(special?5.65:4.62+Math.min(1,span-1.1)*.43,(span+padding)/(camera.aspect*.62))
    const diving=m.players.some(f=>f.superMove?.fighter==='Águia')
    const inverted=split && m.players.some(f=>f.action==='bananeira' || f.action==='batido')
    const height=diving ? .47 : special || inverted ? .28 : Math.max(a.y,b.y)*.52
    lift+=(height-lift)*smooth
    distance+=(zoom+lift*1.5+.65*room-distance)*smooth
    // Offset the focal point for perspective magnification of the nearer player.
    const bias=-span*span*Math.sin(2*(angle-axis))/(8*distance)
    x+=((a.x+b.x)/2+bias*rightX-x)*smooth
    z+=((a.z+b.z)/2+bias*rightZ-z)*smooth
    const rise=1.47+.10*Math.max(0,span-2.5)-.29*profile
    const target=.88+lift-.24*room
    const kick=shake*(Math.random()-.5)
    camera.position.set(x-distance*rightZ,target+rise,z+distance*rightX)
    camera.lookAt(x+kick*rightX,target+shake*(Math.random()-.5),z+kick*rightZ)
    const tilt=Math.atan2(rise,distance)
    sky(angle-view+(x*rightX+z*rightZ)*.035,venue ? .308+(tilt-.28)*.5 : tilt,venue)
    return angle
  }

  let lastPlayers
  function render(m,dt,shake=0,flashes=[0,0],cheer=0) {
    if(!fighters.length) setFighters([0,1])
    const width=canvas.clientWidth,height=canvas.clientHeight
    split=width<height
    const ratio=Math.min(devicePixelRatio,split?1.25:1.6)
    const battle=m.phase!=='select' && !m.training
    const fov=battle ? battleFov(split) : 35
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)||camera.fov!==fov) {
      camera.fov=fov
      renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false)
      const size=split?1024:1536
      sun.shadow.mapSize.set(size,size)
      sun.shadow.map?.setSize(size,size)
      camera.aspect=width/height
      camera.updateProjectionMatrix()
    }
    // Both battle views start their cosmetic clocks on the same frame.
    if(battle && lastPlayers!==m.players) time=beat=0
    lastPlayers=m.players
    if(!m.freeze) time+=dt
    const angle=framePlayers(m,dt,shake,battle)
    camera.updateMatrixWorld()
    audience(angle,dt,cheer)
    fighters.forEach((model,i)=>{
      const f=m.players[i]
      model.update(f,time,flashes[i])
      echo(f,i)
      const [body,...contacts]=shadows[i]
      body.position.set(f.x,.004,f.z)
      if(f.superMove?.fighter==='Vizinho' && model.hips) {
        body.position.copy(model.hips.position).applyMatrix4(model.root.matrix)
        body.position.y=.004
      }
      body.rotation.z=-f.yaw
      body.material.opacity=.7-f.y*.68
      contacts.forEach((mark,j)=>{
        const toe=model.feet[j]
        mark.position.set(toe.x-.08*Math.cos(f.yaw),.005,toe.z-.08*Math.sin(f.yaw))
        mark.rotation.z=-f.yaw
        mark.material.opacity=Math.max(0,.98-2.6*toe.y)
      })
    })
    renderer.render(scene,camera)
  }
  function project(x,y,z=0) {
    const p=v(x,y,z).project(camera)
    return [(p.x+1)*(split ? 400 : 800),(1-p.y)*450]
  }
  return {render,project,feet,setFighters,setVenue,portraits,dummyPortrait}
}
