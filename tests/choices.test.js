import test from 'node:test'
import assert from 'node:assert/strict'
import { automatic, createMatch, followups, holdFrame, MOVES, opening, step } from '../src/combat.js'
import { choicesFor, respondingTo } from '../src/choices.js'
import { keys, pressKey, readInput } from '../src/input.js'
import { moveLabel, signatureKeys } from '../src/moves.js'
import { supers, superWindow } from '../src/supers.js'
import { setLanguage } from '../src/i18n.js'

setLanguage('zh-CN')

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

// Promoting a response or a special must not silently drop another legal route.
function fullList(m, i) {
  const f = m.players[i], choices = options(m,i)
  const ordinary = choices.filter(c => !['signature','super','feint'].includes(c.command))
  const expected = followups(f)
  assert.deepEqual(ordinary.map(c => c.command).sort(), Object.keys(expected).sort(), f.action)
  assert.equal(new Set(choices.map(c => c.key)).size, choices.length, 'conflicting input from '+f.action)
  for (const c of ordinary) {
    assert.equal(c.target, expected[c.command], f.action+' '+c.key)
    assert.equal(c.name, moveLabel(c.target), f.action+' '+c.key)
  }
  return choices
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
  do {
    step(m, { [i]: readInput(keys[i],held,queues[i],m.players[i]) })
  } while (queues[i].length)
}

function variants(key) {
  const [direction, ...buttons] = key.split('+')
  return key.includes('/') ? direction.split('/').map(d=>[d,...buttons].join('+')) : [key]
}

function playChoice(m, i, key, target) {
  for (const variant of variants(key)) {
    const copy = structuredClone(m), before = m.players[i], after = copy.players[i]
    for (const chord of variant.split(' › ')) press(copy,i,chord)
    for (let t = 0; t < 60 && after.started === before.started; t++) step(copy)
    assert.notEqual(after.started,before.started,'repeating the same technique must start a fresh move')
    assert.deepEqual([after.from,after.action],[before.action,target],variant)
    if (automatic[before.action]?.move === target) {
      assert.ok(after.started-before.started < automatic[before.action].frame,'manual input must beat the automatic transfer')
    }
  }
}

function settle(m, i, chord) {
  press(m, i, chord)
  for (let t = 0; t < 40 && !m.players[i].hold; t++) step(m)
  assert.ok(m.players[i].hold, chord)
}

test('Negativa and Rolê retain four priority choices without hiding the rest when a response moves up', () => {
  const m = closeMatch()
  settle(m, 0, 'W+H')
  const labels = () => fullList(m,0).slice(0,4).map(c => [c.key, c.name, c.arc, c.highlight])
  assert.deepEqual(labels(), [
    ['F','扫腿','低 ↑',false], ['H','转身 Rolê','',true], ['G','肾跌 QDR','',false], ['W+G','低位闪','',false],
  ])
  settle(m, 0, 'H')
  assert.deepEqual(labels(), [
    ['A+F','回旋踢','高 ↑',false], ['D+F','罗盘半月踢','高 ↓',true], ['H','侧手翻','中 •',false], ['G','蹲闪','',false],
  ])
  press(m,1,'←+J')
  assert.deepEqual(labels()[0],['S+G','后撤闪','高 ↓',true])
  assert.deepEqual(labels().map(row=>row[0]),['S+G','D+F','H','G'])
  assert.ok(options(m,0).slice(4).some(c=>c.key==='A+F' && c.name==='回旋踢'))
})

test('every shortcut shown from a planted stance can actually be played from either keyboard', () => {
  for (const i of [0,1]) for (const action of Object.keys(holdFrame)) {
    const m = closeMatch()
    const starts = { cocorinha:['G','K'], lateral:['A+G','→+K'], tras:['S+G','↓+K'], baixa:['W+G','↑+K'] }
    settle(m,i,(starts[action] || ['W+H','↓+L'])[i])
    if (action === 'rins') settle(m,i,i?'K':'G')
    if (action === 'role') settle(m,i,i?'L':'H')
    run(m, 50)
    assert.equal(m.players[i].action,action)
    for (const stamina of [30,0]) {
      m.players[i].stamina = stamina
      const choices = fullList(m,i)
      assert.ok(choices.length > 0)
      for (const { key, target } of choices) {
        if (!stamina) assert.ok(!MOVES[target].damage)
        playChoice(m,i,key,target)
      }
    }
  }
})

test('the entire attack list describes the resulting techniques, not the standing commands', () => {
  for (const i of [0,1]) for (const start of [['F','J'], ['A+F','→+J'], ['H','L']]) {
    const m = closeMatch(), f = m.players[i]
    for (let t = 0; t < 70 && !opening(m.players[1-i]); t++) step(m)
    press(m,i,start[i])
    for (let t = 0; t < 45 && !f.contact; t++) step(m)
    assert.equal(f.contact,'hit')
    for (const stamina of [20,10,9]) {
      f.stamina = stamina
      const list = fullList(m,i)
      const name = key => list.find(c=>c.key===key)?.name
      if (start[0]==='F') {
        assert.equal(name(i?'J':'F'),stamina < 10 ? undefined : '锁定半月踢')
        assert.equal(name(i?'L':'H'),'肾跌 QDR')
      } else if (start[0]==='A+F') {
        assert.equal(name(i?'L':'H'),stamina < 10 ? undefined : '跳跃回旋踢')
      } else {
        assert.equal(name(i?'L':'H'),'转身 Rolê')
        assert.equal(name(i?'K':'G'),'肾跌 QDR')
      }
      const signature = list.find(c=>c.command==='signature')
      if (start[0]==='F' && stamina===20) {
        assert.deepEqual([signature.key,signature.name],[i?'J+L':'F+H','下颌踢'])
        assert.ok(list.some(c=>c.command==='queixada'), 'the ordinary kick still costs only 10')
      } else assert.equal(signature,undefined)
      for (const {key,target} of list) playChoice(m,i,key,target)
    }
  }
})

test('a loaded side-to-forward motion temporarily changes the forward kick into a spin', () => {
  for (const i of [0,1]) {
    const m = closeMatch(), f = m.players[i]
    const forward = i?'↑+J':'W+F'
    press(m,i,i?'J':'F')
    run(m,20)
    run(m,m.freeze)
    press(m,i,i?'←':'D')
    assert.ok(f.roll)
    const list = options(m,i)
    assert.ok(!list.some(c=>c.command==='martelo'))
    assert.deepEqual(list.filter(c=>c.key===forward).map(c=>c.name),['螺旋踢'])
    playChoice(m,i,forward,'parafuso')
    run(m,f.roll)
    assert.equal(fullList(m,i).find(c=>c.key===forward).name,'锤踢')
  }
})

test('the practice wind-up shows the feint that overrides plain crouch', () => {
  const m = createMatch('training')
  press(m,0,'F')
  const plain = options(m,0).filter(c=>c.key==='G')
  assert.deepEqual(plain.map(c=>[c.command,c.target,c.name]),[['feint','feint','假收']])
  press(m,0,'G')
  assert.ok(m.players[0].feint)
  assert.ok(options(m,0).some(c=>c.changing && c.key==='G' && c.target==='cocorinha'))
  press(m,0,'G')
  assert.equal(m.players[0].action,'cocorinha')
})

test('practice distinguishes changing a wind-up from linking after contact, on both keyboards', () => {
  for (const i of [0,1]) {
    const m = createMatch('training',[0,0],0,i)
    const [kick, trick] = i ? ['J','L'] : ['F','H']
    press(m,i,kick)
    run(m,3)
    const early = options(m,i)
    assert.ok(early.every(c=>c.changing && c.target!=='frente'))
    assert.equal(early.find(c=>c.key===trick).name,'侧手翻')
    playChoice(m,i,trick,'au')
    run(m,15)
    const landed = fullList(m,i)
    assert.ok(!landed.some(c=>c.changing))
    assert.equal(landed.find(c=>c.key===trick).name,'肾跌 QDR')
    playChoice(m,i,trick,'rins')
  }
})

test('a replacement shows the actual kick from the last support, even with the follow-up already paid', () => {
  for (const i of [0,1]) for (const [support,pair,target,arc] of [
    ['negativa',['W+F','↑+J'],'pisao','中 •'],
    ['negativa',['S+F','↓+J'],'queixadaChao',i?'中 ←':'中 →'],
    ['role',['W+F','↑+J'],'passando',i?'中 ←':'中 →'],
    ['role',['S+F','↓+J'],'rasteiraCostas',i?'低 ↑':'低 ↓'],
    ['rins',['F','J'],'chuteChao','中 •'],
    ['rins',['D+F','←+J'],'cortaCapim',i?'低 ↓':'低 ↑'],
    ['rins',['A+F','→+J'],'escorpiao',i?'高 ↑':'高 ↓'],
  ]) {
    const m = closeMatch(), f = m.players[i]
    settle(m,i,i?'↑+L':'W+H')
    if (support==='role') settle(m,i,i?'L':'H')
    if (support==='rins') settle(m,i,i?'K':'G')
    f.stamina = 10
    const check = () => {
      const row = options(m,i).find(c=>c.key===pair[i])
      assert.deepEqual([row.target,row.name,row.arc],[target,moveLabel(target),arc])
    }
    check()
    press(m,i,target==='chuteChao' ? (i?'→+J':'A+F') : (i?'J':'F'))
    run(m,3)
    assert.equal(f.stamina,0)
    check()
    assert.ok(options(m,i).every(c=>c.changing && c.target!==f.action))
    playChoice(m,i,pair[i],target)
  }
})

test('a held Rolê reads an incoming leg and offers a single matching escape, even without stamina', () => {
  for (const i of [0,1]) for (const [attack, dir, reply, arc] of [
    ['compasso', { depth:1 }, ['S+G','↑+K'], i?'高 ↑':'高 ↓'],
    ['frente', {}, ['W+G','↓+K'], i?'高 ↓':'高 ↑'],
    ['martelo', { dir:i ? 1 : -1 }, ['A+G','→+K'], i?'中 →':'中 ←'],
    ['au', { button:'trick' }, ['G','K'], '中 •'],
    ['rasteira', { button:'trick', depth:1 }, ['W+H','↓+L'], i?'低 ↓':'低 ↑'],
  ]) {
    const m = closeMatch()
    settle(m,i,i?'↓+L':'W+H')
    settle(m,i,i?'L':'H')
    run(m,30)
    m.players[i].stamina = 0
    step(m,{ [1-i]: { button:'kick', ...dir } })
    run(m,12)
    assert.equal(m.players[1-i].action,attack)
    const choices = fullList(m,i)
    assert.deepEqual(choices.filter(c=>c.highlight).map(c=>[c.key,c.arc]),[[reply[i],arc]])
    press(m,i,choices[0].key)
    run(m,16)
    assert.equal(m.players[1-i].contact,'evade',attack)
    assert.equal(respondingTo(m.players[1-i]),null)
  }
})

test('no false prompt when a posture lacks the required escape, or a kick is withdrawn', () => {
  const m = closeMatch()
  settle(m,0,'W+H')
  press(m,1,'←+J')
  assert.ok(respondingTo(m.players[1]))
  assert.ok(options(m,0).every(c=>!c.highlight), 'Negativa cannot retreat into a high back dodge')
  press(m,1,'K')
  assert.equal(respondingTo(m.players[1]),null)
  assert.equal(options(m,0).find(c=>c.highlight).target,'role')
})

test('Suave’s selection hint and live counter choose the same lateral direction as a dodge', () => {
  for (const i of [0,1]) {
    const m = closeMatch(1)
    const f = m.players[i]
    const [start,finish] = signatureKeys(f.profile,i).split(' › ')
    assert.equal(finish,i?'←/→+J+L':'A/D+F+H')
    for (let t=0;t<70 && !opening(m.players[1-i]);t++) step(m)
    press(m,i,start)
    for (let t=0;t<45 && !f.contact;t++) step(m)
    assert.equal(f.contact,'hit')
    assert.equal(options(m,i).find(c=>c.command==='signature').key,finish)
    for (const [side,key] of variants(finish).entries()) {
      const copy = structuredClone(m), player = copy.players[i]
      press(copy,i,key)
      for (let t=0;t<60 && !player.signature;t++) step(copy)
      assert.equal(player.action,'lateral',key)
      assert.equal(player.side*player.face,side ? 1 : -1,key)
    }
  }
})

test('dodging Armada can unlock a signature and a counter, but the same direction no longer starts Negativa', () => {
  for (const i of [0,1]) {
    const m = closeMatch(6) // Tchua
    step(m, { [1-i]: {button:'kick',depth:-1} })
    run(m,10)
    const [dodge,chord] = signatureKeys(m.players[i].profile,i).split(' › ')
    assert.deepEqual([dodge,chord],i?['↓+K','J+L']:['W+G','F+H'])
    press(m,i,dodge)
    run(m,18)
    run(m,m.freeze)
    const f = m.players[i]
    assert.equal(f.evaded,true)
    const signature = fullList(m,i)[0]
    assert.deepEqual([signature.key,signature.target,signature.arc],[chord,'armada','招牌'])
    f.stamina = 10
    const counter = options(m,i).find(c=>c.command==='au')
    assert.equal(counter.target,i?'costas':'bananeira')
    f.stamina = 0
    const choices = options(m,i)
    assert.ok(choices.every(c=>!MOVES[c.target]?.damage))
    const low = choices.find(c=>c.target==='negativa')
    assert.equal(low.key,i?'↑+L':'S+H')
    press(m,i,low.key)
    assert.equal(f.action,'negativa')
  }
})

test('a route gives exact side keys and a fleeting final chord, then restores ordinary choices', () => {
  for (const i of [0,1]) {
    const m = closeMatch(17) // Ninho
    const [dodge, low, finish] = i ? ['K','↑+L','↑+J'] : ['G','W+H','W+F']
    settle(m,i,dodge)
    assert.equal(options(m,i)[0].key,low)
    settle(m,i,low)
    assert.equal(options(m,i)[0].key,dodge)
    settle(m,i,dodge)
    m.players[i].stamina = 0
    const first = fullList(m,i)[0]
    assert.deepEqual([first.name,first.key,first.arc,first.highlight],['破壳',finish,'末拍',true])
    playChoice(m,i,finish,'super')
    run(m,18)
    assert.ok(options(m,i).every(c=>c.command!=='super'))
    press(m,i,i?'L':'H')
    for (const [target,name] of [['leao','狮子'], ['role','转身 Rolê']]) {
      run(m,8)
      const auto = fullList(m,i).find(c=>c.auto)
      assert.deepEqual([auto.key,auto.target,auto.name],[i?'L':'H',target,name])
      playChoice(m,i,auto.key,target)
      for (let t = 0; t < 32 && m.players[i].action !== target; t++) step(m)
      assert.equal(m.players[i].action,target,'the same move starts automatically without a key')
    }
  }
})

test('only the super owns its final chord during the window, including one half of a directional pair', () => {
  for (const i of [0,1]) for (const [index,move] of Object.values(supers).entries()) {
    const m = closeMatch(index), f = m.players[i]
    const commands = move.keys[i].split(' › '), last = commands.at(-1)
    const until = ready => {
      for (let t = 0; t < 90 && !ready(); t++) step(m)
      assert.ok(ready(),move.fighter+' '+f.action)
    }
    run(m,20)
    for (const [j,action] of move.route.entries()) {
      if (action==='feint') run(m,4)
      else if (f.duration) until(()=>Object.keys(followups(f)).length)
      if (f.duration) {
        const next = options(m,i).find(c=>c.key===commands[j])
        assert.equal(next?.target,action,move.fighter+' '+commands[j])
      }
      press(m,i,commands[j])
      until(()=>action==='feint' ? f.feint : f.action===action)
    }
    until(()=>superWindow(f) && !m.freeze)
    const matches = () => options(m,i).filter(c=>variants(c.key).includes(last))
    const rows = matches()
    assert.deepEqual(rows.map(c=>[c.command,c.name,c.arc]),[['super',move.name,'末拍']],move.fighter)
    playChoice(m,i,last,'super')
    until(()=>!superWindow(f))
    assert.ok(options(m,i).every(c=>c.command!=='super'))
    const ordinary = {Lagartixa:'rasteira', Vizinho:'martelo', Tchua:'queixada', Luneta:'frente'}[move.fighter]
    if (ordinary) {
      assert.deepEqual(matches().map(c=>c.target),[ordinary],move.fighter)
      playChoice(m,i,last,ordinary)
    }
  }
})
