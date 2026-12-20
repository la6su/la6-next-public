import { BufferGeometry, Mesh, MeshBasicNodeMaterial, type Node, Texture } from 'three/webgpu'
import * as TSL from 'three/tsl'

export function createPanoramicFilm(geometry: BufferGeometry, filmOpacity: Node<'float'>) {
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  })

  const uv = TSL.uv()

  material.opacityNode = filmOpacity

  const mesh = new Mesh(geometry, material)
  mesh.renderOrder = 2

  const ARC_WIDTH = 32.4
  const ARC_HEIGHT = 5.75
  const FILM_ASPECT = 16 / 9
  const FILM_WIDTH_UNITS = ARC_WIDTH / (ARC_HEIGHT * FILM_ASPECT)

  const filmX = uv.x.sub(0.5).mul(FILM_WIDTH_UNITS).add(0.5)
  const wingDistance = filmX.sub(0.5).abs().sub(0.5).max(0)

  // Source: Recollection Thumbnail horizontal fade; each wing is a same-orientation copy from the existing video texture.
  const sampleX = filmX
    .lessThan(0)
    .select(filmX.add(1), filmX.greaterThan(1).select(filmX.sub(1), filmX))
    .clamp(0, 1)
  const initialDarkening = TSL.smoothstep(0, 0.12, wingDistance).mul(0.58).oneMinus()
  const distanceDarkening = TSL.smoothstep(0, 1.07, wingDistance).oneMinus()
  const wingGain = initialDarkening.mul(distanceDarkening)

  const setMap = (map: Texture, isFilm: boolean) => {
    const tex = TSL.texture(map)

    if (isFilm) {
      material.colorNode = tex.sample(TSL.vec2(sampleX, uv.y)).rgb.mul(wingGain)
    } else {
      const q = uv.x.sub(0.5).mul(1.4).add(0.5)
      const mirrored = TSL.float(1).sub(q.mul(0.5).fract().mul(2).sub(1).abs())

      // The blue in the standby plate lights the room through the film.
      const sampleY = uv.y.mul(0.69).add(0.155).sub(uv.x.sub(0.5).mul(0.39)).clamp(0, 1)
      const centre = uv.sub(TSL.vec2(0.5))
      const coreMask = TSL.smoothstep(0.05, 0.45, centre.mul(TSL.vec2(0.7, 1)).length())

      const plate = tex.sample(TSL.vec2(mirrored, sampleY))
      material.colorNode = plate.rgb
        .mul(TSL.vec3(0.034, 0.078, 0.054))
        .add(TSL.vec3(0.004, 0.055, 0.012).mul(plate.b))
        .add(TSL.vec3(0.001, 0.005, 0.008))
        .mul(TSL.smoothstep(0, 0.28, uv.y.oneMinus()).mul(0.9).add(0.1))
        .mul(wingGain)
        .mul(coreMask.mul(0.6).add(0.4))
    }

    material.needsUpdate = true
  }

  const dispose = () => {
    material.dispose()
  }

  return {
    mesh,
    setMap,
    dispose,
  }
}
