import type { Node, Texture } from 'three/webgpu'
import {
  abs,
  attribute,
  color,
  dFdx,
  dFdy,
  exp,
  float,
  fwidth,
  instanceIndex,
  min,
  mix,
  normalView,
  pow,
  positionViewDirection,
  smoothstep,
  texture,
  time,
  uv,
  vec2,
  vec3,
} from 'three/tsl'

const terminalSlotCount = 26

function rand2(p: Node<'vec2'>) {
  return p.dot(vec2(12.9898, 78.233)).sin().mul(43758.5453).fract()
}

// Reads the instanced screen attributes from the shared unitPlane geometry:
// terminalBounds carries (width, height, offsetX, offsetY) per cabinet face,
// terminalSide is the wing side (0 left, 1 right).
export function createTerminalSignal(
  atlas: Texture,
  signalGain: Node<'float'>,
  fullscreenBounds?: Node<'vec4'>,
) {
  const bounds = fullscreenBounds ?? attribute('terminalBounds', 'vec4')
  const side = fullscreenBounds ? float(0) : attribute('terminalSide', 'float')
  const index = fullscreenBounds ? float(0) : float(instanceIndex)

  const t = time.add(side.mul(6))
  const colStart = side.mul(3)

  // ---- historical CRT UV: barrel warp, derivative-filtered atlas sampling
  const centered = uv().sub(0.5)
  const dc = centered.mul(centered)
  const tubeUV = fullscreenBounds
    ? uv()
    : vec2(
        centered.x.mul(dc.y.mul(0.3 * 0.25).add(1)),
        centered.y.mul(dc.x.mul(0.4 * 0.25).add(1)),
      ).add(0.5)
  const edge = tubeUV.min(tubeUV.oneMinus())
  const pixel = fwidth(tubeUV).max(vec2(0.00001))
  const rim = smoothstep(0, pixel.x, edge.x).mul(smoothstep(0, pixel.y, edge.y))

  // Grid density eased slightly from the original 9.5/4.75.
  const rawGx = tubeUV.x.mul(bounds.x).add(bounds.z).mul(8.7).add(colStart)
  const rawGy = float(24).sub(tubeUV.y.mul(bounds.y).add(bounds.w).mul(4.65))

  const gx = rawGx.mod(80).add(80).mod(80)
  const gy = rawGy.mod(24).add(24).mod(24)

  const uvG = vec2(gx.floor(), gy.floor())
  const uvGx = uvG.x
  const uvGy = uvG.y

  const fracX = gx.fract()
  const fracY = gy.fract()

  // ---- historical LA6 signal: plasma, scrolling text with cursor, jitter
  const somePlasma = () => {
    const x = rawGx.floor().add(0.5).div(52)
    const y = float(24).sub(rawGy.floor().add(0.5)).div(32)

    let c: Node<'float'> = float(0.0)

    c = c.add(x.mul(0.5).add(t.div(5.0)).sin().mul(0.7))
    c = c.add(y.mul(1.6).add(t.div(5.0)).sin().mul(3.0))

    const phaseY = y.mul(t.mul(0.5).sin()).add(x.mul(t.mul(0.2).cos()))
    c = c.add(phaseY.mul(10.0).add(t.mul(0.5)).sin().mul(1.0))

    const cx = x.add(t.mul(0.5).sin().mul(0.5))
    const cy = y.add(t.mul(0.25).cos().mul(0.5))

    const r1 = cx.mul(cx).mul(100.0).add(cy.mul(cy).mul(100.0)).add(1.0).sqrt()
    const r2 = cx.mul(cx).mul(75.0).add(cy.mul(cy).mul(25.0)).add(1.0).sqrt()
    const r3 = cx.mul(cx).mul(256.0).add(cy.mul(cy).mul(25.0)).add(1.0).sqrt()

    c = c.add(r1.add(t).sin().mul(0.4))
    c = c.add(r2.add(t).sin().mul(0.9))
    c = c.add(r3.add(t).sin().mul(-1.4))

    c = c.add(y.mul(0.5).add(x).add(t.sin()).sin().mul(0.3))

    const envelope = float(terminalSlotCount)
      .mul(float(0.5).add(c.sin().mul(0.499)))
      .mul(float(0.7).add(t.sin().mul(0.3)))

    return envelope.min(terminalSlotCount - 0.001)
  }

  const textLines = () => {
    const wt = float(5.0).mul(t.add(t.mul(1.4).sin().mul(0.5)).add(t.mul(2.9).sin().mul(0.2)))

    const uvGt = uvG.add(vec2(0.0, wt.floor()))
    const ll = rand2(vec2(uvGt.y, -1.0)).mul(80.0)

    const cursorX = min(ll, wt.fract().mul(80.0)).floor()

    const lastRow = uvGy.greaterThan(float(22.0))
    const cursorEq = uvGx.equal(cursorX)
    const cursorGreater = uvGx.greaterThan(cursorX)

    const r = rand2(uvGt)

    const gap = uvGt.x.greaterThan(float(5.0)).and(r.lessThan(float(0.075)))
    const beyond = uvGt.x.max(float(5.0)).greaterThan(ll)
    const textVal = gap.or(beyond).select(float(0.0), r.mul(terminalSlotCount - 2).add(2.0))

    return lastRow.select(
      cursorEq.select(float(2.0), cursorGreater.select(float(0.0), textVal)),
      textVal,
    )
  }

  const prog = t.mul(0.5).sin()

  const jitterVal = rand2(uvG.mul(t))
    .mul(terminalSlotCount)
    .min(terminalSlotCount - 0.001)

  const plasmaVal = somePlasma()
  const textVal = textLines()

  const val = prog
    .lessThan(float(-0.1))
    .select(plasmaVal, prog.lessThan(float(0.1)).select(jitterVal, textVal))

  // ---- calligraphic diagonal swath ----
  // Face-local coords in [-1, 1]; the slow diagonal wanders across every
  // face and its crest re-voices blank cells with dense glyphs.
  const p = uv().sub(0.5).mul(2)
  const centerline = p.x
    .mul(0.39)
    .add(p.x.mul(2.4).add(t.mul(0.62)).add(index).sin().mul(0.17))
    .add(t.mul(0.55).add(index).sin().mul(0.13))
  const swathDist = abs(p.y.sub(centerline))
  const swath = float(1).sub(smoothstep(0.035, 0.46, swathDist))
  const swathCore = float(1).sub(smoothstep(0.02, 0.24, swathDist))

  const groundIndex = val
    .ceil()
    .sub(1.0)
    .max(0.0)
    .min(terminalSlotCount - 1)
  // Dense glyphs 6..24 picked from the existing per-cell seed replace empty
  // cells while the swath passes; they sample the same atlas in place.
  const denseIndex = rand2(uvG)
    .mul(terminalSlotCount - 7)
    .add(6)
    .floor()
    .min(terminalSlotCount - 1)
  const glyphIndex = swath
    .greaterThan(float(0.02))
    .and(groundIndex.lessThan(float(2)))
    .select(denseIndex, groundIndex)

  const glyph = vec2(glyphIndex.add(fracX).div(terminalSlotCount), float(1.0).sub(fracY))

  const continuousAtlasUV = vec2(rawGx.div(terminalSlotCount), rawGy.negate())
  const sampled = texture(atlas, glyph).grad(dFdx(continuousAtlasUV), dFdy(continuousAtlasUV)).r

  const plasmaGain = smoothstep(0.2, 0.68, plasmaVal.div(terminalSlotCount))
  const gain = prog.lessThan(-0.1).select(plasmaGain, float(1))

  // Real scanlines everywhere; fwidth keeps them clean at distance.
  const scanPhase = tubeUV.y.mul(bounds.y.mul(45))
  const scanContrast = smoothstep(0.2, 0.49, fwidth(scanPhase)).oneMinus().mul(0.1)
  const scan = scanPhase
    .mul(2 * Math.PI)
    .cos()
    .mul(scanContrast)
    .add(0.9)

  // ---- rolled-corner glass silhouette: superellipse in face-local uv ----
  const ax = abs(p.x).div(0.913)
  const ay = abs(p.y).div(0.925)
  const d = pow(pow(ax, 6).add(pow(ay, 6)), 1 / 6)
  const glassMask = float(1).sub(smoothstep(0.988, 1.005, d))

  // ---- emission: historical green ground, mint/ivory swath crest ----
  const isStaticFace = instanceIndex.equal(2)
  const swathTint = mix(color('#78ffc2'), color('#7dffe4'), swath.mul(0.6))
  const emissionColor = mix(swathTint, color('#fff9d6'), swathCore.mul(0.7))
  // Peak linear emission factor 3 at the crest; the vignette dims the stroke
  // toward the rolled edges so it never reads as a solid bright stripe.
  const vignette = float(1).sub(smoothstep(0.6, 1.0, d))
  const swathGain = swath
    .mul(2.4)
    .add(swathCore.mul(1.3))
    .add(gain.mul(0.18))
    .mul(vignette.mul(0.6).add(0.4))
  const glyphEmission = emissionColor.mul(sampled).mul(rim).mul(scan).mul(swathGain)
  if (fullscreenBounds) return vec3(0.002, 0.008, 0.006).add(glyphEmission.mul(signalGain))

  // Cabinet 2 is the spare set: teal-white TV static with a super thin
  // horizontal sync line instead of glyphs. The noise is hashed in-shader,
  // no extra texture lookups.
  const staticFrame = t.mul(18).floor()
  const staticNoise = rand2(tubeUV.mul(vec2(320, 240)).add(staticFrame.mul(0.618)))
  const staticColor = mix(vec3(0.02, 0.13, 0.12), vec3(0.88, 1.0, 0.96), staticNoise)
  const syncPos = t.mul(0.09).fract()
  const syncDist = abs(tubeUV.y.sub(syncPos))
  const syncLine = float(1).sub(smoothstep(0, fwidth(tubeUV.y).mul(1.2), syncDist))
  const staticEmission = rim
    .mul(scan)
    .mul(staticColor.mul(0.19))
    .add(
      rim
        .mul(syncLine)
        .mul(vec3(0.72, 1.0, 0.95))
        .mul(0.42),
    )

  // signalGain dims emission only, never the glass or the metal.
  const screenEmission = isStaticFace.select(staticEmission, glyphEmission).mul(signalGain)

  // ---- dark smoked green glass with edge roll-off, contact shading and
  // faint mint halation. The contact term darkens the inner tube where it
  // recesses against the frame, keeping the black from washing out.
  const innerRoll = smoothstep(0.5, 1.0, d)
  const contactRoll = smoothstep(0.93, 1.0, d)
  const glassBase = vec3(0.004, 0.016, 0.014)
    .mul(float(1).sub(innerRoll.mul(0.7)))
    .mul(float(1).sub(contactRoll.mul(0.4)))
    .mul(scan.mul(0.3).add(0.7))
  const halationSource = isStaticFace.select(float(0), sampled)
  const halation = vec3(0.01, 0.045, 0.036)
    .mul(halationSource)
    .mul(float(0.35).add(innerRoll.mul(0.65)))
    .mul(0.32)

  // ---- localized curved reflection: a warm-white glint that follows the
  // superellipse curve on the upper arc only. It drifts with the view
  // direction and fades past the inner corner, never a solid full-width band.
  const vd = positionViewDirection.normalize()
  const innerDir = float(1).sub(side.mul(2)) // +1 left wing, -1 right wing: toward room centre
  // Horizontal drift of the stripe per wing and view angle.
  const offset = p.x
    .mul(innerDir)
    .sub(float(0.41).add(vd.x.mul(0.43).mul(innerDir).add(vd.y.mul(0.2))))
  // Gaussian falloff along the tube, gated to the upper arc.
  const region = offset
    .mul(offset)
    .mul(-10)
    .exp()
    .mul(smoothstep(float(0.58), float(0.82), p.y))
  // Radial distance from the curved glint line, shifted slightly by view.
  const dist = abs(d.sub(float(0.942).add(vd.y.mul(0.055)).sub(offset.mul(0.032))))
  const grazing = float(1).sub(abs(normalView.dot(vd)).clamp(float(0), float(1)))
  // Tight bright core plus a short soft halo.
  const highlight = dist
    .mul(-92)
    .exp()
    .mul(float(0.38).add(grazing.mul(0.55)))
    .add(dist.mul(-21).exp().mul(0.065))
  const glassGlint = vec3(1, 0.83, 0.68).mul(highlight).mul(region)

  // Very subtle localized cool reflected spill near the lower glass, replacing
  // the old continuous grey band along the bottom.
  const dxs = p.x.sub(float(0.5).mul(innerDir))
  const dys = p.y.add(float(0.78))
  const coolSpill = vec3(0.5, 0.6, 0.75).mul(exp(dxs.mul(dxs).add(dys.mul(dys)).mul(-14)).mul(0.05))

  // ---- near-black graphite bevel surround with a faint occlusion seam ----
  const topLight = smoothstep(-1.0, 1.0, p.y)
  const frameColor = vec3(0.016, 0.014, 0.012).mul(float(0.55).add(topLight.mul(0.5)))
  // Thin dark occlusion seam where glass meets the frame; no glowing brass lip.
  const seamBand = smoothstep(1.004, 1.014, d).mul(float(1).sub(smoothstep(1.016, 1.032, d)))
  // Four screw heads near absolute p = (±.923, ±.93); distances are physical
  // via bounds so the hardware reads the same size on every cabinet.
  const halfB = vec2(bounds.x, bounds.y).mul(0.5)
  const physP = p.mul(halfB)
  const csx = float(0.923).mul(halfB.x)
  const csy = float(0.93).mul(halfB.y)
  const screwDist = abs(physP).sub(vec2(csx, csy)).length()
  const screwR = 0.02
  const screwHead = float(1).sub(smoothstep(screwR * 0.8, screwR, screwDist))
  const recessRing = float(1).sub(smoothstep(screwR * 1.05, screwR * 1.7, screwDist))
  const screwCore = float(1).sub(smoothstep(screwR * 0.2, screwR * 0.38, screwDist))
  const frameShaded = frameColor.mul(float(1).sub(recessRing.mul(0.55)))
  const screwMetal = vec3(0.17, 0.16, 0.15).mul(float(0.5).add(topLight.mul(0.35)))
  const frameLayer = mix(
    mix(frameShaded, screwMetal, screwHead),
    vec3(0.008, 0.008, 0.009),
    screwCore,
  ).mul(float(1).sub(seamBand.mul(0.7)))

  // ---- composite: glass inside the superellipse, hardware outside ----
  const glassLayer = glassBase.add(halation).add(glassGlint).add(coolSpill)
  const outside = float(1).sub(glassMask)
  return frameLayer.mul(outside).add(glassLayer.mul(glassMask)).add(screenEmission.mul(glassMask))
}
