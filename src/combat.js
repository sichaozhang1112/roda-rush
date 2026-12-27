// Fixed 60 Hz. Distances are in metres, with each fighter facing the other.
export const MOVES = {
  // Screen direction through contact. The rig mirrors depth for player two.
  frente:    { height: 'high', sweep: 1,  frames: 30, start: 10, end: 15, reach: 1.29, width: .36, advance: .13, damage: 8,  stun: 23, push: .12, stop: 4 },
  martelo:   { height: 'mid',  sweep: 1,  frames: 32, start: 11, end: 16, reach: 1.40, width: .30, advance: .27, damage: 11, stun: 17, push: .32, stop: 5 },
  queixada:  { height: 'high', sweep: 1,  frames: 36, start: 13, end: 18, reach: 1.47, width: .47, advance: .07, damage: 10, stun: 21, push: .15, stop: 5 },
  armada:    { height: 'high', sweep: 1,  frames: 42, start: 16, end: 23, reach: 1.52, width: .57, advance: .22, damage: 12, stun: 24, push: .19, stop: 6 },
  compasso:  { height: 'high', sweep: -1, frames: 42, start: 15, end: 22, reach: 1.54, width: .92, advance: .16, damage: 15, stun: 20, push: .40, stop: 6 },
  parafuso:  { height: 'high', sweep: 1,  frames: 49, start: 19, end: 26, reach: 1.55, width: .51, advance: .50, damage: 15, stun: 24, push: .20, stop: 7 },
  presa:     { height: 'mid',  sweep: -1, frames: 34, start: 11, end: 17, reach: 1.49, width: .47, advance: .22, damage: 13, stun: 18, push: .38, stop: 5 },
  pulada:    { height: 'high', sweep: 1,  frames: 43, start: 15, end: 22, reach: 1.54, width: .63, advance: .36, damage: 16, stun: 21, push: .48, stop: 7 },
  au:        { height: 'mid',  sweep: 0,  frames: 46, start: 14, end: 29, reach: 1.39, width: .41, advance: .58, damage: 8,  stun: 16, push: .20, stop: 4 },
  batido:    { height: 'mid',  sweep: 0,  frames: 36, start: 10, end: 17, reach: 1.52, width: .59, advance: .28, damage: 16, stun: 17, push: .37, stop: 6 },
  costas:    { height: 'mid',  sweep: 1,  frames: 39, start: 11, end: 19, reach: 1.48, width: .50, advance: .58, damage: 11, stun: 18, push: .31, stop: 5 },
  bananeira: { height: 'mid',  sweep: 0,  frames: 44, start: 12, end: 18, reach: 1.36, width: .52, advance: .20, damage: 11, stun: 17, push: .26, stop: 5 },
  macaco:    { height: 'mid',  sweep: 0,  frames: 41, start: 11, end: 18, reach: 1.45, width: .51, advance: .23, damage: 12, stun: 18, push: .28, stop: 5 },
  rasteira:  { height: 'low',  sweep: 1,  frames: 44, start: 15, end: 21, reach: 1.26, width: .64, advance: .25, damage: 12, stun: 22, push: .15, stop: 5 },
  cocorinha: { height: 'mid',  frames: 29, evade: 19, advance: 0 },
  lateral:   { height: 'mid',  frames: 31, evade: 19, advance: 0 },
  tras:      { height: 'high', frames: 32, evade: 19, advance: -.41 },
  baixa:     { height: 'high', frames: 30, evade: 19, advance: .24 },
  rins:      { height: 'mid',  frames: 34, evade: 17, advance: -.18 },
  ponte:     { height: 'high', frames: 40, evade: 19, advance: -.46 },
  negativa:  { height: 'low',  frames: 39, evade: 23, advance: 0 },
  role:      { height: 'low',  frames: 44, evade: 26, advance: .12 },
}

// Follow-up inputs are described by the move they would start from neutral.
// Only the listed routes can cancel recovery. Armada → Frente cannot loop.
const links = {
  frente: { armada: 'armada', frente: 'presa', au: 'rins' },
  queixada: { frente: 'presa' },
  armada: { frente: 'frente', au: 'pulada' },
  'armada.frente': { armada: 'armada' },
  parafuso: { compasso: 'compasso' },
  lateral: { au: 'batido' }, tras: { au: 'costas' },
  baixa: { au: 'bananeira' }, cocorinha: { au: 'macaco' },
  negativa: { frente: 'rasteira', au: 'role' },
  rasteira: { au: 'role' }, 'negativa.rasteira': { au: 'role' },
  au: { cocorinha: 'rins' },
  'cocorinha.macaco': { cocorinha: 'rins' },
  'baixa.bananeira': { cocorinha: 'rins' },
}

function branches(f) {
  if (f.action === 'rins') return { au: 'ponte' }
  return links[f.route] || {}
}

function canCounter(f) {
  // A stationary dummy never attacks. Allow the counter once the dodge is set.
  return f.evaded || (f.practice && f.frame >= 8)
}

export function followups(f) {
  if (MOVES[f.action]?.damage && !f.practice && f.contact !== 'hit') return {}
  // Leave these links behind when the supporting hand lifts off the floor.
  if ((f.action === 'negativa' && f.frame > 32) || (f.action === 'rasteira' && f.frame > 36)) return {}
  if (f.action === 'negativa' && !canCounter(f) && f.frame >= 12) return { au: 'role' }
  if (MOVES[f.action]?.evade && f.action !== 'rins' && !canCounter(f)) return {}
  return branches(f)
}

export function gingaPhase(face, time) {
  return (time * 30 + (face === 1 ? 15 : 32.5)) % 70
}

// The two legs of Aú pass through the strike line separately.
export function attackWindow(f) {
  if (f.action === 'au') return f.frame < 18 ? { start: 14, end: 17 } : { start: 26, end: 29 }
  return MOVES[f.action]
}

export function defense(attack) {
  if (attack.height === 'low') return { button: 'trick', dir: attack.sweep }
  if (attack.height === 'mid') return { button: 'dodge', depth: attack.sweep }
  return { button: 'dodge', dir: attack.sweep }
}

export function opening(f) {
  if (!f.duration) {
    // Both feet pass through parallel every half step as the guard changes arms.
    const beat = f.ginga % 35
    return beat < 7 || beat >= 28
  }
  const spec = MOVES[f.action]
  if (spec?.damage) return f.contact === 'evade' || (f.frame > spec.end && f.contact !== 'hit')
  return !f.evaded && f.frame > spec?.evade
}

export const RADIUS = 3.4
const gap = 1.12 // Keep leaning heads apart, inside kick range.

function fighter(i, wins = 0) {
  const face = i ? -1 : 1
  return {
    face, wins, x: -face * 1.22, y: 0, z: 0, yaw: i * Math.PI, side: 0,
    pushX: 0, pushZ: 0, hp: 100, combo: 0,
    route: '', evaded: false, pending: [], down: false, roll: 0,
    action: 'idle', frame: 0, duration: 0, t: 0, contact: '',
  }
}

export function createMatch(mode) {
  const m = {
    mode, players: [fighter(0), fighter(1)], round: 1, seconds: 60, remaining: 3600,
    phase: 'intro', ticks: 0, winner: null, freeze: 0, seed: 257, think: 0, intent: {},
  }
  if (mode === 'training' || mode === 'drill') {
    m.phase = 'fight'
    m.training = { lastDamage: 0, comboDamage: 0, best: 0 }
    m.players[0].x = -.65
    m.players[1].x = .65
    if (mode === 'training') {
      m.players[0].practice = m.players[1].dummy = true
    } else {
      m.think = 60
      m.lesson = 0
    }
  }
  return m
}

function pose(f, action, duration = 0) {
  if (action === f.action && !duration) return
  f.action = action
  f.t = f.frame = 0
  f.duration = duration
  f.route = action
  f.contact = ''
  f.evaded = false
}

// Give an opening kick a readable wind-up and leave a missed kick exposed.
// Frame numbers stay in clip time so the strike, foot and trail agree.
function pace(f) {
  const spec = MOVES[f.action]
  if (f.practice || !spec?.damage) return 1
  if (!f.route.includes('.') && f.frame < Math.min(12, spec.start)) return .5
  if (f.frame > spec.end && f.contact !== 'hit') return .5
  return 1
}

function advance(f) {
  f.ginga = ((f.ginga ?? gingaPhase(f.face, 0)) + .5) % 70
  f.frame += pace(f)
  f.t = f.duration ? Math.min(1, f.frame / f.duration) : (f.frame % 60) / 60
}

// Reset the distance between repetitions, without moving either fighter
// during the exchange. Use the same inputs and contact rules as a match.
const drills = [
  { button: 'kick', depth: 1 }, { button: 'kick' },
  { button: 'kick', dir: -1 }, { button: 'trick' },
  { button: 'trick', depth: 1 },
]

function drill(m) {
  const [student, trainer] = m.players
  if (trainer.duration || student.duration) return {}
  if (Math.hypot(student.x - trainer.x, student.z - trainer.z) > 1.32) return { dir: -1 }
  if (m.think-- > 0) return {}
  m.think = 48
  return drills[m.lesson++ % drills.length]
}

function cpu(m) {
  if (m.think-- > 0) return m.intent
  const [enemy, self] = m.players
  const distance = Math.hypot(self.x - enemy.x, self.z - enemy.z)
  const roll = () => (m.seed = (m.seed * 16807) % 2147483647) / 2147483647
  m.think = 7 + Math.floor(roll() * 6)
  m.intent = {}
  if (self.duration) {
    const next = followups(self)
    if (self.pending.length || !Object.keys(next).length) return {}
    if (self.evaded) return { button: self.action === 'negativa' ? 'kick' : 'trick' }
    if (roll() > .23) return {}
    if (next.cocorinha) return { button: 'dodge' }
    if (next.armada && roll() < .6) return { button: 'kick', depth: -1 }
    if (next.frente && roll() < .68) return { button: 'kick' }
    if (next.au) return { button: 'trick' }
    return {}
  }
  const incoming = MOVES[enemy.action]
  if (incoming?.damage && !enemy.contact && enemy.frame <= incoming.end) {
    if (distance > incoming.reach + incoming.advance) return {}
    // Read the leg after it starts moving. Make one decision per wind-up.
    if (enemy.frame < 6) {
      m.think = 3
      return {}
    }
    m.think = 18
    if (roll() < (enemy.opened ? .4 : .67)) return defense(incoming)
    return {}
  }
  if (distance > 1.74) return (m.intent = { dir: -1 })
  // Probe just inside and outside kicking range. A missed kick is a better
  // invitation than a fleeting change of guard.
  if (!opening(enemy) || roll() > (enemy.duration ? .83 : .22)) {
    const probe = roll()
    if (distance > 1.52 && probe < .55) return (m.intent = { dir: -1 })
    if (distance < 1.4 && probe < .36) return (m.intent = { dir: 1 })
    if (probe > .72) return (m.intent = { depth: roll() < .5 ? 1 : -1 })
    return {}
  }
  const choice = roll()
  if (distance < 1.5 && choice < .12) return { button: 'trick', depth: 1 }
  if (choice < .2) return { button: 'trick' }
  if (choice < .31) return { button: 'kick', depth: -1 }
  if (choice < .65) return { button: 'kick', depth: 1 }
  if (distance > 1.38 || choice < .8) return { button: 'kick', dir: -1 }
  return { button: 'kick', dir: choice < .9 ? 1 : 0 }
}

function buffer(f, {dir = 0, depth = 0, button}, freeze) {
  const forward = dir * f.face
  // A down press starts a short window. Rolling across down-forward is valid,
  // holding down indefinitely or pressing another button first is not.
  if (depth > 0 && !f.down && !button) f.roll = 14
  else if (!button && f.roll) f.roll--
  if (depth < 0 || forward < 0) f.roll = 0
  f.down = depth > 0
  if (!button) return
  let move = 'au'
  if (button === 'kick') {
    if (f.action === 'negativa') move = 'frente'
    else if (forward > 0 && f.roll) move = 'parafuso'
    else if (depth) move = depth > 0 ? 'compasso' : 'armada'
    else move = forward > 0 ? 'martelo' : forward < 0 ? 'queixada' : 'frente'
  } else if (button === 'dodge') {
    move = forward > 0 ? 'baixa' : forward < 0 ? 'tras' : depth ? 'lateral' : 'cocorinha'
  } else if (!f.duration) {
    move = dir ? 'negativa' : depth > 0 ? 'rasteira' : 'au'
  }
  f.roll = 0
  // In a match, commit to one answer after seeing the result, even in hitstop.
  // The dummy still accepts a whole sequence for rehearsing the motions.
  if (!f.practice && (f.pending.length || (f.duration && !followups(f)[move]))) return
  const life = freeze ? Math.max(10, f.duration - f.frame) : 10
  if (f.pending.length < 3) f.pending.push({ move, side: dir || depth, life })
}

function update(m, input, player, events, axis, exposed) {
  const f = m.players[player]
  if (f.dummy) {
    if (f.action === 'hurt') {
      advance(f)
      if (f.frame >= f.duration) pose(f, 'idle')
    }
    return 0
  }
  advance(f)
  f.x += f.pushX
  f.z += f.pushZ
  f.pushX *= .8
  f.pushZ *= .8

  const pending = f.pending[0]
  if (pending) {
    const linked = branches(f)[pending.move]
    const done = f.frame >= f.duration
    const current = MOVES[f.action]
    const ready = current?.damage ? f.frame >= current.start + 4 :
      f.action === 'negativa' ? f.frame >= 12 :
      f.action === 'rins' ? f.frame >= 15 : canCounter(f) && f.frame >= 5
    if (linked ? ready : done) {
      const move = linked || pending.move
      const route = f.route
      pose(f, move, MOVES[move].frames)
      f.started = m.ticks
      if (linked) f.route = route + '.' + move
      f.yaw = axis + player * Math.PI
      if (move === 'role') f.side = current.sweep || f.side
      else f.side = move === 'rins' ? 0 : move === 'ponte' ? -f.face : pending.side
      f.opened = exposed || !!linked || f.practice
      f.originX = f.x
      f.originZ = f.z
      f.pending.shift()
      events.push({ type: 'whiff', player, move })
    } else if (linked && done) {
      // An unsuccessful dodge cannot bank a counter for the next exchange.
      f.pending.length = 0
    } else if (!linked && --pending.life <= 0) f.pending.shift()
  }
  if (f.duration && f.frame >= f.duration) pose(f, 'idle')
  const spec = MOVES[f.action]
  if (spec) {
    const travel = spec.start || 13
    if (f.frame < travel) {
      const stride = spec.advance * pace(f) / travel
      f.x += Math.cos(f.yaw) * stride
      f.z += Math.sin(f.yaw) * stride
      if (f.action === 'lateral') return f.side * .63 / travel
      if (f.action === 'negativa') return f.side * .26 / travel
      if (f.action === 'role') return f.side * .82 / travel
    }
    return 0
  }
  if (f.duration) return 0
  const { dir = 0, depth = 0 } = input
  pose(f, dir || depth ? 'walk' : 'idle')
  const stride = .043 / Math.max(1, Math.hypot(dir, depth))
  f.x += Math.cos(axis) * dir * stride
  f.z += Math.sin(axis) * dir * stride
  return depth * stride
}

function direction(a, b) {
  return Math.atan2(b.z - a.z, b.x - a.x)
}

function position(players, steps) {
  const [a,b] = players
  // A sidestep follows a chord. Aim half a turn ahead so circling never
  // increases separation, even when the two players move in opposite directions.
  const distance = Math.hypot(b.x - a.x, b.z - a.z)
  const angle = direction(a,b) + Math.asin((steps[1] - steps[0]) / (2 * distance))
  players.forEach((f,i) => {
    f.x -= Math.sin(angle) * steps[i]
    f.z += Math.cos(angle) * steps[i]
    const scale = Math.min(1, RADIUS / Math.hypot(f.x, f.z))
    f.x *= scale
    f.z *= scale
  })

  const axis = direction(a,b)
  const overlap = Math.hypot(b.x - a.x, b.z - a.z) < gap
  if (overlap && b.dummy) {
    a.x = b.x - Math.cos(axis) * gap
    a.z = b.z - Math.sin(axis) * gap
  } else if (overlap) {
    // Fit a segment of length gap inside the ring, including at a tangent.
    const x = Math.cos(axis), z = Math.sin(axis)
    const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v))
    const offset = clamp(a.z*x - a.x*z, Math.sqrt(RADIUS**2 - gap**2/4))
    const center = clamp(((a.x+b.x)*x + (a.z+b.z)*z)/2, Math.sqrt(RADIUS**2 - offset**2) - gap/2)
    for (const f of players) {
      const along = center - f.face * gap/2
      f.x = x*along - z*offset
      f.z = z*along + x*offset
    }
  }
  players.forEach((f,i) => {
    if (!MOVES[f.action]) f.yaw = axis + i * Math.PI
  })
}

function contact(f, target, player) {
  const move = f.action
  const spec = MOVES[move]
  if (!spec?.damage || f.contact) return
  const { start, end } = attackWindow(f)
  if (f.frame < start || f.frame > end) return
  const x = Math.cos(f.yaw), z = Math.sin(f.yaw)
  function inArc(tx, tz) {
    const dx = tx - f.x, dz = tz - f.z
    return Math.hypot(dx, dz) <= spec.reach && dx*x + dz*z > 0 && Math.abs(dz*x - dx*z) <= spec.width
  }
  const dodge = MOVES[target.action]
  // Cover a wrong-way dodge off the locked line, but never reach back to a
  // position the defender had already left before the kick was launched.
  const reacting = dodge?.evade && target.started >= f.started
  if (!inArc(target.x, target.z) && !(reacting && inArc(target.originX, target.originZ))) return
  if (target.frame <= dodge?.evade && dodge.height === spec.height && target.side === spec.sweep) {
    return { type: 'evade', player, move }
  }
  // Read the weight change at launch, while it is visible to the player.
  // Committing to an action gives up the protection of a settled Ginga.
  const guarded = !f.opened && !target.duration
  return { type: guarded ? 'graze' : 'hit', player, move }
}

function resolve(m, { type, player, move }) {
  const f = m.players[player], target = m.players[1 - player]
  const spec = MOVES[move]
  f.contact = type
  if (type === 'evade') {
    target.evaded = true
    m.freeze = Math.max(m.freeze, 3)
    return
  }
  const damage = type === 'graze' ? Math.round(spec.damage / 4) : spec.damage
  if (!m.training) target.hp = Math.max(0, target.hp - damage)
  if (m.training && player === 0) {
    m.training.lastDamage = damage
    m.training.comboDamage = (f.combo ? m.training.comboDamage : 0) + damage
    m.training.best = Math.max(m.training.best, f.combo + Number(type === 'hit'))
  }
  if (type === 'graze') return
  m.freeze = Math.max(m.freeze, spec.stop)
  f.combo++
  if (!target.dummy) {
    target.pushX = Math.cos(f.yaw) * spec.push * .2
    target.pushZ = Math.sin(f.yaw) * spec.push * .2
  }
  target.pending.length = 0
  pose(target, 'hurt', spec.stun)
}

function finish(m) {
  const [a, b] = m.players
  m.phase = 'finish'
  m.freeze = 0
  m.ticks = 0
  m.winner = a.hp === b.hp ? null : a.hp > b.hp ? 0 : 1
  if (m.winner !== null) m.players[m.winner].wins++
  m.players.forEach((f, i) => {
    const draw = f.hp ? 'idle' : 'ko'
    pose(f, m.winner === null ? draw : m.winner === i ? 'win' : 'ko', 48)
  })
}

export function step(m, inputs = []) {
  const events = []
  if (m.phase === 'over') return events
  m.ticks++
  const [a, b] = m.players
  if (m.phase === 'intro') {
    m.players.forEach(advance)
    if (m.ticks >= 96) {
      m.phase = 'fight'
      m.ticks = 0
    }
    return events
  }
  if (m.phase === 'finish') {
    for (const f of m.players) {
      advance(f)
      f.y = Math.max(0, f.y - .055)
    }
    if (m.ticks >= 144) {
      if (a.wins === 2 || b.wins === 2) {
        m.phase = 'over'
        m.ticks = 0
      } else {
        Object.assign(m, createMatch(m.mode), {
          round: m.round + 1, players: [fighter(0, a.wins), fighter(1, b.wins)], seed: m.seed,
        })
      }
    }
    return events
  }

  const controls = [inputs[0] || {}, inputs[1] || {}]
  if (m.mode === 'cpu') controls[1] = m.freeze ? {} : cpu(m)
  if (m.mode === 'drill') controls[1] = m.freeze ? {} : drill(m)
  m.players.forEach((f, i) => {
    if (!f.dummy) buffer(f, controls[i], m.freeze)
  })
  if (m.freeze) {
    m.freeze--
    return events
  }
  const axis = direction(a,b)
  const exposed = m.players.map(opening)
  const steps = controls.map((input, i) => update(m, input, i, events, axis, exposed[1-i]))
  position(m.players, steps)
  if (b.action !== 'hurt') a.combo = 0
  if (a.action !== 'hurt') b.combo = 0
  // Compute both contacts before applying hitstun so trades don't favour P1.
  for (const hit of [contact(a, b, 0), contact(b, a, 1)]) {
    if (!hit) continue
    events.push(hit)
    resolve(m, hit)
  }
  if (m.training) return events
  m.seconds = Math.ceil(--m.remaining / 60)
  if (!a.hp || !b.hp || !m.remaining) finish(m)
  return events
}
