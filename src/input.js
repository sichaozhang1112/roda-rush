import { finalChord } from './supers.js'
import { canCancel, cancelClosing } from './combat.js'

export const keys = [
  ['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH'],
  ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL']
]

function direction([left,right,up,down], held) {
  return { dir: Number(held.has(right)) - Number(held.has(left)),
           depth: Number(held.has(down)) - Number(held.has(up)) }
}

// Sample each tap on press, even when several arrive between rendered frames.
export function pressKey(code, held, inputs) {
  if (held.has(code)) return
  held.add(code)
  keys.forEach((list,i) => {
    const n = list.indexOf(code)
    if (n < 3) return
    const queue = inputs[i], input = direction(list, held)
    if (n === 3) return queue.push(input)
    const button = ['kick','dodge','trick'][n-4]
    if (button !== 'dodge' && held.has(list[n === 4 ? 6 : 4])) {
      const first = queue.findLastIndex(entry => entry.button)
      if (queue[first]?.button === (button === 'kick' ? 'trick' : 'kick')) {
        // A queued down stroke belongs to this chord, not a later roll.
        const start = first > 0 && !queue[first-1].button ? first-1 : first
        queue.splice(start, queue.length - start, { ...input, button: 'signature' })
        return
      }
    }
    queue.push({ ...input, button })
  })
}

export function readInput(list, held, queue, fighter) {
  // A down press in a planted stance selects the branch. It cannot start
  // a Parafuso roll or count as a separate step out ahead of that chord.
  if (fighter && !queue[0]?.button && queue[1]?.button &&
      (fighter.hold || (!queue[1].dir && canCancel(fighter)))) queue.shift()
  const next = queue[0]
  if (!next) return direction(list, held)
  const command = next.button ? next : queue[1]
  if (fighter && finalChord(fighter, command)) {
    if (!next.button) queue.shift()
    return queue.shift()
  }
  // Recognize overlapping fingers even when the signature is unavailable,
  // so an invalid chord never becomes two unrelated attacks.
  // Releasing, tapping again or pressing dodge ends the wait immediately.
  const key = next.button === 'kick' ? list[4] : next.button === 'trick' ? list[6] : null
  // Do not let the two-tick chord grace move a cancellation past impact.
  if (held.has(key) && (next.wait || 0) < 2 && !queue.some((entry,i) => i && entry.button) &&
      !(fighter && cancelClosing(fighter))) {
    next.wait = (next.wait || 0) + 1
    return { ...direction(list, held), waiting:true }
  }
  if (next.wait) delete next.wait
  return queue.shift()
}

// Keep the physical keys for chords, rolls and super routes. Only walking and
// weight shifts use the local player's forward and right axes in battle.
export function readPlayerInput(match, player, held, queue) {
  const fighter = match.players[player]
  const input = readInput(keys[player], held, queue, fighter)
  if (match.training) return input
  return { ...input, movement: {
    dir: -input.depth * fighter.face,
    depth: input.dir * fighter.face,
  } }
}
