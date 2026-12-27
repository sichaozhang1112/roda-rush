import { MOVES } from './combat.js'

let audio, noise
const bursts=[]
export function clearEffects() {
  bursts.length=0
}

export function impact(target,move) {
  const height={compasso:1.12,presa:1.1,batido:.98,au:1,bananeira:1.06,macaco:1.12}
  const x=target.x+Math.cos(target.yaw)*.25
  const z=target.z+Math.sin(target.yaw)*.25
  bursts.push({x,y:height[move]||1.35,z,power:MOVES[move].damage/13,t:0})
}

export function sound(type,move) {
  if(document.getElementById('music').muted || !window.AudioContext) return
  if(!audio) {
    audio=new AudioContext()
    noise=audio.createBuffer(1,audio.sampleRate*.55,audio.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  }
  if(audio.state==='suspended') audio.resume()
  const now=audio.currentTime
  const swish=type==='whiff'
  const block=type==='evade'
  const strong=MOVES[move]?.damage>=15||type==='ko'||type==='fight'
  const duration=strong?.39:swish?.22:.16
  const source=audio.createBufferSource()
  source.buffer=noise
  const filter=audio.createBiquadFilter()
  filter.type='bandpass'
  filter.frequency.setValueAtTime(swish?230:block?2900:1550,now)
  filter.frequency.exponentialRampToValueAtTime(swish?1400:190,now+duration)
  const envelope=audio.createGain()
  envelope.gain.setValueAtTime(.001,now)
  envelope.gain.linearRampToValueAtTime(swish?.25:.69,now+(swish?.095:.003))
  envelope.gain.exponentialRampToValueAtTime(.001,now+duration)
  source.connect(filter).connect(envelope).connect(audio.destination)
  source.start()
  if(swish) return
  const bass=audio.createOscillator(), gain=audio.createGain()
  bass.type=block?'triangle':'sine'
  bass.frequency.setValueAtTime(block?640:strong?175:246,now)
  bass.frequency.exponentialRampToValueAtTime(block?281:44,now+duration*.48)
  gain.gain.setValueAtTime(strong?.53:.3,now)
  gain.gain.exponentialRampToValueAtTime(.001,now+duration)
  bass.connect(gain).connect(audio.destination)
  bass.start()
  bass.stop(now+duration)
}

export function drawEffects(c,{project,feet},game,dt) {
  c.clearRect(0,0,1600,900)
  game.players.forEach((p,i)=>{
    const {action,frame}=p
    const move=MOVES[action]
    if(!move?.damage || frame<move.start-5 || frame>move.end+5) return
    const low=action==='compasso'||action==='presa'
    const power=move.damage>=15
    const leg=action==='au'?Number(frame>21):Number(['frente','compasso','presa','parafuso','bananeira','macaco'].includes(action))
    const toe=feet[i][leg]
    const [x,y]=project(p.x,p.y+.89,p.z)
    const [tx,ty]=project(toe.x,toe.y,toe.z)
    const dx=(tx-x)*p.face, dy=ty-y
    const radius=Math.hypot(dx,dy)
    const fade=Math.min(1,(frame-move.start+5)/5,(move.end+5-frame)/5)
    if(radius<70 || fade<=0) return
    c.save()
    c.translate(x,y)
    c.scale(p.face,1)
    c.rotate(Math.atan2(dy,dx))
    c.scale(1,low?.35:action==='frente'||power?-1:1)
    c.globalAlpha=fade
    const span=power?2.25:action==='frente'?.86:1.7
    for(let j=0;j<4;j++) {
      const r=radius*(.98+j*.039)
      const a=-span*(1.1-j*.13), b=.075+j*.045
      const width=j===0 ? .165 : j===1 ? .052 : .013
      c.beginPath()
      c.arc(0,0,r,a,b)
      for(let k=1;k<=22;k++) {
        const u=k/22, angle=b+(a-b)*u, inner=r*(1-width*Math.sin(u*Math.PI))
        c.lineTo(inner*Math.cos(angle),inner*Math.sin(angle))
      }
      c.fillStyle=j%2?'#fffbd4':i?'#ff4b2ea9':'#0cffe4a9'
      c.fill()
    }
    c.restore()
  })
  for(let i=bursts.length-1;i>=0;i--) {
    const burst=bursts[i]
    burst.t+=dt
    const {x,y,z,power,t}=burst
    if(t>.34) {bursts.splice(i,1);continue}
    const [sx,sy]=project(x,y,z)
    const size=(.7+power*.36)
    c.save()
    c.translate(sx,sy)
    c.scale(size,size)
    c.globalAlpha=Math.max(0,1-t*3)
    c.strokeStyle='#fff578'
    c.lineWidth=10*(1-2*t)
    c.beginPath()
    c.arc(0,0,25+t*380,0,Math.PI*2)
    c.stroke()
    for(let j=0;j<24;j++) {
      c.rotate(2.41)
      const r=36+((j*71)%113)+t*480
      const d=t*570
      c.beginPath()
      c.moveTo(d,-7)
      c.lineTo(r,0)
      c.lineTo(d,9)
      c.lineTo(d+25,1)
      c.fillStyle=j%2?'#fffce5':j%3?'#ffe132':'#ff5915'
      c.fill()
    }
    c.restore()
  }
}
