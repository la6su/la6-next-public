import { MathUtils, PlaneGeometry } from 'three/webgpu'

// Half the view height is one unit in the case camera's focal plane.
export function casePanel(aspect: number, ratio: number, fit: boolean) {
  const portrait = 1 - MathUtils.smoothstep(aspect, 0.55, 1.27)
  const width = 2 * aspect * MathUtils.lerp(0.856, 0.97, portrait)
  const frame = MathUtils.lerp(1.27, 1.02, portrait)
  const height = fit ? Math.min(frame, width / ratio) : frame
  const bottom = MathUtils.lerp(-0.47, -0.25, portrait) + (frame - height) * 0.46
  return { width, height, bottom, portrait }
}

// Shared cylindrical arc (2.7 rad of radius 12, height band 5.75 centred at y=0.56 with z = -3 + 12 * (1 - cos(theta)) * scale), discretised into 80 segments as real geometry; untapered, shared by video/gallery/bezel.
export function createCurvedDisplay(scale = 1): PlaneGeometry {
  const geometry = new PlaneGeometry(1, 1, 80, 1)

  const position = geometry.attributes.position!
  const uv = geometry.attributes.uv!

  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i)
    const v = uv.getY(i)
    const theta = (u - 0.5) * 2.7

    position.setXYZ(
      i,
      scale * 12 * Math.sin(theta),
      0.56 + (v - 0.5) * 5.75 * scale,
      -3 + 12 * (1 - Math.cos(theta)) * scale,
    )
  }

  position.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()

  return geometry
}
