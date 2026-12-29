import { finalChord } from './supers.js'
import { canCancel, cancelClosing } from './combat.js'

export const keys = [
  ['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH'],
  ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','KeyK','KeyL']
]

// Both cameras look toward the opponent. Convert movement and every sampled
// chord to the common fight axes before resolving rolls or super routes.
function direction(list, held) {
  const [left,right,up,down] = list
  const axis = (a,b) => list === keys[0] ? held.has(a) - held.has(b) : held.has(b) - held.has(a)
  return { dir: axis(up,down), depth: axis(right,left) }
}

// Sample each tap on press, even when several arrive between rendered frames.
export function pressKey(code, held, inputs) {
  if (held.has(code)) return
  held.add(code)
  keys.forEach((list,i) => {
    const n = list.indexOf(code)
    // Only the first stroke of Parafuso (D / ←) needs its own tap.
    if (n < 4 && n !== 1-i) return
    const queue = inputs[i], input = direction(list, held)
    if (n < 4) return queue.push(input)
    const button = ['kick','dodge','trick'][n-4]
    if (button !== 'dodge' && held.has(list[n === 4 ? 6 : 4])) {
      const first = queue.findLastIndex(entry => entry.button)
      if (queue[first]?.button === (button === 'kick' ? 'trick' : 'kick')) {
        // A queued sidestep belongs to this chord, not a later roll.
        const start = first > 0 && !queue[first-1].button ? first-1 : first
        queue.splice(start, queue.length - start, { ...input, button: 'signature' })
        return
      }
    }
    queue.push({ ...input, button })
  })
}

export function readInput(list, held, queue, fighter) {
  // A lateral chord must fire as quickly on either side. Keep a separate
  // sidestep for a roll into forward + kick, except in a planted stance.
  const [stroke,chord] = queue
  if (stroke && !stroke.button && chord?.button) {
    const lateral = !chord.dir && (chord.depth === stroke.depth || (fighter && canCancel(fighter)))
    if (fighter?.hold || lateral) queue.shift()
  }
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
