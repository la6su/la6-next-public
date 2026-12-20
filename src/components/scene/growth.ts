import {
  DoubleSide,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshBasicNodeMaterial,
  Object3D,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  Matrix4,
  Vector3,
  type Node,
  type Texture,
} from 'three/webgpu'
import {
  attribute,
  float,
  instanceIndex,
  positionLocal,
  positionWorld,
  sin,
  smoothstep,
  texture,
  time,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl'
import type { createCrtRig } from './crt-rig'

// The canopy fills the upper square of the atlas. Four smaller
// tiles below it are reserved for the mark, including its inlays.
const atlasHeight = 1.25
const species = {
  moss: [0.004, 0.154, 0.489, 0.405],
  fern: [0.494, 0.021, 0.995, 0.447],
  ivy: [0.115, 0.475, 0.378, 0.994],
  coral: [0.504, 0.51, 0.985, 0.961],
  veins: [0.006, 1.006, 0.2415, 1.248],
  pins: [0.2515, 1.004, 0.494, 1.2465],
  lichen: [0.502, 1.0135, 0.7485, 1.23],
  bloom: [0.751, 1.001, 0.998, 1.244],
} as const
type Species = keyof typeof species

export function colonyDetail(atlas: Texture, kind: 'veins' | 'lichen', cell: Node<'vec2'>) {
  const [l, t, r, b] = species[kind]
  const st = cell
    .clamp(0, 1)
    .mul(vec2(r - l, (b - t) / atlasHeight))
    .add(vec2(l, 1 - b / atlasHeight))
  return texture(atlas, st)
}

export function createGrowth(
  rig: ReturnType<typeof createCrtRig>,
  cabinets: readonly { height: number; terminalSide: number }[],
  gain: Node<'float'>,
  onReady: () => void,
) {
  const regions: number[] = []
  const patches: {
    kind: Species
    x: number
    y: number
    z: number
    width: number
    height: number
    tilt: number
    yaw: number
    mount: number
  }[] = []
  const add = (
    kind: Species,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    tilt = 0,
    yaw = 0,
    mount = -1,
  ) => {
    patches.push({ kind, x, y, z, width, height, tilt, yaw, mount })
    const [l, t, r, b] = species[kind]
    regions.push(
      width < 0 ? r : l,
      1 - (height < 0 ? t : b) / atlasHeight,
      (r - l) * Math.sign(width),
      ((b - t) / atlasHeight) * Math.sign(height),
    )
  }

  // Irregular shelves of moss around the cable coils and the dark path
  // between them. The background plants grow behind the nearest cabinets.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = 2.55 + i * 0.52
      const z = 1.38 + Math.sin(i * 0.41) * 2.12 + 0.24 * sign
      const size = (0.45 + 0.09 * i) * (1 + 0.19 * Math.sin(i * 2.7 + sign))
      add(
        'moss',
        x * sign,
        -2.36,
        z,
        size * 1.72 * sign,
        size * 0.34,
        0.05 * Math.cos(i),
        sign * 0.27,
      )
      if (i > 0)
        add(
          'moss',
          x * sign,
          -2.35,
          z - 0.64,
          -size * 1.48 * sign,
          size * 0.44,
          0.07 * Math.sin(i),
          sign * 0.42,
        )
    }
  }
  add('fern', -3.76, -2.34, 1.58, 1.75, 1.36, -0.23)
  add('fern', -3.21, -2.3, 1.86, -1.03, 0.87, -0.27)
  add('fern', -6.75, -2.32, 2.89, 2.2, 1.92, -0.23, 0.44)
  add('fern', -5.31, -2.35, 3.54, -1.15, 0.56)
  add('coral', -3.64, -2.29, 2.65, -0.49, 0.5)
  add('coral', -3.27, -2.29, 2.64, 0.24, 0.23)
  add('fern', 4.01, -2.34, 1.86, -2.24, 1.87, -0.16)
  add('fern', 3.35, -2.29, 2.44, 0.95, 0.79, 0.51)
  add('fern', 4.61, -2.34, 3.02, 1.4, 0.7, -0.06, 0.7)
  add('fern', 6.5, -2.32, 3.58, -1.77, 1.51, 0.2)
  add('coral', 4.06, -2.3, 3.16, 0.62, 0.69, 0.08)
  add('coral', 5.51, -2.25, 3.68, -0.33, 0.38)

  for (const [curve, sign] of [
    [rig.leftSag, -1],
    [rig.rightSag, 1],
  ] as const) {
    for (let i = 0; i < 19; i++) {
      const s = i / 18
      const arc = 0.5 + sign * (s * 0.41 - 0.086)
      const p = curve.getPoint(arc)
      const tangent = curve.getTangent(arc)
      const bulk = 0.49 + Math.sin(s * 3.1) * 0.29 + 0.14 * Math.sin(i * 2.15)
      add(
        'moss',
        p.x,
        p.y - 0.075,
        p.z + 0.03,
        sign * bulk,
        bulk * (0.18 + s * 0.31),
        Math.atan2(tangent.y, tangent.x),
      )
      const fall = 0.32 + Math.pow(Math.cos(i * 1.9 + sign), 4) * (sign > 0 ? 2.12 : 1.45)
      if (i % 3 !== 0)
        add('ivy', p.x, p.y + 0.06, p.z + 0.07, 0.37 * fall * sign, fall, 0.12 * Math.sin(i * 4))
    }
  }

  // Cabinet coordinates are fractions of the actual face width. Y is
  // measured from its centre, so the tufts travel with the mounts.
  for (const mount of [0, 1, 3, 4, 5]) {
    const cabinet = cabinets[mount]!
    const y = cabinet.height / 2
    const side = cabinet.terminalSide === 1 ? 1 : -1
    add('moss', 0, y - 0.094, -0.02, 1.13 * side, 0.29, 0, 0, mount)
    add(
      'ivy',
      side * 0.46,
      y + 0.04,
      0.055,
      0.46 * side,
      mount === 0 ? 1.74 : 0.91,
      0.09 * side,
      0,
      mount,
    )
    if (mount === 0 || mount === 5) {
      add('fern', 0.17 * side, y - 0.06, -0.08, 0.85 * side, 0.66, -0.24 * side, 0, mount)
      add('coral', -0.29 * side, y - 0.06, 0.04, 0.24, 0.27, 0.14 * side, 0, mount)
    }
  }

  // The mark is the only moving attachment at rest. Its colonies form
  // a contiguous tail of the batch and share a single matrix uniform.
  const roomCount = patches.length
  add('pins', -1.01, 1.43, 0.12, -0.79, 0.94, 0.16)
  add('veins', -1.11, 1.49, 0.06, 0.44, 0.91, 0.59)
  add('pins', -1.1, 1.45, 0.22, 0.61, 0.58, 0.08)
  add('lichen', -0.99, 1.42, 0.31, -0.74, 0.42, 0.26)
  add('bloom', -1.13, 1.41, 0.36, -0.49, 0.37, 0.21)
  add('lichen', -1.17, 1.52, 0.34, 0.51, -0.26, -0.34)
  add('pins', -1.22, 1.46, 0.31, -0.39, 0.5, 0.76)
  add('pins', 1.06, -1.47, 0.15, 0.58, -0.58, 0.37)
  add('pins', 0.98, -1.46, 0.25, -0.56, -0.47, 0.17)
  add('lichen', 1.05, -1.41, 0.28, 0.66, -0.32, 0.16)
  add('bloom', 1.16, -1.41, 0.34, 0.32, -0.31, 0.18)
  const geo = new PlaneGeometry(1, 1, 4, 2)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    pos.setZ(i, 0.08 - 0.36 * x * x + 0.09 * x * pos.getY(i))
  }
  geo.setAttribute('atlasRegion', new InstancedBufferAttribute(new Float32Array(regions), 4))
  // Build the material on the first frame even if the atlas arrives late.
  const coverage = uniform(0)
  const atlas = new TextureLoader().load('/assets/studio/understory.webp', () => {
    coverage.value = 1
    onReady()
  })
  atlas.colorSpace = SRGBColorSpace
  const material = new MeshBasicNodeMaterial({
    side: DoubleSide,
    alphaTest: 0.23,
    alphaToCoverage: true,
    fog: false,
  })
  const region = attribute('atlasRegion', 'vec4')
  const sample = texture(atlas, uv().mul(region.zw).add(region.xy))
  const tip = region.w.greaterThan(0).select(uv().y, uv().y.oneMinus())
  const middle = region.xy.add(region.zw.mul(0.5))
  const spore = middle.y.lessThan(0.2).and(middle.x.lessThan(0.5))
  const pin = middle.x.greaterThan(0.25)
  const markTransform = uniform(new Matrix4())
  const onMark = float(instanceIndex).greaterThanEqual(roomCount)
  const sway = sin(positionLocal.x.mul(1.9).add(time.mul(0.82)))
    .mul(tip.mul(tip))
    .mul(0.044)
  const local = positionLocal.add(vec3(spore.select(sway, 0), 0, 0))
  material.positionNode = onMark.select(markTransform.mul(vec4(local, 1)).xyz, local)
  const lighting = tip.mul(0.64).add(0.27)
  const rim = sin(positionWorld.x.mul(1.8).add(time.mul(0.4)).add(positionWorld.y))
    .mul(0.5)
    .add(0.5)
    .pow(4)
    .mul(lighting)
  const reflected = vec3(0.56, 0.67, 1.3)
    .mul(rim)
    .add(vec3(0.41, 0.68, 0.62))
  // Along the filaments a narrow band of light travels from base to tip.
  const pulse = sin(tip.mul(4.3).add(positionWorld.x.mul(1.33)).sub(time.mul(1.65)))
    .mul(0.5)
    .add(0.5)
    .pow(6)
  const glow = pin
    .select(vec3(1.04, 1.29, 1.15), vec3(0.55, 0.82, 0.76))
    .mul(pulse.mul(1.18).add(0.64))
  const colour = reflected.mul(spore.select(glow, vec3(1)))
  const highlight = pin.select(smoothstep(0.52, 0.95, sample.r), smoothstep(0.42, 0.86, sample.r))
  const silver = vec3(0.82, 0.94, 1).mul(highlight).mul(pulse.add(0.31))
  const lit = sample.rgb.mul(colour).add(spore.select(silver, vec3(0)))
  material.colorNode = lit.mul(lighting).mul(gain)
  material.opacityNode = sample.a.mul(coverage).mul(spore.select(pin.select(0.62, 0.45), 0.62))
  const object = new InstancedMesh(geo, material, patches.length)
  object.instanceMatrix.setUsage(DynamicDrawUsage)
  object.name = 'colonies'
  object.frustumCulled = false
  const patch = new Object3D()
  const anchor = new Vector3()
  function place(mounts: Matrix4[], widths: Float32Array, weight: number, spread: number) {
    patches.forEach(({ kind, x, y, z, width, height, tilt, yaw, mount }, i) => {
      const hanging = kind === 'ivy'
      const onMark = i >= roomCount
      const face = mounts[mount]
      const scale = face ? widths[mount]! : 1
      const extent = height * (hanging && !face ? 1 - spread * 0.77 : 1)
      patch.rotation.set(0, yaw, tilt, 'ZYX')
      const feather = kind === 'fern' || kind === 'coral'
      patch.scale.set(
        Math.abs(width) * scale * (feather ? 1 + weight * 0.55 : 1),
        Math.abs(extent),
        Math.min(scale, 1),
      )
      patch.position.set(0, extent * (hanging ? -0.5 : 0.5), 0).applyQuaternion(patch.quaternion)
      anchor.set(x * scale, y, z)
      if (!face && !onMark && y < 0) anchor.x += Math.sign(x) * spread * (1.86 + weight)
      patch.position.add(anchor)
      patch.updateMatrix()
      if (!onMark) patch.matrix.premultiply(face ?? rig.leads.matrix)
      object.setMatrixAt(i, patch.matrix)
    })
    object.instanceMatrix.needsUpdate = true
  }
  return {
    object,
    atlas,
    markTransform,
    place,
    setMark(mark: Object3D) {
      object.count = mark.visible ? patches.length : roomCount
      if (mark.visible) {
        mark.updateMatrix()
        markTransform.value.copy(mark.matrix)
      }
    },
    dispose() {
      atlas.dispose()
      geo.dispose()
      material.dispose()
      object.dispose()
    },
  }
}
