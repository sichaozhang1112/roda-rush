import test from 'node:test'
import assert from 'node:assert/strict'
import { renderGuide } from '../scripts/guide.js'
import { automatic, links, MOVES, followCost, signatureCost, holdFrame, holdTicks } from '../src/combat.js'
import { commandKeys, moveNames } from '../src/moves.js'
import { signatures } from '../src/signatures.js'
import { supers } from '../src/supers.js'

const html = renderGuide()
const chapters = [...html.matchAll(/<div class="chapter"[^>]*data-source="(\w+)".*?(?=<div class="chapter"|$)/gs)]
const keys = row => [...row.matchAll(/<kbd>(.*?)<\/kbd>/g)].map(([, key]) => key)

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
    }
    assert.deepEqual(commands.sort(), Object.keys(expected).sort(), source)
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
