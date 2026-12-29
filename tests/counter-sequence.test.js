import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'
import { sequencesFor, updateSequence } from '../src/sequence.js'

function attempt(i,seq,delay,hold,wrongSide=false) {
  const m = createMatch('drill',[0,1],0,i)
  m.sequence = seq
  const held = new Set(), queues = [[],[]], contacts = []
  const ready = [0,0]
  let release = 0
  for (let tick=0;tick<300 && !seq.retryAt;tick++) {
    if (seq.status==='ready' && ready[seq.index]++===delay) {
      const chord = wrongSide ? (i?'←+K':'D+G') : seq.steps[seq.index].key
      for (const part of chord.split('+')) {
        const key = (i?'←→↑↓JKL':'ADWSFGH').indexOf(part)
        pressKey(keys[i][key],held,queues)
      }
      release = hold ? tick+5 : tick
    }
    if (tick===release) held.clear()
    const input = readInput(keys[i],held,queues[i],m.players[i])
    for (const {type,player,move} of step(m,{[i]:input})) {
      if (type==='evade' || type==='hit') contacts.push([type,player,move])
    }
    updateSequence(m,input)
    assert.equal(seq.index,contacts.filter(([type,player])=>type==='evade' || player===i).length,
      seq.attack+' must wait for combat confirmation')
  }
  return contacts
}

test('both keyboards can dodge each named attack and land the reply on the first or eighteenth input tick', () => {
  for (const i of [0,1]) for (const delay of [0,17]) for (const hold of [false,true]) {
    const lessons = sequencesFor('Mascote',i).filter(seq=>seq.attack)
    assert.deepEqual(lessons.map(seq=>seq.attack),['compasso','frente','martelo','au','rasteira'])
    for (const seq of lessons) {
      const contacts = attempt(i,seq,delay,hold)
      assert.deepEqual(contacts,[['evade',1-i,seq.attack],['hit',i,seq.steps[1].action]],
        [i,delay,hold,seq.attack,seq.status].join(' '))
      assert.deepEqual([seq.status,seq.count],['success',1])
    }
  }
})

test('standing still or dodging Martelo to the wrong side never earns a clear', () => {
  for (const i of [0,1]) for (const wrongSide of [false,true]) {
    const seq = sequencesFor('Mascote',i).find(seq=>seq.attack==='martelo')
    attempt(i,seq,wrongSide ? 0 : Infinity,false,wrongSide)
    assert.deepEqual([seq.status,seq.index,seq.count],['caught',0,0])
  }
})
