import { MOVES, canSign, canFeint, moveSpec, followups, cancellations, opening, defense, holdFrame } from './combat.js'

// Ginga between initiatives, reaction to a visible leg, and time taken to
// answer a successful escape. All delays count live ticks, excluding hitstop.
const levels = [
  { wait:[60,120], read:[15,21], reply:[13,20], guard:.49, extend:.25 },
  { wait:[30,60], read:[11,17], reply:[6,12], guard:.64, extend:.57 },
  { wait:[12,30], read:[7,13], reply:[2,15], guard:.82, extend:.76 },
]

// These are the same button-down directions that the second keyboard emits.
const attacks = {
  frente: { button:'kick' }, martelo: { button:'kick', dir:-1 },
  queixada: { button:'kick', dir:1 }, armada: { button:'kick', depth:-1 },
  compasso: { button:'kick', depth:1 }, rasteira: { button:'trick', depth:1 },
  au: { button:'trick' },
}

export function cpu(m) {
  const [enemy, self] = m.players
  const level = m.difficulty
  const style = levels[level]
  const roll = () => (m.seed = (m.seed * 16807) % 2147483647) / 2147483647
  const delay = ([lo,hi]) => lo + Math.floor(roll()*(hi-lo+1))
  const plan = m.cpu ??= { side:roll()<.5 ? -1 : 1, wait:delay(style.wait), steps:0, links:0 }
  const distance = Math.hypot(self.x-enemy.x, self.z-enemy.z)

  function attack() {
    const next = self.feint ? cancellations(self) : self.duration ? followups(self) : null
    const move = key => MOVES[next ? next[key] : key]
    const options = Object.keys(attacks).filter(key => {
      const spec = move(key)
      return spec?.damage && distance <= spec.reach + spec.advance
    })
    // Change the line of the second kick if the posture and range allow it.
    const change = options.filter(key => move(key).sweep !== MOVES[self.action]?.sweep)
    const choices = level && change.length ? change : options
    return attacks[choices[Math.floor(roll()*choices.length)]]
  }

  if (self.duration) {
    if (self.pending.length) return {}
    if (plan.feint && self.elapsed >= plan.feint && canFeint(self)) {
      plan.feint = 0
      return { button:'dodge' }
    }
    if (self.hold && plan.links && self.elapsed >= 30 && opening(enemy)) {
      plan.links = 0
      return attack() || {}
    }
    if (plan.links && (self.evaded || self.contact === 'hit' || self.feint)) {
      if (self.evaded && plan.reply-- > 0) return {}
      // Let the knee visibly retract before spending one planned link on
      // the replacement. The next wind-up runs through to contact.
      if (self.feint && self.retract < 6) return {}
      plan.links--
      if (level && self.stamina >= 30 && canSign(self) && roll() < .4) {
        return { button:'signature', depth:self.profile.to === 'lateral' ? plan.side : 0 }
      }
      if (self.evaded && self.action === 'negativa' && plan.links && roll() < .3) {
        return roll() < .5 ? attacks.au : { button:'dodge' }
      }
      return attack() || {}
    }
    return {}
  }

  const incoming = enemy.feint ? null : moveSpec(enemy)
  if (incoming?.damage && !enemy.contact && enemy.frame <= incoming.end) {
    // Read once per visible attack, including the second turn of a flare.
    if (plan.seen !== enemy.started || plan.arc !== incoming.start) {
      plan.seen = enemy.started
      plan.arc = incoming.start
      plan.react = delay(style.read)
      // A repeated pattern is easier to read, but a change of guard still
      // gives the opponent a chance to land the same attack.
      const repeated = plan.last === enemy.action || plan.before === enemy.action
      plan.before = plan.last
      plan.last = enemy.action
      plan.defend = roll() < Math.min(.95, style.guard + (repeated ? .25 : 0)) * (opening(self) ? .55 : 1)
    }
    if (--plan.react <= 0 && plan.defend && distance <= incoming.reach+incoming.advance) {
      if (enemy.frame < (enemy.superMove ? incoming.start-17 : incoming.start/3)) return {}
      // Circling in Ginga restores the stamina needed for the next counter.
      if (level && self.stamina < 20) return { depth:plan.side }
      plan.defend = false
      plan.feint = 0
      plan.links = level === 2 ? 2 : 1
      plan.reply = delay(style.reply)
      plan.wait = delay(style.wait)
      return incoming.kind === 'throw' ? { button:'dodge' } : defense(incoming)
    }
    return {}
  }

  if (plan.wait > 0) plan.wait--
  if (distance > 1.57) return !level && plan.wait > 45 ? {} : { dir:-1 }
  if (plan.steps > 0) {
    plan.steps--
    return { depth:plan.side }
  }
  // In slow practice the first second of a new support is for reading its
  // choices, even if the CPU was already about to take the initiative.
  const planted = holdFrame[enemy.action]
  if (!level && planted && enemy.elapsed < planted + 60) return {}
  if (plan.wait && !(level && enemy.duration && opening(enemy))) return {}
  plan.wait = delay(style.wait)
  plan.side *= -1
  if (!opening(enemy) && !enemy.hold && roll() < .67) {
    plan.steps = delay([5,11])
    return { depth:plan.side }
  }
  plan.links = (level ? 1 : 0) + Number(roll() < style.extend)
  plan.feint = level === 2 && !enemy.duration && roll() < .22 ? delay([6,10]) : 0
  return plan.feint ? attacks.queixada : attack() || { dir:-1 }
}
