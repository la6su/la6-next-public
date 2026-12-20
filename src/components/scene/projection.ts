import {
  Color,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Texture,
} from 'three/webgpu'
import {
  float,
  mix,
  mx_noise_float,
  positionGeometry,
  step,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl'
import { casePanel } from './curved-display'

export function createProjection(
  source: HTMLImageElement | Texture<HTMLImageElement>,
  fit: boolean,
  colour: Color,
  portal = false,
) {
  function photo(el: HTMLImageElement) {
    const map = new Texture(el)
    map.colorSpace = SRGBColorSpace
    map.needsUpdate = true
    return map
  }
  const main = source instanceof Texture ? source : photo(source)
  const image = main.image
  const base = texture(main)
  const empty = portal ? undefined : new Texture()
  if (empty) empty.colorSpace = SRGBColorSpace
  const detail = empty && texture(empty)
  const crop = uniform(image.naturalWidth / image.naturalHeight)
  const blend = uniform(0)
  const aspect = uniform(1)
  const portrait = uniform(0)
  const reveal = uniform(0)
  const exposure = uniform(1)
  const bounds = uniform(1)
  const panelHeight = uniform(1)
  const bottom = uniform(0)
  const extent = uniform(1)
  const offset = uniform(0)
  const photoAspect = image.naturalWidth / image.naturalHeight
  const panel = portal ? (fit ? extent.min(bounds.mul(2 / photoAspect)) : extent) : panelHeight
  const width = mix(aspect, bounds, reveal)
  const height = mix(2, panel, reveal)
  const foot = mix(
    fit ? portrait.mul(0.28).sub(1) : float(-1),
    portal ? panel.mul(-0.5) : bottom,
    reveal,
  )
  const material = new MeshBasicNodeMaterial({ toneMapped: false, fog: false })
  const geometry = new PlaneGeometry(2, 2, 72, 30)
  const x = positionGeometry.x
  const y = positionGeometry.y
  const floor = step(0, y).oneMinus()
  const bend = x
    .mul(x)
    .mul(mix(0.28, 0.125, portrait))
    .mul(reveal)
  const depth = y.negate().max(0).mul(2.7)
  const slope = portrait.mul(0.125)
  const horizon = foot.negate().add(slope.mul(3))
  const lift = portal ? offset.mul(float(1).sub(bend.add(depth).div(3))) : float(0)
  material.positionNode = vec3(
    x.mul(width),
    y.max(0).mul(height).add(foot).sub(depth.mul(slope)).add(lift),
    bend.add(depth),
  )
  const fall = horizon.mul(depth).div(float(3).sub(bend).sub(depth).max(0.1)).div(height)
  const rough = y.lessThan(0).select(mx_noise_float(uv().mul(vec2(93, 450))), 0)
  const coord = vec2(x.mul(0.5).add(0.5), mix(y, fall, floor))
  const mirror = vec2(coord.x.sub(0.5).mul(fall.mul(height).div(horizon).add(1)).add(0.5), coord.y)
  const point = mix(coord, mirror.add(vec2(rough.mul(0.002), rough.mul(0.012))), floor)
  const scale = width.mul(2).div(height)
  const cover = (ratio: typeof scale) => vec2(ratio.min(1), ratio.reciprocal().min(1))
  const ratio = scale.div(photoAspect)
  const size = fit ? vec2(ratio.max(1), ratio.reciprocal().max(1)) : cover(ratio)
  const st = point.sub(0.5).mul(size).add(0.5)
  const bias = rough.mul(0.54).add(floor.mul(3.35))
  const border = st.sub(0.5).abs()
  const tint = vec3(colour.r, colour.g, colour.b)
  function flutedScreen() {
    // The fluted sides part as the next photograph rises. Measure the opening
    // against the image, so portraits and full-bleed screens keep their framing.
    const side = point.x.sub(0.5).mul(2)
    const span = size.x.max(1).reciprocal()
    const open = smoothstep(-1.38, -0.4, offset)
    const clear = span.min(mix(0.87, 0.94, portrait)).mul(exposure.mul(0.28).add(0.72))
    const distance = side.abs().sub(mix(0.15, clear, open))
    const glass = smoothstep(-0.02, 0.025, distance)
    const flute = distance
      .mul(float(19).sub(distance.mul(8)))
      .add(st.y.mul(0.48))
      .fract()
    const lens = flute.mul(flute)
    const fold = float(0.47).sub(distance.mul(0.24)).sub(lens.mul(0.14))
    const sample = vec2(mix(st.x, side.sign().mul(fold).add(0.5), glass), st.y)
    const blur = bias.add(glass.mul(lens.mul(2.6).add(distance.mul(4)).add(2.6)))
    const gain = mix(1, lens.mul(0.25).add(0.055), glass)
    const rim = smoothstep(0.91, 1, flute)
      .mul(glass)
      .mul(0.32)
      .add(smoothstep(0, 0.007, distance.abs()).oneMinus().mul(0.6))
    const gleam = mix(vec3(0.42, 0.23, 0.14), tint.add(vec3(0.11, 0.17, 0.16)), st.y)
    return base
      .sample(sample)
      .bias(blur)
      .rgb.mul(gain)
      .add(gleam.mul(rim))
      .mul(smoothstep(0.47, 0.51, border.y).oneMinus())
  }
  const still = portal
    ? flutedScreen()
    : base
        .sample(st)
        .bias(bias)
        .rgb.mul(smoothstep(0.47, 0.506, border.x.max(border.y)).oneMinus())
  let picture = still
  if (detail) {
    const detailRatio = scale.div(crop)
    const detailUV = point
      .sub(0.5)
      .mul(vec2(detailRatio.max(1), detailRatio.reciprocal().max(1)))
      .add(0.5)
    const d = detailUV.sub(0.5).abs()
    const aperture = smoothstep(0.49, 0.503, d.x.max(d.y)).oneMinus()
    const layer = mix(still.mul(0.095), detail.sample(detailUV).bias(bias).rgb, aperture)
    picture = mix(still, layer, blend)
  }
  const edge = smoothstep(portal ? 0.72 : mix(0.43, 0.67, portrait), 1.006, x.abs())
    .mul(reveal)
    .oneMinus()
  const shade = smoothstep(0, 0.18, y).mul(0.22).add(0.78)
  const line = smoothstep(0, 0.015, depth).oneMinus().mul(0.17)
  const reflection = picture
    .mul(rough.mul(0.04).add(0.39))
    .add(tint.mul(line))
    .mul(smoothstep(0, 0.57, fall).oneMinus())
  material.colorNode = mix(picture.mul(shade), reflection, floor)
    .mul(edge)
    .add(tint.mul(edge.oneMinus()).mul(0.028))
    .mul(exposure)
  const object = new Mesh(geometry, material)
  object.frustumCulled = false
  if (portal) {
    object.renderOrder = 1
    material.transparent = true
    material.opacityNode = edge
    material.depthTest = false
    material.depthWrite = false
    reveal.value = 1
  }
  let preview: Texture | undefined
  return {
    object,
    blend,
    reveal,
    exposure,
    offset,
    extent,
    resize(a: number) {
      const layout = casePanel(a, photoAspect, fit)
      aspect.value = a
      portrait.value = layout.portrait
      bounds.value = layout.width / 2
      panelHeight.value = layout.height
      bottom.value = layout.bottom
    },
    show(el: HTMLImageElement) {
      if (!detail || preview?.name === el.src) return
      preview?.dispose()
      preview = photo(el)
      preview.name = el.src
      detail.value = preview
      crop.value = el.naturalWidth / el.naturalHeight
    },
    dispose() {
      if (main !== source) main.dispose()
      empty?.dispose()
      preview?.dispose()
      material.dispose()
      geometry.dispose()
    },
  }
}
