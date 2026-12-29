import test from 'node:test'
import assert from 'node:assert/strict'
import { createMatch, drillAttacks, MOVES, step } from '../src/combat.js'

// Measure from the actual attack, not the CPU's decision or approach.
function startAttack(m, player) {
  m.phase = 'fight'
  for (const f of m.players) f.x = -.65*f.face
  for (let tick=0;tick<240;tick++) {
    const attack = step(m).find(e=>e.type==='whiff' && e.player===player && MOVES[e.move]?.damage)
    if (attack) return attack.move
  }
  assert.fail('opponent did not start an attack')
}

function checkWindup(m, player, ticks) {
  const f = m.players[player], move = f.action
  const start = MOVES[move].start
  for (let tick=1;tick<ticks;tick++) {
    const events = step(m)
    assert.equal(f.action,move)
    assert.ok(f.frame<start && !events.length,move+' struck early at '+tick)
    if (tick===ticks/2) assert.ok(f.t>0 && f.t<start/f.duration,'the pose must progress before impact')
  }
  const events = step(m)
  assert.equal(f.frame,start)
  assert.ok(events.some(e=>e.player===player && (e.type==='hit' || e.type==='graze')),move)
}

test('both active trainers give a full second to read any selected attack', () => {
  for (const student of [0,1]) for (const attack of drillAttacks) {
    const m = createMatch('drill',undefined,0,student)
    m.sequence = { attack }
    assert.equal(startAttack(m,1-student),attack)
    checkWindup(m,1-student,60)
  }
})

test('slow and standard CPU attacks telegraph longer while expert Martelo keeps its original timing', () => {
  for (const [level,ticks] of [[0,48],[1,36],[2,22]]) {
    const m = createMatch('cpu',undefined,level)
    m.seed = [261,258,257][level] // Each opens with Martelo.
    assert.equal(startAttack(m,1),'martelo')
    checkWindup(m,1,ticks)
  }
})

test('a player can interrupt the trainer without inheriting its longer wind-up or taking a delayed hit', () => {
  for (const student of [0,1]) {
    const m = createMatch('drill',undefined,0,student)
    startAttack(m,1-student)
    for (let t=0;t<8;t++) step(m)
    step(m,{[student]:{button:'kick'}})
    for (let t=1;t<20;t++) assert.deepEqual(step(m),[])
    assert.deepEqual(step(m),[{type:'hit',move:'frente',player:student}])
    assert.equal(m.players[1-student].action,'hurt')
    for (let t=0;t<36;t++) assert.ok(!step(m).some(e=>e.player!==student && e.type==='hit'))
  }
})

test('human openers keep their timing in PvE and on both sides of a local duel', () => {
  for (const [mode,player,level] of [['cpu',0,0],['cpu',0,1],['pvp',0,0],['pvp',1,0]]) {
    const m = createMatch(mode,undefined,level)
    m.phase = 'fight'
    const f = m.players[player]
    step(m,{[player]:{button:'kick',dir:f.face}})
    for (let tick=1;tick<=22;tick++) {
      step(m)
      assert.equal(f.frame>=MOVES.martelo.start,tick===22)
    }
  }
})
