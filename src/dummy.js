import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const ink=0x201828, steel=0x7b8aa8, charcoal=0x363352, gold=0xffb42f
const red=0xf53738, oxblood=0x9d242e, hide=0xe48a42, welt=0x91452b, cream=0xffefbf
const v=(x,y,z)=>new T.Vector3(x,y,z)
const tau=2*Math.PI

export function dummy() {
  const root=new T.Group(), feet=[v(),v()]
  const pieces=[]
  const paint=new T.ShaderMaterial({
    vertexColors:true, uniforms:{flash:{value:0}},
    vertexShader:`varying vec3 tint, n;
      void main(){
        tint=color;
        n=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 tint, n;
      uniform float flash;
      void main(){
        vec3 N=normalize(n);
        float light=dot(N,normalize(vec3(-.5,.9,.66)));
        vec3 c=tint*(.48+.24*step(-.25,light)+.25*step(.18,light)+.09*step(.77,light));
        c+=vec3(.035,.02,.10)*(1.-max(light,0.));
        if(N.z<.33 && N.y>-.32) c+=vec3(.36,.18,.06);
        gl_FragColor=vec4(mix(c,vec3(1.,.96,.76),flash),1.);
      }`
  })
  const outline=new T.ShaderMaterial({
    side:T.BackSide,
    vertexShader:`void main(){
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*.004,1.);
    }`,
    fragmentShader:'void main(){gl_FragColor=vec4(.07,.04,.11,1.);}'
  })
  function add(g,c,x=0,y=0,z=0,angle=0) {
    const color=new T.Color(c).convertLinearToSRGB()
    const colors=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3) color.toArray(colors,i)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.deleteAttribute('uv')
    pieces.push(g.translate(x,y,z).rotateY(-angle))
  }
  function part(pivot) {
    const mesh=new T.Mesh(mergeGeometries(pieces).translate(0,-pivot,0),paint)
    pieces.length=0
    mesh.add(new T.Mesh(mesh.geometry,outline))
    mesh.position.y=pivot
    root.add(mesh)
    return mesh
  }
  function profile(c,rows) {
    add(new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),48),c)
  }
  function band(c,y,r,h) {
    add(new T.CylinderGeometry(r,r,h,48),c,0,y,0)
  }
  function tube(c,points,r) {
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,r,8),c)
  }
  // Local +X faces the kicker. Each target is a padded striking surface.
  function disc(c,angle,y,x,r,h) {
    add(new T.CylinderGeometry(r,r,h,40).rotateZ(-Math.PI/2),c,x,y,0,angle)
  }
  function target(angle,y,r) {
    disc(welt,angle,y,.222,r*1.06,.103)
    disc(cream,angle,y,.274,r,.024)
    disc(red,angle,y,.289,r*.79,.012)
    disc(cream,angle,y,.298,r*.53,.009)
    disc(red,angle,y,.306,r*.28,.009)
  }

  // The heavy rubber foot stays on the floor as the spring flexes.
  profile(charcoal,[[0,.338],[.023,.373],[.116,.373],[.156,.333],[.181,.18],[.181,0]])
  band(ink,.039,.377,.048)
  band(red,.105,.376,.027)
  band(gold,.121,.373,.008)
  band(ink,.188,.153,.054)
  band(steel,.216,.124,.032)
  for(let i=0;i<12;i++)
    add(new T.CylinderGeometry(.023,.023,.022,6),steel,.268,.176,0,i*tau/12)
  part(0)

  band(ink,.36,.049,.31)
  tube(steel,Array.from({length:81},(_,i)=>v(.083*Math.cos(i*tau/16),.219+i*.0034,.083*Math.sin(i*tau/16))),.019)
  band(ink,.498,.122,.057)
  band(gold,.516,.127,.018)
  profile(hide,[[.521,0],[.521,.163],[.563,.211],[.65,.225],[.757,.249],[1.15,.249],[1.219,.226],[1.278,.161],[1.28,0]])
  band(welt,.605,.227,.071)
  band(cream,.646,.232,.019)
  band(welt,1.213,.233,.018)
  band(ink,1.288,.127,.08)
  band(gold,1.306,.131,.017)
  target(0,1.004,.173)
  for(const s of [-1,1]) {
    target(s*1.53,.923,.128)
    const angle=s*.865
    add(new T.BoxGeometry(.008,.469,.034),welt,.249,.96,0,angle)
    for(let j=0;j<12;j++)
      add(new T.BoxGeometry(.009,.011,.048).rotateX(.32),cream,.257,.764+j*.036,0,angle)
  }

  // A stitched face and tied competition band identify the dummy in the HUD.
  profile(0xffb960,[[1.318,0],[1.322,.091],[1.358,.147],[1.417,.181],[1.615,.181],[1.671,.152],[1.698,.086],[1.703,0]])
  band(oxblood,1.603,.19,.098)
  band(red,1.605,.194,.071)
  band(gold,1.642,.19,.012)
  add(new T.BoxGeometry(.021,.065,.065).rotateX(Math.PI/4),cream,.193,1.603,0)
  disc(red,0,1.603,.207,.018,.012)
  add(new T.SphereGeometry(.052,12,8),red,-.186,1.605,0)
  for(const s of [-1,1]) {
    const tie=new T.BoxGeometry(.229,.066,.024,1,2,1)
    const p=tie.attributes.position
    for(let j=0;j<p.count;j++) {
      if(p.getX(j)<0 && !p.getY(j)) p.setX(j,-.077)
    }
    add(tie.rotateZ(.26-s*.36),red,-.30,1.57+s*.043,s*.022)
    for(const tilt of [-.78,.78])
      add(new T.BoxGeometry(.019,.078,.018).rotateX(tilt),ink,.18,1.497,0,s*.6)
    disc(0xf16b3f,s*.88,1.444,.181,.019,.01)
  }
  tube(ink,[v(.177,1.437,-.053),v(.182,1.413,0),v(.177,1.437,.053)],.008)
  const post=part(.219)
  const head=new T.Object3D()
  head.position.y=1.51-post.position.y
  post.add(head)

  function update(f,time,flash) {
    root.position.set(f.x,f.y,f.z)
    root.rotation.y=-f.yaw
    // Damped return about the spring seat, driven by the simulation so that
    // hitstop also holds the mechanism still.
    const t=f.action==='hurt'?f.t:0
    post.rotation.z=.41*Math.sin(3*Math.PI*t)*Math.exp(-3*t)
    paint.uniforms.flash.value=flash
    for(let i=0;i<2;i++)
      feet[i].set(0,0,i?.18:-.18).applyQuaternion(root.quaternion).add(root.position)
  }
  return {root,update,feet,head}
}
