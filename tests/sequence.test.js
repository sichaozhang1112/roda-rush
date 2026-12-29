import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step } from '../src/combat.js'
import { keys, pressKey, readInput } from '../src/input.js'
import { setLanguage } from '../src/i18n.js'
import { roster } from '../src/roster.js'
import { sequencesFor, updateSequence } from '../src/sequence.js'

setLanguage('zh-CN')

for (const [mode,delay] of [['training',0],['training',17],['pvp',17]])
test(mode+' accepts every solo sequence on both keyboards on input tick '+(delay+1), () => {
  for (const [index, fighter] of roster.entries()) for (const i of [0,1]) {
    const setup = () => createMatch(mode,[index,index],0,i)
    const sequences = sequencesFor(fighter.name,i).filter(seq=>!seq.attack)
    assert.equal(sequences.length,15)
    let supers = 0
    for (const seq of sequences) {
      const match = setup(), f = match.players[i]
      const held = new Set(), queues = [[],[]]
      // Observe a live duel with the same cues, without giving it a dummy.
      match.phase = 'fight'
      match.student = i
      match.sequence = seq
      const label = fighter.name+' '+(i+1)+'P '+seq.name
      for (let tick=0;tick<360 && seq.status!=='success';tick++) {
        if (seq.status==='ready' || seq.status==='final') {
          if (seq.index) for (let n=0;n<delay;n++) {
            step(match)
            updateSequence(match,{})
            assert.ok(!seq.retryAt,label+' closed before tick '+(delay+1))
          }
          const chord = seq.steps[seq.index].key
          for (const part of chord.split('+')) {
            const key = (i ? '←→↑↓JKL' : 'ADWSFGH').indexOf(part.split('/')[0])
            assert.ok(key>=0,label+' '+chord)
            pressKey(keys[i][key],held,queues)
          }
        } else assert.ok(['wait','queued'].includes(seq.status),label+' '+seq.status)
        // Release action buttons within the tick but sample a lone direction as a step.
        for (const key of keys[i].slice(4)) held.delete(key)
        const input = readInput(keys[i],held,queues[i],f)
        held.clear()
        step(match,{[i]:input})
        updateSequence(match,input)
      }
      assert.equal(seq.status,'success',label+' step '+seq.index)
      assert.equal(seq.index,seq.steps.length,label)
      assert.equal(seq.count,1,label)
      if (f.action==='super') supers++
    }
    assert.equal(supers,1,fighter.name+' must actually launch the super')
  }
})

function lesson(name, fighter = 0) {
  const match = createMatch('training',[fighter,0])
  const f = match.players[0]
  const seq = match.sequence = sequencesFor(f.profile.name,0).find(seq=>seq.name===name)
  function tick(input = {}) {
    step(match,[input])
    updateSequence(match,input)
  }
  return { match, f, seq, tick }
}

test('a cancelled wind-up cannot substitute for a linked kick, even if the keys are in order', () => {
  const { seq, tick } = lesson('三连踢')
  tick({button:'kick',depth:-1})
  tick()
  tick({button:'kick'})
  assert.equal(seq.status,'early')
  assert.equal(seq.index,1)
  assert.equal(seq.count,0)
})

test('an accepted buffer only counts once the follow-up starts, and a clear scores once', () => {
  const { seq, tick, f } = lesson('侧闪反击')
  tick({button:'dodge',depth:-1})
  tick({button:'trick'})
  assert.equal(seq.status,'queued')
  assert.equal(seq.index,1)
  for (let i=0;i<15;i++) tick()
  assert.equal(f.action,'batido')
  assert.equal(seq.status,'success')
  assert.equal(seq.count,1)
})

test('wrong moves and a missed feint window offer a fresh try without a clear', () => {
  const wrong = lesson('侧闪反击')
  wrong.tick({button:'kick'})
  assert.equal(wrong.seq.status,'wrong')
  const late = lesson('假收反击')
  late.tick({button:'kick',dir:1})
  for (let i=0;i<18;i++) late.tick()
  assert.equal(late.seq.status,'late')
  for (const {match,seq} of [wrong,late]) {
    assert.ok(seq.retryAt>match.ticks)
    assert.equal(seq.count,0)
  }
})

test('Sessenta must wait through the feint and gets exactly eighteen ticks for the final chord', () => {
  for (const early of [true,false]) {
    const {seq,tick} = lesson('大招 · 第六十拍',5)
    tick({dir:-1})
    tick({dir:-1,button:'kick'})
    tick({button:'dodge'})
    assert.equal(seq.status,'wait')
    if (early) {
      tick({depth:-1,button:'kick'})
      assert.equal(seq.status,'early')
    } else {
      for (let i=0;i<10 && seq.status==='wait';i++) tick()
      for (let i=0;i<18;i++) {
        assert.equal(seq.status,'final')
        tick()
      }
      assert.equal(seq.status,'late')
    }
    assert.equal(seq.count,0)
  }
})

test('the feint lesson leaves time to release forward, tap dodge, release it and dodge back', () => {
  for (const i of [0,1]) {
    const match = createMatch('training',[0,1],0,i)
    const f = match.players[i], list = keys[i]
    const seq = match.sequence = sequencesFor(f.profile.name,i).find(seq=>seq.name==='假收反击')
    const held = new Set(), queues = [[],[]]
    const press = n => pressKey(list[n],held,queues)
    function run(frames) {
      for (let frame=0;frame<frames;frame++) {
        const input = readInput(list,held,queues[i],f)
        step(match,{[i]:input})
        updateSequence(match,input)
      }
    }
    press(2)
    press(4)
    run(6)
    held.clear()
    run(14) // A third of a second from pressing the kick to tapping dodge.
    assert.equal(seq.status,'ready')
    press(5)
    run(8)
    assert.equal(f.feint,true)
    assert.equal(seq.index,2)
    held.clear()
    run(10)
    press(3)
    press(5)
    run(12)
    assert.equal(f.action,'tras')
    held.clear()
    press(6)
    run(8)
    assert.equal(seq.status,'success')
  }
})

test('holding forward is diagnosed as a directional dodge, never converted to a feint', () => {
  const { seq,tick,f } = lesson('假收反击')
  tick({button:'kick',dir:1})
  tick()
  tick({button:'dodge',dir:1})
  assert.equal(seq.status,'release')
  assert.equal(f.feint,false)
  assert.equal(seq.index,1)
})

test('alternating dodges require the correct local side even though both moves are Esquiva lateral', () => {
  for (const i of [0,1]) {
    const match = createMatch('training',[0,1],0,i)
    const seq = match.sequence = sequencesFor('Mascote',i).find(seq=>seq.name==='左右侧闪')
    assert.deepEqual(seq.steps.map(s=>s.key),i ? ['←+K','→+K'] : ['A+G','D+G'])
    const left = { button:'dodge', depth:i ? 1 : -1 }
    for (let tick=0;tick<=10;tick++) {
      const input = tick===0 || tick===10 ? left : {}
      step(match,{[i]:input})
      updateSequence(match,input)
    }
    assert.deepEqual([seq.status,seq.index,seq.count],['wrong',1,0])
  }
})
