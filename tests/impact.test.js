import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, step } from '../src/combat.js'
import { sequencesFor, updateSequence } from '../src/sequence.js'
import { finisher } from '../src/finishers.js'
import { drawEffects, impact } from '../src/impact.js'

function canvas(width) {
  const noop = () => {}
  return {
    canvas: { width, height: 900 },
    texts: [], positions: [], rotations: [], scales: [],
    scale(x,y) { this.scales.push([x,y]) },
    clearRect(...rect) { this.cleared = rect },
    translate(x, y) { this.positions.push([x, y]) },
    fillText(text) { this.texts.push(text) },
    rotate(angle) { this.rotations.push(angle) },
    save: noop, restore: noop, transform: noop, fillRect: noop,
    beginPath: noop, arc: noop, stroke: noop, moveTo: noop, lineTo: noop,
    quadraticCurveTo: noop, fill: noop,
  }
}

test('drawing or expiring hits on one practice canvas never advances the other match', () => {
  const left = createMatch('training'), right = createMatch('training', [0, 1], 0, 1)
  const a = [], b = []
  const world = { project: (x, y) => [400 + 100*x, 900 - 100*y] }
  impact(left.players[1], 'frente', null, a)
  impact(right.players[0], 'rasteira', null, b)
  const c = canvas(800)
  drawEffects(c, world, left, .1, a)
  assert.deepEqual(c.cleared, [0, 0, 800, 900])
  assert.deepEqual(c.positions, [[440, 760]])
  assert.deepEqual([a[0].t, b[0].t], [.1, 0])
  drawEffects(c, world, left, .3, a)
  assert.equal(a.length, 0)
  const other = canvas(800)
  drawEffects(other, world, right, .05, b)
  assert.deepEqual(other.positions, [[360, 880]])
  assert.equal(b[0].t, .05)
})

test('either drill displays only the trainer opening and clamps it to that half of the screen', () => {
  for (const student of [0, 1]) {
    const game = createMatch('drill', [0, 1], 0, student)
    for (const f of game.players) f.ginga = 0
    const c = canvas(800)
    drawEffects(c, { project: x => [2000*x, 200] }, game, 0, [])
    assert.deepEqual(c.texts, ['OPEN'])
    assert.deepEqual(c.positions, [[student ? 110 : 690, 200]])
  }
})

test('matches show attacks and directions while drills retain the response instructions', () => {
  for (const mode of ['pvp', 'cpu', 'drill']) {
    const game = createMatch(mode)
    game.phase = 'fight'
    const practice = mode === 'drill'
    const c = canvas(practice ? 800 : 1600)
    const world = { project: () => [2000, 240] }
    const actor = game.players[1]
    actor.action = 'super'
    for (const fighter of ['Vizinho', 'Tchua']) {
      actor.superMove = finisher(fighter)
      drawEffects(c, world, game, 0, [])
    }
    actor.superMove = null
    actor.action = 'au'
    drawEffects(c, world, game, 0, [])
    assert.deepEqual(c.texts, practice ? ['Grab · Duck', 'Bait · High kicks', 'Mid', 'Duck'] : ['Grab', 'Bait', 'Mid'])
    assert.deepEqual(c.rotations, [], 'a neutral duck must not look like a backward input')
    assert.deepEqual(c.cleared, [0, 0, c.canvas.width, 900])
    assert.equal(c.positions[0][0], c.canvas.width - 110)
  }
})

test('versus reprojects one hit from both cameras without advancing its lifetime twice', () => {
  const match = createMatch('pvp'), bursts = []
  const left = canvas(800), right = canvas(800)
  const world = { project: (x,y) => [400+100*x,900-100*y] }
  const second = { project: (x,y) => [400+160*x,900-160*y] }
  impact(match.players[1], 'frente', null, bursts)
  drawEffects(left, world, match, .1, bursts)
  drawEffects(right, second, match, 0, bursts)
  assert.deepEqual(left.positions, [[497,760]])
  assert.deepEqual(right.positions, [[555.2,676]])
  assert.equal(bursts[0].t, .1)
})

test('the same strike gives opposite defensive directions on the two screens', () => {
  const game = createMatch('pvp')
  game.phase = 'fight'
  for (const player of [0,1]) {
    const world = { player, project: () => [400,240] }
    const actor = game.players[1]
    const lateral = canvas(800)
    actor.action = 'martelo'
    drawEffects(lateral,world,game,0,[])
    assert.deepEqual(lateral.scales,player ? [] : [[-1,1]], 'left for 1P, right for 2P')
    const high = canvas(800)
    actor.action = 'frente'
    drawEffects(high,world,game,0,[])
    assert.deepEqual(high.rotations,[player ? Math.PI/2 : -Math.PI/2], 'forward for 1P, back for 2P')
  }
})

test('the overhead warning and lesson light up together before the first possible impact', () => {
  for (const attack of ['martelo','rasteira']) {
    const game = createMatch('drill')
    game.think = 0
    const seq = game.sequence = sequencesFor('Mascote',0).find(seq=>seq.attack===attack)
    const world = { project: () => [400,240], feet: [[],[{x:0,y:0,z:0},{x:0,y:0,z:0}]] }
    for (let tick=0;tick<60;tick++) {
      step(game)
      updateSequence(game,{})
      const c = canvas(800)
      drawEffects(c,world,game,0,[])
      const ready = tick>=(attack==='rasteira' ? 40 : 42)
      assert.equal(seq.status,ready?'ready':'windup')
      assert.equal(c.texts[0],ready?'Dodge now':'Loading')
    }
  }
})
