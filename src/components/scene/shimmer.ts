import {
  AdditiveBlending,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  type Texture,
} from 'three/webgpu'
import {
  cos,
  float,
  instanceIndex,
  mix,
  mx_noise_float,
  positionGeometry,
  positionLocal,
  screenUV,
  sin,
  smoothstep,
  texture,
  time,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
  viewportTexture,
} from 'three/tsl'
import type { createGrowth } from './growth'

// The sheet lives between the cylindrical backdrop and the foreground rig.
export function createShimmer(markTransform: ReturnType<typeof createGrowth>['markTransform']) {
  const geometry = new PlaneGeometry(16, 9.2, 60, 26)
  geometry.translate(0, 2.28, 0)
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  })
  const object = new Mesh(geometry, material)
  object.name = 'shimmer'
  object.renderOrder = 6
  object.frustumCulled = false

  const presence = uniform(0)
  const approach = uniform(0)
  const gaze = uniform(new Vector2())
  const p = positionGeometry.xy.sub(vec2(0, 0.82))
  const t = time.mul(0.18)
  const swell = sin(p.y.mul(0.91).add(p.x.mul(1.34)).add(t.mul(1.6)))
  // Keep the crest behind the CRT glass even at full swell. The centre
  // recedes toward the wall (z = -3) without cutting through its backing.
  const shoulder = smoothstep(0, 7.8, p.x.abs())
  const rise = smoothstep(0.25, 1.9, p.y)
  const centre = mix(-1.05, -2.36, rise).add(swell.mul(0.21))
  const depth = mix(mix(-2.61, centre, approach.oneMinus()), 0.28, shoulder)
  material.positionNode = positionGeometry.add(vec3(swell.mul(0.15), 0, depth))

  // Interference is carried by two currents with different optical depths.
  // The actual scene feeds transmission; the lookup only supplies iridescence.
  const plate = new TextureLoader().load('/assets/studio/shimmer.webp')
  plate.colorSpace = SRGBColorSpace
  const iris = texture(plate)
  const flow = mx_noise_float(p.mul(vec2(0.46, 0.28)).add(vec2(t, t.mul(-0.6))))
  const curl = mx_noise_float(p.mul(vec2(0.82, 0.57)).add(vec2(flow, t.negate())))
  // The travelling fold starts on the mark and opens at the speed of the
  // dolly. The same refraction bends around the pointer after arrival.
  const offset = p.sub(gaze.mul(vec2(7.7, 4.6)))
  const pressure = offset.dot(offset).mul(0.49).add(1).reciprocal()
  const travel = p.length().add(approach.mul(6.6)).sub(6.9).add(flow.mul(0.45))
  const wave = smoothstep(0, 0.83, travel.abs())
    .oneMinus()
    .mul(smoothstep(0, 0.28, approach))
  const q = positionLocal.xy
    .add(vec2(flow.mul(0.46), curl.mul(0.38)))
    .add(gaze.mul(0.19))
    .sub(offset.mul(pressure).mul(0.44))
    .sub(p.mul(wave).mul(0.087))
  const normal = vec2(curl, flow).add(vec2(swell, cos(q.x.add(t))).mul(0.25))
  const lookup = q.mul(vec2(0.074, 0.074)).add(vec2(0.5, 0.39))
  const first = iris.sample(lookup.add(normal.mul(0.034))).rgb
  const second = iris.sample(vec2(1, 0.98).sub(lookup).add(normal.yx.mul(0.072))).rgb
  const density = sin(q.x.mul(1.8).add(t.mul(1.86)).add(flow.mul(2.4)))
    .mul(0.35)
    .add(0.52)
  const oil = mix(first, second, density)
  const luma = oil.dot(vec3(0.22, 0.64, 0.14))
  const distance = q.mul(vec2(1, 0.52)).length()
  const envelope = smoothstep(0.45, 1.98, distance)
    .mul(smoothstep(3.1, 5.94, distance).oneMinus())
    .mul(smoothstep(2.05, 5.25, p.y).oneMinus())
    .mul(smoothstep(-3.14, -2.36, p.y).mul(0.71).add(0.29))
  const phase = q.x.mul(1.44).add(t).add(flow.mul(3.8)).add(curl.mul(1.35)).add(luma.mul(2))
  const spectrum = cos(vec3(0, 2.19, 4.12).add(phase))
    .mul(0.5)
    .add(0.5)
  const pearl = spectrum.mul(vec3(0.84, 0.79, 1)).add(vec3(0.36, 0.55, 0.63))
  const crest = smoothstep(0.055, 0.46, luma)
  const light = oil
    .mul(pearl)
    .mul(density.mul(0.32).add(0.31))
    .add(pearl.mul(crest.mul(0.043)))
    .mul(wave.mul(1.75).add(pressure.mul(0.65)).add(1))
  const bend = normal.mul(vec2(0.016, 0.026)).mul(crest.mul(1.35).add(0.31).add(wave))
  const view = viewportTexture(screenUV.add(bend).clamp(0, 1))
  material.colorNode = view.rgb.mul(crest.mul(-0.27).add(0.96)).add(light)
  material.opacityNode = envelope.mul(presence)

  // viewportTexture allocates one copy per target (room and mirror).
  const copies = new Set<Texture>()
  object.onAfterRender = () => {
    copies.add(view.value)
  }

  // Only the two ledges of the mark release spores. Their local
  // coordinates move with the resin and are independent of room width.
  const dust = new MeshBasicNodeMaterial({
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  })
  const motes = new InstancedMesh(new PlaneGeometry(1, 1), dust, 324)
  const transform = new Matrix4()
  for (let i = 0; i < motes.count; i++) {
    const seed = i * Math.PI * (3 - Math.sqrt(5))
    const side = i % 2 === 0 ? 1 : -1
    const size = 0.034 + 0.103 * Math.pow((Math.cos(seed * 11) + 1) * 0.5, 5)
    transform.makeScale(size, size, size)
    transform.setPosition(
      -side * (1.12 + Math.sin(seed) * 0.27),
      side * (1.84 + Math.cos(seed * 13) * 0.21),
      0.29,
    )
    motes.setMatrixAt(i, transform)
  }
  const id = float(instanceIndex)
  const random = sin(id.mul(78.17)).mul(931.7).fract()
  const age = time.mul(random.mul(0.051).add(0.082)).add(id.mul(0.61803)).fract()
  const side = id.mod(2).mul(-2).add(1)
  const eddy = age.mul(5.1).sub(time.mul(0.36)).add(side.mul(2.4))
  const scale = uniform(object.scale)
  const origin = markTransform.mul(vec4(positionLocal, 1)).xyz
  const push = age.mul(sin(id.mul(97)).mul(0.83).add(1.25))
  const drift = vec3(
    sin(eddy).mul(0.58).sub(side.mul(0.75)),
    cos(eddy.add(id)).mul(0.63).add(side.mul(0.32)).add(0.37),
    cos(id).add(0.41),
  ).mul(push)
  dust.positionNode = origin.add(drift).div(scale)
  const r = uv().sub(0.5).length()
  const airborne = smoothstep(0, 0.09, age).mul(smoothstep(0.61, 1, age).oneMinus())
  const pulse = sin(eddy.mul(3).add(id.mul(0.32)))
    .mul(0.5)
    .add(0.5)
    .pow(3)
  dust.colorNode = vec3(0.81, 1, 0.86)
  dust.opacityNode = r
    .mul(-9)
    .exp()
    .mul(0.57)
    .add(smoothstep(0.041, 0.138, r).oneMinus().mul(0.91))
    .mul(airborne)
    .mul(pulse.mul(0.73).add(0.23))
    .mul(presence)
  motes.frustumCulled = false
  motes.renderOrder = 7
  object.add(motes)
  return {
    object,
    plate,
    setFrame(
      weight: number,
      remaining: number,
      strength: number,
      x: number,
      y: number,
      markVisible: boolean,
    ) {
      object.scale.x = 1 - weight * 0.43
      gaze.value.set(x, y)
      approach.value = remaining
      motes.visible = markVisible
      presence.value = plate.image ? strength : 0
      object.visible = strength > 0.002
    },
    dispose() {
      for (const copy of copies) copy.dispose()
      motes.dispose()
      motes.geometry.dispose()
      dust.dispose()
      plate.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
