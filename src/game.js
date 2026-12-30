import { createMatch, step, automatic, commandFor, defense, canSign, MOVES } from './combat.js'
import { signatures } from './signatures.js'
import { supers, superWindow } from './supers.js'
import { superStrike } from './finishers.js'
import { labelControl, language, translate as t } from './i18n.js'
import { showSignatures } from './guide.js'
import { sequencesFor, updateSequence } from './sequence.js'
import { showDecisions } from './decision.js'
import { defenseKey, moveLabel, moveTitle, signatureKeys } from './moves.js'
import { stage } from './stage.js'
import { keys, pressKey, readInput } from './input.js'
import { pollPads, playPad } from './gamepad.js'
import { roster, columns, nextChoice } from './roster.js'
import { impact, drawEffects, sound } from './impact.js'

const el = id => document.getElementById(id)
const picks = [...document.querySelectorAll('.pick')]
const sides = [...document.querySelectorAll('.side')].map(side => ({
  node:side, hp:side.querySelectorAll('.bar > *'), name:side.querySelector('.name span'),
  energy:side.querySelector('.reserve em'), amount:side.querySelector('.reserve span'), signature:side.querySelector('.reserve b'),
  move:side.querySelector('.technique strong'), next:side.querySelector('.technique small'),
  wins:side.querySelectorAll('.wins i'), combo:side.querySelector('.combo')
}))
const pads=[null,null], manual=new Set()
const held=new Set(), inputs=[[],[]]
const modes=[...document.querySelectorAll('.mode')]
const venues=[...document.querySelectorAll('#venues button')]
const levels=[...document.querySelectorAll('#difficulty button')]
const music=el('music')
const cheer=el('cheer')
cheer.volume=.42
let venue=0, difficulty=0
const tracks=[...music.querySelectorAll('source')]
let trackIndex=0, userTrack=false
music.volume=.44
let game, partner, world, panel='', prior='', selection=0, bank=0, last=0
const views=['effects','effects2'].map(id=>({fx:el(id).getContext('2d'),bursts:[],flashes:[0,0],shake:0,applause:0}))
const labs=[...document.querySelectorAll('#duo-tools [data-player]')].map(node=>({
  stats:node.querySelectorAll('strong'), toggle:node.querySelector('button span'), buttons:node.querySelectorAll('button')
}))
const soloPicker=document.querySelector('#practice-tools select')
const lanePickers=[...document.querySelectorAll('#duo-tools select')]
const scores=['lastDamage','comboDamage','best']
const choices=[0,1]
const name=i=>roster[choices[i]].name.toUpperCase()
const roundLabel=round=>language==='zh-CN'?'第 '+round+' 回合':t('回合')+' '+round
const winnerLabel=i=>name(i)+' '+t('胜利')
const selecting=()=>game?.phase==='select'
const duoPractice=()=>game?.mode==='duo' || !!partner
const practice=()=>!!game?.training || duoPractice()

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
function react(view,strong) {
  view.applause=Math.max(view.applause,strong?1.28:.78)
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
  manual.clear()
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
    el('options').querySelector('h2').textContent=over ? winnerLabel(game.winner) : t('暂停')
    el('options').querySelector('p').textContent=over ? name(0)+'　'+a.wins+'  :  '+b.wins+'　'+name(1) :
      duoPractice() ? t('双人练习室')+' · '+name(0)+'　/　'+name(1) :
      practice() ? t('练习室')+' · '+name(0) :
      roundLabel(game.round)+' · '+t(game.mode==='cpu'?'人机对战':'双人对战')
    el('resume').hidden=over
    el('resume').textContent=t(practice()?'继续练习':'继续对战')
    el('rematch').textContent=t(over?'再来一局':duoPractice()?'重置双方练习':practice()?'重置练习':'重新对战')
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
  el('dummy').querySelector('span').textContent=t(active?'换静止假人':'让假人出招')
  el('practice-info').querySelector('strong').textContent=t(active?'主动出招 · 练习反击':'静止假人 · 自由连招')
  el('practice-info').querySelector('span').textContent=t(active?'看清来腿，顺势闪避后接特技':'闪避后可直接接特技')
  picks[1].querySelector('span').textContent=sides[1].name.textContent=t(active?'训练假人':'假人').toUpperCase()
  picks[1].style.setProperty('--accent','var(--yellow)')
  sides[1].node.style.setProperty('--portrait','url('+(active?world.portraits[index]:world.dummyPortrait)+')')
  world.setFighters([choices[0],index])
}
function toggleDummy() {
  game.mode=game.mode==='training'?'drill':'training'
  if(selecting()) return selectFighters(game.mode)
  soloPicker.selectedIndex=0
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
  profile.querySelector('strong').textContent=t(move.title)
  const from=moveLabel(move.trigger==='armada' && i?'tras':move.from)
  profile.querySelector('div:last-of-type span').textContent=from+' → '+moveLabel(move.to)
  profile.querySelector('em').textContent=t(move.condition)
  profile.querySelector('small').textContent=practice()?signatureKeys(move,i):''
  picks[i].querySelector('span').textContent=choice.name
  picks[i].querySelector('.faces').dataset.position=(index+1)+' / '+roster.length
  picks[i].style.setProperty('--accent',choice.color)
  picks[i].querySelectorAll('.faces button').forEach((b,j)=>b.setAttribute('aria-pressed',j===choices[i]))
  sides[i].name.textContent=name(i)
  sides[i].node.style.setProperty('--portrait','url('+world.portraits[choices[i]]+')')
  if(game.training) setDummy()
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
  partner=null
  game=createMatch(mode,choices,difficulty)
  game.phase='select'
  el('fight').className=game.training?'training':mode
  chooseVenue(venue)
  el('select').classList.toggle('training',!!game.training)
  el('select').querySelector('h2').textContent=t(duoPractice()?'双人练习室 · 各练各的假人':practice()?'单人练习室 · 选择角色和场地':'选择角色和场地')
  el('versus').textContent=duoPractice()?'DUO':'VS'
  el('battle').querySelector('span').textContent=t(practice()?'练习':'开战')
  if(!userTrack) selectTrack(practice()?1:0)
  game.players.forEach((f,i)=>{
    f.x=-1.45*f.face
    f.frame=30
    if(!i || !game.training) setChoice(i,choices[i])
  })
  picks[1].querySelector('b').textContent=el('opponent').textContent=game.training?'LAB':mode==='cpu'?'CPU':'2P'
  views[0].fx.canvas.width=1600
  menu()
  world.render(game,0)
}
function clearView(view) {
  view.shake=view.applause=view.bursts.length=0
  view.flashes.fill(0)
  view.fx.clearRect(0,0,view.fx.canvas.width,900)
}
// Keep each student's original player slot and keys in their own match.
function startLane(i,mode,picker,count=0) {
  const indices=choices.slice()
  indices[1-i]=choices[i]===1?0:1
  const sequences=sequencesFor(roster[choices[i]].name,i)
  if(!picker.options.length) {
    const key=i?'P':'Q'
    picker.title=key+' · '+t('下一套')+'　Shift+'+key+' · '+t('上一套')
    picker.add(new Option(t('连招练习')))
    let group
    for(const seq of sequences) {
      if(group?.label!==seq.group) {
        group=document.createElement('optgroup')
        group.label=seq.group
        picker.append(group)
      }
      group.append(new Option(seq.name))
    }
  }
  const sequence=sequences[picker.selectedIndex-1]
  if(sequence) mode=sequence.attack?'drill':'training'
  const match=createMatch(mode,indices,difficulty,i)
  if(sequence) {
    sequence.count=count
    match.sequence=sequence
  }
  if(i) partner=match
  else game=match
  if(picker===soloPicker) setDummy()
  else {
    if(mode==='training') indices[1-i]=-1
    views[i].world.setFighters(indices)
    labs[i].toggle.textContent=t(mode==='drill'?'换静止假人':'让假人出招')
  }
  clearView(views[i])
  inputs[i].length=0
  keys[i].forEach(key=>{held.delete(key);manual.delete(key)})
  picker.options[0].text=t(sequence?'自由练习':'连招练习')
}
function changeLane(i,toggle) {
  const {mode,sequence}=i?partner:game
  const picker=partner?lanePickers[i]:soloPicker
  picker.selectedIndex=0
  const resetMode=sequence?'training':mode
  startLane(i,toggle?(mode==='drill'?'training':'drill'):resetMode,picker)
}
function begin() {
  const resetting=practice() && !selecting()
  if(duoPractice() || game.mode==='pvp') {
    views[1].world??=stage(el('world2'),1)
    views[1].world.setVenue(venue)
    views[0].fx.canvas.width=800
  }
  if(duoPractice()) {
    if(!resetting) lanePickers.forEach(picker=>picker.replaceChildren())
    startLane(0,resetting?game.mode:'training',lanePickers[0])
    startLane(1,resetting?partner.mode:'training',lanePickers[1])
  } else if(game.training) {
    if(!resetting) soloPicker.replaceChildren()
    startLane(0,game.mode,soloPicker)
  } else {
    game=createMatch(game.mode,choices,difficulty)
    clearView(views[0])
    if(game.mode==='pvp') {
      views[1].world.setFighters(choices)
      clearView(views[1])
    }
  }
  if(!resetting) music.currentTime=0
  bank=0
  resetCheer()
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
  game=partner=null
  menu()
}
const moveIndex=()=>[...document.querySelectorAll('#commands [data-view]')]
function showMove(action) {
  for(const link of moveIndex()) {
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
  const players=!game || selecting() ? [] : partner ? [game.players[0],partner.players[1]] :
    game.players.slice(0,game.mode==='pvp'?2:1)
  showSignatures(players.map(f=>f.profile.name))
  showMove(players.find(f=>MOVES[f.action])?.action || 'ginga')
}

for(const button of document.querySelectorAll('#languages button')) {
  button.title=button.textContent
  button.setAttribute('aria-label',button.title)
  button.textContent=button.dataset.short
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
el('reset').onclick=()=>changeLane(0,false)
el('rematch').onclick=el('battle').onclick=begin
el('dummy').onclick=toggleDummy
el('reselect').onclick=()=>selectFighters(duoPractice()?'duo':game.mode)
labs.forEach(({buttons},i)=>{
  buttons[0].onclick=()=>changeLane(i,true)
  buttons[1].onclick=()=>changeLane(i,false)
})
for(const picker of [soloPicker,...lanePickers]) {
  picker.onchange=()=>{
    picker.blur()
    startLane(picker===lanePickers[1]?1:0,'training',picker)
  }
}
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
  el('sound').dataset.label=music.muted?'开启声音':'静音'
  el('sound').classList.toggle('muted',music.muted)
  labelControl(el('sound'))
  el('sound').blur()
  playMusic()
}
el('full').hidden=!document.fullscreenEnabled
el('full').onclick=async()=>{
  el('full').blur()
  if(document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}

function navigatePanel(k) {
  if(panel==='commands' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)) {
    const links=moveIndex()
    const index=links.findIndex(link=>link.hasAttribute('aria-current'))
    const delta={ArrowUp:-2,ArrowDown:2,ArrowLeft:-1,ArrowRight:1}[k]
    showMove(links[(index+delta+links.length)%links.length].dataset.view)
    return true
  }
  if(['ArrowDown','ArrowUp'].includes(k)) {
    const entries=[...el('overlay').querySelectorAll('button')].filter(b=>b.offsetWidth)
    const delta=k==='ArrowDown'?1:-1
    entries[(entries.indexOf(document.activeElement)+delta+entries.length)%entries.length].focus()
    return true
  }
}
function press(code) {
  manual.add(code)
  pressKey(code,held,inputs)
}
function release(code) {
  manual.delete(code)
  held.delete(code)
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
    if(navigatePanel(k)) e.preventDefault()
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
  if(partner && !e.repeat) {
    if(k==='KeyT' || k==='KeyR') return changeLane(0,k==='KeyT')
    if(k==='KeyI' || k==='KeyO') return changeLane(1,k==='KeyI')
  }
  if(game.training && !partner && k==='KeyT' && !e.repeat) return toggleDummy()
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
        if(i===1 && game.training) return
        setChoice(i,nextChoice(choices[i],direction))
      }
    })
    if((k==='Enter'||k==='Space') && !e.target.matches('#tools button,#cancel')) {
      e.preventDefault()
      begin()
    }
    return
  }
  if(game.training && !e.repeat && (k==='KeyQ' || (partner && k==='KeyP'))) {
    const picker=partner?lanePickers[k==='KeyQ'?0:1]:soloPicker
    e.preventDefault()
    const current=picker.selectedIndex, last=picker.options.length-1
    // Index zero is free practice. Only reset returns there during navigation.
    picker.selectedIndex=e.shiftKey ? (current<=1?last:current-1) : (current===last?1:current+1)
    return picker.onchange()
  }
  if(game.training && !partner && k==='KeyR' && !e.repeat) return changeLane(0,false)
  if(keys.some(list=>list.includes(k))) {
    e.preventDefault()
    if(!e.repeat) press(k)
  }
})
window.addEventListener('keyup',e=>release(e.code))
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
  b.onlostpointercapture=()=>release(b.dataset.key)
}

function label(node,value) {
  if(node.textContent!==value) node.textContent=value
}
function hint(p,i,match) {
  if(match.student!==i) return ''
  if(p.action==='super') {
    if(p.grabbed) return t('抓取成功')
    if(p.superMove.kind==='bait') return t(p.countered?'反击':'等来招')
    return t(p.contact==='evade'?'被闪过':'大招')
  }
  const route=supers[p.profile.name]
  if(p.duration && p.routeStep && !p.pending.length) {
    const next=route.keys[i].split(' › ')[p.routeStep]
    const target=route.route[p.routeStep]
    if(target) return t(route.name)+'　'+next+' '+(target==='feint'?t('假收'):moveLabel(target))
    const frame=p.feint?p.retract:p.frame
    if(frame<route.window) return t('准备')+' '+next+' '+t(route.name)
  }
  if(p.feint) return t('收膝')
  if(automatic[p.action] && !p.pending.length) return t('自动')+' '+moveLabel(automatic[p.action].move)
  const enemy=match.players[1-i], attack=enemy.superMove?superStrike(enemy):MOVES[enemy.action]
  if(enemy.action==='super' && !p.duration && !enemy.contact) {
    if(enemy.superMove.kind==='bait' && !enemy.countered) return t('等诱招结束')
    if(attack?.kind==='throw' && enemy.frame<=attack.start) return t('后退或蹲闪')+' '+(i?'K':'G')
    if(attack?.kind==='tip') return t('贴近或绕步')
  }
  if(!attack?.damage || enemy.feint || enemy.contact || enemy.frame>attack.end || p.duration) return ''
  const command=commandFor(p,defense(attack))
  return t('闪避')+' '+defenseKey(command,i,attack.sweep)+' '+moveLabel(command)
}
function display() {
  const {phase,ticks,winner,round,seconds}=game
  if(partner) {
    labs.forEach(({stats},i)=>scores.forEach((key,j)=>label(stats[j],String((i?partner:game).training[key]))))
  } else if(game.training) {
    for(const id of scores) label(el(id),String(game.training[id]))
  } else {
    label(el('seconds'),String(seconds).padStart(2,'0'))
    label(el('round'),roundLabel(round).toUpperCase())
  }
  sides.forEach((side,i)=>{
    const match=i && partner?partner:game
    const p=match.players[i]
    if(p.dummy) return
    for(const node of side.hp) node.style.transform='scaleX('+p.hp/100+')'
    const ready=match.student===i && canSign(p)
    if(!match.training || match.student===i) {
      side.energy.style.transform='scaleX('+p.stamina/p.maxStamina+')'
      label(side.amount,t('耐力')+' '+Math.floor(p.stamina)+' / '+p.maxStamina)
      label(side.signature,t(p.profile.title))
    }
    const lastBeat=match.student===i && superWindow(p)
    side.node.classList.toggle('ready',ready)
    side.node.classList.toggle('last-beat',lastBeat)
    side.node.classList.toggle('special',!!p.signature || p.action==='super')
    label(side.move,p.action==='super'?t(p.superMove.name):p.action==='caught'?t('被抓取'):p.feint?t('假动作'):moveTitle(p.action))
    label(side.next,phase==='fight'?hint(p,i,match):'')
    side.wins.forEach((dot,j)=>dot.classList.toggle('won',j<p.wins))
    label(side.combo,p.combo>1 && phase==='fight'?p.combo+' '+t('连击'):'')
  })
  let title=''
  if(phase==='intro' && ticks<86) title=roundLabel(round).toUpperCase()
  if(!game.training && phase==='fight' && ticks<23) title=t('开始')
  el('fight').classList.toggle('result',phase==='finish' || phase==='over')
  if(phase==='finish') {
    title=winner===null?t('平局'):ticks<21?(seconds?'K.O.!':t('时间到')):winnerLabel(winner)
  }
  label(el('call'),title)
  showDecisions(game,partner)
}

function tick(match,view) {
  const {sequence,student}=match
  const player=match.players[student]
  if(sequence?.retryAt && match.ticks>=sequence.retryAt && (sequence.status!=='success' || !player.duration || player.hold)) {
    startLane(student,'training',partner?lanePickers[student]:soloPicker,sequence.count)
    return
  }
  const controls=keys.map((list,i)=>{
    if(sequence?.retryAt || (partner && i!==student)) return {}
    return readInput(list,held,inputs[i],match.players[i])
  })
  for(const e of step(match,controls)) {
    if(e.type==='hit' || e.type==='evade') react(view,e.type==='hit')
    if(e.type==='graze' || e.type==='grab' || e.type==='catch') view.applause=Math.max(view.applause,.78)
    if(e.type==='hit') {
      impact(match.players[1-e.player],e.move,match.players[e.player].superMove,view.bursts)
      const power=['pulada','parafuso','batido','super'].includes(e.move)?1.15:.7
      view.shake=.115*power
      view.flashes[1-e.player]=.62*power
    }
    sound(e.type,e.move)
  }
  if(sequence) updateSequence(match,controls[student])
  if(match.phase==='fight' && match.ticks===0) sound('fight')
  if(match.phase==='finish' && match.ticks===0) {
    sound('ko')
    if(match.winner!==null) react(view,true)
  }
}

function render(match,view,dt) {
  view.applause=Math.max(0,view.applause-1.18*dt)
  const applause=Math.min(1,view.applause)
  view.world.render(match,dt,view.shake,view.flashes,applause)
  drawEffects(view.fx,view.world,match,dt,view.bursts)
  if(match.mode==='pvp') {
    // Both cameras see one match. Reproject the same hits without aging them twice.
    const second=views[1]
    second.world.render(match,dt,view.shake,view.flashes,applause)
    drawEffects(second.fx,second.world,match,0,view.bursts)
  }
  view.shake*=Math.exp(-16*dt)
  view.flashes=view.flashes.map(v=>v*Math.exp(-20*dt))
}

function pollControllers() {
  if(!navigator.getGamepads || document.hidden || !document.hasFocus()) return
  let devices
  try { devices=navigator.getGamepads() } catch { return } // Restricted iframe.
  const duo=duoPractice() || game?.mode==='pvp'
  const first=pads.find(Boolean)
  const lost=pollPads(pads,devices)
  if(game && !duo && !pads[0] && pads[1]) pads.reverse()
  const active=duo || !game?pads:[pads[0]]
  if(!game) el('pad-ready').hidden=!pads.some(Boolean)
  if(selecting()) picks.forEach((pick,i)=>{
    pick.classList.toggle('has-pad',!!active[i])
    if(active[i]) label(pick.querySelector('.pad b'),String(active[i].index+1))
    pick.querySelector('.swap').hidden=!duo
  })
  if(lost && (duo || first!==active[0]) && game && !panel && !selecting()) return pause()
  for(const [i,pad] of active.entries()) {
    if(!pad) continue
    const hit=pad.pressed
    const dir=hit.findIndex(Boolean)
    if(hit[11] && game && !selecting()) return pause()
    if(hit[10]) return guide()
    if(panel) {
      if(hit[5]) return pause()
      if(hit[4] && el('options').contains(document.activeElement)) return document.activeElement.click()
      if(dir>=0 && dir<4) navigatePanel(keys[1][dir])
    } else if(!game) {
      if(hit[4] || hit[11]) {
        if(i && ['cpu','training'].includes(modes[selection].dataset.mode)) pads.reverse()
        return modes[selection].click()
      }
      if(dir===2 || dir===3) choose((selection+(dir===2?-1:1)+modes.length)%modes.length)
    } else if(selecting()) {
      if(hit[5]) return home()
      if(hit[4] || hit[11]) return begin()
      if(hit[7] && duo) return pads.reverse()
      if(hit[7] && game.mode==='cpu') chooseDifficulty((difficulty+1)%levels.length)
      if(hit[8] || hit[9]) chooseVenue((venue+(hit[8]?-1:1)+venues.length)%venues.length)
      if(dir>=0 && dir<4) setChoice(i,nextChoice(choices[i],dir))
    } else playPad(pad,i,held,manual,inputs)
  }
}

function frame(now) {
  pollControllers()
  const dt=Math.min(.1,Math.max(0,(now-last)/1000))
  last=now
  if(selecting() && !panel) world.render(game,dt)
  else if(game && !panel) {
    bank+=dt
    while(bank>=1/60) {
      tick(game,views[0])
      if(partner) tick(partner,views[1])
      bank-=1/60
    }
    render(game,views[0],dt)
    if(partner) render(partner,views[1],dt)
    display()
    if(game.phase==='over') menu('over')
  }
  requestAnimationFrame(frame)
}

try {
  world=views[0].world=stage(el('world'))
  makeRoster()
  requestAnimationFrame(frame)
} catch(e) {
  el('error').hidden=false
  console.error(e)
}
