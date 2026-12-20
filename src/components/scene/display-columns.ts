import * as THREE from 'three/webgpu'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {
  cameraPosition,
  normalGeometry,
  normalWorld,
  positionGeometry,
  positionWorld,
  smoothstep,
  uniform,
  vec3,
} from 'three/tsl'
import { createCrtRig } from './crt-rig'
import { createGrowth } from './growth'
import terminalAtlas from '../../../design/studies/screening/terminal.webp?inline'
import { createTerminalSignal } from './terminal-signal'

// LA6 hero layout: a precise asymmetric CRT installation. Each cabinet is a
// typed literal record [index, x, phoneX, phoneXSpread, widthFraction,
// widthBoost, height, baseOffset, z, yaw, roll, bankX, terminalSide]. x and z
// locate the centre of the FRONT surface, not the body centre. Only worldX,
// width, yaw and roll vary with the viewport; the rest is static. phoneX is the
// portrait rest position, phoneXSpread the legacy position the 16:9 aperture
// blends back to once the film spreads, and widthBoost widens the cabinet on
// narrow screens only (never with spread).
type Cabinet = {
  x: number
  phoneX: number
  phoneXSpread: number
  widthFraction: number
  widthBoost: number
  height: number
  baseOffset: number
  z: number
  yaw: number
  roll: number
  bankX: number
  terminalSide: number
}

const cabinets: readonly Cabinet[] = [
  // 0 tall left hanging
  {
    x: 0.118,
    phoneX: 0.087,
    phoneXSpread: 0.032,
    widthFraction: 0.11,
    widthBoost: 0.18,
    height: 3.98,
    baseOffset: 2.21,
    z: 1.3,
    yaw: 1.02,
    roll: -0.018,
    bankX: 0.1,
    terminalSide: 0,
  },
  // 1 lower left
  {
    x: 0.118,
    phoneX: 0.075,
    phoneXSpread: 0.048,
    widthFraction: 0.118,
    widthBoost: 0,
    height: 1.8,
    baseOffset: 0.05,
    z: 2.22,
    yaw: 0.91,
    roll: 0.012,
    bankX: 0.2,
    terminalSide: 0,
  },
  // 2 small left static
  {
    x: 0.222,
    phoneX: 0.181,
    phoneXSpread: 0.17,
    widthFraction: 0.078,
    widthBoost: 0.1,
    height: 1.69,
    baseOffset: 0.04,
    z: 2.05,
    yaw: 0.72,
    roll: 0.01,
    bankX: 2.35,
    terminalSide: 0,
  },
  // 3 upper right suspended
  {
    x: 0.89,
    phoneX: 0.908,
    phoneXSpread: 0.984,
    widthFraction: 0.082,
    widthBoost: 0.1,
    height: 1.38,
    baseOffset: 4.78,
    z: 1.4,
    yaw: -0.92,
    roll: 0.025,
    bankX: 1.5,
    terminalSide: 1,
  },
  // 4 middle right suspended
  {
    x: 0.768,
    phoneX: 0.802,
    phoneXSpread: 0.84,
    widthFraction: 0.078,
    widthBoost: 0.1,
    height: 1.38,
    baseOffset: 3.13,
    z: 2.25,
    yaw: -0.84,
    roll: 0.016,
    bankX: 0.78,
    terminalSide: 1,
  },
  // 5 large diagonal right
  {
    x: 0.863,
    phoneX: 0.932,
    phoneXSpread: 0.976,
    widthFraction: 0.11,
    widthBoost: 0.18,
    height: 4.04,
    baseOffset: 0.27,
    z: 2.34,
    yaw: -0.88,
    roll: -0.285,
    bankX: 0.68,
    terminalSide: 1,
  },
  // 6 cropped small far right
  {
    x: 0.972,
    phoneX: 1.11,
    phoneXSpread: 1.11,
    widthFraction: 0.102,
    widthBoost: 0,
    height: 2.38,
    baseOffset: 0.115,
    z: 3.05,
    yaw: -0.91,
    roll: -0.12,
    bankX: 2.6,
    terminalSide: 1,
  },
]

export function createDisplayColumns(onReady: () => void) {
  const group = new THREE.Group()
  group.name = 'display-columns'
  const floorY = -2.29
  // Cabinet body depth; compact cabinets sit shallower.
  const bodyDepth = 0.82
  const smallBodyDepth = 0.66
  const smallWidthFraction = 0.09
  // The screen fills most of the cabinet face; the shader adds bezel shading.
  const faceWidthFraction = 0.94
  const faceHeightFraction = 0.96
  // Slight forward tilt plus per-cabinet yaw/roll, applied as ZXY Euler order.
  const tiltX = -0.025
  // The screen sits a hair proud of the cabinet front so coplanar faces never
  // z-fight; the tube dome in the geometry adds the rest of the relief.
  const faceClearance = 0.004

  const unitBox = new RoundedBoxGeometry(1, 1, 1, 2, 0.055)
  const unitPlane = new THREE.PlaneGeometry(1, 1, 32, 36)
  // Node material so the studio-lit plastic and the vent slots are shaded in
  // one draw. All colour maths below stay in linear RGB.
  const caseMaterial = new MeshBasicNodeMaterial({ fog: false })
  unitBox.clearGroups()

  // Per-fragment world basis. normalWorld and positionWorld already include
  // the instance transform, so every cabinet orientation is lit correctly.
  const worldNormal = normalWorld.normalize()
  const viewDir = cameraPosition.sub(positionWorld).normalize()

  // Broad facing terms: camera-facing fill, ceiling-facing up, lateral sides.
  const fill = worldNormal.dot(viewDir).max(0)
  const up = worldNormal.y.max(0)
  const sideX = worldNormal.x.abs()

  // Darker down near the floor and toward the rear of each cabinet.
  const floorFade = smoothstep(-2.2, 0.3, positionWorld.y)
  const rearFade = smoothstep(-0.5, 0.42, positionGeometry.z)

  // Broad studio exposure for the dark charcoal moulded ABS.
  const shadeColor = vec3(0.003, 0.003, 0.0036)
  const litColor = vec3(0.024, 0.02, 0.017)
  const exposure = fill
    .mul(0.45)
    .add(up.mul(0.34))
    .add(sideX.mul(rearFade).mul(0.2))
    .add(0.16)
    .mul(rearFade.mul(0.45).add(0.55))
    .mul(floorFade)
    .clamp(0, 1)
  // Soft side panel fill so tall cabinets keep sculptural light on their flats.
  const sideFill = vec3(0.021, 0.017, 0.016)
    .mul(normalGeometry.x.abs().pow(2))
    .mul(rearFade.mul(0.72).add(0.28))
    .mul(floorFade.mul(0.7).add(0.3))
  const caseColor = shadeColor.add(litColor.sub(shadeColor).mul(exposure)).add(sideFill)

  // Warm overhead strip approximated by a camera-tracked half-vector so the
  // soft band follows the viewer and burns strongest on ceiling-facing
  // chamfers. Two lobes plus a broad distance pool keep it from reading as a
  // uniform specular line.
  const stripDir = vec3(0.22, 1, 0.4).normalize()
  const halfVec = stripDir.add(viewDir).normalize()
  const nh = worldNormal.dot(halfVec).max(0)
  const strip = nh.pow(24).mul(0.36).add(nh.pow(4).mul(0.1))
  const pool = smoothstep(4, 13, positionWorld.distance(vec3(0, 5, 4))).oneMinus()

  // Dim lateral studio panel: a restrained soft catch on the vertical front
  // quarter-rounds. |worldNormal.x| keys both sides; the front-region gate
  // keeps it on the leading edges and the height ramp softens it upward.
  const frontRegion = smoothstep(0.26, 0.5, positionGeometry.z)
  const lateral = smoothstep(0.35, 0.8, sideX)
    .mul(frontRegion)
    .mul(positionGeometry.y.mul(0.4).add(0.6))
    .mul(floorFade)

  // Narrow warm studio strip reflected on the rounded leading ABS edges: an
  // upper-side half-vector sweeps a thin catch across the front quarter-rounds
  // as the viewer moves. The side-normal band and front gate hold it on the
  // leading rounds; rearFade and floorFade keep the rear, floor and broad
  // flats very dark.
  const leadHalf = vec3(0.62, 0.6, 0.5).normalize().add(viewDir).normalize()
  const leadNh = worldNormal.dot(leadHalf).max(0)
  const leading = smoothstep(0.3, 0.72, sideX)
    .mul(frontRegion)
    .mul(leadNh.pow(14))
    .mul(rearFade)
    .mul(floorFade)

  // Faint blue-black bounce off the rear of the room.
  const bounce = worldNormal
    .dot(vec3(0, 0.25, -1).normalize())
    .max(0)
    .mul(floorFade)

  // Stable micro grain in the plastic from a cheap object-space hash: no
  // screen-space noise and no temporal crawl.
  const grain = positionGeometry
    .dot(vec3(12.9898, 78.233, 37.719))
    .sin()
    .mul(43758.5453)
    .fract()
    .sub(0.5)

  // Casing detail in local box space. Vent slots and a fine seam live only on
  // the side panels (normals running along local x). positionGeometry is the
  // unscaled local box in [-0.5, 0.5].
  const sideGate = normalGeometry.x.abs().greaterThan(0.98).select(1.0, 0.0)

  // Vent window in local space: z in [-0.34, 0.20], abs(y) < 0.375.
  const zWindow = smoothstep(-0.36, -0.34, positionGeometry.z).mul(
    smoothstep(0.2, 0.22, positionGeometry.z).oneMinus(),
  )
  const yWindow = smoothstep(0.35, 0.375, positionGeometry.y.abs()).oneMinus()

  // 28 rows stacked along y, 5 columns along z: horizontal slots.
  const cellY = positionGeometry.y.add(0.375).div(0.75).mul(28).fract().sub(0.5)
  const cellZ = positionGeometry.z.add(0.34).div(0.54).mul(5).fract().sub(0.5)
  const halfZ = 0.36
  const halfY = 0.3
  const slotWidth = smoothstep(halfZ - 0.06, halfZ, cellZ.abs()).oneMinus()
  const slotMask = smoothstep(halfY - 0.06, halfY, cellY.abs())
    .oneMinus()
    .mul(slotWidth)

  // Relative shading around each slot: a soft shadow above the opening and a
  // faint catch on the lip below it. Both multiply the base so nothing glows.
  const lipDist = cellY.negate().sub(halfY)
  const lipMask = smoothstep(0.0, 0.03, lipDist)
    .mul(smoothstep(0.06, 0.11, lipDist).oneMinus())
    .mul(slotWidth)
  const shadowDist = cellY.sub(halfY)
  const shadowMask = smoothstep(0.0, 0.03, shadowDist)
    .mul(smoothstep(0.06, 0.11, shadowDist).oneMinus())
    .mul(slotWidth)

  // One dark fine casing seam running down each side at local z = 0.28.
  const seamField = smoothstep(0.0, 0.014, positionGeometry.z.sub(0.28).abs())
    .oneMinus()
    .mul(sideGate)

  const ventWindow = zWindow.mul(yWindow).mul(sideGate)
  const ventField = slotMask.mul(ventWindow)
  const lipField = lipMask.mul(ventWindow)
  const shadowField = shadowMask.mul(ventWindow)

  const caseRgb = caseColor
    .add(vec3(1, 0.93, 0.85).mul(strip).mul(up).mul(pool))
    .add(vec3(0.6, 0.66, 0.78).mul(lateral).mul(0.08))
    .add(vec3(1, 0.85, 0.68).mul(leading).mul(0.15))
    .add(vec3(0.004, 0.006, 0.014).mul(bounce))
    .mul(vec3(1).sub(ventField.mul(0.82)))
    .mul(vec3(1).sub(shadowField.mul(0.3)))
    .mul(vec3(1).sub(seamField.mul(0.65)))
    .mul(vec3(1).sub(ventWindow.mul(0.12)))
    .mul(vec3(1).add(lipField.mul(0.4)))
    .mul(vec3(1).add(grain.mul(0.12)))

  caseMaterial.colorNode = caseRgb

  // Bulging CRT tube dome: the glass rises about 0.06 at the centre in Z and
  // eases back to almost flat toward the frame. UVs are left untouched.
  const facePositions = unitPlane.getAttribute('position')
  for (let i = 0; i < facePositions.count; i++) {
    // PlaneGeometry(1, 1) positions are already centered in [-0.5, 0.5].
    const cx = facePositions.getX(i) * 2
    const cy = facePositions.getY(i) * 2
    // Product of edge-flat profiles: 1 at the centre, 0 at the frame with zero
    // slope so the surface stays almost flat near the edges.
    const fx = (1 - cx * cx) * (1 - cx * cx)
    const fy = (1 - cy * cy) * (1 - cy * cy)
    facePositions.setZ(i, 0.06 * fx * fy)
  }
  facePositions.needsUpdate = true
  unitPlane.computeVertexNormals()

  const atlas = new THREE.TextureLoader().load(terminalAtlas, onReady)

  const count = cabinets.length
  const boundsAttribute = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)
  const sideAttribute = new THREE.InstancedBufferAttribute(
    new Float32Array(cabinets.map((cabinet) => cabinet.terminalSide)),
    1,
  )
  unitPlane.setAttribute('terminalBounds', boundsAttribute)
  unitPlane.setAttribute('terminalSide', sideAttribute)

  const signalGain = uniform(1)
  const screenMaterial = new MeshBasicNodeMaterial()
  // signalGain dims emission only; the shader keeps metal and glass untouched.
  screenMaterial.colorNode = createTerminalSignal(atlas, signalGain)

  const bodies = new THREE.InstancedMesh(unitBox, caseMaterial, count)
  bodies.name = 'cabinet-bodies'
  bodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const faces = new THREE.InstancedMesh(unitPlane, screenMaterial, count)
  faces.name = 'cabinet-faces'
  faces.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  group.add(bodies, faces)

  // Cabinets that hang from the ceiling and carry suspension cords.
  const hangingCabinets = [0, 3, 4] as const

  // Growth shares the suspension curves and the actual cabinet transforms.
  const rig = createCrtRig()
  rig.setViewport(1, 0)
  const growth = createGrowth(rig, cabinets, signalGain, onReady)
  group.add(rig.object, growth.object)

  // Reusable placement state. faceMounts[i] is the unit-scale matrix holding a
  // face's front-surface centre and orientation (no scale); widths[i] carries
  // that face's width. Both feed the body/screen placement here and the upcoming
  // wiring/glass stage. Every transform scratch is allocated once so reposition
  // never allocates in the animation loop.
  const faceMounts: THREE.Matrix4[] = []
  for (let i = 0; i < count; i++) {
    faceMounts.push(new THREE.Matrix4())
  }
  const widths = new Float32Array(count)
  const placementEuler = new THREE.Euler()
  const placementQuat = new THREE.Quaternion()
  const backAxis = new THREE.Vector3()
  const scaleScratch = new THREE.Vector3()
  const bodyScratch = new THREE.Matrix4()
  const faceScratch = new THREE.Matrix4()

  // Face bounds depend only on the viewport, so the caller passes writeBounds
  // and spread-only moves skip the attribute write and its GPU upload.
  const reposition = (weight: number, aspect: number, spread: number, writeBounds: boolean) => {
    const halfFov = Math.tan(((38 + 22 * weight) * Math.PI) / 360)
    const zCamera = Math.max(15.5, 1 + 3.7 / (halfFov * aspect))
    // Once the film starts the cabinets slide outward without scaling so the
    // 16:9 aperture stays clear at 1440x810 and on phone. The opening
    // approximates the projected half-width of the active film minus the inset
    // of the nearest monitor.
    const opening = THREE.MathUtils.clamp(0.146 / (aspect * halfFov) - 0.165, 0.05, 0.27)
    // On phone every cabinet turns more frontal and flattens its roll.
    const yawScale = 1 - 0.35 * weight
    const rollScale = 1 - 0.55 * weight
    for (let i = 0; i < count; i++) {
      const {
        x,
        phoneX,
        phoneXSpread,
        widthFraction,
        widthBoost,
        height,
        baseOffset,
        z,
        yaw: baseYaw,
        roll: baseRoll,
        bankX,
        terminalSide,
      } = cabinets[i]!
      const yaw = baseYaw * yawScale
      const roll = baseRoll * rollScale
      // Portrait rest uses the tightened phoneX; as the film spreads the
      // aperture blends back to the legacy phoneX so the 16:9 opening stays as
      // open as before. The width boost keys on weight only, never spread.
      const phoneLayout = THREE.MathUtils.lerp(phoneX, phoneXSpread, spread)
      const span = 2 * (zCamera - z) * aspect * halfFov
      const sign = terminalSide === 1 ? 1 : -1
      const worldX =
        0.24 -
        (zCamera - z) * 0.013 +
        (THREE.MathUtils.lerp(x, phoneLayout, weight) - 0.5 + sign * opening * spread) * span
      const width = span * widthFraction * (1 + widthBoost * weight)
      const faceWidth = width * faceWidthFraction
      const faceHeight = height * faceHeightFraction
      const cabDepth = widthFraction < smallWidthFraction ? smallBodyDepth : bodyDepth
      const centerY = floorY + baseOffset + height / 2

      // Front-surface centre and orientation. x and z are the front centre, so
      // the mount is placed there directly with the ZXY tilt/yaw/roll Euler.
      placementEuler.set(tiltX, yaw, roll, 'ZXY')
      placementQuat.setFromEuler(placementEuler)
      const mount = faceMounts[i]!
      mount.makeRotationFromQuaternion(placementQuat)
      mount.setPosition(worldX, centerY, z)
      widths[i] = width

      // Rotated local axes: -Z runs from the front centre back into the cabinet.
      const back = backAxis.set(0, 0, -1).applyQuaternion(placementQuat)
      const halfDepth = cabDepth / 2

      // Body centre sits depth/2 behind the front centre so its front face lands
      // on the declared front surface.
      const bodyMatrix = bodyScratch.copy(mount)
      bodyMatrix.setPosition(
        worldX + back.x * halfDepth,
        centerY + back.y * halfDepth,
        z + back.z * halfDepth,
      )
      bodyMatrix.scale(scaleScratch.set(width, height, cabDepth))
      bodies.setMatrixAt(i, bodyMatrix)

      // The screen fills most of the face and sits a hair proud of the cabinet
      // front so the coplanar faces never z-fight.
      const faceMatrix = faceScratch.copy(mount)
      faceMatrix.setPosition(
        worldX - back.x * faceClearance,
        centerY - back.y * faceClearance,
        z - back.z * faceClearance,
      )
      faceMatrix.scale(scaleScratch.set(faceWidth, faceHeight, 1))
      faces.setMatrixAt(i, faceMatrix)

      if (writeBounds) {
        boundsAttribute.setXYZW(i, faceWidth, faceHeight, bankX, baseOffset)
      }
    }
    if (writeBounds) {
      boundsAttribute.needsUpdate = true
    }
    // Suspension cords track the hanging cabinets on every layout move,
    // spread changes included.
    for (const hanging of hangingCabinets) {
      rig.place(hanging, faceMounts[hanging]!, widths[hanging]!, cabinets[hanging]!.height)
    }
    growth.place(faceMounts, widths, weight, spread)
    bodies.instanceMatrix.needsUpdate = true
    faces.instanceMatrix.needsUpdate = true
    bodies.computeBoundingSphere()
    faces.computeBoundingSphere()
  }

  // Initialize at the default weight/aspect/spread so the instances are valid
  // even when the first setViewport call matches the defaults.
  reposition(0, 1, 0, true)

  queueMicrotask(onReady)

  let disposed = false
  const dispose = () => {
    if (disposed) return
    disposed = true
    bodies.dispose()
    faces.dispose()
    unitBox.dispose()
    unitPlane.dispose()
    caseMaterial.dispose()
    screenMaterial.dispose()
    rig.dispose()
    growth.dispose()
    atlas.dispose()
    group.clear()
  }

  let lastWeight = 0
  let lastAspect = 1
  let lastSpread = 0
  return {
    object: group,
    growth,
    setViewport(weight: number, aspect: number, spread: number) {
      const viewportChanged = lastWeight !== weight || lastAspect !== aspect
      if (!viewportChanged && lastSpread === spread) return
      lastWeight = weight
      lastAspect = aspect
      lastSpread = spread
      // The wiring rig rescales on any viewport or spread change: the leads
      // widen so they stay clear when the cabinets spread around the film.
      rig.setViewport(aspect, weight, spread)
      reposition(weight, aspect, spread, viewportChanged)
    },
    setSignalGain(value: number) {
      signalGain.value = value
    },
    dispose,
  }
}
