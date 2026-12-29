import { MathUtils } from 'three'

export const battleFov = split => split ? 43 : 41

// One rig per viewport. Both shoulders keep 1P on screen left and 2P on
// screen right, so directional cues and the existing move inputs still agree.
export function battleCamera(camera) {
  let angle=0, distance, previousPlayers
  return function follow(match, player, dt, shake = 0) {
    const [a,b]=match.players
    const local=match.players[player], side=player ? -1 : 1
    const dx=b.x-a.x, dz=b.z-a.z
    const span=Math.hypot(dx,dz), axis=Math.atan2(dz,dx)
    const split=camera.aspect<1
    const intro=match.phase==='intro' ? 1-MathUtils.smoothstep(match.ticks,0,90) : 0
    // Widen the angle at contact to separate silhouettes. At long range
    // look more directly down the line, especially in a half-width court.
    const shoulder=split ? Math.atan2(1.38,span+.1) : Math.atan2(2.38,span+.92)
    const target=axis+side*(Math.PI/2-shoulder)
    const snap=previousPlayers!==match.players || match.phase==='intro'
    previousPlayers=match.players
    // Dampen the shortest arc and limit the lag during a quick sidestep or throw.
    const delta=target-angle
    const lag=snap ? 0 : Math.atan2(Math.sin(delta),Math.cos(delta))*Math.exp(-dt*18)
    angle=target-MathUtils.clamp(lag,-.10,.10)

    const special=match.players.some(p=>p.action==='super')
    // The dive, double leg circle and throw extend beyond the fighters' roots.
    const wide=match.players.some(p=>['Águia','Lagartixa','Vizinho'].includes(p.superMove?.fighter))
    const handstand=!split && local.action==='bananeira'
    const extra=wide ? 1.55 : special ? .9 : Math.max(a.y*.8,b.y*.8,handstand ? .4 : 0)
    // Keep a stable gap for the practice branches as they open and close.
    const zoom=(match.training ? 4.88 : 3.48)+(split ? .25 : 0)+.13*Math.max(0,span-2)+extra+intro*.82
    distance=snap ? zoom : MathUtils.lerp(distance,zoom,1-Math.exp(-dt*9))

    // Balance the projected offsets, accounting for the opponent's extra
    // distance from the lens. The local fighter stays anchored while orbiting.
    const rx=Math.cos(angle), rz=Math.sin(angle)
    const depth=side*(dx*rz-dz*rx)
    // In narrow viewports keep a little extra space behind the near fighter.
    const offset=side*(dx*rx+dz*rz)*distance/(2*distance+depth)*(split ? .78 : 1)
    const height=(split ? 2.38 : 2.22)+.48*intro
    const ground=match.training ? .39 : .68
    const tilt=Math.atan2(height,distance)-Math.atan(ground*Math.tan(MathUtils.degToRad(camera.fov/2)))
    const x=local.x+offset*rx, z=local.z+offset*rz
    const kick=shake*(Math.random()-.5)
    camera.position.set(x-distance*rz,height,z+distance*rx)
    camera.lookAt(x+kick*rx,height-distance*Math.tan(tilt)+shake*(Math.random()-.5),z+kick*rz)
    return {angle,tilt}
  }
}
