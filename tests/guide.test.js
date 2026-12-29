import test from 'node:test'
import assert from 'node:assert/strict'
import { renderGuide } from '../scripts/guide.js'
import { automatic, links, MOVES, followCost, signatureCost, holdFrame, holdTicks } from '../src/combat.js'
import { commandKeys, moveNames } from '../src/moves.js'
import { signatures } from '../src/signatures.js'
import { supers } from '../src/supers.js'

const html = renderGuide('zh-CN')
const chapters = [...html.matchAll(/<div class="chapter"[^>]*data-source="(\w+)".*?(?=<div class="chapter"|$)/gs)]
const keys = row => [...row.matchAll(/<kbd>(.*?)<\/kbd>/g)].map(([, key]) => key)

test('English is the default guide and each translation preserves routes, inputs and fighter restrictions', () => {
  assert.equal(renderGuide(), renderGuide('en'))
  const controls = page => page.match(/data-(?:view|source|next|command)="\w+"|class="(?:variant|super-card)" data-fighter="[^"]+" hidden|<kbd[^>]*>.*?<\/kbd>/g)
  for (const [lang, title, height, superName] of [
    ['en','Movement and defense','High ↑/↓','Flying Armbar'],
    ['pt-BR','Movimento e defesa','Alto ↑/↓','Chave de braço voadora'],
  ]) {
    const page = renderGuide(lang)
    assert.ok(!/\p{Script=Han}|undefined/u.test(page), lang)
    for (const text of [title, height, superName]) assert.ok(page.includes(text), text)
    assert.deepEqual(controls(page), controls(html), lang)
    assert.ok(!page.includes('<h3>Ginga <span>Ginga</span>'), lang)
  }
})

test('each posture has one destination, including moves reached only through other moves', () => {
  const moves = ['ginga', ...Object.keys(MOVES)].sort()
  assert.deepEqual([...html.matchAll(/data-view="(\w+)"/g)].map(([, id]) => id).sort(), moves)
  assert.deepEqual(chapters.map(([, source]) => source).sort(), moves)
  for (const [chapter, source] of chapters) assert.ok(chapter.includes('id="move-' + source + '"'), source)
})

test('the full guide explains the time limit and active exit only where the fighter can hold', () => {
  for (const [chapter, source] of chapters) {
    assert.equal(chapter.includes('可停留 '+holdTicks/60+' 秒'), !!holdFrame[source], source)
    assert.equal(chapter.includes('连点两次同一方向回到 Ginga'), !!holdFrame[source], source)
  }
})

test('both players see the input for the command and follow its actual outcome from this posture', () => {
  const ginga = Object.fromEntries(Object.keys(commandKeys).map(command => [command, command]))
  for (const [chapter, source] of chapters) {
    const expected = source === 'ginga' ? ginga : links[source]
    const commands = []
    for (const [branch, command] of chapter.matchAll(/<a class="branch"[^>]*data-command="(\w+)".*?<\/a>/gs)) {
      const next = expected[command]
      const path = source + ' + ' + command
      commands.push(command)
      assert.ok(branch.includes('data-next="' + next + '"'), path)
      assert.ok(branch.includes('href="#move-' + next + '"'), path)
      assert.ok(branch.includes(moveNames[next]), path)
      assert.deepEqual(keys(branch), commandKeys[command], path)
      assert.equal(branch.includes('>自动<'), automatic[source]?.move === next, path)
      const move = MOVES[next]
      if (move.damage) {
        const height = { high:'高', mid:'中', low:'低' }[move.height]
        const directions = move.height==='mid' ? ['←/→','•','→/←'] : ['↓/↑','•','↑/↓']
        assert.ok(branch.includes(height+' '+directions[move.sweep+1]), path)
      }
    }
    assert.deepEqual(commands.sort(), Object.keys(expected).sort(), source)
  }
})

test('ground counters link back to the required support and never appear as Ginga openers', () => {
  const pages = Object.fromEntries(chapters.map(([page,id])=>[id,page]))
  assert.match(pages.ginga,/前摇和假收时可改招.*Ginga.*原支撑/)
  for (const [target, source, chord, slug] of [
    ['pisao','negativa',['W+F','↑+J'],'negativa-pisao-de-chao'],
    ['queixadaChao','negativa',['S+F','↓+J'],'queixada-de-chao-meio-role'],
    ['passando','role',['W+F','↑+J'],'martelo-passando'],
    ['rasteiraCostas','role',['S+F','↓+J'],'rasteira-de-costas'],
    ['chuteChao','rins',['F','J'],'bencao-de-chao-meio-role'],
    ['cortaCapim','rins',['D+F','←+J'],'corta-capim'],
    ['escorpiao','rins',['A+F','→+J'],'escorpiao'],
  ]) {
    assert.ok(!pages.ginga.includes('data-next="'+target+'"'),target)
    assert.ok(pages[source].includes('data-next="'+target+'"'),source)
    assert.ok(pages[target].includes('href="#move-'+source+'"'),target)
    assert.ok(pages[target].includes('#action/'+slug+'"'),target)
    assert.ok(pages[target].includes('基础伤害 '+MOVES[target].damage),target)
    assert.deepEqual(keys(pages[target]).slice(0,2),chord,target)
  }
})

test('signature variants appear only at their qualifying posture, including both sides of Tchua’s dodge', () => {
  assert.ok(html.includes('普通追击 −' + followCost))
  assert.ok(html.includes('招牌 −' + signatureCost))
  for (const [chapter, source] of chapters) {
    const expected = signatures.filter(p => p.from === source || p.name === 'Tchua' && source === 'tras')
    const variants = [...chapter.matchAll(/class="variant"[^>]*data-fighter="([^"]+)".*?(?=class="variant"|$)/gs)]
    assert.deepEqual(variants.map(([, name]) => name).sort(), expected.map(p => p.name).sort(), source)
    for (const [row, name] of variants) {
      assert.ok(row.startsWith(`class="variant" data-fighter="${name}" hidden`), 'hide all signatures until a player is selected')
      const profile = expected.find(p => p.name === name)
      assert.ok(row.includes(moveNames[profile.to]), name)
      if (name === 'Tchua') assert.deepEqual(keys(row), source === 'baixa' ? ['F+H','—'] : ['—','J+L'])
      else assert.ok(row.includes(profile.condition), name)
    }
  }
})

test('Ginga keeps each super private until selection and distinguishes the last input from its setup', () => {
  const [ginga] = chapters.find(([, source]) => source === 'ginga')
  const cards = [...ginga.matchAll(/class="super-card" data-fighter="([^"]+)" hidden.*?(?=class="super-card"|$)/gs)]
  assert.deepEqual(cards.map(([, fighter]) => fighter).sort(), signatures.map(p => p.name).sort())
  for (const [card, fighter] of cards) {
    const move = supers[fighter]
    for (const text of [move.name, '整套伤害上限 ' + move.damage, move.setup, move.timing, move.counter]) {
      assert.ok(card.includes(text), fighter)
    }
    const routes = [...card.matchAll(/<kbd hidden>([12])P　(.*?)<mark>(.*?)<\/mark><\/kbd>/g)]
    assert.equal(routes.length, 2, fighter)
    for (const [i, [, player, setup, last]] of routes.entries()) {
      assert.equal(Number(player), i+1, fighter)
      assert.equal(setup + last, move.keys[i], fighter)
      assert.equal(last, move.keys[i].split(' › ').at(-1), fighter)
    }
  }
})
