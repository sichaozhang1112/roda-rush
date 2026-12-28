import { supers } from './supers.js'

// The primary strike is measured from the advancing root. Each line locks
// at launch unless a move explicitly turns through its last planted step.
function kick(height, sweep, reach, width, advance, start = 26) {
  return { kind:'strike', height, sweep, reach, width, advance, start, end:start+4,
    frames:start+44, push:.54, stun:24, stop:8 }
}
function grab(reach, width, advance) {
  return { ...kick('mid',0,reach,width,advance), kind:'throw', frames:62, end:26 }
}
function bait(height, reach) {
  return { ...kick(height,0,reach,.61,0), kind:'bait', frames:70, end:54 }
}

const moves = {
  Mascote: kick('high',-1,1.61,.85,.23),
  Suave: kick('mid',0,1.59,.33,.38),
  Vizinho: kick('mid',1,1.55,.37,.68),
  'Espiã': grab(1.38,.40,.26),
  Corujinha: grab(1.40,.37,.07),
  Sessenta: kick('high',1,1.64,.82,.55,30),
  Tchua: bait('high',1.76),
  Cochilo: bait('mid',1.72),
  Montanha: kick('mid',0,1.31,.49,.26),
  Boiadeiro: { ...kick('mid',0,1.48,.28,.96,28), lock:12, push:.92 },
  Reverso: kick('high',-1,1.58,.72,.22),
  Luneta: { ...kick('mid',0,1.94,.24,.24,28), kind:'tip', minReach:1.58 },
  Lagartixa: { ...kick('low',1,1.55,.80,.22), kind:'double', frames:80, push:0, stun:8, stop:3 },
  Foguetinho: kick('high',1,1.59,.31,.86),
  'Tapa de gata': kick('high',-1,1.43,.58,.41,24),
  Passarinho: kick('mid',1,1.52,.45,.39,24),
  'Facão': kick('low',-1,1.41,.98,.19),
  Ninho: kick('mid',0,1.35,.46,.31,24),
  'Minha Velha': bait('mid',1.42),
  'Missionária': kick('mid',0,1.58,.28,.89),
  'Águia': { ...kick('mid',0,1.43,.43,.55,30), lock:13 },
  'Lampião': grab(1.37,.40,.38),
  Alma: { ...kick('high',1,1.54,.78,.38), shift:.37 },
  Muralha: grab(1.41,.49,.04),
  Manteiga: kick('low',-1,1.58,.53,.38),
  Boneca: kick('mid',0,1.42,.55,.09),
  carnaval: kick('high',1,1.65,.88,.23,28),
  Piripiri: kick('mid',1,1.56,.37,.52,30),
}

export function finisher(fighter) {
  return { ...supers[fighter], ...moves[fighter] }
}

// Return the live collision and telegraph together. The second low sweep
// is a fresh threat, even if the first missed or was successfully evaded.
export function superStrike(f) {
  const s = f.superMove
  if (!s || f.action !== 'super' || f.grabbed) return
  if (s.kind === 'bait') {
    if (!f.countered) return
    return { ...s, start:s.start+12, end:s.start+16, sweep:s.fighter==='Tchua' ? -1 : 1 }
  }
  if (s.kind === 'double' && f.frame >= s.start+8) {
    return { ...s, start:s.start+24, end:s.start+28, sweep:-1, push:.44, stun:20, stop:7 }
  }
  return s
}
