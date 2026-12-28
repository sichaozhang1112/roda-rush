import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { RADIUS } from '../src/combat.js'
import clips from '../assets/motion/moves.json' with { type: 'json' }

globalThis.MOTION_CLIPS = clips
const { fighter } = await import('../src/fighter.js')
const { createBand } = await import('../src/band.js')
const { createCrowd } = await import('../src/crowd.js')
const { seatSide } = await import('../src/stage.js')

test('circling the fighters moves foreground spectators to the opposite side of the roda', () => {
  // The camera starts at +Z and passes -X, -Z and +X before returning.
  const turns = [0, Math.PI/2, Math.PI, 3*Math.PI/2, 2*Math.PI]
  assert.deepEqual(turns.map(angle => seatSide(3, -4, angle)), [1, 1, -1, -1, 1])
  assert.deepEqual(turns.map(angle => seatSide(-3, -4, angle)), [1, -1, -1, 1, 1])
  assert.equal(seatSide(0, 5, 0), -1, 'a spectator directly in front of the lens must move')
  assert.equal(seatSide(0, -5, 0), 1)
  assert.equal(Math.abs(seatSide(5, 0, 0)), 1, 'an edge-on spectator cannot collapse to the centre')
})

test('each panorama is distinct and the local backgrounds and cheer are complete RIFF files', () => {
  const pictures = []
  for (const file of ['images/bahia.webp', 'images/rio.webp', 'images/iguacu.webp', 'images/olinda.webp', 'audio/cheer.wav']) {
    const data = readFileSync(new URL('../assets/' + file, import.meta.url))
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', file)
    assert.equal(data.readUInt32LE(4) + 8, data.length, file)
    const audio = file.endsWith('.wav')
    assert.equal(data.toString('ascii', 8, 12), audio ? 'WAVE' : 'WEBP', file)
    if (audio) assert.ok(data.subarray(44).some(x => x !== 0), 'the cheer cannot be silent')
    else {
      assert.ok(!pictures.some(p => p.equals(data)), file)
      pictures.push(data)
    }
  }
})

test('all five musicians play outside the fighting circle, with moving hands and fixed feet', () => {
  const band = createBand()
  assert.equal(band.root.children.length, 5)
  function hands(time) {
    band.update(time)
    band.root.updateMatrixWorld()
    band.root.traverse(node => assert.ok(node.matrixWorld.elements.every(Number.isFinite)))
    return band.root.children.map(anchor => {
      assert.ok(anchor.position.length() > RADIUS)
      // The paw is baked into its forearm, 34.5 cm from the elbow.
      return new Vector3(0, .345, 0).applyMatrix4(anchor.children[2].matrixWorld)
    })
  }
  const start = hands(0)
  const positions = band.root.children.map(a => a.position.clone())
  band.root.traverse(node => {
    if (node.isMesh) assert.ok(node.geometry.attributes.position.array.every(Number.isFinite))
  })
  hands(.19).forEach((hand, i) => {
    assert.ok(hand.distanceTo(start[i]) > .05, 'musician ' + i)
    assert.ok(positions[i].equals(band.root.children[i].position))
  })
})

test('all sixteen spectators clap in time and raise both hands above their heads when cheering', () => {
  const crowd = createCrowd()
  assert.equal(crowd.root.children.length, 16)
  for (const anchor of crowd.root.children) {
    const { position, joint } = anchor.children[0].geometry.attributes
    assert.ok(position.array.every(Number.isFinite))
    assert.equal(joint.count, position.count)
    assert.ok(joint.array.every(i => i < 16), 'every vertex must reference a live bone')
  }
  function wrists(time, cheer) {
    crowd.update(time, cheer)
    return crowd.root.children.map(anchor => {
      assert.ok(anchor.position.length() > RADIUS)
      const mesh = anchor.children[0]
      const bones = mesh.material.uniforms.bones.value
      assert.equal(bones.length, 16)
      assert.ok(bones.every(b => b.elements.every(Number.isFinite)))
      const hands = [6, 12].map(i => new Vector3().setFromMatrixPosition(bones[i]))
      if (cheer) assert.ok(hands.every(h => h.y > bones[0].elements[13]))
      return hands
    })
  }
  const start = wrists(0, 0), clap = wrists(.19, 0), cheer = wrists(.19, 1)
  clap.forEach((hands, i) => {
    assert.ok(hands.some((h, j) => h.distanceTo(start[i][j]) > .03), 'spectator ' + i)
    assert.ok(hands.every((h, j) => cheer[i][j].y > h.y))
  })
})

test('a spectator keeps the hat or crest while the playable head stays independently animated', () => {
  for (const index of [9, 17, 21, 27]) {
    const model = fighter(index)
    const head = model.head.geometry, hat = model.root.children[0].geometry
    const [audienceHead] = model.audienceParts()
    assert.equal(audienceHead.geometry.attributes.position.count,
      head.attributes.position.count + hat.attributes.position.count)
    assert.equal(model.head.geometry, head)
    assert.notEqual(audienceHead, model.head)
  }
})
