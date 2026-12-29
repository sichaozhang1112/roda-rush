import { canFeint, commandFor, defense, drillAttacks, followups, links, MOVES, dodgeReady } from './combat.js'
import { commandKeys, defenseKey, moveLabel } from './moves.js'
import { groups } from './practice-routes.js'
import { supers, superWindow } from './supers.js'
import { translate as t } from './i18n.js'

// Commands use the same posture-dependent links as the move list.
export function sequencesFor(fighter,i) {
  const face = i ? -1 : 1
  const list = groups.flatMap(([group,routes]) => routes.map(([name,...commands]) => {
    let previous
    const steps = commands.map(command => {
      const side = command==='左闪' ? -face : command==='右闪' ? face : 0
      const action = side ? 'lateral' : links[previous]?.[command] || command
      previous = action
      if (side) return { action, side, key:defenseKey(action,i,side), label:t(command) }
      const key = commandKeys[command==='feint' ? 'cocorinha' : command][i]
      return { action, key, label:action==='feint' ? t('假收') : moveLabel(action) }
    })
    return { group:t(group), name:t(name), steps }
  }))
  for (const attack of drillAttacks) {
    const move = MOVES[attack]
    const dodge = commandFor({face},defense(move))
    const reply = move.height==='low' ? 'frente' : 'au'
    const counter = links[dodge][reply]
    const steps = [
      { action:dodge, key:defenseKey(dodge,i,move.sweep), label:moveLabel(dodge) },
      { action:counter, key:commandKeys[reply][i], label:moveLabel(counter) },
    ]
    list.push({ group:t('防守反击'), name:t('应对')+' '+moveLabel(attack), steps, attack })
  }
  const move = supers[fighter]
  const keys = move.keys[i].split(' › ')
  const steps = [...move.route,'super'].map((action,j) => {
    const label = action==='super' ? t(move.name) : action==='walk' ? t('迈步') :
      action==='feint' ? t('假收') : moveLabel(action)
    return { action, key:keys[j], label }
  })
  list.push({ group:t('角色大招'), name:t('大招')+' · '+t(move.name), steps, super:true })
  return list.map(seq => ({ ...seq, index:0, status:seq.attack ? 'watch' : 'ready', count:0 }))
}

function finish(seq,status,tick) {
  seq.status = status
  seq.retryAt = tick+60
  if (status==='success') seq.count++
}

// A successful drill needs both the actual evade and a landed reply.
function counterLesson(match,input) {
  const {sequence:seq,student:i,ticks} = match
  const f = match.players[i], trainer = match.players[1-i]
  const [dodge,reply] = seq.steps
  if (f.action==='hurt' || trainer.contact==='hit' || trainer.contact==='graze') return finish(seq,'caught',ticks)
  if (!seq.index) {
    if (f.started===ticks && f.action!==dodge.action) return finish(seq,'wrong',ticks)
    if (f.evaded && f.avoided===seq.attack && f.action===dodge.action) {
      seq.index = 1
      seq.status = 'ready'
      return
    }
    if (trainer.action!==seq.attack || trainer.frame>=MOVES[seq.attack].end) {
      if (input.button || match.lesson) return finish(seq,match.lesson?'caught':'early',ticks)
      return
    }
    if (f.action===dodge.action) seq.status = 'queued'
    else seq.status = dodgeReady(trainer) ? 'ready' : 'windup'
    return
  }
  if (f.action===reply.action && f.from===dodge.action) {
    if (f.contact==='hit') {
      seq.index++
      return finish(seq,'success',ticks)
    }
    if (f.contact || f.frame>MOVES[reply.action].end) return finish(seq,'miss',ticks)
    seq.status = 'queued'
  } else if (!f.duration) return finish(seq,'late',ticks)
  else if (f.started===ticks || (input.button && !f.pending.length)) return finish(seq,'wrong',ticks)
  else if (f.pending.length) seq.status = 'queued'
}

// Sample after each simulation tick. A queued command has not launched yet.
export function updateSequence(match,input) {
  const seq = match.sequence, f = match.players[match.student]
  if (seq.retryAt) return
  if (seq.attack) return counterLesson(match,input)
  const expected = seq.steps[seq.index].action
  const launched = f.started===match.ticks
  const previous = seq.steps[seq.index-1]?.action
  const miss = () => finish(seq,seq.status==='wait' ? 'early' : 'wrong',match.ticks)
  if (expected==='feint' && input.button==='dodge' && (input.dir || input.depth)) {
    return finish(seq,'release',match.ticks)
  }
  if (seq.super) {
    // Combat validates the exact directional chords, walk prefix and feints.
    if (f.action==='super') seq.index = seq.steps.length
    else if (f.routeStep>seq.index) seq.index = f.routeStep
    else if (expected==='walk' && f.action==='walk' && !input.waiting) return miss()
    else if (launched || (input.button && !f.pending.length)) return miss()
    else if (f.routeStep<seq.index) return finish(seq,'late',match.ticks)
  } else if (launched) {
    const side = seq.steps[seq.index].side
    if (f.action!==expected || f.signature || (side && f.side!==side)) return miss()
    // Cancelling the opening kick into the next kick skips its contact.
    if (seq.status==='wait' || (previous && previous!=='feint' && f.from!==previous)) return finish(seq,'early',match.ticks)
    seq.index++
  } else if (f.feint && previous!=='feint') {
    if (expected!=='feint') return miss()
    seq.index++
  } else if (seq.index && !f.duration) return finish(seq,'late',match.ticks)
  else if (input.button && !f.pending.length) return miss()

  if (seq.index===seq.steps.length) return finish(seq,'success',match.ticks)
  const next = seq.steps[seq.index].action
  if (f.pending.length) seq.status = 'queued'
  else if (next==='super') {
    if (seq.status==='final' && !superWindow(f)) return finish(seq,'late',match.ticks)
    seq.status = superWindow(f) && !match.freeze ? 'final' : 'wait'
  } else if (next==='feint') {
    if (!canFeint(f)) return finish(seq,'late',match.ticks)
    seq.status = 'ready'
  } else if (f.duration && !f.feint) {
    const move = MOVES[f.action]
    const ready = !match.freeze && (!move.damage || f.frame>=move.start) && Object.keys(followups(f)).length
    seq.status = ready ? 'ready' : 'wait'
  } else seq.status = 'ready'
}
