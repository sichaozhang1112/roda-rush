import test from 'node:test'
import assert from 'node:assert/strict'
import { keys, pressKey, readInput } from '../src/input.js'

function controls() {
  const held = new Set(), inputs = [[], []]
  return {
    press: code => pressKey(code, held, inputs),
    release: code => held.delete(code),
    read: i => readInput(keys[i], held, inputs[i]),
  }
}

test('both players can chord in either order across two ticks, with one direction captured per player', () => {
  for (const reverse of [false, true]) {
    const { press, release, read } = controls()
    const [a,b] = reverse ? ['KeyH','KeyF'] : ['KeyF','KeyH']
    const [c,d] = reverse ? ['KeyJ','KeyL'] : ['KeyL','KeyJ']
    press(a)
    press(c)
    for (const i of [0,1]) assert.equal(read(i).button, undefined)
    press('KeyD')
    press('ArrowRight')
    for (const i of [0,1]) assert.equal(read(i).button, undefined)
    press(b)
    press(d)
    press(d)
    release('KeyD')
    release('ArrowRight')
    assert.deepEqual(read(0), { button: 'signature', dir: 0, depth: 1 })
    assert.deepEqual(read(1), { button: 'signature', dir: 0, depth: -1 })
    assert.equal(read(0).button, undefined)
    assert.equal(read(1).button, undefined)
  }
})

test('an ineligible chord is one command for combat to reject, with no fallback kick or trick', () => {
  const { press, read } = controls()
  for (const key of ['ArrowLeft','KeyJ','KeyL']) press(key)
  assert.deepEqual(read(1), { button: 'signature', dir: 0, depth: 1 })
  assert.equal(read(1).button, undefined)
})

test('ordinary inputs retain the side-to-forward roll, rapid consecutive taps, and immediate dodge for a feint', () => {
  const { press, release, read } = controls()
  press('KeyD')
  release('KeyD')
  press('KeyW')
  press('KeyF')
  release('KeyW')
  release('KeyF')
  for (const key of ['KeyF','KeyH','KeyH']) {
    press(key)
    release(key)
  }
  assert.deepEqual(read(0), { dir: 0, depth: 1 })
  assert.deepEqual(read(0), { button: 'kick', dir: 1, depth: 0 })
  assert.deepEqual([read(0).button, read(0).button, read(0).button], ['kick','trick','trick'])
  press('KeyJ')
  press('KeyK')
  assert.equal(read(1).button, 'kick')
  assert.equal(read(1).button, 'dodge')
})

test('a held single key commits after two ticks and cannot turn into a later chord', () => {
  const { press, release, read } = controls()
  press('KeyF')
  assert.equal(read(0).button, undefined)
  assert.equal(read(0).button, undefined)
  assert.deepEqual(read(0), { button: 'kick', dir: 0, depth: 0 })
  press('KeyH')
  release('KeyH')
  assert.equal(read(0).button, 'trick')
})

test('the lateral shortcut from Rolê is a single chord, not an exit tap or the start of a roll', () => {
  for (const player of [0,1]) {
    const held = new Set(), queues = [[],[]]
    const list = keys[player]
    for (const code of [list[1-player],list[4]]) pressKey(code, held, queues)
    held.clear()
    const f = { profile:{name:'Mascote'}, action:'role', routeStep:0, hold:1 }
    assert.deepEqual(readInput(list, held, queues[player], f), {button:'kick', dir:0, depth:1})
    assert.equal(queues[player].length,0)
  }
})
