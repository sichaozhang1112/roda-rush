import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import clips from '../assets/motion/moves.json' with { type: 'json' }
import { battleCamera, battleFov } from '../src/battle-camera.js'
import { createMatch, step, MOVES, RADIUS } from '../src/combat.js'

globalThis.MOTION_CLIPS = clips
const { fighter } = await import('../src/fighter.js')

function rig(split, player) {
  const camera = new PerspectiveCamera(battleFov(split), split ? 8/9 : 16/9, .1, 25)
  const follow = battleCamera(camera)
  return (match, dt = 1/60) => {
    follow(match, player, dt)
    camera.updateMatrixWorld()
    return camera
  }
}

function checkFrame(camera, match, player) {
  const centers = match.players.map(f => new Vector3(f.x, 1, f.z))
  const own = centers[player], other = centers[1-player]
  const toward = other.clone().sub(own).normalize()
  assert.ok(own.clone().sub(camera.position).dot(toward) > 1, 'camera stays behind its player')
  assert.ok(camera.position.distanceTo(own) < camera.position.distanceTo(other))
  const [a,b] = centers.map(p => p.clone().project(camera))
  assert.ok(a.x < 0 && b.x > 0, 'keep both players on their respective sides')
  assert.ok(player ? b.y < a.y : a.y < b.y, 'local fighter in foreground')
  for (const p of centers) for (const y of [0,1.9]) {
    const point = p.clone().setY(y).project(camera)
    assert.ok(Math.abs(point.x) < .85 && Math.abs(point.z) < 1)
    assert.ok(point.y > -.93 && point.y < .72, 'feet and head clear the edge and HUD')
  }
}

test('solo and each half of versus frame both fighters from contact to opposite rims', () => {
  for (const split of [false,true]) {
    const match = createMatch(split ? 'pvp' : 'cpu')
    match.phase = 'fight'
    const views = split ? [rig(true,0),rig(true,1)] : [rig(false,0)]
    for (const direction of [1,-1]) for (let frame=0;frame<=80;frame++) {
      const span = 1.12 + (2*RADIUS-1.12)*(direction===1 ? frame : 80-frame)/80
      // Locked attacks can face away from the actual line between the fighters.
      for (const f of match.players) {
        f.x = -.5*span*f.face
        f.yaw = Math.PI/2
      }
      views.forEach((follow,i) => checkFrame(follow(match),match,i))
    }
  }
})

test('both practice lanes follow their own student and keep low stances above the branch list', () => {
  const model = fighter(0)
  for (const mode of ['training','drill']) for (const [split,i] of [[false,0],[true,0],[true,1]]) {
    const match = createMatch(mode,undefined,0,i)
    const f = match.players[i]
    const follow = rig(split,i)
    for (let frame=0;frame<40;frame++) {
      step(match,{ [i]:{depth:f.face} })
      checkFrame(follow(match),match,i)
    }
    step(match,{ [i]:{button:'dodge',dir:f.face} })
    for (let frame=0;frame<18;frame++) {
      step(match)
      const camera = follow(match)
      checkFrame(camera,match,i)
      model.update(f,match.ticks/60,0)
      // The tallest branch list occupies the bottom 23% of either viewport.
      for (const toe of model.feet) assert.ok(toe.clone().project(camera).y > -.54)
    }
    assert.equal(f.action,'baixa')
    assert.ok(f.hold)
  }
})

test('rapid opposing sidesteps track through the angle seam without a camera flip', () => {
  const match = createMatch('pvp')
  match.phase = 'fight'
  const views = [rig(true,0),rig(true,1)]
  for (let i=0;i<18;i++) step(match,[{dir:1},{dir:-1}])
  const previous = views.map(view => view(match).quaternion.clone())
  for (let i=0;i<210;i++) {
    step(match,[{depth:1},{depth:-1}])
    views.forEach((follow,player) => {
      const camera = follow(match)
      checkFrame(camera,match,player)
      assert.ok(previous[player].angleTo(camera.quaternion)<.1)
      previous[player].copy(camera.quaternion)
    })
  }
})

test('a close handstand keeps the foreground fighter’s raised feet below the health bar', () => {
  const model = fighter(0)
  const follow = rig(false,0)
  const match = createMatch('cpu')
  match.phase = 'fight'
  for (const f of match.players) f.x = -.56*f.face
  follow(match)
  const f = match.players[0]
  f.action = 'bananeira'
  f.from = 'baixa'
  f.duration = MOVES.bananeira.frames
  for (f.frame=0;f.frame<=f.duration;f.frame++) {
    f.t = f.frame/f.duration
    model.update(f,f.frame/60,0)
    const camera = follow(match)
    for (const toe of model.feet) assert.ok(toe.clone().project(camera).y < .72, 'frame '+f.frame)
  }
})

test('the full leg circle and the thrown opponent stay inside the battle viewport', () => {
  for (const [index,span,split] of [[12,2.4,true],[2,1.22,false]]) {
    const match = createMatch('pvp',[index,0])
    match.phase = 'fight'
    const [actor,target] = match.players
    actor.x = -span/2
    target.x = span/2
    const follow = rig(split,0)
    follow(match)
    actor.pending.push({finale:true})
    step(match)
    assert.equal(actor.action,'super')
    const throwing = actor.superMove.kind==='throw'
    const moving = throwing ? target : actor
    const model = fighter(throwing ? 0 : index)
    for (let tick=0;tick<150 && actor.action==='super';tick++) {
      model.update(moving,match.ticks/60,0)
      const camera = follow(match)
      for (const toe of model.feet) {
        const {x,y} = toe.clone().project(camera)
        assert.ok(Math.abs(x)<.98 && y>-.95, actor.profile.name+' frame '+actor.frame)
      }
      step(match)
    }
    assert.notEqual(actor.action,'super')
    if (throwing) assert.ok(target.hp<100, 'the throw must connect')
  }
})

test('airborne moves gain headroom and a new round starts with fresh framing', () => {
  const follow = rig(true,1)
  const match = createMatch('pvp')
  match.phase = 'fight'
  const normal = follow(match).position.clone()
  const f = match.players[1]
  f.action = 'super'
  f.superMove = {fighter:'Águia'}
  for (let i=0;i<25;i++) follow(match)
  const wide = follow(match)
  assert.ok(wide.position.distanceTo(normal)>1)
  assert.ok(new Vector3(f.x,2.75,f.z).project(wide).y < .72)
  const next = createMatch('pvp')
  const fresh = rig(true,1)(next,0)
  const restarted = follow(next,0)
  assert.ok(restarted.position.equals(fresh.position))
  assert.ok(restarted.quaternion.equals(fresh.quaternion))
})
