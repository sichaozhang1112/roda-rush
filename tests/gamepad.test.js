import test from 'node:test'
import assert from 'node:assert/strict'
import { keys, pressKey, readInput } from '../src/input.js'
import { playPad, pollPads } from '../src/gamepad.js'

function pad(index,...pressed) {
  return { index, connected:true, mapping:'standard', axes:[0,0],
    buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i)})) }
}

function setup() {
  const slots=[null,null], held=new Set(), manual=new Set(), inputs=[[],[]]
  return {
    slots,
    key(code) {
      manual.add(code)
      pressKey(code,held,inputs)
    },
    frame(...devices) {
      pollPads(slots,devices)
      slots.forEach((slot,i)=>{if(slot) playPad(slot,i,held,manual,inputs)})
    },
    read:i=>readInput(keys[i],held,inputs[i])
  }
}

test('a solo stick ignores drift and samples the new direction before a dodge',()=>{
  const {frame,read}=setup()
  frame({...pad(0),axes:[.15,.3]})
  assert.deepEqual(read(0),{dir:0,depth:0})
  frame({...pad(0),axes:[0,1]})
  assert.equal(read(0).dir,-1)
  const up={...pad(0,1),axes:[0,-1]}
  frame(up)
  assert.deepEqual(read(0),{dir:1,depth:0,button:'dodge'})
  frame(up)
  assert.deepEqual(read(0),{dir:1,depth:0})
})

test('two pads can trigger independent chords in the same frame from opposite cameras',()=>{
  const {frame,read}=setup()
  frame(pad(0,12,0,2),pad(1,12,1))
  assert.deepEqual(read(0),{dir:1,depth:0,button:'signature'})
  assert.deepEqual(read(1),{dir:-1,depth:0,button:'dodge'})
})

test('mixed play keeps keyboard holds intact on either side of a pad swap',()=>{
  for(const i of [0,1]) {
    const {slots,frame,key,read}=setup()
    frame(pad(0))
    if(i) slots.reverse()
    key(keys[1-i][2])
    key(keys[1-i][5])
    frame(pad(0,2))
    frame(pad(0))
    assert.equal(read(i).button,'trick')
    assert.equal(read(1-i).button,'dodge')
    assert.equal(read(1-i).dir,i?1:-1)
  }
})

test('holding confirm through the transition into battle does not queue a kick',()=>{
  const {slots,frame,read}=setup()
  pollPads(slots,[pad(0,0)])
  frame(pad(0,0))
  assert.deepEqual(read(0),{dir:0,depth:0})
  frame(pad(0))
  frame(pad(0,0))
  frame(pad(0))
  assert.equal(read(0).button,'kick')
})

test('a disconnect leaves the other controller in place and a new pad fills the vacancy',()=>{
  const slots=[null,null]
  assert.equal(pollPads(slots,[null,pad(1),pad(2)]),false)
  assert.equal(pollPads(slots,[null,null,pad(2)]),true)
  assert.equal(slots[0],null)
  assert.equal(slots[1].index,2)
  pollPads(slots,[pad(0),null,pad(2)])
  assert.deepEqual(slots.map(s=>s.index),[0,2])
})
