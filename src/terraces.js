import * as T from 'three'

const tau = 2*Math.PI
const edge = 1024*3.4/6.1

function painting(index) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')
  c.translate(1024,1024)
  let seed = 191+index
  const rnd = ()=>(seed=seed*16807%2147483647)/2147483647
  const cream='#fff1bd', gold='#ffbe52', ink='#142843'
  function stroke(color,w) {
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke()
  }
  function fill(color) {
    c.fillStyle=color
    c.fill()
  }
  function ring(r,w,color) {
    c.beginPath()
    c.arc(0,0,r,0,tau)
    stroke(color,w)
  }
  function oval(x,y,w,h,color,a=0) {
    c.beginPath()
    c.ellipse(x,y,w,h,a,0,tau)
    fill(color)
  }
  function repeat(n,draw) {
    c.save()
    for(let i=0;i<n;i++) {
      c.save()
      draw(i)
      c.restore()
      c.rotate(tau/n)
    }
    c.restore()
  }
  function star(r,inner,n,color) {
    c.beginPath()
    for(let i=0;i<2*n;i++) {
      const a=i*Math.PI/n, s=i%2?inner:r
      c.lineTo(Math.sin(a)*s,Math.cos(a)*s)
    }
    c.closePath()
    fill(color)
  }
  function band(r,w,color,trim) {
    ring(r,w+12,color)
    ring(r-w/2,5,trim)
    ring(r+w/2,5,trim)
  }
  // Set small individual stones along the sinuous lines of the calçadão.
  if(index===0) {
    c.fillStyle='#112442'
    c.fillRect(-1024,-1024,2048,2048)
    const wave=x=>44*Math.sin(x/88)+10*Math.sin(x/44)
    for(let j=-54;j<54;j++) {
      const y=j*21
      const color=['#193560','#25466a','#225379','#74b9c2','#a9d7d6','#bedddc','#a1d1d4','#38728b','#214469'][((j%9)+9)%9]
      for(let x=-1050;x<1024;) {
        const w=15+11*rnd(), a=y+wave(x), b=y+wave(x+w)
        c.beginPath()
        c.moveTo(x,a)
        c.lineTo(x+w-1,b+1)
        c.lineTo(x+w-2,b+20)
        c.lineTo(x+1,a+19)
        c.closePath()
        fill(color)
        fill(rnd()>.5?'#c2ecff16':'#00052c18')
        x+=w
      }
    }
    oval(0,0,584,584,'#305082d7')
    const wash=c.createLinearGradient(-380,-530,200,430)
    wash.addColorStop(0,'#23ccd965')
    wash.addColorStop(.52,'#599dd040')
    wash.addColorStop(1,'#28205d88')
    oval(0,0,575,575,wash)
    band(edge+41,78,ink,'#7ee7da')
    ring(edge,7,'#ffda80')
    ring(edge-17,3,'#c8fbeb')
    repeat(48,i=>{
      c.translate(0,edge+41)
      c.beginPath()
      c.moveTo(-39,0)
      c.quadraticCurveTo(-20,-26,0,0)
      c.quadraticCurveTo(20,26,39,0)
      stroke('#47c6c6',5)
      if(i%3===0) {
        oval(0,0,22,22,ink)
        star(24,6,4,'#ffd777')
        oval(0,0,4,4,cream)
      } else oval(0,-17,4,4,'#f9edc1')
    })
    ring(211,3,'#9bfaffab')
    ring(169,2,'#ffd678b0')
    repeat(40,i=>{
      c.translate(0,190)
      if(i%5===0) star(19,5,4,'#ffdd8c')
      else oval(0,0,3,3,'#acffef')
    })
    oval(0,0,149,149,'#172f53')
    ring(149,6,'#62dcd5')
    c.save()
    c.rotate(-.42)
    oval(0,0,114,114,gold)
    oval(21,-23,105,105,'#172f53')
    c.translate(25,-27)
    star(63,14,4,'#7cebdd')
    star(30,9,4,cream)
    c.restore()
    repeat(12,i=>{
      c.translate(0,493)
      star(i%3?9:19,4,4,'#a3f6fa')
    })
  } else if(index===1) {
    c.fillStyle='#603f2b'
    c.fillRect(-1024,-1024,2048,2048)
    for(let y=-1060;y<1024;y+=80) {
      for(let x=-1650+rnd()*540;x<1024;) {
        const w=420+rnd()*460
        const l=58+rnd()*9
        const wood=c.createLinearGradient(0,y,0,y+77)
        for(const [k,v] of [[0,9],[.06,1],[.54,4],[.95,-3],[1,-10]]) wood.addColorStop(k,'hsl(32 64% '+(l+v)+'%)')
        c.fillStyle=wood
        c.fillRect(x,y,w-2,77)
        const knot=70+rnd()*(w-140)
        for(let i=0;i<36;i++) {
          const y0=y+4+68*rnd(), bend=(y0-y-39)*.28
          c.beginPath()
          c.moveTo(x+4,y0)
          c.bezierCurveTo(x+knot-60,y0,x+knot-36,y0+bend,x+knot,y0+bend)
          c.bezierCurveTo(x+knot+50,y0+bend,x+w-150,y0+4*rnd(),x+w-5,y0)
          stroke(i%3?'#8c432519':'#ffefac40',.6+rnd()*1.8)
        }
        if(rnd()<.45) {
          oval(x+knot,y+39,23,5,'#944b2a55')
          oval(x+knot,y+39,12,2,'#79401d88')
        }
        for(const peg of [14,62]) {
          oval(x+10,y+peg+1,3,3,'#ffe6a7')
          oval(x+10,y+peg,3,3,'#644031')
        }
        x+=w
      }
    }
    const pine='#14574c'
    function leaf(x,y,angle,s,color) {
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      c.scale(s,s)
      c.beginPath()
      c.moveTo(0,0)
      c.bezierCurveTo(-72,-55,-37,-115,0,-162)
      c.bezierCurveTo(45,-122,62,-51,0,0)
      fill(color)
      c.beginPath()
      c.moveTo(0,7)
      c.quadraticCurveTo(4,-67,0,-145)
      for(let j=0;j<5;j++) for(const side of [-1,1]) {
        c.moveTo(1,-24-j*19)
        c.lineTo(side*(29-j*2),-50-j*19)
      }
      stroke('#ffe3a0b0',3)
      c.restore()
    }
    band(edge+59,116,pine,cream)
    ring(edge-12,5,pine)
    ring(edge-22,3,cream)
    repeat(36,i=>{
      c.translate(0,edge+61)
      leaf(-42,0,1.24,.61,i%2?'#75b878':'#56a583')
      leaf(-39,4,2.06,.57,i%2?'#b6d77e':'#86c974')
      oval(-44,0,6,6,'#ffaf35')
    })
    ring(188,7,pine)
    ring(179,4,cream)
    repeat(8,i=>{
      c.rotate(Math.PI/8)
      leaf(0,0,0,1,i%2?pine:'#40865e')
    })
    oval(0,0,43,43,cream)
    oval(0,0,34,34,'#e68925')
    repeat(14,()=>oval(0,26,2,5,cream))
    repeat(20,()=>{
      c.translate(0,704+rnd()*155)
      c.rotate(tau*rnd())
      leaf(0,0,0,.19+rnd()*.24,rnd()<.5?'#6b8536':'#c98123')
    })
  } else {
    const blue='#12588a', red='#d44236', aqua='#239d98'
    const colors=[red,'#ffc339',aqua,'#dc5257',blue,'#ff9426']
    c.fillStyle='#f6ba88'
    c.fillRect(-1024,-1024,2048,2048)
    for(let i=-11;i<11;i++) for(let j=-11;j<11;j++) {
      c.save()
      c.translate(i*96+48,j*96+48)
      c.fillStyle='hsl('+(14+rnd()*6)+' 61% '+(57+rnd()*8)+'%)'
      c.fillRect(-47,-47,94,94)
      if(Math.hypot(i+.5,j+.5)>6.8) {
        c.fillStyle='#fff2cd'
        c.fillRect(-46,-46,92,92)
        repeat(4,()=>{
          oval(0,25,9,18,blue)
          oval(0,29,4,9,aqua)
          oval(25,25,6,13,aqua,-.79)
          oval(44,44,14,14,blue)
          oval(44,44,7,7,cream)
        })
        star(17,10,8,i%2?red:'#ffa51a')
      } else {
        repeat(4,()=>oval(37,37,4,4,'#f9b98080'))
      }
      c.restore()
    }
    band(edge+51,100,blue,cream)
    ring(edge,9,cream)
    ring(edge-15,5,'#ffd268')
    repeat(60,i=>{
      c.translate(0,edge+50)
      c.beginPath()
      c.moveTo(-29,37)
      c.lineTo(29,37)
      c.lineTo(25,-36)
      c.lineTo(0,-18)
      c.lineTo(-25,-36)
      c.closePath()
      fill(colors[i%4])
      stroke(cream,2)
      oval(0,19,5,5,cream)
    })
    ring(218,6,cream)
    ring(206,9,blue)
    oval(0,0,190,190,red)
    repeat(16,i=>{
      c.beginPath()
      c.moveTo(-20,82)
      c.lineTo(0,190)
      c.lineTo(20,82)
      fill(i%2?gold:cream)
      c.lineTo(0,82)
      c.lineTo(0,190)
      fill(i%2?'#ee7b34':aqua)
    })
    oval(0,0,96,96,blue)
    ring(96,5,cream)
    star(79,40,8,cream)
    star(60,33,8,gold)
    oval(0,0,22,22,red)
  }
  for(let i=0;i<67000;i++) {
    c.fillStyle=i%2?'#351c3317':'#ffedbd2d'
    c.fillRect(2048*rnd()-1024,2048*rnd()-1024,1+rnd()*6,1+rnd()*2)
  }
  const light=c.createRadialGradient(-120,-270,25,0,0,1030)
  light.addColorStop(0,['#92edff55','#fff4bc66','#ffcb8255'][index])
  light.addColorStop(.58,'#fff6de00')
  light.addColorStop(1,['#180e46a8','#37203588','#4514418a'][index])
  c.fillStyle=light
  c.fillRect(-1024,-1024,2048,2048)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}

export function createArena(index) {
  const group=new T.Group()
  const ground=new T.CircleGeometry(6.1,160)
  const floor=new T.Mesh(ground,new T.MeshBasicMaterial({map:painting(index)}))
  floor.rotation.x=-Math.PI/2
  group.add(floor)
  const shade=new T.Mesh(ground,new T.ShadowMaterial({color:[0x120934,0x301c31,0x481832][index],opacity:.54}))
  shade.rotation.x=-Math.PI/2
  shade.position.y=.002
  shade.receiveShadow=true
  group.add(shade)

  const [base,cap,trim]=[
    [0x162942,0x278b9e,0xffd177],[0x6b3727,0xa76635,0xffce75],[0x9b4440,0xffcf87,0x287995]
  ][index]
  // Three courses per section and a three-piece post every other section.
  // Keep the entire low rim in one draw as the camera circles the fighters.
  const count=48
  const rim=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),count*3+count/2*3)
  const block=new T.Object3D(), tint=new T.Color()
  let part=0
  function box(color,y,r,w,h,d) {
    block.position.set(0,y,-r).applyQuaternion(block.quaternion)
    block.scale.set(w,h,d)
    block.updateMatrix()
    rim.setMatrixAt(part,block.matrix)
    rim.setColorAt(part++,tint.setHex(color))
  }
  for(let i=0;i<count;i++) {
    block.rotation.y=i*tau/count
    box(base,.028,5.95,.8,.10,.22)
    box(cap,.092,5.95,.784,.042,.25)
    box(trim,.113,5.87,.78,.013,.035)
    if(i%2===0) {
      box(base,.13,5.95,.18,.22,.2)
      box(trim,.24,5.95,.20,.036,.22)
      box(cap,.27,5.95,.14,.034,.16)
    }
  }
  group.add(rim)
  return group
}
