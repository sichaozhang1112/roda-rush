import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { battleCamera, battleFov } from '../src/battle-camera.js'
import { defenseArrow } from '../src/moves.js'
import { sequencesFor } from '../src/sequence.js'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { createMatch, step, followups, opening, MOVES, holdTicks } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { fighter } = await import('../src/fighter.js')

function run(m, ticks, inputs) {
  const events = []
  for (let i = 0; i < ticks; i++) events.push(...step(m, inputs))
  return events
}

function circle() {
  const m = createMatch('pvp')
  run(m, 96)
  run(m, 13, [{ dir: 1 }, { dir: -1 }])
  run(m, 56, [{ depth: 1 }])
  assert.ok(m.players[0].x > m.players[1].x)
  return m
}

const kick = { button: 'kick' }
const trick = { button: 'trick' }
const dodge = { button: 'dodge' }
const replies = {
  left: { ...dodge, dir: -1 }, right: { ...dodge, dir: 1 },
  far: { ...dodge, depth: -1 }, near: { ...dodge, depth: 1 }, centre: dodge,
  lowLeft: { ...trick, dir: -1 }, lowRight: { ...trick, dir: 1 },
}

test('after circling, only matching height and sweep earns a counter, even if a wrong dodge leaves the arc', () => {
  for (const player of [0, 1]) {
    const defender = 1 - player
    for (const [move, input, answer, counter] of [
      ['compasso', { ...kick, depth: 1 }, 'left', player ? 'costas' : 'bananeira'],
      ['frente', kick, 'right', player ? 'bananeira' : 'costas'],
      ['martelo', { ...kick, dir: player ? -1 : 1 }, 'far', 'batido'],
      ['au', trick, 'centre', 'macaco'],
      ['rasteira', { ...trick, depth: 1 }, 'lowRight', 'rasteira'],
    ]) {
      for (const [name, reply] of Object.entries(replies)) {
        const m = circle()
        const target = m.players[defender]
        const respond = reply.button === 'trick' ? kick : trick
        step(m, { [player]: input })
        run(m, 10)
        step(m, { [defender]: reply })
        // Try to queue a response before contact while the attacker commits.
        step(m, { [defender]: respond })
        const type = name === answer ? 'evade' : 'hit'
        assert.deepEqual(run(m, 20), [{ type, player, move }], `P${player+1} ${move} vs ${name}`)
        if (type === 'hit') {
          assert.equal(target.hp, 100 - MOVES[move].damage)
          assert.deepEqual(followups(target), {})
          continue
        }
        assert.equal(target.hp, 100)
        assert.equal(target.evaded, true)
        assert.equal(followups(target)[respond === kick ? 'frente' : 'au'], counter)
        assert.ok(opening(m.players[player]))
        step(m, { [defender]: respond })
        assert.deepEqual(run(m, MOVES[counter].start), [{ type: 'hit', player: defender, move: counter }])
      }
    }
  }
})

test('a delayed Presa reverses the first kick and lets the defender answer to the far side', () => {
  for (const player of [0, 1]) {
    const defender = 1 - player
    const m = circle()
    for (let i = 0; i < 70 && !opening(m.players[defender]); i++) step(m)
    step(m, { [player]: kick })
    assert.deepEqual(run(m, 20), [{ type: 'hit', player, move: 'frente' }])
    // Delay the link so the defender can recover before the second contact.
    run(m, m.freeze + MOVES.frente.stun - 7)
    step(m, { [player]: kick })
    run(m, 6)
    step(m, { [defender]: replies.far })
    assert.deepEqual(run(m, 10), [{ type: 'evade', player, move: 'presa' }])
    assert.equal(followups(m.players[defender]).au, 'batido')
  }
})

test('a matching dodge must still be active on contact and within reach to earn a quick answer', () => {
  const { right } = replies
  for (const player of [0, 1]) {
    const defender = 1 - player
    for (const delay of [0, 1]) {
      const m = circle()
      // Frente arrives after 20 ticks. Dodging at launch expires one tick too soon.
      if (delay) step(m, { [player]: kick })
      step(m, { [player]: delay ? {} : kick, [defender]: right })
      const type = delay ? 'evade' : 'hit'
      assert.deepEqual(run(m, 20), [{ type, player, move: 'frente' }])
    }
    const far = createMatch('pvp')
    run(far, 96)
    step(far, { [player]: kick })
    run(far, 10)
    step(far, { [defender]: right })
    assert.deepEqual(run(far, 16), [])
    const f = far.players[defender]
    assert.equal(f.evaded, false)
    assert.equal(step(far, { [defender]: trick })[0].move, defender ? 'costas' : 'bananeira')
    assert.equal(f.quick, false)
  }
})

test('a kick cannot hit the position a defender vacated before the wind-up', () => {
  for (const defender of [0, 1]) {
    const m = circle()
    step(m, { [defender]: defender ? replies.right : replies.left })
    run(m, 9)
    const [a,b] = m.players
    assert.ok(Math.hypot(a.x-b.x, a.z-b.z) > MOVES.frente.reach + MOVES.frente.advance)
    step(m, { [1-defender]: kick })
    assert.deepEqual(run(m, 40), [])
  }
})

test('a planted Negativa can turn out on either side without an incoming attack', () => {
  for (const player of [0, 1]) for (const dir of [-1, 1]) {
    const m = createMatch('pvp')
    run(m, 96)
    const f = m.players[player]
    step(m, { [player]: { ...trick, dir } })
    step(m, { [player]: trick })
    assert.deepEqual(run(m, 11), [], 'a trick pressed before planting cannot start a later turn')
    assert.equal(followups(f).au, 'role')
    assert.equal(step(m, { [player]: trick })[0].move, 'role')
    run(m, MOVES.role.frames)
    assert.ok(f.z * dir > .8)
    const planted = [f.x, f.z]
    assert.equal(f.action, 'role')
    run(m, holdTicks)
    assert.deepEqual([f.x, f.z], planted)
    assert.equal(f.action, 'idle')
  }
})

test('Negativa can sweep freely but only a real evade earns the fast Rasteira counter', () => {
  for (const player of [0, 1]) for (const incoming of [false, true]) {
    const m = circle()
    const opponent = m.players[1-player]
    if (incoming) {
      step(m, { [1-player]: { ...trick, depth: 1 } })
      run(m, 13)
    }
    step(m, { [player]: replies.lowRight })
    step(m, { [player]: kick })
    assert.deepEqual(run(m, 12), incoming ? [{ type: 'evade', player: 1-player, move: 'rasteira' }] : [])
    run(m, m.freeze)
    // Compare the counter to a voluntary sweep against a settled guard.
    if (!incoming) {
      for (let i = 0; i < 19 && opening(opponent); i++) step(m)
      assert.equal(opening(opponent), false)
    }
    assert.equal(step(m, { [player]: kick })[0].move, 'rasteira')
    const ticks = incoming ? 15 : 27
    assert.deepEqual(run(m, ticks-1), [])
    assert.deepEqual(step(m), [{ type: incoming ? 'hit' : 'graze', player, move: 'rasteira' }])
    assert.equal(opponent.hp, incoming ? 88 : 97)
  }
})

test('Negativa can answer a low sweep, then turn out while the hand still supports the body', () => {
  for (const delay of [0, 22]) {
    const m = circle()
    const f = m.players[0]
    step(m, [{}, { ...trick, depth: 1 }])
    run(m, 13)
    step(m, [replies.lowRight])
    assert.equal(run(m, 13)[0].type, 'evade')
    step(m, [kick])
    assert.deepEqual(run(m, 18).map(e => e.type), ['whiff', 'hit'])
    run(m, m.freeze + delay)
    step(m, [trick])
    run(m, 3)
    assert.equal(f.action, delay ? 'rasteira' : 'role')
  }
})

test('the required sweep follows the striking foot through contact on both mirrored rigs', () => {
  for (const face of [1, -1]) {
    const model = fighter(0)
    for (const [action, m] of Object.entries(MOVES)) {
      if (!m.damage || !m.sweep) continue
      const feet = frame => {
        model.update({ x: 0, y: 0, z: 0, yaw: face === 1 ? 0 : Math.PI, face, action, frame, t: frame/m.frames }, 0, 0)
        return model.feet.map(v => v.clone())
      }
      const start = feet(m.start)
      const [a, b] = feet((m.start + m.end) / 2)
      const foot = face * (a.x - b.x) > 0 ? 0 : 1
      assert.equal(Math.sign(feet(m.end)[foot].z - start[foot].z), m.sweep, action)
    }
  }
})

test('Martelo cues follow the incoming foot across the defender’s screen, before it retracts', () => {
  const move = MOVES.martelo
  for (const [split,i] of [[false,0],[true,0],[true,1]]) {
    const camera = new PerspectiveCamera(battleFov(split),split ? 8/9 : 16/9,.1,25)
    const follow = battleCamera(camera)
    const model = fighter(1-i)
    const seq = sequencesFor('Mascote',i).find(s=>s.attack==='martelo')
    for (const angle of [0,1.8,-2.9]) {
      const match = createMatch('drill',[0,1],0,i)
      match.sequence = seq
      match.think = 0
      for (const p of match.players) {
        p.x = -.65*p.face*Math.cos(angle)
        p.z = -.65*p.face*Math.sin(angle)
      }
      const actor = match.players[1-i], xs = []
      for (let tick=0;tick<90 && actor.frame<move.end;tick++) {
        step(match)
        model.update(actor,match.ticks/60,0)
        follow(match,i,1/60)
        camera.updateMatrixWorld()
        if (actor.frame>=move.start-2 && !match.freeze) xs.push(model.feet[0].clone().project(camera).x)
      }
      assert.ok(xs.length>=6)
      const direction = i ? 1 : -1
      assert.ok(xs.slice(1).every((x,j)=>(x-xs[j])*direction>0), 'the incoming sweep continues through contact')
      assert.equal(defenseArrow(move,match.players[i].face),i ? '→' : '←')
      assert.equal(seq.steps[0].key,i ? '→+K' : 'A+G')
    }
  }
})

test('mid-height finishers show the dodge direction before impact and keep it through contact', () => {
  for (const index of [7,15,27]) { // Cochilo, Passarinho and Piripiri
    const model = fighter(index)
    for (const [split,i] of [[false,0],[true,0],[true,1]]) {
      const match = createMatch('pvp',[index,index])
      match.phase = 'fight'
      const camera = new PerspectiveCamera(battleFov(split),split ? 8/9 : 16/9,.1,25)
      const follow = battleCamera(camera)
      for (const p of match.players) p.x = -.65*p.face
      const actor = match.players[1-i]
      actor.pending.push({finale:true})
      const x = []
      for (let tick=0;tick<=45;tick++) {
        step(match)
        while (match.freeze) step(match)
        if (index===7 && actor.frame===actor.superMove.start) actor.countered = true
        const impact = actor.superMove.start+(index===7 ? 12 : 0)
        model.update(actor,match.ticks/60,0)
        follow(match,i,1/60)
        camera.updateMatrixWorld()
        if ([impact-4,impact,impact+4].includes(actor.frame)) {
          x.push(model.feet[0].clone().project(camera).x)
        }
      }
      const direction = i ? -1 : 1
      assert.ok((x[1]-x[0])*direction>0 && (x[2]-x[1])*direction>0,actor.profile.name)
    }
  }
})
