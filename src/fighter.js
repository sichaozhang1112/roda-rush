import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bend, pose, stepsIntoKick } from './pose.js'
import { MOVES } from './combat.js'
import { victoryDetails } from './victory.js'
import { roster } from './roster.js'
import * as birds from './heads/birds.js'
import * as mammals from './heads/mammals.js'
import * as wild from './heads/wild.js'

const heads={...birds,...mammals,...wild}

const v = (x,y,z) => new T.Vector3(x,y,z)
const mid = (a,b) => a.clone().lerp(b,.5)
const up = v(0,1,0)
const ink = 0x181322, gold = 0xffc833, cream = 0xfff1c9
const outline = new T.ShaderMaterial({
  side:T.BackSide,
  vertexShader: `void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    p.xyz+=normalize(normalMatrix*normal)*.0065;
    gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:'void main(){gl_FragColor=vec4(.055,.035,.09,1.);}'
})

function celShader() {
  return new T.ShaderMaterial({
    vertexColors:true,
    uniforms:{flash:{value:0},fade:{value:1}},
    vertexShader:`varying vec3 col, n;
      void main(){
        col=color;
        n=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 col, n;
      uniform float flash,fade;
      void main(){
        vec3 N=normalize(n);
        float light=dot(N,normalize(vec3(-.42,.88,.60)));
        vec3 c=col*(.46+.21*step(-.32,light)+.28*step(.18,light)+.08*step(.78,light));
        c+=vec3(.04,.03,.11)*(1.-max(light,0.));
        if(N.z<.42 && N.y>-.48) c+=vec3(.29,.14,.047);
        if(N.z<.26 && N.y>-.18) c=mix(c,vec3(1.,.8,.32),.65);
        gl_FragColor=vec4(mix(c,vec3(1.,.93,.62),flash),fade);
      }`
  })
}

// Cross-sections run along each bone. Broad shoulders and flared trousers
// preserve the silhouette through foreshortening during spins.
function form(rows) {
  const pos=[], index=[], sides=16
  rows.forEach(([y,xr,zr=xr,x=0,z=0],i) => {
    for (let j=0;j<sides;j++) {
      const a=2*Math.PI*j/sides
      pos.push(x+Math.cos(a)*xr,y,z+Math.sin(a)*zr)
      if(i) {
        const m=(i-1)*sides+j, n=(i-1)*sides+(j+1)%sides
        index.push(m,m+sides,n, n,m+sides,n+sides)
      }
    }
  })
  const end=(rows.length-1)*sides
  for(let j=1;j<sides-1;j++) index.push(0,j,j+1,end,end+j+1,end+j)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function fighter(index) {
  const root=new T.Group(), paint=celShader()
  const {fur,muzzle,top,dark,pants,stripe,animal}=roster[index]
  const panther=index===0, tiger=index===1, wolf=index===2, leopard=index===3, owl=index===4
  const lion=index===5, macaw=index===6, sloth=index===7, bear=index===8, bull=index===9
  const orca=index===10, panda=index===11, gecko=index===12, hare=index===13
  const bird=owl||macaw||!!birds[animal]
  const heavy=bear||bull||animal==='rhino'
  const fluffy=animal==='poodle'||animal==='corgi'
  const shark=animal==='shark'
  const pieces=[]
  function add(g,c,x=0,y=0,z=0,rz=0,ry=0,rx=0) {
    const color=new T.Color(c).convertLinearToSRGB()
    const colors=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<colors.length;i+=3) color.toArray(colors,i)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.deleteAttribute('uv')
    pieces.push(g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z))
  }
  function ball(c,x,y,z,w,h,d,...angles) {
    add(new T.SphereGeometry(1,14,10).scale(w,h,d),c,x,y,z,...angles)
  }
  function part(start=0) {
    const g=mergeGeometries(pieces.splice(start))
    const mesh=new T.Mesh(g,paint)
    mesh.add(new T.Mesh(g,outline))
    root.add(mesh)
    return mesh
  }

  // Split the last head pieces at their hinge so a hat can leave the skull.
  let split, hinge
  function headwear(y) {
    split=pieces.length
    hinge=y
  }

  // The facial discs and ear tufts keep the owl readable even in profile.
  function owlHead() {
    ball(fur,-.016,.016,0,.176,.184,.202)
    ball(muzzle,.081,-.048,0,.108,.113,.147)
    for(const s of [-1,1]) {
      add(form([[0,.075,.061],[.088,.044,.034],[.162,.002]]),fur,-.038,.117,s*.106,.55,0,s*.5)
      ball(muzzle,.094,.026,s*.093,.095,.123,.107,0,-s*.47)
      ball(ink,.149,.026,s*.130,.052,.082,.074,0,-s*.59)
      ball(gold,.166,.022,s*.143,.046,.067,.063,0,-s*.59)
      ball(ink,.188,.02,s*.152,.028,.048,.039,0,-s*.59)
      ball(cream,.209,.041,s*.158,.011,.015,.013)
      ball(ink,.104,.106,s*.126,.127,.024,.047,-.44,s*.84)
      ball(cream,.092,.143,s*.117,.109,.023,.031,-.48,s*.87)
      for(let i=0;i<3;i++)
        ball(cream,-.019-i*.032,-.048+i*.036,s*.172,.093,.025,.028,.35)
    }
    add(form([[-.103,.003,.003,.20],[-.034,.053,.042,.182],[.016,.029,.027,.165]]),gold)
  }

  function mammalSide(s) {
    if(wolf) {
      add(form([[0,.065,.063],[.093,.063,.052],[.207,.008]]),ink,-.053,.093,s*.091,.27,0,s*.29)
      add(form([[0,.044,.044],[.061,.038,.036],[.154,.004]]),muzzle,-.015,.116,s*.104,.28,0,s*.29)
      for(let j=0;j<4;j++) {
        add(form([[-.081,.005],[0,.069,.059],[.054,.031]]),ink,-.14,.094-j*.065,s*.059,-1.37+j*.26)
      }
    } else {
      ball(ink,-.074,.131,s*.117,.054,.081,.064,.44,0,-s*.44)
      ball(tiger?0xffb060:0xa6778c,-.046,.144,s*.129,.038,.053,.041,.42,0,-s*.38)
    }
    for(let j=0;j<3;j++) {
      const z=s*(.136-j*.007)
      add(form([[-.056,0],[-.005,.06,.041],[.05,.034,.021]]),panther?fur:muzzle,-.056-j*.014,.009-j*.038,z,-1.00+j*.25)
    }
    if(tiger) {
      for(let j=0;j<3;j++) {
        ball(ink,.022-.047*j,.013+j*.03,s*(.154-.013*j),.022,.073,.018,-.66,s*(.05-j*.44))
      }
      ball(ink,.069,.123,s*.049,.074,.012,.016,-.66,-s*.23)
      ball(cream,.087,.059,s*.093,.073,.04,.025,-.6,s*.56)
    }
    if(leopard) {
      ball(dark,.046,.036,s*.135,.096,.046,.033,-.32,s*.24)
      for(const [x,y,z,r] of [[-.066,.041,.149,.021],[-.03,.093,.134,.016],[.025,.132,.1,.022],[.083,.134,.019,.015],[-.128,.014,.114,.022]])
        ball(ink,x,y,s*z,r,r,r)
    }
    ball(ink,.110,.025,s*.09,.071,.039,.034,-.41,s*.62)
    ball(leopard?0x4cffff:0xffcd23,.126,.021,s*.113,.044,.022,.016,-.45,s*.64)
    ball(ink,.14,.018,s*.112,.009,.022,.009,-.2)
    ball(0xffffff,.147,.028,s*.113,.006,.006,.006)
    ball(panther?fur:ink,.114,.061,s*.102,.077,.024,.032,-.48,s*.66)
    const snout=wolf?.195:.151
    ball(muzzle,snout,-.04,s*.048,wolf?.105:.081,.049,.062,.16)
    add(new T.ConeGeometry(.016,.053,7),cream,snout+.03,-.087,s*.066,Math.PI+.25)
    for(let j=0;j<3;j++) ball(ink,snout+j*.019,-.042+.008*(j%2),s*(.11-j*.004),.004,.004,.004)
  }

  function eye(s,x,y,z,iris=gold,slope=-.33) {
    ball(ink,x,y,s*z,.057,.04,.034,slope,s*.58)
    ball(iris,x+.017,y-.003,s*(z+.02),.04,.024,.019,slope,s*.58)
    ball(ink,x+.031,y-.004,s*(z+.022),.012,.023,.012)
    ball(cream,x+.034,y+.006,s*(z+.031),.006,.006,.006)
  }

  function lionHead() {
    const silver=0xe5eaef
    ball(0x7a859e,-.07,0,0,.18,.205,.195)
    for(const s of [-1,1]) {
      for(let j=0;j<8;j++) {
        const a=j*.4-1.45
        add(form([[-.055,.06,.027],[.018,.063,.042],[.137,.004,.004,-.039]]),
          j%2?silver:0xb5c6df,-.042-.074*Math.cos(a),.136*Math.sin(a),s*.154,1.81-a,0,s*.26)
      }
      mammalSide(s)
      ball(silver,.102,.089,s*.107,.086,.023,.026,-.54,s*.53)
      ball(silver,.042,.151,s*.073,.16,.059,.062,-.39,s*.31)
      ball(silver,.009,-.062,s*.154,.112,.046,.033,.40,s*.31)
      ball(ink,-.052,.145,s*.152,.054,.052,.047)
      ball(fur,-.029,.15,s*.158,.041,.038,.043)
    }
    ball(fur,.043,.024,0,.146,.148,.145)
    ball(ink,.218,-.024,0,.041,.033,.053)
    ball(ink,.134,-.071,0,.084,.057,.083)
    add(form([[-.19,0],[-.123,.074,.088],[-.092,.063,.083]]),silver,.115)
  }

  function macawHead() {
    ball(fur,-.015,.013,0,.17,.177,.16)
    ball(muzzle,.055,-.068,0,.113,.113,.142)
    for(const s of [-1,1]) {
      ball(cream,.076,.03,s*.083,.105,.103,.086)
      for(let i=0;i<3;i++)
        ball(ink,.057,.017-i*.021,s*(.166-i*.006),.061,.005,.009,-.22)
      eye(s,.109,.059,.14,0x6fefff)
      ball(0x0bcca2,.056,.122,s*.092,.133,.042,.042,-.49,s*.44)
    }
    ball(ink,.158,-.063,0,.072,.069,.083)
    add(form([[-.111,.004,.004,.254],[-.023,.068,.091,.214],[.049,.089,.102,.161],[.094,.04,.043,.139]]),0x282442)
    ball(0x766e92,.229,.022,.038,.043,.01,.021,-.97)
  }

  function slothHead() {
    ball(fur,-.022,.008,0,.172,.183,.176)
    ball(muzzle,.056,.005,0,.14,.15,.158)
    for(const s of [-1,1]) {
      ball(0x492639,.075,-.013,s*.132,.122,.058,.041,.59,s*.45)
      eye(s,.126,.036,.131,cream,0)
      ball(0x783b39,.133,.065,s*.153,.062,.038,.03,.09,s*.48)
      ball(ink,.174,-.059,s*.026,.034,.006,.025,-.38,s*.6)
    }
    ball(ink,.194,-.008,0,.032,.025,.052)
    add(form([[.116,.166,.156],[.186,.125,.12,-.041],[.205,.09,.083,-.111],[.217,.02,.016,-.19]]),top)
    ball(cream,-.195,.194,0,.06,.059,.061)
    add(form([[.108,.166,.162],[.141,.161,.15]]),dark)
  }

  function heavyHead() {
    ball(fur,0,.016,0,.196,.186,.188)
    for(const s of [-1,1]) {
      if(bull) {
        add(form([[0,.052,.055,0,s*.119],[.053,.048,.041,.025,s*.219],
          [.133,.033,.031,.08,s*.259],[.191,0,0,.133,s*.267]]),cream,-.044,.046)
        ball(fur,-.073,.01,s*.191,.063,.03,.099,.21,0,s*.32)
      } else {
        ball(fur,-.064,.166,s*.131,.068,.073,.069)
        ball(ink,-.022,.18,s*.155,.042,.039,.041)
        for(let i=0;i<2;i++) ball(cream,.031-.04*i,-.011,s*.18,.011,.051,.008,-.51)
      }
      eye(s,.142,.043,.117,bull?0xff4925:gold)
      ball(ink,.131,.087,s*.118,.098,.031,.042,-.32,s*.53)
    }
    ball(muzzle,.158,-.056,0,.113,.092,bull?.148:.122)
    if(bull) {
      for(const s of [-1,1]) ball(ink,.262,-.046,s*.051,.019,.023,.019)
      add(new T.TorusGeometry(.038,.009,6,16),gold,.273,-.09,0,0,Math.PI/2)
      headwear(.16)
      ball(0xb55225,-.018,.151,0,.278,.028,.248,-.11)
      add(form([[.146,.157,.156],[.205,.153,.133],[.263,.132,.107]]),0x853212,-.026)
      add(form([[.167,.16,.155],[.193,.159,.147]]),ink,-.026)
      ball(gold,.135,.181,0,.014,.021,.032)
    } else {
      ball(ink,.237,-.019,0,.051,.047,.078)
      ball(ink,.205,-.094,0,.067,.023,.097,-.22)
      for(const s of [-1,1])
        add(new T.ConeGeometry(.017,.044,7),cream,.245,-.084,s*.064,.22)
    }
  }

  function orcaHead() {
    ball(fur,-.016,.018,0,.19,.182,.182)
    ball(fur,.102,.003,0,.157,.128,.155)
    ball(muzzle,.094,-.089,0,.16,.072,.14)
    add(form([[0,.078,.034],[.081,.042,.021,-.036],[.154,0,0,-.117]]),fur,-.084,.13)
    for(const s of [-1,1]) {
      ball(muzzle,-.041,.059,s*.166,.082,.039,.019,-.39,-s*.12)
      ball(ink,.149,-.062,s*.104,.117,.012,.018,-.12,s*.49)
      eye(s,.113,.014,.137,0x46f6fd)
    }
  }

  function pandaHead() {
    ball(fur,0,.003,0,.18,.172,.173)
    for(const s of [-1,1]) {
      ball(muzzle,-.078,.141,s*.129,.067,.09,.072,.5,0,-s*.6)
      ball(ink,-.037,.153,s*.15,.047,.055,.048,.52)
      ball(muzzle,.08,-.061,s*.107,.112,.056,.064,.36,s*.32)
      ball(dark,.11,-.018,s*.12,.032,.081,.035,-.56)
      ball(dark,-.037,.049,s*.165,.137,.028,.018,.04)
      ball(gold,.125,.046,s*.116,.069,.07,.079)
      ball(ink,.144,.046,s*.128,.061,.058,.072)
      ball(0x31e9ff,.155,.046,s*.137,.056,.049,.067)
      ball(cream,.183,.061,s*.18,.008,.041,.006,-.54,s*.55)
    }
    ball(muzzle,.161,-.045,0,.071,.067,.095)
    ball(ink,.218,-.026,0,.031,.024,.041)
    ball(gold,.17,.048,0,.036,.017,.066)
  }

  function geckoHead() {
    ball(fur,.023,.007,0,.198,.152,.182)
    ball(muzzle,.09,-.079,0,.159,.068,.145)
    ball(ink,.115,-.049,0,.159,.042,.152)
    ball(fur,.104,-.018,0,.17,.059,.159)
    for(const s of [-1,1]) {
      ball(fur,.076,.079,s*.132,.102,.11,.091)
      ball(dark,.105,.079,s*.166,.088,.092,.082)
      ball(gold,.124,.077,s*.176,.077,.08,.079)
      ball(ink,.154,.076,s*.226,.021,.063,.033,-.23,s*.4)
      ball(cream,.169,.108,s*.231,.012,.013,.012)
      ball(ink,.246,.008,s*.063,.014,.009,.01)
      for(let j=0;j<3;j++) ball(0x148965,-.011-j*.05,-.018+j*.012,s*(.169-j*.017),.02,.018,.015)
    }
    for(let i=0;i<3;i++)
      add(new T.ConeGeometry(.045,.091,6),0x148965,-.039-i*.043,.143-i*.028,0,.71)
  }

  function hareHead() {
    ball(fur,-.008,.008,0,.166,.168,.158)
    for(const s of [-1,1]) {
      const tilt=s===1?1.05:.29
      const x=s===1?-.123:-.044
      ball(fur,x,.158,s*.086,.05,.167,.057,tilt,0,s*.34)
      ball(0xf04c5e,x+.011,.168,s*.118,.034,.149,.038,tilt,0,s*.34)
      eye(s,.131,.034,.091,0xff5020)
      ball(0x801a27,.095,.084,s*.11,.091,.018,.024,-.46,s*.32)
      ball(muzzle,.141,-.054,s*.053,.076,.06,.063)
      add(new T.BoxGeometry(.027,.048,.032),cream,.189,-.108,s*.017)
    }
    ball(0x941924,.209,-.031,0,.019,.016,.027)
    for(let i=0;i<3;i++)
      add(form([[0,.071,.047],[.079,.052,.031,-.022],[.169-i*.022,0,0,-.122]]),
        [0xfb3621,0xff7a0e,gold][i],.033+i*.041,.115-i*.019,.078,.13)
  }

  if(animal) heads[animal]({add,ball,form,eye,ink,gold,cream,fur,muzzle,top,dark,stripe,headwear})
  else if(lion) lionHead()
  else if(macaw) macawHead()
  else if(sloth) slothHead()
  else if(bear||bull) heavyHead()
  else if(orca) orcaHead()
  else if(panda) pandaHead()
  else if(gecko) geckoHead()
  else if(hare) hareHead()
  else if(owl) owlHead()
  else {
    ball(fur,-.015,.012,0,.164,.161,.161)
    ball(fur,.066,.023,0,.112,.115,.131)
    ball(ink,wolf?.148:.112,-.069,0,wolf?.136:.101,.047,.096,-.27)
    ball(muzzle,wolf?.128:.092,-.104,0,wolf?.134:.104,.049,.096,-.24)
    mammalSide(-1)
    mammalSide(1)
    ball(tiger?0xb92118:fur,wolf?.199:.153,.002,0,wolf?.109:.071,.044,.057,wolf?-.12:-.42)
    ball(ink,wolf?.283:.213,-.024,0,wolf?.042:.033,.027,.049,-.32)
  }
  if(panther) {
    add(form([[.072,.172,.161],[.101,.161,.152],[.13,.134,.129]]),top,-.011,0,0,-.13)
    add(form([[.08,.172,.161],[.087,.17,.161]]),dark,-.011,0,0,-.13)
    ball(top,-.179,.059,.018,.056,.045,.046)
  }
  const hat=split ? part(split) : null
  if(hat) hat.geometry.translate(0,-hinge,0)
  const head=part()

  let mouth
  if(tiger) {
    for(const s of [-1,1]) {
      const smile=new T.CatmullRomCurve3([
        v(.202,.01,0),v(.216,0,.047*s),v(.19,.008,.095*s),v(.149,.035,.117*s)
      ])
      add(new T.TubeGeometry(smile,12,.006,7),ink)
    }
  } else if(sloth) {
    ball(ink,0,0,0,.024,.039,.045,-.27)
    ball(0xe56b69,.017,-.018,0,.007,.011,.024)
  }
  if(tiger||sloth) {
    mouth=part()
    head.add(mouth)
    mouth.position.set(sloth?.187:0,sloth?-.07:-.084,0)
  }

  ball(fur,0,0,0,.119,.135,.13)
  if(animal==='calico'||animal==='gazelle'||animal==='poodle') {
    add(form([[-.068,.14,.166],[.011,.146,.172],[.037,.137,.16]]),dark)
    ball(gold,.145,-.029,0,.029,.043,.04)
  } else if(animal==='capybara') {
    for(let j=-4;j<=4;j++)
      ball(cream,.137*Math.cos(j*.38),-.04,.153*Math.sin(j*.38),.027,.027,.027)
  } else if(leopard) {
    add(form([[-.079,.144,.168],[-.003,.167,.169],[.067,.135,.147]]),top)
    ball(dark,-.124,.001,.046,.074,.062,.066)
  } else if(bull||panda||sloth||animal==='fox') {
    const scarf=bull?0xeb262a:panda?0x20bdae:0xffa6cc
    add(form([[-.088,.155,.17],[0,.172,.182],[.036,.154,.164]]),scarf)
    ball(scarf,-.134,-.013,.092,.059,.055,.057)
    if(!sloth)
      add(form([[-.237,.005],[-.077,.031,.135],[.005,.032,.109]]),scarf,.137,0,0,.24)
  }
  const neck=part()
  add(form([[0,.13,.165],[.10,.12,.152],[.22,.14,.2],[.33,.171,.246],[.422,.154,.24],[.49,.111,.142]]),top)
  for(const s of [-1,1]) {
    ball(top,.079,.334,s*.105,.112,.107,.133,-.2)
    ball(leopard?ink:gold,.141,.391,s*.083,.026,.14,.024,-.28,0,s*.4)
    ball(panther||tiger?gold:dark,.001,.395,s*.211,.129,.116,.037)
    ball(dark,.096,.199,s*.109,.035,.138,.032,-.32)
    if(bird) {
      for(let i=0;i<3;i++)
        ball(i===1?cream:macaw?gold:dark,.162,.292+i*.051,s*.081,.041,.068,.093,0,0,-s*.55)
    } else if(lion) {
      for(let j=0;j<5;j++)
        ball(gold,.178-.023*j,.273+.048*j,s*(.03+.027*j),.029,.029,.029)
    } else if(gecko||hare) {
      const accent=gecko?muzzle:gold
      ball(accent,.186,.323,s*.08,.019,.09,.021,0,s*.13,s*.94)
      ball(accent,.151,.26,s*.075,.024,.088,.022,-.36,s*.09,s*.94)
    } else if(orca||shark) {
      ball(stripe,.179,.311,s*.108,.018,.094,.019,-.2,0,-s*.6)
    } else if(bear) {
      ball(dark,.11,.32,s*.17,.042,.156,.054,0,0,s*.28)
    }
  }
  ball(tiger||owl?cream:fur,.147,.399,0,.055,.111,.097)
  if(wolf) {
    add(new T.BoxGeometry(.036,.135,.135),gold,.187,.316,0,0,0,Math.PI/4)
    ball(dark,.203,.316,0,.016,.047,.047)
  } else if(lion) {
    ball(gold,.18,.217,0,.034,.064,.063)
    ball(dark,.203,.217,0,.021,.044,.043)
  } else if(orca||shark) {
    add(form([[0,.126,.041],[.13,.072,.028,-.04],[.288,.003,.003,-.168]]),fur,-.116,.281,0,Math.PI/2)
  } else if(animal==='rhino'||animal==='spirit') {
    for(const s of [-1,1]) {
      ball(stripe,.176,.315,s*.101,.025,.144,.021,0,0,s*.85)
      ball(cream,.184,.35,s*.101,.019,.128,.012,0,0,s*.85)
    }
  } else if(bear) {
    for(let i=0;i<3;i++)
      ball(cream,.202,.32,.042*(i-1),.013,.085,.014,0,0,.49)
  }
  add(form([[.015,.142,.161],[.061,.139,.172],[.08,.143,.169]]),dark)
  add(form([[.076,.145,.174],[.102,.142,.168]]),gold)
  const chest=part()
  if(heavy) chest.scale.set(bull?1.12:1.22,1,bull?1.1:1.19)
  ball(pants,0,0,0,.15,.133,.202)
  add(form([[-.015,.163,.201],[.027,.162,.194],[.053,.154,.186]]),stripe)
  ball(gold,.139,.015,.087,.037,.045,.043)
  if(hare||fluffy) ball(cream,-.181,.001,.007,.104,.104,.104)
  const tuft=animal==='corgi' ? part(pieces.length-1) : null
  if(animal==='peacock') {
    for(let j=-2;j<=2;j++) {
      const z=.117*j
      ball(fur,-.282,-.07,z,.058,.281,.064,2.07,0,-j*.21)
      ball(gold,-.459,-.131,z*1.32,.085,.036,.051,.42)
      ball(dark,-.467,-.119,z*1.32,.048,.027,.028,.42)
    }
  } else if(macaw||animal==='cardinal'||animal==='eagle') {
    for(const s of [-1,0,1])
      ball(s?fur:gold,-.29,-.053,s*.057,.046,.267,.042,2.07,0,-s*.32)
  }
  const hips=part()

  const fan=[]
  if(animal==='peacock') {
    // One hinged plume, repeated in a semicircle behind the folded train.
    ball(fur,0,.52,0,.035,.51,.15)
    ball(gold,0,.45,0,.039,.43,.013)
    ball(top,0,.86,0,.044,.182,.15)
    ball(gold,0,.858,0,.049,.139,.122)
    ball(dark,0,.855,0,.055,.112,.098)
    ball(0x183b9e,0,.838,0,.061,.078,.075)
    ball(cream,0,.88,.028,.066,.024,.023)
    const feather=part()
    for(let i=0;i<9;i++) {
      const plume=i ? feather.clone() : feather
      if(i) root.add(plume)
      fan.push(plume)
    }
  }

  const limbs=[]
  for(const s of [1,-1]) {
    ball(wolf?top:fur,0,.012,0,.119,.119,.119)
    add(form([[0,.103],[.106,.088],[.171,.099],[.233,.081],[.3,.063]]),fur)
    if(tiger) {
      for(let i=0;i<3;i++) {
        ball(ink,0,.004+.06*i,s*(.109-.013*i),.076,.014,.019,i%2?.34:-.32)
      }
    } else if(wolf) {
      add(form([[.035,.121],[.11,.104]]),top)
      add(form([[.11,.106],[.135,.103]]),gold)
    } else if(leopard) {
      for(const [x,y,z] of [[0,.02,.11],[.05,.057,.096],[-.052,.079,.084],[.015,.15,.09]])
        ball(dark,x,y,s*z,.023,.027,.017)
      add(form([[.199,.096],[.243,.083]]),dark)
    } else if(bird) {
      for(let i=0;i<3;i++)
        ball(i===1?muzzle:top,-.057+i*.057,.087,s*.097,.042,(macaw?.178:.124)-i*.011,.033,-.35)
    } else if(heavy) {
      ball(fur,0,.032,0,.15,.141,.145)
      ball(fur,0,.17,0,.121,.109,.121)
      add(form([[.129,.118],[.182,.123]]),bear?ink:gold)
    } else if(panda||sloth||animal==='capybara') {
      ball(top,0,.008,0,.127,.126,.125)
      add(form([[.052,.118],[.16,.11]]),top)
      add(form([[.118,.113],[.146,.112]]),sloth?cream:dark)
    } else if(fluffy) {
      ball(muzzle,0,.018,0,.137,.145,.134)
      add(form([[.11,.108],[.145,.106]]),top)
    } else if(lion||hare||animal==='gazelle'||animal==='spirit') {
      for(let i=0;i<2;i++)
        add(form([[.105,.103],[.127,.102]]),i?gold:top,0,i*.042)
    } else if(gecko) {
      for(let j=0;j<4;j++)
        ball(j%2?muzzle:dark,.037*(j-1.5),.04+j*.025,s*(.093-j*.006),.024,.031,.024)
    } else if(animal==='calico') {
      ball(s>0?0xf28a26:ink,0,.015,0,.123,.126,.123)
    } else if(orca||shark) {
      ball(muzzle,.015,.112,s*.092,.057,.108,.024,-.21)
    }
    ball(fur,0,.292,0,.071,.077,.071)
    if(wolf) add(form([[.19,.103],[.3,.074]]),ink)
    const arm=part()
    add(form([[0,.068],[.09,.09],[.172,.076],[.27,.063]]),fur)
    add(form([[.075,.093],[.116,.093],[.219,.073],[.29,.077]]),top)
    for(const [y,r,c] of [[.075,.095,gold],[.123,.093,dark],[.166,.088,dark],[.217,.08,dark],[.265,.08,gold]])
      add(form([[0,r],[.012,r]]),c,0,y,0,.08)
    const forearm=part()
    const pawColor=wolf||leopard||panda||animal==='gazelle'?ink:bird?gold:fluffy?cream:fur
    ball(pawColor,0,.052,0,.085,.096,.073)
    for(let i=-1;i<3;i++) {
      ball(pawColor,.033*i-.015,.104,.022*s,.028,.052,.046,-.24)
    }
    ball(muzzle,.066,.05,.032*s,.034,.054,.042,.3)
    const paw=part()
    add(form([[-.035,.103],[.041,.134],[.13,.145],[.27,.125],[.374,.107],[.424,.108],[.46,.099]]),pants)
    ball(pants,0,.433,0,.105,.107,.106)
    for (const [w,x,c] of [[.028,0,stripe],[.008,.043,gold]]) {
      add(form([[0,w,.009,0,s*.119],[.13,w,.01,0,s*.144],[.34,w,.01,0,s*.112],[.445,w,.009,0,s*.102]]),c,x,0,0)
    }
    const thigh=part()
    add(form([[-.018,.096],[.067,.103],[.17,.113],[.307,.097],[.33,.106],[.38,.092],[.4,.086]]),pants)
    add(form([[0,.027,.01,0,s*.094],[.17,.027,.01,0,s*.112],[.33,.027,.01,0,s*.105],[.392,.026,.01,0,s*.087]]),stripe)
    add(form([[.374,.099],[.39,.094]]),gold)
    add(form([[.39,.096],[.416,.083],[.456,.072]]),top)
    const shin=part()
    const footColor=wolf||panda||animal==='gazelle'?ink:bird?gold:fluffy?cream:fur
    ball(footColor,.047,-.015,0,.126,.067,.077)
    ball(top,.071,-.01,0,.068,.071,.081)
    for(let i=-1;i<2;i++) ball(footColor,.164,-.028,.047*i,.068,.052,.036)
    const foot=part()
    limbs.push({arm,forearm,paw,thigh,shin,foot})
  }
  const tail=[]
  const longTail=panther||tiger||wolf||leopard||lion||bull||panda||gecko||
    ['calico','fox','spirit'].includes(animal)
  const brush=wolf||panda||animal==='fox'||animal==='spirit'
  for(let i=0;longTail && i<10;i++) {
    const r=brush?.036+.059*Math.sin(i*Math.PI/10):gecko?.091-.008*i:leopard?.046:.033-i*.0009
    const band=(tiger && (i%2 || i===8)) || (leopard && i%3===2) || (gecko && i%3===1)
    const lightTip=(brush && !panda && i>=7)||(panda && i%2)
    let color=band?ink:lightTip?cream:fur
    if(animal==='calico') color=i<4?0xf28a26:i<7?ink:fur
    add(form([[-.012,r],[.112,r-.001]]),color)
    if(i===9) {
      if(lion||bull) ball(lion?0xdce1ef:ink,0,.09,0,.058,.107,.054)
      else ball(brush?cream:gecko?fur:animal?color:ink,0,.1,0,r,r,r)
    }
    tail.push(part())
  }
  const ties=[]
  if(panther) {
    for(let j=0;j<2;j++) {
      add(form([[0,.016,.019],[.094,.018,.032,.045],[.21,.015,.025,.011],[.37-.08*j,0,.013,.06]]),top)
      ties.push(part())
    }
  }

  function align(mesh, a, b, length, side) {
    const y=b.clone().sub(a)
    mesh.position.copy(a)
    mesh.scale.y=y.length()/length
    y.normalize()
    if(!side) mesh.quaternion.setFromUnitVectors(up,y)
    else {
      const x=y.clone().cross(side).normalize()
      mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
    }
  }

  const feet=[v(),v()]
  // Rotate the trunk through a hand change. A linear blend between opposing
  // axes shortens the spine and folds the shoulders into the pelvis.
  function torso(p) {
    const up=mid(p[0],p[1]).sub(mid(p[6],p[7])).normalize()
    const forward=up.clone().cross(p[0].clone().sub(p[1])).normalize()
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(forward,up,forward.clone().cross(up)))
  }
  let last, started, previous, sampled, victoryTime, planted, lastElapsed
  function update(f, time, flash) {
    const hurt=f.action==='hurt'
    const transfer=last!==f.action || started!==f.started
    const turnTicks=transfer ? f.elapsed : f.elapsed-lastElapsed
    const oldFacing=root.rotation.y
    lastElapsed=f.elapsed
    if(transfer) {
      // An orbit changes the new move's local axes. Keep the preceding
      // sample in world coordinates so the supporting hand cannot teleport.
      planted=sampled && (hurt || (f.from && f.from===last && !f.superMove))
      previous=planted ? sampled.map(q=>q.applyMatrix4(root.matrix)) : sampled
      last=f.action
      started=f.started
      if(f.action==='win') victoryTime=time-f.frame/60
    }
    root.position.set(f.x,f.y,f.z)
    root.rotation.y=-f.yaw
    root.scale.z=f.face
    root.updateMatrix()
    paint.uniforms.flash.value=flash
    const p=pose(f,time)
    const won=f.action==='win', caught=f.action==='caught', special=f.action==='super'
    const linked=!!f.from || special || caught || won || hurt
    const frame=caught ? Math.max(0,f.frame-f.superMove.start) : f.frame
    // The chasing Martelo plants the first foot before lifting the other.
    const transition=won ? 12 : caught ? 4 : hurt ? 8 : planted && !f.signature ? Math.min(10,MOVES[f.action].start || 10) :
      linked && !stepsIntoKick(f) ? 7 : 5
    if(previous && frame<transition) {
      const blend=linked ? .5+.5*Math.cos(Math.PI*frame/transition) : (4-frame)*.2
      if(planted) {
        const local=root.matrix.clone().invert()
        const origin=previous.map(q=>q.clone().applyMatrix4(local))
        const turn=torso(p).slerp(torso(origin),blend)
        p.forEach((q,i)=>q.lerp(origin[i],blend))
        if(frame>0) {
          const center=mid(p[6],p[7])
          // Let the shoulders turn before lifting out of a low support.
          const rise=center.y-(origin[6].y+origin[7].y)/2
          if(rise>0) center.y-=rise*blend*.5
          for(const i of [0,1]) {
            const side=i ? -1 : 1
            p[i].set(0,.456,.196*side).applyQuaternion(turn).add(center)
            p[6+i].set(0,0,.1*side).applyQuaternion(turn).add(center)
            bend(p[i],p[2+i],p[4+i],.266,true)
            bend(p[6+i],p[8+i],p[10+i],.402,true)
          }
        }
      } else p.forEach((q,i)=>q.lerp(previous[i],blend))
    }
    sampled=p
    const hip=mid(p[6],p[7]), shoulder=mid(p[0],p[1])
    const side=p[0].clone().sub(p[1])
    const spine=shoulder.clone().sub(hip).normalize()
    align(chest,hip,shoulder,.451,side)
    hips.position.copy(hip)
    hips.rotation.y=Math.atan2(p[6].x-p[7].x,p[6].z-p[7].z)
    const crown=shoulder.clone().addScaledVector(spine,.209)
    crown.x+=.036
    crown.y=Math.max(.18,crown.y)
    neck.position.copy(mid(shoulder,crown))
    head.position.copy(crown)
    // Let the head follow the full rotation through an inverted handstand.
    const roll=-Math.atan2(spine.x,spine.y)
    const prior=planted && turnTicks>=0 && head.quaternion.clone()
    head.rotation.set(0,-.49,roll*(1-.51*Math.max(0,spine.y))+.13,'ZYX')
    // A roll about the spine changes the facing even if its slope stays fixed.
    if(f.action==='leao') head.quaternion.slerp(chest.quaternion,Math.min(1,f.frame/5))
    if(f.from==='leao') head.quaternion.slerp(chest.quaternion,Math.min(1,(1-f.t)*4))
    if(caught || special) head.quaternion.slerp(chest.quaternion,Math.min(1,frame/transition))
    if(f.action==='ko') head.rotation.z+=f.t*.55
    if(prior) {
      // A low turn can cross the pole of atan2. Carry the gaze across
      // the change of facing and keep it still through impact freeze.
      prior.premultiply(new T.Quaternion().setFromAxisAngle(up,(oldFacing-root.rotation.y)*f.face))
      head.quaternion.copy(prior.rotateTowards(head.quaternion,.36*turnTicks))
    }
    const detail=won ? victoryDetails(f) : {}
    if(won) {
      time=victoryTime+Math.min(93,f.frame)/60
      head.rotation.y+=detail.headYaw || 0
      head.rotateX(detail.headRoll || 0)
      head.rotateZ(detail.headPitch || 0)
    }
    if(mouth) {
      const open=tiger ? T.MathUtils.smoothstep(frame,74,90) :
        Math.sin(Math.PI*T.MathUtils.clamp((frame-26)/21,0,1))
      mouth.visible=won && open>.02
      if(mouth.visible) {
        mouth.scale.y=open
        if(sloth) head.rotateY(-(.59+.25*f.face)*open)
      }
    }
    if(hat) {
      hat.position.set(0,hinge,0).applyQuaternion(head.quaternion).add(crown)
      hat.quaternion.copy(head.quaternion)
      const lift=detail.hatLift || 0
      if(animal==='fox') {
        // The tossed hat flies independently of the bowing head.
        hat.position.x+=detail.hatForward || 0
        hat.position.y+=lift
        hat.position.z+=detail.hatSide || 0
      } else {
        // The shell slides along the round forehead instead of through it.
        if(animal==='chick' && lift<0) hat.translateX(-lift)
        hat.translateY(lift)
      }
      hat.rotateZ(detail.hatTilt || detail.crest || 0)
      hat.rotateY(detail.hatSpin || 0)
    }
    if(tuft) {
      tuft.position.copy(hip)
      tuft.quaternion.copy(hips.quaternion)
      tuft.rotateY(detail.tailWag || 0)
    }
    if(fan.length) {
      const beat=special ? f.frame-f.superMove.start : 0
      const open=special ? T.MathUtils.clamp(Math.min((beat-12)/9,(44-beat)/8),0,1) : detail.tailFan || 0
      fan.forEach((feather,i)=>{
        feather.visible=open>0
        if(!feather.visible) return
        feather.position.set(-.16,.02,0).applyQuaternion(hips.quaternion).add(hip)
        feather.quaternion.copy(hips.quaternion)
        // The fan trails the last half-turn and tilts below the looking-back head.
        if(special) feather.rotateY(-.5*open)
        feather.rotateZ(1.83-1.04*open)
        feather.rotateX((i-4)*(.13+.24*open))
        feather.scale.set(open,.48+.59*open,.5+.5*open)
      })
    }
    for(let i=0;i<2;i++) {
      const {arm,forearm,paw,thigh,shin,foot}=limbs[i]
      const s=p[i],e=p[2+i],w=p[4+i],h=p[6+i],k=p[8+i],a=p[10+i],toe=p[12+i]
      align(arm,s,e,.30)
      align(forearm,e,w,.28)
      paw.position.copy(w)
      paw.position.y=Math.max(.102,w.y)
      paw.quaternion.copy(forearm.quaternion)
      align(thigh,h,k,.44,v(0,0,1))
      align(shin,k,a,.45,v(0,0,1))
      foot.position.copy(a)
      feet[i].copy(toe).applyMatrix4(root.matrix)
      const d=toe.clone().sub(a).normalize()
      foot.quaternion.setFromUnitVectors(v(1,0,0),d)
    }
    const turns=won || caught || special
    let start=v(-.12,0,-.05)
    if(turns) start.applyQuaternion(hips.quaternion)
    start.add(hip)
    tail.forEach((part,i)=>{
      const angle=-.8+.065*i+.78*Math.sin(time*5-i*.31)
      const offset=v(-Math.cos(angle),Math.sin(angle),-.22).multiplyScalar(.097)
      if(turns) offset.applyQuaternion(hips.quaternion)
      const end=start.clone().add(offset)
      end.y=Math.max(.057,end.y)
      align(part,start,end,.1)
      start=end
    })
    ties.forEach((part,i)=>{
      part.position.copy(v(-.17,.075,0).applyQuaternion(head.quaternion).add(crown))
      part.rotation.set(.21+i*.21,0,1.79+i*.51+.21*Math.sin(time*8+i))
    })
  }
  function audienceParts() {
    const skull=hat ? head.clone(false) : head
    if(hat) skull.geometry=mergeGeometries([head.geometry,hat.geometry.clone().translate(0,hinge,0)])
    return [skull,neck,chest,hips,...limbs.flatMap(({arm,forearm,paw,thigh,shin,foot})=>[arm,forearm,paw,thigh,shin,foot])]
  }
  return {root,update,feet,head,hips,audienceParts}
}
