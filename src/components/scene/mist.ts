import { InstancedMesh, MeshBasicNodeMaterial, Object3D, PlaneGeometry } from 'three/webgpu'
import {
  abs,
  color,
  float,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
  smoothstep,
  time,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl'

// Low steam drifting across the screening-room floor: two instanced banks of
// pale sea-grey mint, softly backlit toward the room sides. The shader clock
// is TSL's renderer-driven `time` uniform; the room only feeds the weight.
export function createMist() {
  const weight = uniform(0)
  const geometry = new PlaneGeometry(1, 1)
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    fog: false,
  })
  const object = new InstancedMesh(geometry, material, 2)
  const layers = [
    [0, -1.23, 0.82, 16.8, 3.55],
    [-0.32, -1.81, 3.32, 15.2, 1.82],
  ] as const
  const card = new Object3D()
  layers.forEach(([x, y, z, width, height], index) => {
    card.position.set(x, y, z)
    card.scale.set(width, height, 1)
    card.updateMatrix()
    object.setMatrixAt(index, card.matrix)
  })
  object.computeBoundingSphere()
  object.renderOrder = 4

  const p = positionWorld
  const drift = time.mul(0.105)
  const turbulence = mx_noise_float(
    vec3(p.x.mul(0.76).sub(drift), p.y.mul(2.2), p.z.mul(0.41).add(drift.mul(0.3))),
  )
  const wisps = mx_noise_float(
    vec2(p.x.mul(2.45).sub(drift.mul(1.7)), p.y.mul(5.8).add(p.z).add(drift)),
  )
  const sweep = sin(p.x.mul(0.56).add(p.z.mul(0.7)).sub(drift)).mul(0.075)
  const height = uv().y.sub(0.46).sub(sweep).sub(turbulence.mul(0.225)).sub(wisps.mul(0.075))
  const layer = smoothstep(0.025, 0.28, abs(height)).oneMinus()
  const filament = smoothstep(0.011, 0.068, abs(height.sub(0.14))).oneMinus()
  const edge = smoothstep(0, 0.11, uv().x)
    .mul(smoothstep(0, 0.12, uv().x.oneMinus()))
    .mul(smoothstep(0, 0.11, uv().y))
    .mul(smoothstep(0, 0.14, uv().y.oneMinus()))
  const radius2 = p.x
    .div(2.4)
    .mul(p.x.div(2.4))
    .add(p.y.sub(0.22).div(1.6).mul(p.y.sub(0.22).div(1.6)))
  const clearing = mix(
    mix(float(0.74), float(0.12), smoothstep(float(-0.24), float(1.25), p.z)),
    float(1),
    smoothstep(float(0.36), float(1), radius2),
  )
  const detail = smoothstep(-0.48, 0.5, turbulence.add(wisps.mul(0.48)))
  const windowLight = smoothstep(
    -0.9,
    0.98,
    sin(p.x.mul(0.44).add(p.y.mul(0.8)).add(p.z.mul(0.39))),
  )
  // Pale sea-grey mint with a soft side backlight; never a flat white veil.
  const steam = mix(color('#40676a'), color('#9bc3b9'), windowLight)

  material.colorNode = steam
  material.opacityNode = layer
    .mul(0.14)
    .add(filament.mul(0.032))
    .mul(clearing)
    .mul(edge)
    .mul(detail.mul(0.93).add(0.07))
    .mul(weight)

  return {
    object,
    setWeight(value: number) {
      weight.value = value
      object.visible = value > 0.002
    },
    dispose() {
      object.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
