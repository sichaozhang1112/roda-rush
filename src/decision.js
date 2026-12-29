import { language, translate as t } from './i18n.js'
import { choicesFor, respondingTo } from './choices.js'
import { holdTicks } from './combat.js'
import { moveNames, titles } from './moves.js'
import { supers } from './supers.js'

const panels=[...document.querySelectorAll('.side .technique')].map(technique=>{
  const panel=document.getElementById('decision').content.firstElementChild.cloneNode(true)
  technique.before(panel)
  return {
    panel, title:panel.querySelector('strong'), note:panel.querySelector('.posture span'),
    fill:panel.querySelector('.hold i'), branches:panel.querySelector('.branches'),
    keys:panel.querySelector('.sequence-steps'), cue:panel.querySelector('.sequence-cue')
  }
})

function label(node,text) {
  if(node.textContent!==text) node.textContent=text
}

const prompts={
  watch:'等来招起势',windup:'蓄势',caught:'未闪过',miss:'未命中',
  ready:'现在按',wait:'稍等',queued:'已输入',final:'末拍快按',
  early:'按早了',release:'松开方向',late:'按晚了',wrong:'按键错误',success:'连招成功'
}

function showSequence({panel,title,note,fill,keys,cue},{group,name,steps,index,status,count,attack}) {
  panel.hidden=false
  panel.classList.remove('compact','dense')
  panel.classList.toggle('counter',!!attack)
  if(panel.dataset.status!==status) panel.dataset.status=status
  const current=Math.min(index,steps.length-1)
  const step=steps[current], previous=steps[current-1]
  label(title,steps.at(-1).action==='super'?name:group+' · '+name)
  label(note,t('已完成')+' × '+count)
  fill.parentElement.hidden=false
  fill.style.transform='scaleX('+index/steps.length+')'
  while(keys.childElementCount<steps.length) keys.append(document.createElement('kbd'))
  while(keys.childElementCount>steps.length) keys.lastElementChild.remove()
  steps.forEach(({key},j)=>{
    const node=keys.children[j]
    label(node,key)
    node.classList.toggle('done',j<index)
    node.classList.toggle('current',j===index)
  })
  let hint=step.label
  if(attack && index===1 && status==='ready') hint=t('松开方向')+' · '+step.label
  if(step.action==='feint') hint+=' · '+t('松开')+' '+previous.key.split('+')[0]
  else if(previous?.action==='feint' && step.action==='tras') hint=t('松开')+' '+previous.key+' · '+t('再按')+' '+step.key
  label(cue.children[0],(current+1)+' / '+steps.length)
  label(cue.children[1],hint)
  label(cue.children[2],t(prompts[status]))
}

export function showDecisions(game,partner) {
  panels.forEach((view,i)=>{
    const {panel,title,note,fill,branches}=view
    const match=i && partner?partner:game
    const f=match.players[i], enemy=match.players[1-i]
    const visible=match.phase==='fight' && match.student===i
    const sequence=visible && match.sequence
    panel.classList.toggle('sequence',!!sequence)
    if(sequence) return showSequence(view,sequence)
    const choices=visible && f.duration ? choicesFor(f,i,enemy) : []
    panel.hidden=!choices.length
    if(panel.hidden) return
    panel.classList.toggle('compact',choices.length>4 || !f.hold)
    panel.classList.toggle('dense',choices.length>8)
    label(title,f.feint?t('假动作'):titles[f.action].split(' · ')[0])
    const route=supers[f.profile.name]
    const progress=f.feint?f.retract:f.hold?f.elapsed:f.frame
    const preparing=f.routeStep===route.route.length && progress<route.window
    const changing=choices.some(c=>c.changing)
    const cue=respondingTo(enemy)?t('对方起脚'):f.evaded?t('反击'):preparing?t('准备')+' '+route.keys[i].split(' › ').at(-1)+' '+t(route.name):
      choices.some(c=>c.route)?t(route.name):f.contact==='graze'?t('擦中'):f.action==='role'?t('选出腿方向'):changing?'':t('可接')
    label(note,[language==='zh-CN' && moveNames[f.action],changing && t('可改招'),cue].filter(Boolean).join(' · '))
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
      label(arc,choice.auto?t('自动'):choice.arc)
    })
  })
}
