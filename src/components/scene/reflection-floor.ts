import {
  type Camera,
  ColorManagement,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
} from 'three/webgpu'
import {
  color,
  mix,
  mx_noise_float,
  positionWorld,
  reflector,
  screenUV,
  screenSize,
  smoothstep,
  vec2,
  vec3,
} from 'three/tsl'

type OwnedMesh = { object: Mesh; dispose(): void }

export function createReflectionFloor(camera: Camera): OwnedMesh {
  // Single half-res mirror pass; 4 samples antialias thin reflected geometry.
  const mirror = reflector({ resolutionScale: 0.5, samples: 4 })
  const reflectedCamera = mirror.reflector.getVirtualCamera(camera)
  mirror.reflector.getRenderTarget(reflectedCamera).texture.colorSpace =
    ColorManagement.workingColorSpace

  const noise = mx_noise_float(positionWorld.xz.mul(vec2(2.6, 14)))
    .mul(0.5)
    .add(0.5)
  const ink = color(0x0b1020)

  const material = new MeshBasicNodeMaterial()
  // Fade toward plain ink as the viewport narrows so the reflection stays clear
  // of the play control on portrait phones.
  const phoneFade = smoothstep(0.55, 1.1, screenSize.x.div(screenSize.y)).mul(0.9).add(0.1)

  // Sample the mirror with its default screenUV.flipX() UV and distort
  // laterally in output pixels so magnified half-res texels read as texture.
  const uv = screenUV.flipX()
  const sampleUv = uv.add(vec2(noise.sub(0.5).mul(2.5).div(screenSize.x), 0))
  // Texel step for the 0.5-res reflector, vertical slightly softer. screenUV.y
  // is 1 at the bottom, so the kernel widens there to smooth thin bevels.
  const step = vec2(2.0, 3.0)
    .div(screenSize)
    .mul(mix(0.72, 1.2, smoothstep(0.68, 1, screenUV.y)))
  const tap = (x: number, y: number, weight: number) =>
    mirror.sample(sampleUv.add(vec2(x, y).mul(step))).rgb.mul(weight)
  // Centre plus four taps on a rotated cross; weights sum to one.
  const reflection = mirror
    .sample(sampleUv)
    .rgb.mul(0.28)
    .add(tap(0.45, 0.93, 0.18))
    .add(tap(-0.45, -0.93, 0.18))
    .add(tap(-0.93, 0.45, 0.18))
    .add(tap(0.93, -0.45, 0.18))

  // Fine mottling subtly modulating the reflected brightness. Held shallow for
  // a cleaner, lower-contrast rough sheen.
  const mottle = mx_noise_float(positionWorld.xz.mul(vec2(19, 54)))
  const reflected = reflection.mul(mottle.mul(0.08).add(0.92))

  // Two subtle asymmetric warm pools seated near the monitor bases, scattered
  // by noise (kept low so excess red granular scatter does not mask the blue
  // and mint the floor picks up) and faded out behind the mobile controls with
  // the mirror mix.
  const amber = vec3(0.068, 0.037, 0.017)
  const scatter = mottle.mul(0.4).add(0.5)
  const poolLeft = smoothstep(0.3, 2.4, positionWorld.x.add(4.2).abs()).oneMinus()
  const poolRight = smoothstep(0.5, 1.9, positionWorld.x.sub(4.2).abs()).oneMinus()
  const pools = amber
    .mul(poolLeft.mul(0.85).add(poolRight.mul(0.5)))
    .mul(scatter)
    .mul(phoneFade)

  // Refined tonal mix: a narrower noise window keeps the rough sheen clean and
  // low-contrast while the average reflection stays put.
  material.colorNode = mix(ink, reflected, noise.mul(0.38).add(0.27).mul(phoneFade)).add(pools)

  const mesh = new Mesh(new PlaneGeometry(34, 55), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0, -2.3, 6)
  mesh.add(mirror.target)

  return {
    object: mesh,
    dispose() {
      mirror.dispose()
      mesh.geometry.dispose()
      material.dispose()
    },
  }
}
