import { choicesFor, respondingTo } from './choices.js'
import { holdTicks } from './combat.js'
import { moveNames, titles } from './moves.js'
import { supers } from './supers.js'

const panels=[...document.querySelectorAll('.side .technique')].map(technique=>{
  const panel=document.getElementById('decision').content.firstElementChild.cloneNode(true)
  technique.before(panel)
  return {
    panel, title:panel.querySelector('strong'), note:panel.querySelector('.posture span'),
    fill:panel.querySelector('.hold i'), branches:panel.querySelector('.branches')
  }
})

function label(node,text) {
  if(node.textContent!==text) node.textContent=text
}

export function showDecisions(game,partner) {
  panels.forEach(({panel,title,note,fill,branches},i)=>{
    const match=i && partner?partner:game
    const f=match.players[i], enemy=match.players[1-i]
    const visible=match.phase==='fight' && match.student===i && f.duration
    const choices=visible ? choicesFor(f,i,enemy) : []
    panel.hidden=!choices.length
    if(panel.hidden) return
    panel.classList.toggle('compact',choices.length>4 || !f.hold)
    panel.classList.toggle('dense',choices.length>8)
    label(title,f.feint?'假动作':titles[f.action].split(' · ')[0])
    const route=supers[f.profile.name]
    const progress=f.feint?f.retract:f.hold?f.elapsed:f.frame
    const preparing=f.routeStep===route.route.length && progress<route.window
    const changing=choices.some(c=>c.changing)
    const cue=respondingTo(enemy)?'对方起脚':f.evaded?'反击':preparing?'准备 '+route.keys[i].split(' › ').at(-1)+' '+route.name:
      choices.some(c=>c.route)?route.name:f.contact==='graze'?'擦中':f.action==='role'?'选出腿方向':changing?'':'可接'
    label(note,[moveNames[f.action],changing && '可改招',cue].filter(Boolean).join(' · '))
    fill.parentElement.hidden=!f.hold
    fill.style.transform='scaleX('+f.hold/holdTicks+')'
    while(branches.childElementCount<choices.length) branches.append(branches.firstElementChild.cloneNode(true))
    while(branches.childElementCount>choices.length) branches.lastElementChild.remove()
    choices.forEach((choice,j)=>{
      const row=branches.children[j]
      row.classList.toggle('highlight',choice.highlight)
      row.classList.toggle('finale',choice.command==='super')
      const [key,name,arc]=row.children
      label(key,choice.key)
      label(name,choice.name)
      label(arc,choice.auto?'自动':choice.arc)
    })
  })
}
