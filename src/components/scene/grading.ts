import { Mesh, MeshBasicNodeMaterial, PlaneGeometry } from 'three/webgpu'
import { color, positionGeometry, smoothstep, uniform, uv, vec4 } from 'three/tsl'

export function createGrade() {
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  })
  material.vertexNode = vec4(positionGeometry.xy.mul(2), 0, 1)

  const opening = uniform(0)
  const gallery = uniform(0)
  const coord = uv()

  // Unroll the aperture out of the tube line early in opening; gallery pins it.
  const unroll = smoothstep(0.16, 0.29, opening).max(gallery)
  const x = coord.x.sub(0.5).abs()
  const y = coord.y.sub(0.525).add(coord.x.sub(0.5).mul(0.06).mul(unroll)).abs()
  const apertureHalf = opening.mul(0.81).mul(unroll).add(0.008)
  const sideDelay = x.mul(0.24).mul(opening.oneMinus()).mul(unroll)
  const light = smoothstep(apertureHalf.sub(0.025), apertureHalf.add(0.025), y.add(sideDelay))
    .oneMinus()
    .mul(smoothstep(0, 0.27, opening))
  const side = smoothstep(0.15, 0.51, x).mul(gallery.mul(0.27).add(0.6)).oneMinus()
  const radius = coord.sub(0.5).length()
  const corners = smoothstep(0.38, 0.71, radius).mul(gallery.mul(0.2).add(0.56)).oneMinus()
  const strength = light.mul(side).mul(corners).mul(gallery.mul(0.22).oneMinus())

  material.colorNode = color(0x000000)
  material.opacityNode = strength.oneMinus()

  const object = new Mesh(new PlaneGeometry(), material)
  object.frustumCulled = false
  object.renderOrder = 20

  return {
    object,
    opening,
    gallery,
    dispose() {
      material.dispose()
      object.geometry.dispose()
    },
  }
}
