// Fixed 60 Hz. Distances are in metres, with each fighter facing the other.
export const MOVES = {
  frente:    { frames: 30, start: 10, end: 15, reach: 1.29, width: .36, advance: .13, damage: 8,  stun: 23, push: .12, stop: 4 },
  martelo:   { frames: 32, start: 11, end: 16, reach: 1.40, width: .30, advance: .27, damage: 11, stun: 17, push: .32, stop: 5 },
  queixada:  { frames: 36, start: 13, end: 18, reach: 1.47, width: .47, advance: .07, damage: 10, stun: 21, push: .15, stop: 5 },
  armada:    { frames: 42, start: 16, end: 23, reach: 1.52, width: .57, advance: .22, damage: 12, stun: 24, push: .19, stop: 6 },
  compasso:  { frames: 42, start: 15, end: 22, reach: 1.54, width: .92, advance: .16, damage: 15, stun: 20, push: .40, stop: 6 },
  parafuso:  { frames: 49, start: 19, end: 26, reach: 1.55, width: .51, advance: .50, damage: 15, stun: 24, push: .20, stop: 7 },
  presa:     { frames: 34, start: 11, end: 17, reach: 1.49, width: .47, advance: .22, damage: 13, stun: 18, push: .38, stop: 5 },
  pulada:    { frames: 43, start: 15, end: 22, reach: 1.54, width: .63, advance: .36, damage: 16, stun: 21, push: .48, stop: 7 },
  au:        { frames: 46, start: 14, end: 29, reach: 1.39, width: .41, advance: .58, damage: 8,  stun: 16, push: .20, stop: 4 },
  batido:    { frames: 36, start: 10, end: 17, reach: 1.52, width: .59, advance: .28, damage: 16, stun: 17, push: .37, stop: 6 },
  costas:    { frames: 39, start: 11, end: 19, reach: 1.48, width: .50, advance: .58, damage: 11, stun: 18, push: .31, stop: 5 },
  bananeira: { frames: 44, start: 12, end: 18, reach: 1.36, width: .52, advance: .20, damage: 11, stun: 17, push: .26, stop: 5 },
  macaco:    { frames: 41, start: 11, end: 18, reach: 1.45, width: .51, advance: .23, damage: 12, stun: 18, push: .28, stop: 5 },
  cocorinha: { frames: 29, evade: 19, advance: 0 },
  lateral:   { frames: 31, evade: 19, advance: 0 },
  tras:      { frames: 32, evade: 19, advance: -.41 },
  baixa:     { frames: 30, evade: 19, advance: .24 },
  rins:      { frames: 34, evade: 17, advance: -.18 },
  ponte:     { frames: 40, evade: 19, advance: -.46 },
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
  if (MOVES[f.action]?.evade && f.action !== 'rins' && !canCounter(f)) return {}
  return branches(f)
}

export const RADIUS = 3.4
const gap = 1.12 // Keep leaning heads apart, inside kick range.

function fighter(i, wins = 0) {
  const face = i ? -1 : 1
  return {
    face, wins, x: -face * 1.22, y: 0, z: 0, yaw: i * Math.PI, side: 0,
    pushX: 0, pushZ: 0, hp: 100, combo: 0,
    route: '', evaded: false, pending: [], down: false, roll: 0,
    action: 'idle', frame: 0, duration: 0, t: 0, connected: false,
  }
}

export function createMatch(mode) {
  const m = {
    mode, players: [fighter(0), fighter(1)], round: 1, seconds: 60, remaining: 3600,
    phase: 'intro', ticks: 0, winner: null, freeze: 0, seed: 257, think: 0, intent: {},
  }
  if (mode === 'training') {
    m.phase = 'fight'
    m.training = { lastDamage: 0, comboDamage: 0, best: 0 }
    Object.assign(m.players[0], { x: -.65, practice: true })
    Object.assign(m.players[1], { x: .65, dummy: true })
  }
  return m
}

function pose(f, action, duration = 0) {
  if (action === f.action && !duration) return
  f.action = action
  f.t = f.frame = 0
  f.duration = duration
  f.route = action
  f.connected = f.evaded = false
}

function advance(f) {
  f.frame++
  f.t = f.duration ? Math.min(1, f.frame / f.duration) : (f.frame % 60) / 60
}

function cpu(m) {
  if (m.think-- > 0) return m.intent
  const [enemy, self] = m.players
  const distance = Math.hypot(self.x - enemy.x, self.z - enemy.z)
  const roll = () => (m.seed = (m.seed * 16807) % 2147483647) / 2147483647
  m.think = 7 + Math.floor(roll() * 10)
  m.intent = {}
  if (self.duration - self.frame > 6) {
    const next = followups(self)
    if (self.pending.length || roll() > (self.evaded ? .85 : .58)) return {}
    if (next.cocorinha) return { button: 'dodge' }
    if (next.armada && roll() < .6) return { button: 'kick', depth: -1 }
    if (next.frente && roll() < .68) return { button: 'kick' }
    if (next.au) return { button: 'trick' }
    return {}
  }
  if (distance > 1.71) return (m.intent = { dir: -1 })
  if (enemy.frame >= 5 && enemy.frame <= MOVES[enemy.action]?.end && roll() < .52) {
    const choice = roll()
    if (choice < .35) return { button: 'dodge', depth: roll() < .5 ? -1 : 1 }
    return { button: 'dodge', dir: choice < .55 ? 1 : choice < .75 ? -1 : 0 }
  }
  const choice = roll()
  if (choice < .11) return (m.intent = { dir: 1 })
  if (choice < .21) return (m.intent = { depth: roll() < .5 ? 1 : -1 })
  if (choice < .32) return { button: 'trick' }
  if (choice < .47) return { button: 'kick', depth: -1 }
  if (choice < .59) return { button: 'kick', depth: 1 }
  if (distance > 1.38 || choice < .75) return { button: 'kick', dir: -1 }
  return { button: 'kick', dir: choice < .86 ? 1 : 0 }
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
    if (forward > 0 && f.roll) move = 'parafuso'
    else if (depth) move = depth > 0 ? 'compasso' : 'armada'
    else move = forward > 0 ? 'martelo' : forward < 0 ? 'queixada' : 'frente'
  } else if (button === 'dodge') {
    move = depth ? 'lateral' : forward > 0 ? 'baixa' : forward < 0 ? 'tras' : 'cocorinha'
  }
  f.roll = 0
  // Either player can queue their next action during the impact pause.
  const life = freeze ? Math.max(10, f.duration - f.frame) : 10
  if (f.pending.length < 3) f.pending.push({ move, side: depth, life })
}

function update(f, input, player, events, axis) {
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
      f.action === 'rins' ? f.frame >= 15 : canCounter(f) && f.frame >= 5
    if (linked ? ready : done) {
      const move = linked || pending.move
      const route = f.route
      pose(f, move, MOVES[move].frames)
      if (linked) f.route = route + '.' + move
      f.yaw = axis + player * Math.PI
      f.side = pending.side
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
      f.x += Math.cos(f.yaw) * spec.advance / travel
      f.z += Math.sin(f.yaw) * spec.advance / travel
      if (f.action === 'lateral') return f.side * .63 / travel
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
  if (!spec?.damage || f.connected || f.frame < spec.start || f.frame > spec.end) return
  // During Aú the legs leave the strike line between the two outward arcs.
  if (move === 'au' && f.frame > 17 && f.frame < 26) return
  const x = Math.cos(f.yaw), z = Math.sin(f.yaw)
  function inArc(tx, tz) {
    const dx = tx - f.x, dz = tz - f.z
    return Math.hypot(dx, dz) <= spec.reach && dx*x + dz*z > 0 && Math.abs(dz*x - dx*z) <= spec.width
  }
  const evasive = target.frame <= MOVES[target.action]?.evade
  // A sidestep or retreat may have already taken the target off the locked line.
  if (!inArc(target.x, target.z) && !(evasive && inArc(target.originX, target.originZ))) return
  return { type: evasive ? 'evade' : 'hit', player, move }
}

function resolve(m, { type, player, move }) {
  const f = m.players[player], target = m.players[1 - player]
  const spec = MOVES[move]
  f.connected = true
  if (type === 'evade') {
    target.evaded = true
    m.freeze = Math.max(m.freeze, 3)
    return
  }
  m.freeze = Math.max(m.freeze, spec.stop)
  f.combo++
  if (target.dummy) {
    m.training.lastDamage = spec.damage
    m.training.comboDamage = (f.combo === 1 ? 0 : m.training.comboDamage) + spec.damage
    m.training.best = Math.max(m.training.best, f.combo)
  } else {
    target.pushX = Math.cos(f.yaw) * spec.push * .2
    target.pushZ = Math.sin(f.yaw) * spec.push * .2
    target.hp = Math.max(0, target.hp - spec.damage)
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

  const controls = [inputs[0] || {}, m.mode === 'cpu' ? (m.freeze ? {} : cpu(m)) : inputs[1] || {}]
  m.players.forEach((f, i) => {
    if (!f.dummy) buffer(f, controls[i], m.freeze)
  })
  if (m.freeze) {
    m.freeze--
    return events
  }
  const axis = direction(a,b)
  const steps = m.players.map((f, i) => update(f, controls[i], i, events, axis))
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
