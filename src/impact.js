import { translate as t } from './i18n.js'
import { defenseArrow } from './moves.js'
import { MOVES, attackWindow, dodgeReady, opening } from './combat.js'
import { superStrike } from './finishers.js'
import { grapplePose } from './grapples.js'

let audio, noise

export function impact(target,move,superMove,bursts) {
  const height={high:1.4,mid:1.05,low:.2}
  const moon=target.grabbed && superMove?.fighter==='Vizinho'
  const contact=moon && grapplePose(target)
  const along=moon ? (contact[6].x+contact[7].x)/2 : .25
  const across=moon ? (contact[6].z+contact[7].z)*target.face/2 : 0
  const x=target.x+Math.cos(target.yaw)*along-Math.sin(target.yaw)*across
  const z=target.z+Math.sin(target.yaw)*along+Math.cos(target.yaw)*across
  const spec=MOVES[move] || superMove
  const foot=spec?.leg===undefined ? null : {player:target.face===1?1:0,leg:spec.leg,move}
  bursts.push({x,y:moon?.14:target.grabbed?.32:height[spec?.height] || 1,z,power:move==='super'?1.6:spec.damage/13,moon,foot,t:0})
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
  const strong=move==='super'||MOVES[move]?.damage>=15||type==='ko'||type==='fight'
  const graze=type==='graze'
  const duration=graze?.11:strong?.39:swish?.22:.16
  const source=audio.createBufferSource()
  source.buffer=noise
  const filter=audio.createBiquadFilter()
  filter.type='bandpass'
  filter.frequency.setValueAtTime(swish?230:block?2900:1550,now)
  filter.frequency.exponentialRampToValueAtTime(swish?1400:190,now+duration)
  const envelope=audio.createGain()
  envelope.gain.setValueAtTime(.001,now)
  envelope.gain.linearRampToValueAtTime(graze?.14:swish?.25:.69,now+(swish?.095:.003))
  envelope.gain.exponentialRampToValueAtTime(.001,now+duration)
  source.connect(filter).connect(envelope).connect(audio.destination)
  source.start()
  if(swish||graze) return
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

function cue(c,project,game,p,i,face) {
  if(p.grabbed) return
  const move=superStrike(p)||p.superMove||MOVES[p.action]
  const attack=move?.damage && !p.feint && (!p.contact || game.freeze || move.period) && p.frame<=move.end
  if(!attack) {
    const other=game.players[1-i]
    if((game.mode!=='pvp' && i===(game.student??0)) || other.duration || !opening(p)) return
    if(Math.hypot(other.x-p.x,other.z-p.z)>MOVES.armada.reach+MOVES.armada.advance) return
  }
  const [x,y]=project(p.x,p.superMove?2.56:2.03,p.z)
  c.save()
  const offset=move?.fighter==='Águia'?185:48
  const loading=attack && p.windup && p.frame<move.start
  const edge=loading ? 170 : 110
  c.translate(Math.max(edge,Math.min(c.canvas.width-edge,x-offset*p.face)),Math.max(loading && game.training?202:164,y))
  c.transform(1,0,-.15,1,0,0)
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='900 26px "PingFang SC","Microsoft YaHei",sans-serif'
  if(!attack) {
    c.fillStyle='#120f1ce0'
    c.fillRect(-43,-19,86,38)
    c.fillStyle='#ffdd3f'
    c.fillText(t('破绽'),0,1,76)
    c.restore()
    return
  }
  const {start}=p.superMove?move:attackWindow(p)
  // Aú can threaten a second time after the first leg has passed.
  const from=move.period ? start-p.superMove.start :
    p.action==='au' && start>move.start ? move.start+4 : 0
  const progress=loading ? p.elapsed/p.windup : Math.min(1,(p.frame-from)/(start-from))
  const active=p.frame>=start
  let accent=i?'#ff6336':'#22f7e1'
  if(move.kind==='throw' || (move.kind==='bait' && !p.countered)) {
    c.fillStyle=active?'#ffdd3f':'#120f1c'
    c.fillRect(-100,-26,200,52)
    c.fillStyle=active?'#120f1c':'#fff6d8'
    const label=t(move.kind==='throw'?'抓投':'诱招')
    const response=t(move.kind==='throw'?'蹲闪':move.height==='high'?'等高踢':'等中踢')
    c.fillText(game.training?label+' · '+response:label,0,0,184)
    c.fillStyle=accent
    c.fillRect(-100,20,200*progress,6)
    c.restore()
    return
  }
  if(loading) {
    const ready=dodgeReady(p)
    accent=ready?'#8af4bc':'#ffdd3f'
    c.fillStyle=accent
    c.fillRect(-154,-26,140,52)
    c.fillStyle='#120f1c'
    c.fillText(t(ready?'现在闪':'蓄势'),-84,0,124)
    c.translate(70,0)
  }
  c.fillStyle=active?'#ffdd3f':'#120f1c'
  c.fillRect(-84,-26,168,52)
  c.fillStyle=active?'#120f1c':'#fff6d8'
  c.fillText(t({high:'高段',mid:'中段',low:'低段'}[move.height]),-42,0,74)
  c.fillStyle=active?'#120f1c':accent
  c.fillRect(-84,20,168*progress,6)
  // Read the same incoming attack in the local player's controls.
  const arrow=defenseArrow(move,face)
  if(arrow==='•') {
    if(game.training) c.fillText(t('蹲闪'),52,0,54)
    c.beginPath()
    c.arc(game.training?13:39,0,8,0,Math.PI*2)
    c.fill()
    c.restore()
    return
  }
  c.translate(39,0)
  if(arrow==='←') c.scale(-1,1)
  if(arrow==='↑' || arrow==='↓') {
    c.rotate(arrow==='↑' ? -Math.PI/2 : Math.PI/2)
    c.scale(.55,.8)
  }
  const arc=move.height==='high'?-15:move.height==='low'?15:0
  c.beginPath()
  c.moveTo(-34,-4)
  c.quadraticCurveTo(-14,arc-6,9,-6)
  c.lineTo(9,-17)
  c.lineTo(35,0)
  c.lineTo(9,17)
  c.lineTo(9,6)
  c.quadraticCurveTo(-14,arc+6,-34,4)
  c.fill()
  c.restore()
}

function superEffect(c,project,p,i) {
  const s=p.superMove
  // A flat vertical arc would hide the horizontal leg crossing in the flare.
  if(p.grabbed || s.kind==='throw' || s.kind==='double' || (s.kind==='bait' && !p.countered)) return
  const t=p.frame-superStrike(p).start
  const [x,y]=project(p.x,s.height==='low'?.22:1,p.z)
  const accent=i?'#ff734a':'#6dfff3'
  c.save()
  c.translate(x,y)
  if(s.fighter==='Águia' && p.frame>=s.lock && t<1) {
    const d=1+s.advance*Math.max(0,-t)/(s.start-s.lock)
    const [u,v]=project(p.x+Math.cos(p.yaw)*d,.03,p.z+Math.sin(p.yaw)*d)
    c.strokeStyle='#ffdd3f'
    c.lineWidth=5
    c.beginPath()
    c.ellipse(u-x,v-y,113,34,0,0,Math.PI*2)
    c.stroke()
  }
  if(Math.abs(t)<13) {
    c.globalAlpha=.7*(1-Math.abs(t)/13)
    c.scale(p.face,s.height==='low'?.22:1)
    const eclipse=s.fighter==='Mascote'
    const fan=s.fighter==='carnaval'
    for(let j=0;j<(fan?7:2);j++) {
      const angle=t*.09+(eclipse?Math.PI:fan?.32:.18)*j
      c.beginPath()
      c.arc(0,0,221-9*j,angle-(eclipse?Math.PI:fan?1:1.45),angle)
      c.strokeStyle=j%2?accent:'#ffeb98'
      c.lineWidth=fan?6:10-j*4
      c.stroke()
    }
  }
  c.restore()
}

export function drawEffects(c,{project,feet,player=0},game,dt,bursts) {
  c.clearRect(0,0,c.canvas.width,c.canvas.height)
  game.players.forEach((p,i)=>{
    const {action,frame}=p
    if(action==='super') return superEffect(c,project,p,i)
    if(action==='win' && p.profile.name==='Muralha') {
      for(const [leg,tick] of [35,49].entries()) {
        const u=(frame-tick)/24
        if(u<0 || u>=1) continue
        const foot=feet[i][leg]
        const [x,y]=project(foot.x,.04,foot.z)
        c.save()
        c.fillStyle='#ffde99'
        c.globalAlpha=.56*(1-u)
        for(let j=0;j<18;j++) {
          c.beginPath()
          c.arc(x+(24+u*116)*Math.sin(j*2.4),y+18*Math.cos(j*2.4)-u*54,5+j%5*2,0,7)
          c.fill()
        }
        c.restore()
      }
    }
    const move=MOVES[action]
    if(!move?.damage || p.feint || frame<move.start-5 || frame>move.end+5) return
    const low=action==='compasso'||action==='presa'||move.height==='low'
    const power=move.damage>=15
    const leg=move.leg ?? (action==='au'?Number(frame>21):Number(['frente','compasso','presa','parafuso','bananeira','macaco','rasteira'].includes(action)))
    const toe=feet[i][leg]
    const [x,y]=project(p.x,p.y+(move.height==='low'?.2:.89),p.z)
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
    if(burst.foot) {
      const {player,leg,move}=burst.foot
      if(game.players[player].action===move) {
        const toe=feet[player][leg]
        burst.x=toe.x
        burst.y=toe.y
        burst.z=toe.z
      }
      burst.foot=null
    }
    burst.t+=dt
    const {x,y,z,power,t}=burst
    if(t>.34) {bursts.splice(i,1);continue}
    const [sx,sy]=project(x,y,z)
    const size=(.7+power*.36)
    c.save()
    c.translate(sx,sy)
    c.scale(size,size)
    if(burst.moon) c.scale(.75,.28)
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
  if(game.phase==='fight' && game.mode!=='training') game.players.forEach((p,i)=>cue(c,project,game,p,i,game.players[player].face))
}
