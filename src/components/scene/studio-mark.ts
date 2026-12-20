import {
  ExtrudeGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  Path,
  Shape,
  type Texture,
} from 'three/webgpu'
import {
  mix,
  normalLocal,
  normalView,
  positionLocal,
  positionViewDirection,
  reflect,
  sin,
  smoothstep,
  texture,
  time,
  vec2,
  vec3,
} from 'three/tsl'
import { colonyDetail } from './growth'

// LA6 pixel glyph traced from public/logo.svg (44x44 grid), Y-flipped and scaled at build time.
const OUTLINE: ReadonlyArray<readonly [number, number]> = [
  [8, 13],
  [13, 13],
  [13, 8],
  [18, 8],
  [18, 4],
  [34, 4],
  [34, 9],
  [39, 9],
  [39, 14],
  [43, 14],
  [43, 33],
  [38, 33],
  [38, 38],
  [33, 38],
  [33, 42],
  [16, 42],
  [16, 37],
  [11, 37],
  [11, 32],
  [8, 32],
]

const HOLE: ReadonlyArray<readonly [number, number]> = [
  [18, 17],
  [18, 29],
  [22, 29],
  [22, 33],
  [29, 33],
  [29, 29],
  [33, 29],
  [33, 16],
  [29, 16],
  [29, 13],
  [21, 13],
  [21, 17],
]

const SCALE = 0.1

function trace(target: Shape | Path, points: ReadonlyArray<readonly [number, number]>): void {
  points.forEach(([x, y], index) => {
    if (index === 0) target.moveTo(x * SCALE, -y * SCALE)
    else target.lineTo(x * SCALE, -y * SCALE)
  })
}

export function createStudioMark(film: Texture, atlas: Texture) {
  const shape = new Shape()
  trace(shape, OUTLINE)
  const hole = new Path()
  trace(hole, HOLE)
  shape.holes.push(hole)

  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 3,
  })
  geometry.clearGroups()
  geometry.center()

  const view = positionViewDirection
  const mirror = reflect(view.negate(), normalView)

  // Extrusion-axis mask: side walls and bevels sit near zero, flat fronts near one.
  const nz = normalLocal.z.abs()
  const frontMask = smoothstep(0.1, 0.7, nz)

  // Diagonal sweep across the glyph warped into liquid gemstone resin: slow
  // sine wobble plus a view-driven sway.
  const warp = positionLocal.x
    .mul(4)
    .add(positionLocal.y.mul(0.9))
    .add(time.mul(0.55))
    .sin()
    .mul(0.023)
    .add(positionLocal.y.mul(7).add(time.mul(0.32)).sin().mul(0.009))
    .add(mirror.x.mul(0.16))
  const diag = positionLocal.y.mul(0.55).sub(positionLocal.x.mul(0.42)).add(warp)

  // Four-stop gradient along the diagonal: peach, navy, mint, pearl.
  const peach = vec3(0.96, 0.61, 0.53)
  const navy = vec3(0.0015, 0.01, 0.034)
  const mint = vec3(0.01, 0.4, 0.36)
  const warmPearl = vec3(1, 0.94, 0.87)

  let front = mix(peach, navy, smoothstep(-0.99, -0.52, diag))
  front = mix(front, mint, smoothstep(-0.29, 0.42, diag))
  front = mix(front, warmPearl, smoothstep(0.62, 0.97, diag))

  // View-space key keeps the lit side responsive to camera motion.
  const exposure = smoothstep(-0.2, 0.9, normalView.dot(vec3(-0.3, 0.5, 0.8).normalize()))
  front = front.mul(exposure.mul(0.4).add(0.72))
  const key = smoothstep(0.86, 0.99, mirror.dot(vec3(-0.42, 0.5, 0.76).normalize()))
  const rim = smoothstep(0.9, 1, mirror.dot(vec3(0.6, 0.2, 0.78).normalize()))
  front = front
    .add(vec3(0.88, 0.93, 0.97).mul(key).mul(0.09))
    .add(vec3(0.92, 0.95, 0.99).mul(rim).mul(0.045))

  // Traveling softbox reflection with a crisp fine highlight, gated to the
  // lit half of the gradient so the navy stays deep.
  const softDiag = positionLocal.y
    .mul(0.5)
    .sub(positionLocal.x.mul(0.38))
    .add(mirror.x.mul(0.45))
    .add(mirror.y.mul(0.3))
    .add(0.12)
  const softGate = smoothstep(-0.19, 0.24, diag)
  const softbox = smoothstep(-1.0, 0.42, softDiag).mul(smoothstep(0.36, 0.82, softDiag).oneMinus())
  const fine = smoothstep(0.27, 0.415, softDiag).mul(smoothstep(0.42, 0.5, softDiag).oneMinus())
  front = front
    .add(vec3(0.8, 0.93, 0.9).mul(softbox).mul(softGate).mul(frontMask).mul(0.038))
    .add(vec3(0.88, 0.97, 0.94).mul(fine).mul(softGate).mul(frontMask).mul(0.125))

  // Dark jade extrusion walls with graded warm transmission and rim glints.
  const shift = sin(positionLocal.x.mul(1.4).sub(positionLocal.y.mul(0.9)).add(time.mul(0.4)))
    .mul(0.5)
    .add(0.5)
  const facet = positionLocal.z
    .mul(1.7)
    .add(positionLocal.y.mul(0.62))
    .sub(positionLocal.x.mul(0.28))
    .add(mirror.y.mul(0.48))
    .add(shift.mul(0.52))
  const jade = vec3(0.012, 0.085, 0.075)
  const transmitted = vec3(0.5, 0.29, 0.19)
  const midPlane = smoothstep(0.04, 0.34, positionLocal.z.abs()).oneMinus()
  const frontRim = smoothstep(0.28, 0.36, positionLocal.z)
  const rearRim = smoothstep(0.28, 0.36, positionLocal.z.negate())
  const side = jade
    .mul(0.55)
    .add(transmitted.mul(midPlane).mul(0.13).mul(shift.add(0.35)))
    .add(mint.mul(shift).mul(0.12))
    .add(peach.mul(smoothstep(0.04, 0.25, facet.abs()).oneMinus()).mul(0.28))
    .add(mint.mul(frontRim).mul(0.2))
    .add(vec3(0.85, 0.62, 0.42).mul(rearRim).mul(0.18))

  // Crisp thin lit rim on the bevel band.
  const bevel = smoothstep(0.1, 0.35, nz).mul(smoothstep(0.45, 0.91, nz).oneMinus())

  const material = new MeshBasicNodeMaterial()
  material.fog = false
  material.toneMapped = false
  // The reflected film slips across the resin as the mark tilts. Its
  // internal facets pick up more of the colour than the pearl face.
  const shineUV = positionLocal.xy
    .mul(vec2(0.16, 0.12))
    .add(mirror.xy.mul(0.28))
    .add(vec2(0.47, 0.54))
    .add(warp.mul(0.7))
    .add(shift.mul(0.09))
  const prismatic = texture(film, shineUV).rgb
  const resin = mix(side, front, frontMask)
    .add(vec3(0.92, 0.94, 0.84).mul(bevel).mul(0.84))
    .add(prismatic.mul(mix(1.5, 0.46, frontMask)))

  // Fold the opposing steps onto the same root. Fine hyphae sit
  // inside the resin, just below the denser surface growth at the lip.
  const hemisphere = positionLocal.y.sub(positionLocal.x).sign()
  const root = positionLocal.xy.mul(hemisphere).sub(vec2(-1.06, 1.48))
  const inside = root.add(mirror.xy.mul(0.052))
  const st = vec2(
    inside.x.mul(0.78).add(inside.y.mul(0.4)),
    inside.x.mul(0.43).sub(inside.y.mul(0.76)),
  )
  const cell = st.mul(vec2(0.49, 0.58)).add(vec2(0.5, 0.12))
  const web = colonyDetail(atlas, 'veins', cell)
  const lichen = colonyDetail(atlas, 'lichen', root.mul(0.88).add(0.5))
  const reach = inside.length()
  const opening = sin(time.mul(0.84).add(mirror.y)).mul(0.21).add(1.11)
  const active = smoothstep(opening.sub(0.48), opening.add(0.16), reach).oneMinus()
  const threads = web.a.mul(web.r).mul(1.49).mul(active).mul(frontMask).clamp(0, 1)
  const glint = mix(vec3(0.006, 0.046, 0.035), vec3(0.67, 1, 0.89), smoothstep(0.54, 0.8, reach))
  const inner = mix(resin, glint, threads)
  const edge = root.length().sub(lichen.g.mul(0.32))
  const coat = smoothstep(0.1, 0.46, edge).oneMinus().mul(lichen.a).mul(0.97)
  material.colorNode = mix(inner, lichen.rgb.mul(vec3(0.34, 0.57, 0.61)), coat)

  const mesh = new Mesh(geometry, material)

  return {
    object: mesh,
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
