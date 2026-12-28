import { createMatch, step, followups, defense, canSign, MOVES } from './combat.js'
import { signatures } from './signatures.js'
import { supers, superWindow } from './supers.js'
import { superStrike } from './finishers.js'
import { showSignatures } from './guide.js'
import { showDecisions } from './decision.js'
import { moveNames, signatureKeys, titles, commandKeys } from './moves.js'
import { stage } from './stage.js'
import { keys, pressKey, readInput } from './input.js'
import { roster, columns, nextChoice } from './roster.js'
import { impact, drawEffects, sound, clearEffects } from './impact.js'

const el = id => document.getElementById(id)
const picks = [...document.querySelectorAll('.pick')]
const sides = [...document.querySelectorAll('.side')].map(side => ({
  node:side, hp:side.querySelectorAll('.bar > *'), name:side.querySelector('.name span'),
  energy:side.querySelector('.reserve em'), amount:side.querySelector('.reserve span'), signature:side.querySelector('.reserve b'),
  move:side.querySelector('.technique strong'), next:side.querySelector('.technique small'),
  wins:side.querySelectorAll('.wins i'), combo:side.querySelector('.combo')
}))
const held=new Set(), inputs=[[],[]]
const nextKeys=keys.map((_,i)=>Object.fromEntries(
  ['frente','armada','compasso','cocorinha','negativa','au'].map(key=>[key,commandKeys[key][i]])
))
const modes=[...document.querySelectorAll('.mode')]
const venues=[...document.querySelectorAll('#venues button')]
const levels=[...document.querySelectorAll('#difficulty button')]
const music=el('music')
const cheer=el('cheer')
cheer.volume=.42
let venue=0, difficulty=0, applause=0
const tracks=[...music.querySelectorAll('source')]
let trackIndex=0, userTrack=false
music.volume=.44
let game, world, panel='', prior='', selection=0, bank=0, last=0
let shake=0, flashes=[0,0]
const fx=el('effects').getContext('2d')
const choices=[0,1]
const name=i=>roster[choices[i]].name.toUpperCase()
const selecting=()=>game?.phase==='select'
const practice=()=>!!game?.training

function choose(index) {
  selection=index
  modes.forEach((b,i)=>b.classList.toggle('selected',selection===i))
}
function chooseVenue(index) {
  venue=index
  el('fight').dataset.venue=index
  venues.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  world.setVenue(index)
}
function chooseDifficulty(index) {
  difficulty=index
  levels.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
function resetCheer() {
  cheer.pause()
  cheer.currentTime=0
}
function react(strong) {
  applause=Math.max(applause,strong?1.28:.78)
  if(music.muted || !cheer.paused || document.hidden) return
  cheer.currentTime=0
  cheer.play().catch(()=>{})
}
function playMusic(preview=false) {
  if(!music.muted && (preview || (game && !selecting() && !panel))) music.play().catch(()=>{})
}
function selectTrack(index) {
  if(trackIndex===index) return
  trackIndex=index
  music.src=tracks[index].src
  el('track').querySelector('span').textContent=tracks[index].dataset.title
}
function menu(next='') {
  held.clear()
  inputs.forEach(q=>q.length=0)
  panel=next
  el('start').hidden=!!game
  el('fight').hidden=!game
  el('select').hidden=!selecting()
  el('fight').classList.toggle('selecting',selecting())
  el('overlay').hidden=!panel
  el('commands').hidden=panel!=='commands'
  el('options').hidden=!['pause','over'].includes(panel)
  el('tools').hidden=panel==='commands' || (!!game && !selecting() && !panel)
  if(game && !el('options').hidden) {
    const over=panel==='over'
    const [a,b]=game.players
    el('options').querySelector('h2').textContent=over ? name(game.winner)+' WINS!' : '暂停'
    el('options').querySelector('p').textContent=over ? name(0)+'　'+a.wins+'  :  '+b.wins+'　'+name(1) :
      practice() ? '练习室　·　'+name(0) :
      '第 '+game.round+' 回合　·　'+(game.mode==='cpu'?'人机对战':'双人对战')
    el('resume').hidden=over
    el('resume').textContent=practice()?'继续练习':'继续对战'
    el('rematch').textContent=over?'再来一局':practice()?'重置练习':'重新对战'
    ;(over ? el('rematch') : el('resume')).focus({preventScroll:true})
  } else if(panel==='commands') el('back').focus({preventScroll:true})
  else document.activeElement.blur()
  if(panel || !game || selecting()) music.pause()
  else playMusic()
  if(!game || selecting() || panel==='over') resetCheer()
  else if(panel) cheer.pause()
  else if(!music.muted && cheer.currentTime>0 && !cheer.ended) cheer.play().catch(()=>{})
}

function setDummy() {
  const active=game.mode==='drill'
  const index=active ? (choices[0]===1?0:1) : -1
  el('fight').classList.toggle('drill',active)
  el('dummy').querySelector('span').textContent=active?'换静止假人':'让假人出招'
  el('practice-info').querySelector('strong').textContent=active?'主动出招 · 练习反击':'静止假人 · 自由连招'
  el('practice-info').querySelector('span').textContent=active?'看清来腿，顺势闪避后接特技':'闪避后可直接接特技'
  picks[1].querySelector('span').textContent=sides[1].name.textContent=active?'训练假人':'DUMMY'
  picks[1].style.setProperty('--accent','var(--yellow)')
  sides[1].node.style.setProperty('--portrait','url('+(active?world.portraits[index]:world.dummyPortrait)+')')
  world.setFighters([choices[0],index])
}
function toggleDummy() {
  game.mode=game.mode==='training'?'drill':'training'
  if(selecting()) return selectFighters(game.mode)
  setDummy()
  begin()
}
function setChoice(i,index) {
  choices[i]=index
  const choice=roster[choices[i]]
  const profile=picks[i].querySelector('.profile'), move=signatures[index]
  profile.querySelectorAll('i').forEach((node,j)=>{
    const level=j?move.stamina:move.power
    node.textContent=level
    node.style.setProperty('--level',level)
  })
  profile.querySelector('strong').textContent=move.title
  const from=move.trigger==='armada'?'向右闪':moveNames[move.from]
  profile.querySelector('span').textContent=from+' → '+moveNames[move.to]
  profile.querySelector('em').textContent=move.condition
  profile.querySelector('small').textContent=signatureKeys(move,i)
  picks[i].querySelector('span').textContent=choice.name
  picks[i].querySelector('.faces').dataset.position=(index+1)+' / '+roster.length
  picks[i].style.setProperty('--accent',choice.color)
  picks[i].querySelectorAll('.faces button').forEach((b,j)=>b.setAttribute('aria-pressed',j===choices[i]))
  sides[i].name.textContent=name(i)
  sides[i].node.style.setProperty('--portrait','url('+world.portraits[choices[i]]+')')
  if(practice()) setDummy()
  else world.setFighters(choices)
}
function makeRoster() {
  el('select').style.setProperty('--columns',columns)
  picks.forEach((pick,i)=>{
    roster.forEach((character,j)=>{
      const button=document.createElement('button')
      button.title=character.name
      button.setAttribute('aria-label',character.name)
      button.style.setProperty('--color',character.color)
      const picture=new Image()
      picture.src=world.portraits[j]
      picture.alt=''
      button.appendChild(picture)
      button.onclick=()=>setChoice(i,j)
      pick.querySelector('.faces').appendChild(button)
    })
  })
}
function selectFighters(mode) {
  game=createMatch(mode,choices,difficulty)
  game.phase='select'
  el('fight').className=practice()?'training':mode
  chooseVenue(venue)
  el('select').classList.toggle('training',practice())
  el('select').querySelector('h2').textContent=practice()?'练习室 · 选择角色和场地':'选择角色和场地'
  el('battle').querySelector('span').textContent=practice()?'练习':'开战'
  if(!userTrack) selectTrack(practice()?1:0)
  game.players.forEach((f,i)=>{
    f.x=-1.45*f.face
    f.frame=30
    if(!i || !practice()) setChoice(i,choices[i])
  })
  picks[1].querySelector('b').textContent=el('opponent').textContent=practice()?'LAB':mode==='cpu'?'CPU':'2P'
  fx.clearRect(0,0,1600,900)
  menu()
  world.render(game,0)
}
function begin() {
  const resetting=practice() && !selecting()
  game=createMatch(game.mode,choices,difficulty)
  if(!resetting) music.currentTime=0
  shake=bank=applause=0
  resetCheer()
  flashes=[0,0]
  clearEffects()
  menu()
  sound('start')
  display()
  last=performance.now()
}
function pause() {
  if(panel==='commands') menu(prior)
  else if(selecting() || panel==='over') home()
  else if(game && !panel) menu('pause')
  else if(panel==='pause') menu()
}
function home() {
  game=null
  menu()
}
const moveIndex=[...document.querySelectorAll('#commands [data-view]')]
function showMove(action) {
  for(const link of moveIndex) {
    if(link.dataset.view===action) link.setAttribute('aria-current','true')
    else link.removeAttribute('aria-current')
  }
  for(const page of el('commands').querySelectorAll('.chapter')) {
    page.classList.toggle('shown',page.dataset.source===action)
  }
  el('commands').querySelector('.move-pages').scrollTop=0
}
el('commands').addEventListener('click',e=>{
  const link=e.target.closest('[data-view],[data-next]')
  if(!link) return
  e.preventDefault()
  showMove(link.dataset.view || link.dataset.next)
})
function guide() {
  if(panel==='commands') return menu(prior)
  prior=panel
  menu('commands')
  const players=!game || selecting() ? [] : game.players.slice(0,game.mode==='pvp'?2:1)
  showSignatures(players.map(f=>f.profile.name))
  showMove(players.find(f=>MOVES[f.action])?.action || 'ginga')
}

modes.forEach((b,i)=>{
  b.onpointerenter=b.onfocus=()=>choose(i)
  b.onclick=()=>selectFighters(b.dataset.mode)
})
venues.forEach((button,index)=>{
  button.onclick=()=>{
    chooseVenue(index)
    button.blur()
  }
})
levels.forEach((button,index)=>{
  button.onclick=()=>{
    chooseDifficulty(index)
    button.blur()
  }
})
el('pause').onclick=pause
el('help').onclick=el('moves').onclick=el('guide').onclick=guide
el('home').onclick=el('cancel').onclick=home
el('back').onclick=()=>menu(prior)
el('reset').onclick=el('rematch').onclick=el('battle').onclick=begin
el('dummy').onclick=toggleDummy
el('reselect').onclick=()=>selectFighters(game.mode)
el('resume').onclick=()=>menu()
el('track').onclick=()=>{
  userTrack=true
  selectTrack((trackIndex+1)%tracks.length)
  el('track').blur()
  playMusic(true)
}
el('sound').onclick=()=>{
  music.muted=!music.muted
  cheer.muted=music.muted
  if(music.muted) resetCheer()
  const label=music.muted?'开启声音':'静音'
  el('sound').classList.toggle('muted',music.muted)
  el('sound').title=label+' · M'
  el('sound').setAttribute('aria-label',label)
  el('sound').blur()
  playMusic()
}
el('full').hidden=!document.fullscreenEnabled
el('full').onclick=async()=>{
  el('full').blur()
  if(document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}

function press(code) {
  pressKey(code,held,inputs)
}
window.addEventListener('keydown',e=>{
  const k=e.code
  if(e.altKey||e.metaKey||e.ctrlKey) return
  if(k==='KeyM' && !e.repeat) return el('sound').click()
  if(k==='KeyN' && !e.repeat) return el('track').click()
  if(k==='Escape' && !e.repeat) return pause()
  if(k==='Tab' && game && (!panel||panel==='commands')) {
    e.preventDefault()
    if(!e.repeat) guide()
    return
  }
  if(panel) {
    if(panel==='commands' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)) {
      e.preventDefault()
      const index=moveIndex.findIndex(link=>link.hasAttribute('aria-current'))
      const delta={ArrowUp:-2,ArrowDown:2,ArrowLeft:-1,ArrowRight:1}[k]
      showMove(moveIndex[(index+delta+moveIndex.length)%moveIndex.length].dataset.view)
      return
    }
    if(['ArrowDown','ArrowUp'].includes(k)) {
      const entries=[...el('overlay').querySelectorAll('button')].filter(b=>b.offsetWidth)
      const delta=k==='ArrowDown'?1:-1
      entries[(entries.indexOf(document.activeElement)+delta+entries.length)%entries.length].focus()
      e.preventDefault()
    }
    return
  }
  if(!game) {
    if(e.repeat) return
    if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k)) {
      e.preventDefault()
      const delta=k==='ArrowDown'||k==='KeyS'?1:-1
      choose((selection+delta+modes.length)%modes.length)
      modes[selection].focus()
    }
    if((k==='Enter'||k==='Space') && document.activeElement===document.body) {
      e.preventDefault()
      modes[selection].click()
    }
    return
  }
  if(practice() && k==='KeyT' && !e.repeat) return toggleDummy()
  if(selecting()) {
    if(e.repeat) return
    if(/^(Digit|Numpad)[1-4]$/.test(k)) {
      e.preventDefault()
      chooseVenue(Number(k.at(-1))-1)
      return
    }
    if(game.mode==='cpu' && /^(Digit|Numpad)[5-7]$/.test(k)) {
      e.preventDefault()
      chooseDifficulty(Number(k.at(-1))-5)
      return
    }
    keys.forEach((list,i)=>{
      const direction=list.indexOf(k)
      if(direction>=0 && direction<4) {
        e.preventDefault()
        if(i===1 && practice()) return
        setChoice(i,nextChoice(choices[i],direction))
      }
    })
    if((k==='Enter'||k==='Space') && !e.target.matches('#tools button,#cancel')) {
      e.preventDefault()
      begin()
    }
    return
  }
  if(practice() && k==='KeyR' && !e.repeat) return begin()
  if(keys.some(list=>list.includes(k))) {
    e.preventDefault()
    if(!e.repeat) press(k)
  }
})
window.addEventListener('keyup',e=>held.delete(e.code))
function loseFocus() {
  if(game && !selecting() && !panel) pause()
}
window.addEventListener('blur',loseFocus)
document.addEventListener('visibilitychange',()=>{if(document.hidden) loseFocus()})
for(const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown=e=>{
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    press(b.dataset.key)
  }
  b.onlostpointercapture=()=>held.delete(b.dataset.key)
}

function label(node,value) {
  if(node.textContent!==value) node.textContent=value
}
function hint(p,i,ready) {
  if(p.action==='super') {
    if(p.grabbed) return '抓取成功'
    if(p.superMove.kind==='bait') return p.countered?'反击':'等来招'
    return p.contact==='evade'?'被闪过':'大招'
  }
  if(i && game.mode!=='pvp') return p.contact==='graze'?'擦中':''
  const route=supers[p.profile.name]
  const signatureKey=ready ? signatureKeys(p.profile,i).split(' › ').at(-1) : ''
  if(superWindow(p)) return '末拍 '+route.keys[i].split(' › ').at(-1)+(ready?'　/　招牌 '+signatureKey:'')
  if(ready) return '招牌　'+signatureKey+'　'+moveNames[p.profile.to]
  if(p.duration && p.routeStep && !p.pending.length) {
    const next=route.keys[i].split(' › ')[p.routeStep]
    if(p.routeStep<route.route.length) return route.name+'　'+next
    const frame=p.feint?p.retract:p.frame
    if(frame<route.window) return '准备　'+next
  }
  if(p.feint) return '收膝'
  const links=followups(p), k=nextKeys[i]
  if(p.action==='ponte') return '转入狮子'+(links.cocorinha?'　/　'+k.cocorinha+' 肾跌':'')
  if(p.action==='leao') return '接 Rolê'+(links.negativa?'　/　'+k.negativa+' 低姿':'')
  if(p.action==='rins' && links.au) return k.cocorinha+' 蹲闪　'+k.negativa+' 低姿　'+k.au+' 桥'
  if(p.action==='negativa' && links.au) return (links.frente?k.frente+' 扫腿　':'')+k.au+' Rolê　'+k.cocorinha+' 肾跌'
  if(p.evaded && MOVES[links.au]?.damage) return '反击　'+k.au
  const options=Object.keys(k).filter(key=>links[key] && key!=='negativa').map(key=>k[key])
  if(options.length) return (p.contact==='graze'?'擦中　':'可接　')+options.join(' / ')
  const enemy=game.players[1-i], attack=enemy.superMove?superStrike(enemy):MOVES[enemy.action]
  if(enemy.action==='super' && !p.duration && !enemy.contact) {
    if(enemy.superMove.kind==='bait' && !enemy.countered) return '等诱招结束'
    if(attack?.kind==='throw' && enemy.frame<=attack.start) return '后退或蹲闪　'+(i?'K':'G')
    if(attack?.kind==='tip') return '贴近或绕步'
  }
  if(!attack?.damage || enemy.feint || enemy.contact || enemy.frame>attack.end || p.duration) return ''
  const {dir,depth,button}=defense(attack)
  const arrows=i?['←','→','↑','↓']:['A','D','W','S']
  const key=dir ? arrows[dir<0?0:1] : depth ? arrows[depth<0?2:3] : ''
  const response=button==='trick' ? (i?'L':'H') : (i?'K':'G')
  return '闪避　'+(key?key+'+':'')+response
}
function display() {
  const {players,phase,ticks,winner,round,seconds}=game
  if(game.training) {
    for(const id of ['lastDamage','comboDamage','best']) label(el(id),String(game.training[id]))
  } else {
    label(el('seconds'),String(seconds).padStart(2,'0'))
    label(el('round'),'ROUND '+round)
  }
  players.forEach((p,i)=>{
    if(p.dummy) return
    const side=sides[i]
    for(const node of side.hp) node.style.transform='scaleX('+p.hp/100+')'
    const ready=phase==='fight' && (!i || game.mode==='pvp') && canSign(p)
    if(!i || !game.training) {
      side.energy.style.transform='scaleX('+p.stamina/p.maxStamina+')'
      label(side.amount,'耐力 '+Math.floor(p.stamina)+' / '+p.maxStamina)
      label(side.signature,p.profile.title)
    }
    const lastBeat=phase==='fight' && (!i || game.mode==='pvp') && superWindow(p)
    side.node.classList.toggle('ready',ready)
    side.node.classList.toggle('last-beat',lastBeat)
    side.node.classList.toggle('special',!!p.signature || p.action==='super')
    label(side.move,p.action==='super'?p.superMove.name:p.action==='caught'?'被抓取':p.feint?'假动作':titles[p.action] || '')
    label(side.next,phase==='fight'?hint(p,i,ready):'')
    side.wins.forEach((dot,j)=>dot.classList.toggle('won',j<p.wins))
    label(side.combo,p.combo>1 && phase==='fight'?p.combo+' HITS!':'')
  })
  let title=''
  if(phase==='intro' && ticks<86) title='ROUND '+round
  if(!game.training && phase==='fight' && ticks<23) title='FIGHT!'
  el('fight').classList.toggle('result',phase==='finish' || phase==='over')
  if(phase==='finish') {
    title=winner===null?'DRAW':ticks<21?(seconds?'K.O.!':'TIME!'):name(winner)+' WINS!'
  }
  label(el('call'),title)
  showDecisions(game)
}

function tick() {
  const controls=keys.map((list,i)=>readInput(list,held,inputs[i],game.players[i]))
  for(const e of step(game,controls)) {
    if(e.type==='hit' || e.type==='evade') react(e.type==='hit')
    if(e.type==='graze' || e.type==='grab' || e.type==='catch') applause=Math.max(applause,.78)
    if(e.type==='hit') {
      impact(game.players[1-e.player],e.move,game.players[e.player].superMove)
      const power=['pulada','parafuso','batido','super'].includes(e.move)?1.15:.7
      shake=.115*power
      flashes[1-e.player]=.62*power
    }
    sound(e.type,e.move)
  }
  if(game.phase==='fight' && game.ticks===0) sound('fight')
  if(game.phase==='finish' && game.ticks===0) {
    sound('ko')
    if(game.winner!==null) react(true)
  }
}

function frame(now) {
  const dt=Math.min(.1,Math.max(0,(now-last)/1000))
  last=now
  if(selecting() && !panel) world.render(game,dt)
  else if(game && !panel) {
    bank+=dt
    while(bank>=1/60) {
      tick()
      bank-=1/60
    }
    applause=Math.max(0,applause-1.18*dt)
    world.render(game,dt,shake,flashes,Math.min(1,applause))
    drawEffects(fx,world,game,dt)
    shake*=Math.exp(-16*dt)
    flashes=flashes.map(v=>v*Math.exp(-20*dt))
    display()
    if(game.phase==='over') menu('over')
  }
  requestAnimationFrame(frame)
}

try {
  world=stage(el('world'))
  makeRoster()
  requestAnimationFrame(frame)
} catch(e) {
  el('error').hidden=false
  el('error').textContent='无法初始化 3D 场景，请使用支持 WebGL 2 的浏览器并开启硬件加速。'
  console.error(e)
}
