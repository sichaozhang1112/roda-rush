import { keys, pressKey } from './input.js'

// Standard Gamepad buttons in the same order as each player's keyboard.
const buttons = [14,15,12,13,0,1,2,3,4,5,8,9]

export function pollPads(slots, devices) {
  let lost = false
  for (const [i,slot] of slots.entries()) {
    if (slot && !devices[slot.index]?.connected) {
      slots[i] = null
      lost = true
    }
  }
  // Keep a vacant slot on disconnect so the other fighter never changes sides.
  for (const pad of devices) {
    if (!pad?.connected || pad.mapping !== 'standard' || slots.some(s=>s?.index===pad.index)) continue
    const i = slots.indexOf(null)
    if (i<0) break
    slots[i] = { index:pad.index, down:[] }
  }
  for (const slot of slots) {
    if (!slot) continue
    const pad = devices[slot.index]
    const [x,y] = pad.axes
    const axes = [-x,x,-y,y]
    const down = buttons.map((b,i)=>!!pad.buttons[b]?.pressed || axes[i] > .5)
    slot.pressed = down.map((value,i)=>value && !slot.down[i])
    slot.down = down
  }
  return lost
}

export function playPad(slot, player, held, manual, inputs) {
  const list = keys[player]
  // Release old directions before sampling a reversal and attack together.
  list.forEach((code,i)=>{
    if (!slot.down[i] && !manual.has(code)) held.delete(code)
  })
  list.forEach((code,i)=>{
    // A held menu confirmation must never become an opening kick.
    if (i<4 ? slot.down[i] : slot.pressed[i]) pressKey(code,held,inputs)
  })
}
