import { signatures, powerPercent, staminaLimit } from './signatures.js'
import { resetRoute, trackStep, trackAction, trackFeint, superInput } from './supers.js'
import { finisher, superStrike } from './finishers.js'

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
  lateral:   { height: 'mid',  frames: 31, evade: 19, advance: 0, shift: .63 },
  tras:      { height: 'high', frames: 32, evade: 19, advance: -.41 },
  baixa:     { height: 'high', frames: 30, evade: 19, advance: .24 },
  rins:      { height: 'mid',  frames: 34, evade: 17, advance: -.18 },
  ponte:     { height: 'high', frames: 40, evade: 19, advance: -.46 },
  leao:      { height: 'low',  frames: 30, evade: 21, advance: 0, shift: .46, travel: 16 },
  negativa:  { height: 'low',  frames: 39, evade: 23, advance: 0, shift: .26 },
  role:      { height: 'low',  frames: 44, evade: 26, advance: .12, shift: .82 },
}

// Each edge is keyed by the command, independent of how we got here.
// A planted foot can carry a turn. A hand-supported exit stays low.
const shifts = { cocorinha: 'cocorinha', baixa: 'baixa', tras: 'tras', lateral: 'lateral', negativa: 'negativa' }
const standing = {
  ...shifts, frente: 'frente', armada: 'armada', compasso: 'compasso',
  martelo: 'martelo', queixada: 'queixada', parafuso: 'parafuso', au: 'au', rasteira: 'rasteira',
}
const inverted = { cocorinha: 'rins', negativa: 'negativa', baixa: 'baixa', au: 'role' }
export const links = {
  frente: { ...standing, frente: 'presa', au: 'rins' },
  queixada: { ...standing, frente: 'presa' },
  armada: { ...standing, au: 'pulada' },
  martelo: standing, parafuso: standing, pulada: standing,
  compasso: { ...inverted, frente: 'frente', armada: 'armada', rasteira: 'rasteira' },
  presa: { ...inverted, compasso: 'compasso', armada: 'armada' },
  au: inverted, batido: inverted, costas: inverted, bananeira: inverted, macaco: inverted,
  lateral: { ...shifts, compasso: 'compasso', au: 'batido' },
  tras: { ...shifts, frente: 'frente', au: 'costas' },
  baixa: { ...shifts, compasso: 'compasso', au: 'bananeira' },
  cocorinha: { ...shifts, au: 'macaco' },
  rins: { ...shifts, au: 'ponte' },
  ponte: { cocorinha: 'rins', au: 'leao' },
  leao: { negativa: 'negativa', cocorinha: 'cocorinha', au: 'role' },
  negativa: { cocorinha: 'rins', baixa: 'baixa', frente: 'rasteira', au: 'role' },
  rasteira: inverted,
  role: { ...shifts, compasso: 'compasso', au: 'au' },
}

// End the transfer when the hand leaves the ground. Beyond that point
// the clip is already returning to its standing guard.
const lift = { rins: 27, negativa: 32, rasteira: 36, role: 31 }
const plant = { negativa: 12, rins: 15, ponte: 16, leao: 16, role: 14 }
export const automatic = {
  ponte: { frame: 22, move: 'leao' },
  leao: { frame: 21, move: 'role' },
}
export const feintKicks = ['frente','martelo','queixada','armada','compasso','parafuso']
export const followCost = 10, signatureCost = 20

export function canFeint(f) {
  return !f.feint && !f.signature && feintKicks.includes(f.action) && f.frame <= MOVES[f.action].start * .6
}

// Only the current and immediately preceding supports can qualify a variant.
// Tchua follows the screen-right sweep, which is a retreat for player two.
export function canSign(f) {
  const p = f.profile
  if (!p || f.signed || f.pending.length || f.stamina < signatureCost || f.frame > lift[f.action]) return false
  if (p.trigger === 'armada') return f.action === (f.face === 1 ? 'baixa' : 'tras') && f.avoided === 'armada'
  if (f.action !== p.from) return false
  switch (p.trigger) {
    case 'hit': return f.contact === 'hit'
    case 'evade': return f.evaded
    case 'perfect': return f.evaded && f.evadeFrame < 3
    case 'far': return f.contact === 'hit' && f.hitDistance >= gap + .75 * (MOVES.queixada.reach - gap)
    case 'second': return f.contact === 'hit' && f.hitFrame >= 26
    case 'feint': return f.feint
    case 'roleEvade': return f.from === 'negativa' && f.avoided === 'rasteira'
    case 'negativaEvade': return f.from === 'negativa' && f.previousEvade === 'rasteira'
    case 'bananeira': return f.from === 'baixa' && !!f.previousEvade && f.contact === 'hit'
    case 'auHit': return f.from === 'au' && f.previousHit
    default: return false
  }
}

export function followups(f) {
  const move = MOVES[f.action]
  if (!move || f.feint || f.frame > lift[f.action]) return {}
  if (move.damage) {
    if (!f.practice && !f.contact && f.frame < move.start) return {}
  } else if (!f.evaded && f.frame < (f.action === 'negativa' ? 12 : 8)) return {}
  if (f.stamina >= followCost) return links[f.action]
  return Object.fromEntries(Object.entries(links[f.action]).filter(([,next]) => !MOVES[next].damage))
}

// Timing rewards clean contact, never the mere fact of chaining. After
// three uninterrupted hits the next wind-up gives the defender a turn.
function quickLink(f) {
  return f.practice || f.evaded || (f.contact === 'hit' && f.combo < 3)
}

function moveSpec(f) {
  if (f.action === 'super') return superStrike(f)
  return f.signature ? { ...MOVES[f.action], ...f.signature } : MOVES[f.action]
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
  if (f.action === 'super') return !f.grabbed && f.frame > f.superMove.end && !f.contact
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

function fighter(i, profile, wins = 0) {
  const face = i ? -1 : 1
  const maxStamina = staminaLimit(profile.stamina)
  return {
    profile, maxStamina, stamina: maxStamina, rest: 0, signed: false, signature: null, feint: false,
    face, wins, x: -face * 1.22, y: 0, z: 0, yaw: i * Math.PI, side: 0,
    pushX: 0, pushZ: 0, hp: 100, combo: 0,
    from: '', evaded: false, pending: [], down: false, roll: 0,
    action: 'idle', frame: 0, duration: 0, t: 0, contact: '', elapsed: 0,
    routeStep: 0, routeDamage: 0, stepLife: 0, superMove: null, grabbed: false, countered: false,
  }
}

export function createMatch(mode, choices = [0,0]) {
  const m = {
    mode, players: [0,1].map(i => fighter(i, signatures[choices[i] ?? 0])), round: 1, seconds: 60, remaining: 3600,
    phase: 'intro', ticks: 0, winner: null, freeze: 0, seed: 257, think: 0, intent: {}, grab: null,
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
  if ((!duration && f.duration) || ['hurt','caught','ko','win'].includes(action)) resetRoute(f)
  if (MOVES[action]) f.lastMove = action
  f.elapsed = 0
  f.superMove = null
  f.grabbed = f.countered = false
  f.previousHit = f.contact === 'hit'
  f.previousEvade = f.avoided
  f.avoided = ''
  f.feint = false
  f.signature = null
  if (!duration) f.signed = false
  f.action = action
  f.t = f.frame = 0
  f.duration = duration
  f.from = ''
  f.contact = ''
  f.evaded = false
}

// Give an opening kick a readable wind-up and leave a missed kick exposed.
// Frame numbers stay in clip time so the strike, foot and trail agree.
function pace(f) {
  const spec = MOVES[f.action]
  if (f.signature?.recovery && f.frame > spec.end && f.contact !== 'hit') {
    return .5 * (spec.frames - spec.end) / (spec.frames - spec.end + f.signature.recovery)
  }
  if (f.practice || !spec?.damage) return 1
  if (!f.quick && f.frame < Math.min(12, spec.start)) return .5
  if (f.frame > spec.end && f.contact !== 'hit') return .5
  return 1
}

function advance(f, dir = 0) {
  f.elapsed++
  // The guard shifts faster stepping in and slower stepping out.
  f.ginga = ((f.ginga ?? gingaPhase(f.face, 0)) + .5 + (f.duration ? 0 : .1 * dir * f.face)) % 70
  if (f.feint) {
    f.t = f.frame / f.duration * (1 - ++f.retract / 14)
    return
  }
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
    if (canSign(self) && roll() < .55) {
      return { button: 'signature', depth: self.profile.to === 'lateral' ? (roll() < .5 ? -1 : 1) : 0 }
    }
    const next = followups(self)
    if (self.pending.length || !Object.keys(next).length) return {}
    if (self.evaded) return { button: self.action === 'negativa' ? 'kick' : 'trick' }
    if (self.contact !== 'hit' || roll() > .23) return {}
    if (next.cocorinha === 'rins') return { button: 'dodge' }
    if (next.armada && roll() < .6) return { button: 'kick', depth: -1 }
    if (next.frente && roll() < .68) return { button: 'kick' }
    if (next.au) return { button: 'trick' }
    return {}
  }
  const incoming = enemy.feint ? null : moveSpec(enemy)
  if (enemy.action === 'super' && enemy.superMove.kind === 'throw' && enemy.frame >= 8 && enemy.frame < enemy.superMove.start) {
    return roll() < .54 ? { button: 'dodge' } : { dir: 1 }
  }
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
  if (!opening(enemy) || roll() > (enemy.duration ? .83 : .2)) {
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

function buffer(f, input, freeze, opponent) {
  const {dir = 0, depth = 0, button} = input
  if (f.action === 'super' || f.action === 'caught') {
    f.down = depth > 0
    f.roll = 0
    return
  }
  const forward = dir * f.face
  // A down press starts a short window. Rolling across down-forward is valid,
  // holding down indefinitely or pressing another button first is not.
  if (depth > 0 && !f.down && !button) f.roll = 14
  else if (!button && f.roll) f.roll--
  if (depth < 0 || forward < 0) f.roll = 0
  f.down = depth > 0
  if (!button) return
  if (superInput(f, input)) {
    f.roll = 0
    f.pending.push({ finale: true, side: depth || dir })
    return
  }
  if (button === 'signature') {
    f.roll = 0
    if (!canSign(f) || (f.profile.to === 'lateral' && !depth)) return
    f.pending.push({ signature: f.profile, side: depth || dir })
    return
  }
  if (f.feint) return
  if (button === 'dodge' && !dir && !depth && canFeint(f)) {
    f.roll = f.retract = f.pending.length = 0
    f.feint = true
    if (f.from) f.stamina += followCost
    trackFeint(f)
    return
  }
  // The opposite sweep calls for a new support on the other side.
  if (opponent.superMove?.kind === 'double' && opponent.frame >= opponent.superMove.start+8 &&
      f.action === 'negativa' && f.frame >= 8 && button === 'trick' && dir === -f.side && !f.pending.length) {
    f.pending.push({ reverse: true, side: dir })
    return
  }
  let move = 'au'
  if (button === 'kick') {
    if (f.action === 'negativa') move = 'frente'
    else if (forward > 0 && f.roll) move = 'parafuso'
    else if (depth) move = depth > 0 ? 'compasso' : 'armada'
    else move = forward > 0 ? 'martelo' : forward < 0 ? 'queixada' : 'frente'
  } else if (button === 'dodge') {
    move = forward > 0 ? 'baixa' : forward < 0 ? 'tras' : depth ? 'lateral' : 'cocorinha'
  } else {
    // Keep the direction held for an H/L counter. From a support pose,
    // left/right + H/L explicitly plants into Negativa instead.
    const counter = f.evaded && dir === f.side && MOVES[links[f.action]?.au]?.damage
    if (dir && !counter && (!f.duration || links[f.action]?.negativa)) move = 'negativa'
    else if (depth > 0 && (!f.duration || links[f.action]?.rasteira)) move = 'rasteira'
  }
  f.roll = 0
  // A match accepts one intent at a time, including during hitstop.
  // The dummy still accepts a whole sequence for rehearsing the motions.
  if (!f.practice && (f.pending.length || (f.duration && !followups(f)[move]))) return
  const life = freeze ? Math.max(10, f.duration - f.frame) : 10
  if (f.pending.length < 3) f.pending.push({ move, side: dir || depth, life, input, issued: f.started })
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
  const resting = !f.duration
  advance(f, input.dir)
  f.x += f.pushX
  f.z += f.pushZ
  f.pushX *= .8
  f.pushZ *= .8

  const pending = f.pending[0]
  // A back bridge rolls onto hands and feet before turning out. An explicit
  // transfer can change course while the support is still in place.
  const auto = automatic[f.action]
  const exit = auto && f.frame >= auto.frame ? auto.move : ''
  if (pending?.finale) {
    const move = finisher(f.profile.name)
    const from = f.action
    f.superBudget = Math.max(0,move.damage - f.routeDamage)
    resetRoute(f)
    pose(f, 'super', move.frames)
    f.superMove = move
    f.started = m.ticks
    f.from = from
    f.side = pending.side || f.side || f.face
    f.yaw = axis + player * Math.PI
    f.opened = true
    f.pending.length = 0
    events.push({type:'whiff', player, move:'super'})
  } else if (pending || exit) {
    const special = pending?.signature
    const linked = pending?.reverse ? 'negativa' : special?.to || links[f.action]?.[pending?.move] || exit
    const done = f.frame >= f.duration
    const current = MOVES[f.action]
    const quick = !special && quickLink(f)
    // A signature earns its own trajectory, not an unanswerable stun chain.
    let transfer = current?.damage ? (quick ? current.start + 4 : current.end + 3) :
      plant[f.action] || (f.evaded ? 5 : 8)
    if (special) {
      if (f.feint) transfer = 0
      else if (current.damage) transfer = f.hitFrame + (MOVES[linked].damage ? 9 : 4)
      transfer = Math.min(f.duration-1, transfer + (special.delay || 0))
    }
    const ready = f.frame >= transfer
    if (linked ? ready : done) {
      const move = linked || pending.move
      const cost = special ? signatureCost : linked && MOVES[move].damage ? followCost : 0
      if (f.stamina < cost) {
        f.pending.length = 0
      } else {
        const from = f.action
        const counter = f.evaded
        const enemy = m.players[1-player]
        const reacting = current?.evade && MOVES[enemy.action]?.damage && f.started >= enemy.started
        const performed = pending && pending.issued === f.started && !exit
        trackAction(f, performed ? pending.input : null, move)
        pose(f, move, MOVES[move].frames)
        f.stamina -= cost
        if (special) {
          f.signature = special
          f.signed = true
        }
        f.started = m.ticks
        f.from = linked ? from : ''
        f.quick = !!linked && quick
        f.yaw = axis + player * Math.PI
        if (move === 'role' || move === 'leao') f.side = current.sweep || f.side || f.face
        else if (special?.shift) f.side = pending.side || f.side || f.face
        else f.side = move === 'rins' ? 0 : move === 'ponte' ? -f.face : pending.side
        f.opened = exposed || counter || f.practice || !!special
        if (!reacting) {
          f.originX = f.x
          f.originZ = f.z
        }
        f.pending.shift()
        events.push({ type: 'whiff', player, move })
      }
    } else if (!linked && --pending.life <= 0) f.pending.shift()
  }
  if (f.feint && f.retract >= 14 || f.duration && f.frame >= f.duration) pose(f, 'idle')
  if (!resting || f.duration) f.rest = 0
  else if (++f.rest > 30) f.stamina = Math.min(f.maxStamina, f.stamina + .25)
  if (f.feint) return 0
  if (f.action === 'super') {
    const s = f.superMove
    if (s.kind === 'double' && f.frame === s.start+8) f.contact = ''
    if (f.frame < s.lock) f.yaw = axis + player * Math.PI
    const lock = s.lock || 0
    if (f.frame >= lock && f.frame < s.start) {
      const stride = s.advance / (s.start-lock)
      f.x += Math.cos(f.yaw)*stride
      f.z += Math.sin(f.yaw)*stride
      return f.side * (s.shift || 0) / (s.start-lock)
    }
    return 0
  }
  const spec = moveSpec(f)
  if (spec) {
    const travel = spec.start || spec.travel || 13
    if (f.frame < travel) {
      const stride = spec.advance * pace(f) / travel
      f.x += Math.cos(f.yaw) * stride
      f.z += Math.sin(f.yaw) * stride
      if (spec.shift) return f.side * spec.shift * pace(f) / travel
    } else if (spec.retreat && f.frame > spec.end) {
      const stride = spec.retreat * pace(f) / (spec.frames - spec.end)
      f.x -= Math.cos(f.yaw) * stride
      f.z -= Math.sin(f.yaw) * stride
    }
    return 0
  }
  if (f.duration) return 0
  const { dir = 0, depth = 0 } = input
  pose(f, dir || depth ? 'walk' : 'idle')
  trackStep(f, input)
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
    if (!MOVES[f.action] && f.action !== 'super') f.yaw = axis + i * Math.PI
  })
}

function contact(f, target, player, spec) {
  const move = f.action
  if (!spec?.damage || f.contact || f.feint) return
  const { start, end } = f.superMove ? spec : attackWindow(f)
  if (f.frame < start || f.frame > end) return
  const x = Math.cos(f.yaw), z = Math.sin(f.yaw)
  function inArc(tx, tz) {
    const dx = tx - f.x, dz = tz - f.z
    return Math.hypot(dx, dz) <= spec.reach && dx*x + dz*z > 0 && Math.abs(dz*x - dx*z) <= spec.width
  }
  const dodge = MOVES[target.action]
  if (spec.kind === 'throw') {
    if (!target.duration && inArc(target.x, target.z)) return { type:'grab', player, move }
    return
  }
  if (f.superMove && target.action === 'hurt') return
  // Cover a wrong-way dodge off the locked line, but never reach back to a
  // position the defender had already left before the kick was launched.
  const reacting = dodge?.evade && target.started >= f.started
  if (!inArc(target.x, target.z) && !(reacting && inArc(target.originX, target.originZ))) return
  if (target.frame <= dodge?.evade && dodge.height === spec.height && target.side === spec.sweep) {
    return { type: 'evade', player, move }
  }
  if (spec.kind === 'tip' && Math.hypot(target.x-f.x,target.z-f.z) < spec.minReach) {
    return {type:'push', player, move}
  }
  const trap = target.superMove
  if (trap?.kind === 'bait' && !target.countered && !f.superMove &&
      target.frame >= trap.start && target.frame <= trap.end && spec.height === trap.height &&
      Math.hypot(target.x - f.x,target.z - f.z) <= trap.reach) {
    return { type:'catch', player, move }
  }
  // Read the weight change at launch, while it is visible to the player.
  // Committing to an action gives up the protection of a settled Ginga.
  const guarded = !f.opened && !target.duration
  return { type: guarded ? 'graze' : 'hit', player, move }
}

function damageTarget(m, player, damage, type) {
  const f = m.players[player], target = m.players[1 - player]
  if (f.routeStep) f.routeDamage += damage
  if (!m.training) target.hp = Math.max(0, target.hp - damage)
  if (m.training && player === 0) {
    m.training.lastDamage = damage
    m.training.comboDamage = (f.combo ? m.training.comboDamage : 0) + damage
    m.training.best = Math.max(m.training.best, f.combo + Number(type === 'hit'))
  }
}

function grab(m, player) {
  const f = m.players[player], target = m.players[1-player]
  const angle = direction(f, target)
  const distance = Math.hypot(f.x-target.x, f.z-target.z)
  m.grab = { player, angle, x:(f.x+target.x)/2, z:(f.z+target.z)/2, distance }
  f.contact = 'grab'
  f.frame = f.superMove.start
  f.duration = f.frame + 70
  pose(target, 'caught', f.duration)
  target.frame = f.frame
  target.superMove = f.superMove
  target.side = f.side
  target.started = m.ticks
  f.yaw = angle
  target.yaw = angle + Math.PI
  for (const p of m.players) {
    p.grabbed = true
    p.grabDistance = distance
    p.pending.length = p.pushX = p.pushZ = 0
  }
}

// Run one shared clock so neither participant can drift or act until release.
function advanceGrab(m, events) {
  const {player,angle,x,z,distance} = m.grab
  const f = m.players[player], victim = m.players[1-player]
  for (const p of m.players) advance(p)
  const tick = f.frame - f.superMove.start
  if (f.profile.name === 'Espiã' && !victim.dummy) {
    const u = Math.max(0, Math.min(1, (tick-13)/33))
    const yaw = angle + Math.PI * u*u*(3-2*u)
    f.yaw = yaw
    victim.yaw = yaw + Math.PI
    for (const p of m.players) {
      p.x = x - Math.cos(p.yaw)*distance/2
      p.z = z - Math.sin(p.yaw)*distance/2
    }
    position(m.players,[0,0])
  }
  if (tick === 47) {
    damageTarget(m,player,f.superBudget,'hit')
    events.push({type:'hit',player,move:'super'})
    m.freeze = ['Corujinha','Vizinho'].includes(f.profile.name) ? 0 : 4
  }
  if (tick >= 70) {
    for (const p of m.players) {
      p.down = false
      p.roll = 0
      pose(p,'idle')
    }
    m.grab = null
    if (!m.training && (!victim.hp || !m.remaining)) finish(m)
  }
}

function resolve(m, { type, player, move }, spec) {
  const f = m.players[player], target = m.players[1 - player]
  f.contact = type
  if (type === 'grab') return grab(m, player)
  if (type === 'catch') {
    target.countered = true
    target.frame = target.superMove.start
    target.yaw = direction(target, f)
    if (target.profile.name === 'Minha Velha') grab(m, 1-player)
    m.freeze = 3
    return
  }
  if (type === 'push') {
    if (!target.dummy) {
      target.pushX = Math.cos(f.yaw)*.15
      target.pushZ = Math.sin(f.yaw)*.15
    }
    return
  }
  if (type === 'evade') {
    target.evaded = true
    target.avoided = move
    target.evadeFrame = target.frame
    m.freeze = Math.max(m.freeze, 3)
    return
  }
  f.hitDistance = Math.hypot(target.x - f.x, target.z - f.z)
  f.hitFrame = f.frame
  const percent = powerPercent[f.profile.power]
  const budget = spec.kind === 'double' ? Math.min(f.superBudget, spec.sweep > 0 ? 16 : 32) : f.superBudget
  const damage = move === 'super' ? budget : Math.round(spec.damage * (type === 'graze' ? 25 : percent) / 100)
  damageTarget(m,player,damage,type)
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
    f.mimic = m.players[1-i].lastMove || 'frente'
    pose(f, m.winner === null ? draw : m.winner === i ? 'win' : 'ko', m.winner === i ? 144 : 48)
  })
}

export function step(m, inputs = []) {
  const events = []
  if (m.phase === 'over') return events
  m.ticks++
  const [a, b] = m.players
  if (m.phase === 'intro') {
    for (const f of m.players) advance(f)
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
          round: m.round + 1, players: [fighter(0, a.profile, a.wins), fighter(1, b.profile, b.wins)], seed: m.seed,
        })
      }
    }
    return events
  }

  if (m.grab) {
    if (m.freeze) m.freeze--
    else advanceGrab(m, events)
    return events
  }
  const controls = [inputs[0] || {}, inputs[1] || {}]
  if (m.mode === 'cpu') controls[1] = m.freeze ? {} : cpu(m)
  if (m.mode === 'drill') controls[1] = m.freeze ? {} : drill(m)
  m.players.forEach((f, i) => {
    if (!f.dummy) buffer(f, controls[i], m.freeze, m.players[1-i])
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
  const strikes = m.players.map(moveSpec)
  for (const hit of [contact(a, b, 0, strikes[0]), contact(b, a, 1, strikes[1])]) {
    if (!hit) continue
    events.push(hit)
    resolve(m, hit, strikes[hit.player])
  }
  if (m.training) return events
  m.seconds = Math.ceil(--m.remaining / 60)
  if (!m.grab && (!a.hp || !b.hp || !m.remaining)) finish(m)
  return events
}
