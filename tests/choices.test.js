import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, holdFrame, MOVES, step } from '../src/combat.js'
import { choicesFor, respondingTo } from '../src/choices.js'
import { keys, pressKey, readInput } from '../src/input.js'

function run(m, ticks, inputs) {
  for (let t = 0; t < ticks; t++) step(m, inputs)
}

function closeMatch(index = 0) {
  const m = createMatch('pvp', [index,index])
  run(m, 96)
  run(m, 16, [{ dir: 1 }, { dir: -1 }])
  return m
}

function options(m, i) {
  return choicesFor(m.players[i], i, m.players[1-i])
}

// Exercise the displayed keys through the same direction capture as a human.
function press(m, i, chord) {
  const held = new Set(), queues = [[],[]]
  for (const key of chord.split('+')) {
    const n = (i ? '←→↑↓JKL' : 'ADWSFGH').indexOf(key)
    assert.ok(n >= 0, chord)
    pressKey(keys[i][n],held,queues)
  }
  for (const code of keys[i].slice(4)) held.delete(code)
  while (queues[i].length) step(m, { [i]: readInput(keys[i],held,queues[i],m.players[i]) })
}

function settle(m, i, chord) {
  press(m, i, chord)
  for (let t = 0; t < 40 && !m.players[i].hold; t++) step(m)
  assert.ok(m.players[i].hold, chord)
}

test('the four Negativa and Rolê shortcuts lead to the moves shown, including both directions of high kick', () => {
  const m = closeMatch()
  settle(m, 0, 'D+H')
  const labels = () => options(m,0).map(c => [c.key, c.name, c.arc, c.highlight])
  assert.deepEqual(labels(), [
    ['F','扫腿','低 →',false], ['H','转身 Rolê','',true], ['G','肾跌 QDR','',false], ['D+G','低位闪','',false],
  ])
  settle(m, 0, 'H')
  assert.deepEqual(labels(), [
    ['W+F','回旋踢','高 →',false], ['S+F','罗盘半月踢','高 ←',true], ['H','侧手翻','中 ↓',false], ['G','蹲闪','',false],
  ])
  press(m,1,'↓+J')
  assert.deepEqual(labels()[0],['A+G','后撤闪','高 ←',true])
  assert.deepEqual(labels().map(row=>row[0]),['A+G','S+F','H','G'])
})

test('every shortcut shown from a planted stance can actually be played from either keyboard', () => {
  for (const i of [0,1]) for (const action of Object.keys(holdFrame)) {
    const m = closeMatch()
    const starts = { cocorinha:['G','K'], lateral:['W+G','↑+K'], tras:['A+G','→+K'], baixa:['D+G','←+K'] }
    settle(m,i,(starts[action] || ['D+H','→+L'])[i])
    if (action === 'rins') settle(m,i,i?'K':'G')
    if (action === 'role') settle(m,i,i?'L':'H')
    run(m, 50)
    assert.equal(m.players[i].action,action)
    for (const stamina of [30,0]) {
      m.players[i].stamina = stamina
      const choices = options(m,i)
      assert.ok(choices.length > 0 && choices.length <= 4)
      for (const { key, target } of choices) {
        if (!stamina) assert.ok(!MOVES[target].damage)
        const [direction,button] = key.split('+')
        for (const chord of key.includes('/') ? direction.split('/').map(d => d+'+'+button) : [key]) {
          const branch = structuredClone(m)
          press(branch,i,chord)
          assert.deepEqual([branch.players[i].from,branch.players[i].action],[action,target],chord)
        }
      }
    }
  }
})

test('a held Rolê reads an incoming leg and offers a single matching escape, even without stamina', () => {
  for (const i of [0,1]) for (const [attack, dir, reply, arc] of [
    ['compasso', { depth:1 }, ['A+G','←+K'], '高 ←'],
    ['frente', {}, ['D+G','→+K'], '高 →'],
    ['martelo', { dir:i ? 1 : -1 }, ['S+G','↓+K'], '中 →'],
    ['au', { button:'trick' }, ['G','K'], '中 ↓'],
    ['rasteira', { button:'trick', depth:1 }, ['D+H','→+L'], '低 →'],
  ]) {
    const m = closeMatch()
    settle(m,i,i?'→+L':'D+H')
    settle(m,i,i?'L':'H')
    run(m,30)
    m.players[i].stamina = 0
    step(m,{ [1-i]: { button:'kick', ...dir } })
    run(m,12)
    assert.equal(m.players[1-i].action,attack)
    const choices = options(m,i)
    assert.deepEqual(choices.filter(c=>c.highlight).map(c=>[c.key,c.arc]),[[reply[i],arc]])
    press(m,i,choices[0].key)
    run(m,16)
    assert.equal(m.players[1-i].contact,'evade',attack)
    assert.equal(respondingTo(m.players[1-i]),null)
  }
})

test('no false prompt when a posture lacks the required escape, or a kick is withdrawn', () => {
  const m = closeMatch()
  settle(m,0,'D+H')
  press(m,1,'↓+J')
  assert.ok(respondingTo(m.players[1]))
  assert.ok(options(m,0).every(c=>!c.highlight), 'Negativa cannot retreat into a high left dodge')
  press(m,1,'K')
  assert.equal(respondingTo(m.players[1]),null)
  assert.equal(options(m,0).find(c=>c.highlight).target,'role')
})

test('a right dodge can unlock a signature and a counter, but the same direction no longer starts Negativa', () => {
  for (const i of [0,1]) {
    const m = closeMatch(6) // Tchua
    step(m, { [1-i]: {button:'kick',depth:-1} })
    run(m,10)
    press(m,i,i?'→+K':'D+G')
    run(m,18)
    run(m,m.freeze)
    const f = m.players[i]
    assert.equal(f.evaded,true)
    const signature = options(m,i)[0]
    assert.deepEqual([signature.key,signature.target,signature.arc],[i?'J+L':'F+H','armada','招牌'])
    f.stamina = 10
    const counter = options(m,i).find(c=>c.command==='au')
    assert.equal(counter.target,i?'costas':'bananeira')
    f.stamina = 0
    const choices = options(m,i)
    assert.ok(choices.every(c=>!MOVES[c.target]?.damage))
    const low = choices.find(c=>c.target==='negativa')
    assert.equal(low.key,i?'←+L':'A+H')
    press(m,i,low.key)
    assert.equal(f.action,'negativa')
  }
})

test('a route gives exact side keys and a fleeting final chord, then restores ordinary choices', () => {
  for (const i of [0,1]) {
    const m = closeMatch(17) // Ninho
    const [dodge, low, finish] = i ? ['K','←+L','←+J'] : ['G','D+H','D+F']
    settle(m,i,dodge)
    assert.equal(options(m,i)[0].key,low)
    settle(m,i,low)
    assert.equal(options(m,i)[0].key,dodge)
    settle(m,i,dodge)
    m.players[i].stamina = 0
    const first = options(m,i)[0]
    assert.deepEqual([first.name,first.key,first.arc,first.highlight],['破壳',finish,'末拍',true])
    run(m,10)
    assert.ok(options(m,i).every(c=>c.command!=='super'))
    press(m,i,i?'L':'H')
    run(m,8)
    assert.equal(options(m,i).find(c=>c.auto).target,'leao')
  }
})
