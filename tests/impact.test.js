import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch } from '../src/combat.js'
import { finisher } from '../src/finishers.js'
import { drawEffects, impact } from '../src/impact.js'

function canvas(width) {
  const noop = () => {}
  return {
    canvas: { width, height: 900 },
    texts: [], positions: [], rotations: [],
    clearRect(...rect) { this.cleared = rect },
    translate(x, y) { this.positions.push([x, y]) },
    fillText(text) { this.texts.push(text) },
    rotate(angle) { this.rotations.push(angle) },
    save: noop, restore: noop, transform: noop, scale: noop, fillRect: noop,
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
    assert.deepEqual(c.rotations, [Math.PI/2], 'the downward cue survives even without the text')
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
