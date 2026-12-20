import {
  ImageLoader,
  Texture,
  Mesh,
  MeshBasicNodeMaterial,
  TextureLoader,
  SRGBColorSpace,
} from 'three/webgpu'
import { createCurvedDisplay } from './curved-display'
import {
  cos,
  fract,
  Fn,
  If,
  mix,
  mx_noise_float,
  screenSize,
  screenUV,
  sin,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl'

// Recollection, MainVisualWorld/Contents/Thumbnail (MIT, see /third-party/recollection.txt).
export function createProjectScreen(
  url: string,
  works: { url?: string; aspect: number; scale: number }[],
  onBannerReady: () => void,
) {
  const position = uniform(0),
    crossing = uniform(0),
    lens = uniform(0),
    portrait = uniform(0),
    loaded = uniform(0),
    tiltX = uniform(0),
    tiltY = uniform(0)
  const map = new Texture()
  map.colorSpace = SRGBColorSpace
  const photo = texture(map)

  let disposed = false

  async function loadEnvironment() {
    const image = await new ImageLoader().loadAsync(url)
    if (!disposed) {
      map.image = image
      map.needsUpdate = true
    }
  }
  // Only the two neighbouring works are sampled, independent of portfolio size.
  const loader = new TextureLoader()
  // A null entry holds the background after both attempts until the next selection.
  const images = new Map<string, Texture<HTMLImageElement> | null>()
  function bannerTexture(url: string, retry = true) {
    const cached = images.get(url)
    if (cached !== undefined) return cached
    const image = loader.load(url, onBannerReady, undefined, () => {
      if (disposed) return
      image.dispose()
      if (retry) {
        images.delete(url)
        bannerTexture(url, false)
      } else {
        images.set(url, null)
        onBannerReady()
      }
    })
    image.colorSpace = SRGBColorSpace
    images.set(url, image)
    return image
  }
  function slide() {
    const empty = new Texture()
    empty.colorSpace = SRGBColorSpace
    return {
      empty,
      sampler: texture(empty),
      ratio: uniform(1),
      scale: uniform(1),
      active: uniform(0),
    }
  }
  const current = slide(),
    next = slide()
  function bind(slot: typeof current, index: number, reveal: number) {
    const work = works[index]
    const image = reveal > 0 && work?.url ? bannerTexture(work.url) : undefined
    const ready = image && image.version > 0
    slot.sampler.value = ready ? image : slot.empty
    slot.active.value = ready ? 1 : 0
    slot.ratio.value = ready ? work!.aspect : 1
    slot.scale.value = work?.scale ?? 1
  }
  const projected = uv(),
    screen = uv().sub(0.5),
    fade = fract(position),
    travel = vec2(0.39, -0.105),
    // The reel peels away from the left. Paging advances from the right.
    // Both surfaces share a diagonal in view space even as the camera rolls.
    axis = screenUV.x.sub(screenUV.y.sub(0.5).mul(0.16)),
    peel = axis.sub(crossing.mul(1.48).sub(0.24)),
    filmOpacity = smoothstep(-0.09, 0.09, peel),
    seam = axis.add(fade.mul(1.52).sub(1.26)),
    entering = crossing.lessThan(1),
    progress = entering.select(crossing, fade),
    strength = progress.mul(progress.oneMinus()).mul(4),
    // Keep the glint just inside the exposed side of the reel.
    distance = entering.select(peel.add(0.055), seam),
    grain = mx_noise_float(vec2(projected.x.mul(13).add(position), projected.y.mul(2.4))),
    ripple = grain.mul(0.055),
    fold = distance.add(ripple),
    reveal = smoothstep(-0.064, 0.064, seam.add(ripple)),
    band = smoothstep(0, 0.112, fold.abs()).oneMinus().mul(strength),
    ridge = smoothstep(0, 0.036, fold.abs()).oneMinus(),
    normal = vec2(grain.mul(0.009).add(0.011), grain.mul(-0.022).sub(0.005))
      .mul(ridge.add(0.4))
      .mul(band)
      .mul(portrait.mul(-0.48).add(1))

  function sampleSlide(offset: typeof fade, slot: typeof current) {
    const coord = projected.add(travel.mul(offset))
    const ratio = slot.ratio.reciprocal().mul(32.4 / 5.75)
    const fit = vec2(ratio.max(1), ratio.reciprocal().max(1))
    const warped = screen.add(normal.mul(entering.select(-0.56, offset)))
    const point = warped
      .mul(fit)
      .div(mix(slot.scale, 1, portrait))
      .add(0.5)
      .add(travel.mul(offset))
    const edge = point.sub(0.5).abs()
    const border = smoothstep(0.45, 0.5, edge.x.max(edge.y)).oneMinus()
    const samplePoint = point.toVar()
    If(tiltX.abs().add(tiltY.abs()).greaterThan(0.0001), () => {
      const local = point.sub(vec2(0.6, 0.39))
      const mask = smoothstep(-0.02, 0.08, point.y.sub(point.x.mul(0.26).add(0.22))).mul(
        smoothstep(0, 0.07, point.x.min(point.x.oneMinus()).min(point.y.oneMinus())),
      )
      const perspective = tiltX.mul(local.x).mul(0.085).add(tiltY.mul(local.y).mul(0.04)).add(1)
      const shifted = local
        .add(vec2(tiltX.mul(local.y).mul(-0.065), tiltY.mul(local.y).mul(0.025)))
        .div(perspective)
      samplePoint.addAssign(shifted.sub(local).mul(mask))
    })
    const bound = point.clamp(0, 1)
    const mirrored = vec2(1).sub(point.mul(0.5).fract().mul(2).sub(1).abs())
    const wing = slot.sampler
      .sample(mix(bound, mirrored, 0.6))
      .rgb.mul(smoothstep(0, 0.4, point.sub(bound).length()).oneMinus().mul(0.25).add(0.035))
    const rgb = slot.active
      .greaterThan(0)
      .select(mix(wing, slot.sampler.sample(samplePoint).rgb, border), photo.sample(coord).rgb)
      .toVar()
    // Recollection's sceneMixer crest, sampled on the moving glass itself.
    // Only the selected panorama bends. The titles and incoming page stay sharp.
    if (slot === current) {
      If(lens.greaterThan(0).and(lens.lessThan(1.02)).and(slot.active.greaterThan(0)), () => {
        const centre = vec2(0.5, 0.43)
        const diagonal = centre.oneMinus().mul(screenSize).length()
        const ray = screenUV.sub(centre).mul(screenSize).div(diagonal)
        const radius = ray.length().max(0.0001)
        const direction = ray.div(radius)
        // Ease into the width limit without a jump in the speed of the crest.
        const limit = 0.33
        const knee = 0.12
        const spread = lens.min(limit + knee)
        const shoulder = spread.sub(limit - knee).max(0)
        const width = spread.sub(shoulder.mul(shoulder).div(4 * knee))
        const depth = lens.sub(radius)
        const crest = sin(smoothstep(0, width.mul(2), depth).mul(2 * Math.PI)).max(0)
        const strength = smoothstep(0.22, 1.02, lens)
          .oneMinus()
          .mul(smoothstep(0, 0.12, lens))
        const wave = crest.mul(strength)
        const normal = direction.mul(vec2(slot.ratio.reciprocal(), -1))
        const bend = samplePoint.sub(normal.mul(wave).mul(width).mul(1.32))
        const fringe = normal.mul(wave).mul(grain.mul(0.012).add(0.014))
        const glass = vec3(
          slot.sampler.sample(bend.add(fringe)).r,
          slot.sampler.sample(bend).g,
          slot.sampler.sample(bend.sub(fringe)).b,
        )
        const silver = glass.dot(vec3(0.299, 0.587, 0.114))
        const rim = smoothstep(0, 0.018, depth.abs()).oneMinus().mul(strength)
        const glint = smoothstep(0.989, 1, direction.x).mul(rim)
        rgb.assign(
          mix(rgb, mix(glass, silver, wave.mul(0.38)), smoothstep(0, 0.14, wave).mul(border)),
        )
        rgb.addAssign(vec3(0.94, 0.32, 0.084).mul(glint))
      })
    }
    // per-slide shade: taper travels with image before the crossfade
    return rgb.mul(smoothstep(0.1, 0.51, edge.x).oneMinus())
  }
  const material = new MeshBasicNodeMaterial({ fog: false, toneMapped: false })
  material.colorNode = Fn(() => {
    const picture = mix(sampleSlide(fade, current), sampleSlide(fade.sub(1), next), reveal)
    // Interference follows the moving fold. At rest only the curved
    // glass catches light, leaving the photograph itself ungraded.
    const phase = grain.mul(4.5).add(projected.y.mul(3.6)).add(position.mul(1.38))
    const tint = mix(vec3(0.32, 0.94, 0.84), vec3(0.9, 0.57, 0.82), cos(phase).mul(0.5).add(0.5))
    const crest = smoothstep(0, 0.006, fold.abs()).oneMinus()
    const trace = smoothstep(0, 0.003, fold.add(ripple).add(0.018).abs()).oneMinus()
    const light = tint
      .mul(band)
      .mul(crest.mul(0.17).add(trace.mul(0.097)).add(ridge.mul(0.054)).add(0.027))
    const rim = smoothstep(0.42, 0.505, screen.y.abs()).mul(
      smoothstep(0.01, 0.16, screen.x.abs()).mul(smoothstep(0.12, 0.28, screen.x.abs()).oneMinus()),
    )
    const glass = tint.mul(rim).mul(0.022)
    return picture
      .mul(0.82)
      .mul(smoothstep(0, 0.8, screen.y.abs()).oneMinus())
      .add(light)
      .add(glass)
      .mul(loaded)
  })()
  const mesh = new Mesh(createCurvedDisplay(), material)
  mesh.frustumCulled = false
  return {
    mesh,
    crossing,
    lens,
    filmOpacity,
    loadEnvironment,
    cover(src: string) {
      for (const texture of images.values()) {
        if (texture?.image?.src === src) return texture
      }
    },
    bannerReady(index: number) {
      const url = works[index]?.url
      const image = url && bannerTexture(url)
      return !image || image.version > 0
    },
    preload(index: number) {
      const url = works[index]?.url
      if (!url) return
      if (images.get(url) === null) images.delete(url)
      bannerTexture(url)
    },
    frame(value: number, weight: number, reveal: number, tx = 0, ty = 0) {
      const index = Math.floor(value)
      bind(current, index, reveal)
      bind(next, index + 1, reveal)
      position.value = value
      portrait.value = weight
      loaded.value = reveal
      tiltX.value = tx
      tiltY.value = ty
    },
    dispose() {
      disposed = true
      for (const image of images.values()) image?.dispose()
      images.clear()
      current.empty.dispose()
      next.empty.dispose()
      map.dispose()
      mesh.geometry.dispose()
      material.dispose()
    },
  }
}
