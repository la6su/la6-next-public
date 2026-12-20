import { Color, Mesh, MeshBasicNodeMaterial, PlaneGeometry } from 'three/webgpu'
import { cos, mix, positionGeometry, sin, smoothstep, uniform, vec3 } from 'three/tsl'

export function createChamber(accent: Color) {
  const geometry = new PlaneGeometry(2, 2, 96, 16)
  const material = new MeshBasicNodeMaterial({ toneMapped: false })
  const aspect = uniform(1)
  const travel = uniform(0)
  const open = uniform(0)
  const x = positionGeometry.x
  const y = positionGeometry.y
  const arc = x.mul(x)
  const floor = y.min(0).negate().mul(3.9)
  const rim = arc.mul(1.42)
  material.positionNode = vec3(
    x.mul(aspect).mul(1.95),
    y.max(0).mul(2.94).sub(0.94),
    rim.add(floor).sub(1.42),
  )
  const wall = y.max(0)
  const beam = (d: typeof wall, width: number) => smoothstep(0, width, d.abs()).oneMinus()
  const turn = travel.mul(0.53)
  const focus = sin(turn).mul(0.245).add(0.18)
  const dist = x.sub(focus)
  const pool = beam(dist, 0.64)
  const tint = vec3(accent.r, accent.g, accent.b)
  const key = mix(tint, vec3(0.29, 0.64, 0.59), smoothstep(-0.5, 0.4, x))
  const edge = beam(dist, 0.19).mul(0.6).add(0.35)
  const panel = x.mul(33).add(sin(turn).mul(0.85))
  const glass = cos(panel).mul(0.5).add(0.5).pow(12)
  const ribs = glass
    .mul(0.32)
    .add(0.42)
    .mul(smoothstep(0.22, 0.85, x.abs()))
  const ambient = pool
    .mul(0.34)
    .add(ribs)
    .mul(beam(wall.sub(0.29), 0.43))
  const foot = beam(y, 0.056).mul(0.09).add(beam(y, 0.002).mul(0.32))
  const ring = wall.sub(0.555)
  const light = beam(ring, 0.0016).add(beam(ring, 0.006).mul(0.2)).add(beam(ring, 0.09).mul(0.054))
  const trace = beam(ring.sub(0.028), 0.0011).mul(0.12)
  const wallGlow = ambient.mul(0.063).add(foot.mul(0.29)).add(light.add(trace).mul(0.53).mul(edge))
  const stripe = glass
    .mul(0.12)
    .add(0.36)
    .mul(beam(floor.sub(0.82), 1.85))
  const glint = beam(floor.sub(1.37), 0.012)
    .mul(0.24)
    .add(beam(floor.sub(1.37), 0.37).mul(0.11))
  const shine = stripe.mul(0.08).add(glint.mul(edge)).add(foot.mul(0.29)).mul(beam(floor, 2.9))
  const radiance = y.lessThan(0).select(shine, wallGlow)
  material.colorNode = vec3(0.002, 0.0025, 0.004).add(key.mul(radiance).mul(open))
  const object = new Mesh(geometry, material)
  object.frustumCulled = false
  object.visible = false
  return {
    object,
    travel,
    aspect,
    open,
    dispose() {
      material.dispose()
      geometry.dispose()
    },
  }
}
