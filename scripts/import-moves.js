// Rebuild from a local copy of the public 22-joint references used by
// https://www.capoeirahub.cn/#actions (https://www.capoeirahub.cn/assets/skeleton/{id}.json).
// Usage: node scripts/import-moves.js <directory containing the numbered JSON files>
import { readFileSync, writeFileSync } from 'node:fs'
import { Vector3 } from 'three'

// Source id, facing correction in degrees, then poses at start, contact and
// recovery. Defensive clips that end in a held position retrace the exit.
const sources = {
  frente:     [2,   0, [ 8,25,28,45]],
  // The foot crosses the target before it reverses into recovery.
  martelo:    [19,-18, [11,22,26,50]],
  queixada:   [3,   0, [15,37,40,53]],
  armada:     [4,   0, [ 7,29,31,44]],
  compasso:   [5,  16, [17,36,39,55]],
  parafuso:   [17,-11, [19,41,43,58]],
  cocorinha:  [7,   0, [18,35,48,66]],
  lateral:    [9,   0, [12,28,32,15]],
  tras:       [10,  0, [31,45,50,33]],
  baixa:      [11,  0, [12,26,32,14]],
  au:         [12,-90, [24,44,53,68]],
  presa:      [6,   0, [20,35,38,51]],
  pulada:     [90,  0, [63,88,90,108]],
  batido:     [40, -6, [27,45,52,81]],
  costas:     [15,-110,[26,40,44,65]],
  bananeira:  [32, 29, [21,40,43,191]],
  macaco:     [24,-123,[22,42,45,66]],
  rins:       [26, 55, [29,49,69,94]],
  ponte:      [31,123, [33,52,79,39]],
  // Split the same take at the hand change so Rolê starts in Negativa.
  negativa:   [43,  0, [22,54,61,24]],
  role:       [43,  0, [58,70,83,99]],
  rasteira:   [22,  0, [66,71,75,98]],
  // Use the kick inside each sequence. Negativa and Rolê supply the entry.
  pisao:          [213, -8, [29,47,51,74]],
  queixadaChao:   [211,  0, [56,65,69,80]],
  passando:       [194,  8, [23,31,34,59]],
  rasteiraCostas: [214, -6, [40,50,54,71]],
  chuteChao:      [209, -5, [20,30,35,49]],
  cortaCapim:     [47,   0, [19,28,31,40]],
  escorpiao:      [216,-67, [45,60,63,73]],
}

const moves = {}
for (const [name,[id,degrees,keys]] of Object.entries(sources)) {
  const {xyz} = JSON.parse(readFileSync(process.argv[2]+'/'+id+'.json','utf8'))
  const data = Buffer.from(xyz,'base64')
  // count describes the preview samples, not the packed 22-joint track.
  const count = data.length / (22*6)
  if (!Number.isInteger(count) || Math.max(...keys)>=count) throw Error('Incomplete skeleton '+id)
  const start = Math.min(...keys)
  const frames = []
  for (let frame=start; frame<=Math.max(...keys); frame++) {
    const joint = index => {
      const offset = (frame*22+index)*6
      return new Vector3(data.readInt16LE(offset+4),data.readInt16LE(offset+2),data.readInt16LE(offset))
    }
    const root = joint(0)
    root.y = 0
    const p = [16,17,18,19,20,21,1,2,4,5,7,8,10,11].map(index =>
      joint(index).sub(root).applyAxisAngle(new Vector3(0,1,0),degrees*Math.PI/180))

    // Fit the animal rigs' broader shoulders while retaining the captured
    // direction of the spine and preserving the hands' floor contacts.
    const hip = p[6].clone().lerp(p[7],.5)
    const spine = p[0].clone().lerp(p[1],.5).sub(hip).setLength(456)
    const shoulder = hip.clone().add(spine)
    shoulder.y = Math.max(shoulder.y,285-spine.y*209/456)
    const width = p[0].clone().sub(p[1]).setLength(196)
    for (let i=0;i<2;i++) {
      const target = shoulder.clone().addScaledVector(width,i?-1:1)
      p[i+2].addScaledVector(target.clone().sub(p[i]),.5)
      p[i] = target
    }
    // Use the opposite supporting side to keep the game's screen sweep.
    const mirror = name==='queixadaChao' || name==='rasteiraCostas'
    frames.push(p.flatMap((point,i)=>{
      const {x,y,z} = mirror ? p[i^1] : point
      return [x,y,mirror ? -z : z].map(Math.round)
    }))
  }
  // Shorten the long balanced hold, retaining both the kick-up and descent.
  if (name==='bananeira') {
    frames.splice(54-start,91)
    keys[3] -= 91
  }
  moves[name] = {keys:keys.map(n=>n-start),frames}
}
writeFileSync('assets/motion/moves.json',JSON.stringify(moves))
