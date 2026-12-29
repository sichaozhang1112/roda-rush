import { translate as t } from './i18n.js'
import { automatic, cancellations, canFeint, canSign, commandFor, defense, followups, MOVES, moveSpec } from './combat.js'
import { commandKeys, moveArc, moveLabel, signatureKeys } from './moves.js'
import { supers, superWindow, superInput } from './supers.js'

// Keep the familiar first four positions when the list expands.
const preferred = {
  negativa: ['frente', 'au', 'cocorinha', 'baixa'],
  role: ['armada', 'compasso', 'au', 'cocorinha'],
  rins: ['au', 'cocorinha', 'negativa', 'baixa'],
  cocorinha: ['au', 'negativa', 'lateral', 'tras'],
  lateral: ['au', 'compasso', 'negativa', 'cocorinha'],
  tras: ['au', 'frente', 'negativa', 'cocorinha'],
  baixa: ['au', 'compasso', 'negativa', 'cocorinha'],
}

export function respondingTo(enemy) {
  if (!enemy || enemy.feint || enemy.contact) return null
  const move = moveSpec(enemy)
  if (!move?.damage || move.kind === 'throw' || enemy.frame >= move.end) return null
  return move
}

function directed(key, side) {
  if (!key.includes('/')) return key
  const [directions, button] = key.split('+')
  return directions.split('/')[side < 0 ? 0 : 1]+'+'+button
}

export function choicesFor(f, i, enemy) {
  if (f.pending.length) return []
  const changes = cancellations(f)
  const changing = Object.keys(changes).length > 0
  const available = changing ? changes : followups(f)
  const route = supers[f.profile.name]
  const finale = superWindow(f) ? route.keys[i].split(' › ').at(-1) : ''
  const order = preferred[f.action] || ['au', 'frente', 'armada', 'compasso']
  const options = []
  for (const command of new Set([...order, ...Object.keys(available)])) {
    const target = available[command]
    if (!target) continue
    if (target === 'feint' || (command === 'cocorinha' && canFeint(f))) {
      options.push({ command:'feint', target:'feint', key:commandKeys.cocorinha[i], name:t('假收'), arc:'', auto:false, changing })
      continue
    }
    if (command === 'martelo' && f.roll && commandFor(f,{button:'kick',dir:f.face}) !== command) continue
    let key = commandKeys[command][i]
    if (command === 'parafuso' && f.roll) key = commandKeys.martelo[i]
    // Holding the successful dodge direction can still select a counter,
    // even when the counter itself is too expensive.
    if (!changing && command === 'negativa' && f.side && commandFor(f,{button:'trick', dir:f.side}) !== command) {
      key = directed(key, -f.side)
    }
    // A final chord can own just one direction of a two-sided dodge.
    if (key === finale) continue
    if (finale && key.includes('/')) {
      if (directed(key,-1) === finale) key = directed(key,1)
      else if (directed(key,1) === finale) key = directed(key,-1)
    }
    const auto = automatic[f.action]?.move === target
    options.push({ command, target, key, name:moveLabel(target), arc:moveArc(MOVES[target]), auto, changing })
  }

  const first = []
  const attack = respondingTo(enemy)
  let best
  if (attack) {
    const input = defense(attack)
    const command = commandFor(f, input)
    const j = options.findIndex(o => o.command === command)
    const answer = options[j]
    // A turn out of Negativa carries its old side into Rolê.
    const dodge = MOVES[answer?.target]
    if (dodge?.evade && dodge.height === attack.height &&
        (answer.target !== 'role' || f.side === attack.sweep) && !superInput(f,input)) {
      answer.key = directed(answer.key, attack.sweep)
      answer.arc = moveArc(attack)
      best = answer
      first.push(answer)
      options.splice(j,1)
      if (j >= 4) options.splice(3,0,options.shift())
    }
  }
  if (finale) {
    first.push({ command:'super', target:'super', key:finale, name:t(route.name), arc:t('末拍'), auto:false })
  }
  if (canSign(f)) {
    const key = signatureKeys(f.profile,i).split(' › ').at(-1)
    first.push({ command:'signature', target:f.profile.to, key, name:moveLabel(f.profile.to), arc:t('招牌'), auto:false })
  }
  // Replacing an attack abandons its route. Only a prescribed retraction
  // continues the sequence during wind-up.
  const target = route.route[f.routeStep]
  if (f.routeStep && target && (!changing || target === 'feint')) {
    const key = route.keys[i].split(' › ')[f.routeStep]
    const j = options.findIndex(o => o.target === target)
    if (j >= 0) {
      const [next] = options.splice(j,1)
      first.push({ ...next, key, route:true, arc:next.arc || t('接招') })
    } else if (target === 'feint' && canFeint(f)) {
      first.push({ command:'feint', target, key, name:t('假收'), arc:t('接招'), auto:false })
    }
  }
  const result = first.concat(options.filter(o => !first.some(p => p.key === o.key)))
  if (!attack) {
    const counter = f.evaded && result.find(o => MOVES[o.target]?.damage)
    const pick = f.action === 'negativa' ? 'role' : f.action === 'role' ? 'compasso' : null
    best = first[0] || counter || result.find(o => o.target === pick) || result[0]
  }
  for (const item of result) item.highlight = item === best
  return result
}
