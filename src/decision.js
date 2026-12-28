import { choicesFor, respondingTo } from './choices.js'
import { holdTicks } from './combat.js'
import { moveNames, titles } from './moves.js'

const panels=[...document.querySelectorAll('.side .technique')].map(technique=>{
  const panel=document.getElementById('decision').content.firstElementChild.cloneNode(true)
  technique.before(panel)
  return {
    panel, title:panel.querySelector('strong'), note:panel.querySelector('.posture span'),
    time:panel.querySelector('small'), fill:panel.querySelector('.hold i'),
    branches:[...panel.querySelectorAll('.branch')]
  }
})

function label(node,text) {
  if(node.textContent!==text) node.textContent=text
}

export function showDecisions(game) {
  panels.forEach(({panel,title,note,time,fill,branches},i)=>{
    const f=game.players[i], enemy=game.players[1-i]
    const visible=game.phase==='fight' && f.hold>0 && (!i || game.mode==='pvp')
    const choices=visible ? choicesFor(f,i,enemy) : []
    panel.hidden=!choices.length
    if(panel.hidden) return
    label(title,titles[f.action])
    const cue=respondingTo(enemy)?' · 对方起脚':f.action==='role'?' · 选出腿方向':''
    label(note,moveNames[f.action]+cue)
    label(time,'可停留 '+(Math.ceil(f.hold/6)/10).toFixed(1)+' 秒')
    fill.style.transform='scaleX('+f.hold/holdTicks+')'
    branches.forEach((row,j)=>{
      const choice=choices[j]
      row.hidden=!choice
      if(!choice) return
      row.classList.toggle('highlight',choice.highlight)
      const [key,name,arc]=row.children
      label(key,choice.auto?'自动':choice.key)
      label(name,choice.name)
      label(arc,choice.arc)
    })
  })
}
