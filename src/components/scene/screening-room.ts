import {
  type Camera,
  BackSide,
  BoxGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
} from 'three/webgpu'
import { createCurvedDisplay } from './curved-display'
import { createDisplayColumns } from './display-columns'
import { createMist } from './mist'
import { createReflectionFloor } from './reflection-floor'
import { createShimmer } from './shimmer'
import { createStudioMark } from './studio-mark'

// Leave space for the inner CRTs on narrow screens.
const MARK_SCALE_WIDE = 0.96
const MARK_SCALE_PORTRAIT = 0.94
const MARK_PARALLAX = 0.24

export function createScreeningRoom(camera: Camera, onReady: () => void) {
  const group = new Group()
  group.name = 'screening-room'

  // Everything but the floor stops drawing once the handoff completes.
  const roomBody = new Group()
  roomBody.name = 'room-body'
  group.add(roomBody)

  // Dim ink shell enclosing the room.
  const shellGeo = new BoxGeometry(32, 13, 64)
  const shellMat = new MeshBasicMaterial({ color: 0x020306, side: BackSide })
  const shell = new Mesh(shellGeo, shellMat)
  shell.position.set(0, 3, 8)

  // Graphite backing slightly behind the curved display.
  const backingGeo = createCurvedDisplay(1.015)
  const backingMat = new MeshBasicMaterial({ color: 0x040507 })
  const backing = new Mesh(backingGeo, backingMat)
  backing.position.z = -0.055

  // Start the two room textures alongside the renderer on reel visits.
  // Direct gallery visits still need only the hall floor.
  function furnish() {
    const columns = createDisplayColumns(onReady)
    const shimmer = createShimmer(columns.growth.markTransform)
    const mark = createStudioMark(shimmer.plate, columns.growth.atlas)
    const mist = createMist()
    roomBody.add(mark.object, mist.object, shimmer.object, shell, backing, columns.object)
    return { columns, shimmer, mark, mist }
  }
  let contents: ReturnType<typeof furnish> | undefined
  const prepare = () => (contents ??= furnish())

  const floor = createReflectionFloor(camera)
  group.add(floor.object)

  // Plain ink floor kept in the hall while the reflective room floor fades out.
  const hallFloorMaterial = new MeshBasicMaterial({
    color: 0x0b1020,
    transparent: true,
    opacity: 0,
  })
  const hallFloor = new Mesh(floor.object.geometry, hallFloorMaterial)
  hallFloor.rotation.copy(floor.object.rotation)
  hallFloor.position.copy(floor.object.position)
  hallFloor.position.y += 0.012
  hallFloor.visible = false
  group.add(hallFloor)

  let glyphGain = 1
  let lastSeconds = 0

  const setFrame = (
    weight: number,
    aspect: number,
    h: number,
    followX: number,
    followY: number,
    intro: number,
    standby: boolean,
    approach: number,
  ) => {
    const hallFade = MathUtils.smoothstep(h, 0.9, 1)
    hallFloor.visible = hallFade > 0
    hallFloorMaterial.opacity = hallFade
    floor.object.visible = hallFade < 1
    roomBody.visible = h < 1
    if (!roomBody.visible) {
      glyphGain = 0
      return
    }

    const { columns, shimmer, mark, mist } = prepare()
    const seconds = performance.now() * 0.001
    const dt = lastSeconds === 0 ? 0.016 : Math.min(0.1, seconds - lastSeconds)
    lastSeconds = seconds
    const glyphTarget = (standby ? 1 : 0.32) * (1 - MathUtils.smoothstep(h, 0.2, 0.6))
    glyphGain = MathUtils.damp(glyphGain, glyphTarget, 5, dt)
    columns.setSignalGain(glyphGain)

    // The thin film hands its light to the first slide after the mist clears.
    const glow = MathUtils.smoothstep(glyphGain, 0.36, 1) * intro
    mist.setWeight(glow * (1 - MathUtils.smoothstep(h, 0, 0.4)) * 0.36)
    const gleam = glow * (1 - MathUtils.smoothstep(h, 0.12, 0.67))

    // Glide the panels apart only while the film begins: spread rides the
    // damped glyph progress (0 at standby, 1 once playing). Rounding to .001
    // lets the spread settle so repositioning stops near rest.
    const spread = Math.round(MathUtils.smoothstep(1 - glyphGain, 0, 0.68) * 1000) / 1000
    columns.setViewport(weight, aspect, spread)

    // The handoff motivates the exit: between h = 0 and 0.55 the mark turns
    // edge-on and collapses to zero, then stays invisible for the rest.
    const exit = 1 - MathUtils.smoothstep(h, 0, 0.55)
    const presence = intro * exit

    const float = Math.sin(seconds * 0.85) * 0.05
    const roll = Math.sin(seconds * 0.4) * 0.05

    // The mark only lives while the reel is still standby: once the film
    // texture is moving it must never cover the playing or paused picture.
    mark.object.visible = standby && presence > 0.002
    if (mark.object.visible) {
      const scale = MathUtils.lerp(MARK_SCALE_WIDE, MARK_SCALE_PORTRAIT, weight) * presence
      mark.object.scale.setScalar(scale)
      mark.object.position.set(
        followX * MARK_PARALLAX * presence,
        0.9 + (float + followY * MARK_PARALLAX) * presence,
        1.35,
      )
      // Rest-only cursor tilt, scaled by exit.
      mark.object.rotation.set(
        -0.18 * exit - followY * 0.065 * exit,
        MathUtils.lerp(-0.4, -Math.PI / 2, 1 - exit) + followX * 0.105 * exit,
        (-0.055 + roll) * exit,
      )
    }
    columns.growth.setMark(mark.object)
    shimmer.setFrame(weight, approach, gleam, followX, followY, mark.object.visible)
  }

  return {
    object: group,
    body: roomBody,
    prepare,
    setFrame,
    dispose() {
      shellGeo.dispose()
      shellMat.dispose()
      backingGeo.dispose()
      backingMat.dispose()
      contents?.columns.dispose()
      contents?.mark.dispose()
      contents?.mist.dispose()
      contents?.shimmer.dispose()

      floor.dispose()
      hallFloorMaterial.dispose()
    },
  }
}
