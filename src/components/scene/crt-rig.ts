import * as THREE from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Physical wiring for the suspended CRT cabinets: exactly two draws and no
// lights of any kind. Draw A is one InstancedMesh of identical steel
// suspension cords; draw B is one merged static mesh of black rubber power
// leads. Every highlight is baked into vertex colors at build time, so the
// animation loop only ever moves matrices (draw A) or scales X (draw B).

// Cabinets 0, 3 and 4 hang; each carries two cords. Slots stay stable so
// place() never reallocates.
const hangingOrder: readonly number[] = [0, 3, 4]

// Floor height shared with display-columns; leads authored at 16:9 rest on it.
const floorY = -2.29
const coilY = floorY + 0.055

type LeadPoint = readonly [number, number, number]

export function createCrtRig() {
  const object = new THREE.Group()
  object.name = 'crt-rig'

  // ---- Draw A: suspension cords -------------------------------------------
  // One cord geometry: a long slender shaft plus stepped plug cylinders at the
  // cabinet end, merged into a single indexed buffer.
  const cordSegment = (radius: number, length: number, y: number) => {
    const geo = new THREE.CylinderGeometry(radius, radius, length, 8)
    geo.translate(0, y, 0)
    return geo
  }
  const cordParts = [
    cordSegment(0.014, 10, 5.1),
    cordSegment(0.065, 0.09, 0.04),
    cordSegment(0.041, 0.16, 0.15),
    cordSegment(0.027, 0.08, 0.26),
  ]
  const cordGeometry = mergeGeometries(cordParts)!
  for (const part of cordParts) part.dispose()

  // Steel base with a warm streak running vertically wherever the lateral
  // normals face the key direction; the caps stay dark.
  const cordPositions = cordGeometry.getAttribute('position')
  const cordNormals = cordGeometry.getAttribute('normal')
  const cordColors = new Float32Array(cordPositions.count * 3)
  const steelBase = new THREE.Color(0x38322a)
  const steelLit = new THREE.Color(0xc5aa8b)
  const cordTint = new THREE.Color()
  const keyX = -0.62
  const keyZ = 0.78
  for (let i = 0; i < cordPositions.count; i++) {
    const nx = cordNormals.getX(i)
    const nz = cordNormals.getZ(i)
    const lateral = Math.min(1, Math.hypot(nx, nz))
    const streak = Math.pow(Math.max(0, nx * keyX + nz * keyZ), 5) * lateral
    // Strongest along the shaft, easing off toward the plug end.
    const reach = 0.3 + 0.7 * THREE.MathUtils.smoothstep(cordPositions.getY(i), 0.35, 3)
    cordTint.copy(steelBase).lerp(steelLit, streak * reach)
    cordColors[i * 3] = cordTint.r
    cordColors[i * 3 + 1] = cordTint.g
    cordColors[i * 3 + 2] = cordTint.b
  }
  cordGeometry.setAttribute('color', new THREE.Float32BufferAttribute(cordColors, 3))

  const cordMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
  const cords = new THREE.InstancedMesh(cordGeometry, cordMaterial, hangingOrder.length * 2)
  cords.name = 'suspension-cords'
  // Instances live far above the cabinets and move with the layout; skipping
  // culling avoids bounding-sphere churn on every reposition.
  cords.frustumCulled = false
  cords.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  object.add(cords)

  const cordAnchor = new THREE.Vector3()
  const cordMatrix = new THREE.Matrix4()
  const place = (index: number, mount: THREE.Matrix4, width: number, height: number) => {
    const slot = hangingOrder.indexOf(index) * 2
    if (slot < 0) return
    for (let side = 0; side < 2; side++) {
      cordAnchor.set((side === 0 ? -1 : 1) * width * 0.29, height / 2 - 0.012, -0.24)
      cordAnchor.applyMatrix4(mount)
      // Translation only: the mount rotation must never tilt the cords.
      cordMatrix.makeTranslation(cordAnchor.x, cordAnchor.y, cordAnchor.z)
      cords.setMatrixAt(slot + side, cordMatrix)
    }
    cords.instanceMatrix.needsUpdate = true
  }

  // ---- Draw B: rubber power leads ------------------------------------------
  // One merged static mesh. Coordinates are absolute at 16:9; the object's X
  // scale tracks the viewport instead of rebuilding geometry.
  const leadGeometries: THREE.BufferGeometry[] = []
  const addLead = (points: readonly LeadPoint[], radius: number, closed = false) => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      closed,
    )
    const segments = THREE.MathUtils.clamp(Math.round(curve.getLength() * 3.5), 40, 72)
    leadGeometries.push(new THREE.TubeGeometry(curve, segments, radius, 7, closed))
    return curve
  }

  // Ceiling sag: the main asymmetrical U cable, end running offscreen left.
  const leftSag = addLead(
    [
      [-5.5, 8, 1],
      [-4.8, 4, 1],
      [-3.9, 2.62, 1],
      [-2.2, 4.6, 1],
      [-1.3, 8, 1],
    ],
    0.052,
  )
  // Thinner sagging beneath it, bottoms near (-3, 3.8).
  addLead(
    [
      [-5.1, 8, 1.08],
      [-4.3, 4.7, 1.08],
      [-3, 3.8, 1.08],
      [-1.6, 5.1, 1.08],
      [-0.6, 8, 1.08],
    ],
    0.032,
  )
  addLead(
    [
      [-4.9, 8, 0.92],
      [-4.1, 4.8, 0.92],
      [-2.8, 3.88, 0.92],
      [-1.4, 5.3, 0.92],
      [-0.4, 8, 0.92],
    ],
    0.033,
  )
  // Two right-hand sags with bottoms near (4, 3.65).
  const rightSag = addLead(
    [
      [1.1, 8, 1.06],
      [2.4, 4.9, 1.06],
      [4, 3.65, 1.06],
      [6.3, 5.8, 1.06],
      [8.5, 8.4, 1.06],
    ],
    0.046,
  )
  addLead(
    [
      [1.7, 8.3, 0.9],
      [3, 5.3, 0.9],
      [4.4, 3.74, 0.9],
      [6.9, 6.3, 0.9],
      [9.3, 8.3, 0.9],
    ],
    0.04,
  )
  // One trailing lead per side, curling behind the banks down from offscreen.
  addLead(
    [
      [-8.2, 8.8, 0.35],
      [-6.6, 5.2, 0.28],
      [-5.2, 1.9, 0.22],
      [-5.9, -0.7, 0.5],
      [-4.7, -1.7, 1.15],
      [-5.4, floorY + 0.05, 1.95],
      [-4.3, floorY + 0.045, 2.7],
    ],
    0.05,
  )
  addLead(
    [
      [8.6, 8.9, 0.4],
      [7, 5.3, 0.3],
      [5.8, 2, 0.26],
      [6.5, -0.6, 0.55],
      [5.4, -1.6, 1.2],
      [6.1, floorY + 0.05, 2],
      [5, floorY + 0.045, 2.8],
    ],
    0.048,
  )

  // Loose offset elliptical coils around the base of each side, with slight
  // height variation so they never read as floating rings.
  const coilPoints = (cx: number, cz: number, rx: number, rz: number, yaw: number) => {
    const points: LeadPoint[] = []
    const steps = 12
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      const ex = Math.cos(a) * rx
      const ez = Math.sin(a) * rz
      points.push([
        cx + ex * Math.cos(yaw) - ez * Math.sin(yaw),
        coilY + Math.sin(a * 3 + yaw) * 0.006,
        cz + ex * Math.sin(yaw) + ez * Math.cos(yaw),
      ])
    }
    return points
  }
  addLead(coilPoints(5.92, 2.42, 2.12, 1.51, 0.32), 0.05, true)
  addLead(coilPoints(5.62, 2.62, 1.78, 1.25, -0.24), 0.046, true)
  addLead(coilPoints(-5.92, 2.42, 2.12, 1.51, -0.32), 0.05, true)
  addLead(coilPoints(-5.62, 2.62, 1.78, 1.25, 0.24), 0.046, true)
  // One long sweep per side leaving the frame at the front (z = 6).
  addLead(
    [
      [6.9, floorY + 0.05, 4],
      [7.9, floorY + 0.045, 4.9],
      [8.7, floorY + 0.05, 5.8],
      [9.2, floorY + 0.04, 6.8],
    ],
    0.05,
  )
  addLead(
    [
      [-6.9, floorY + 0.05, 4],
      [-7.9, floorY + 0.045, 4.9],
      [-8.7, floorY + 0.05, 5.8],
      [-9.2, floorY + 0.04, 6.8],
    ],
    0.048,
  )

  const leadGeometry = mergeGeometries(leadGeometries)!
  for (const geo of leadGeometries) geo.dispose()

  // Bake the copper key light from normals and position: mostly near-black
  // rubber (#101114), narrow warm gold lit edges, cool soft fill on the shade
  // side. Fog stays off so the leads match the unlit cabinet palette.
  const leadPositions = leadGeometry.getAttribute('position')
  const leadNormals = leadGeometry.getAttribute('normal')
  const leadColors = new Float32Array(leadPositions.count * 3)
  const rubber = new THREE.Color(0x101114)
  const gold = new THREE.Color(0xd4ae8e)
  const cool = new THREE.Color(0x3a4a60)
  const leadTint = new THREE.Color()
  const keyDir = new THREE.Vector3(-0.58, 0.66, 0.48).normalize()
  const fillDir = new THREE.Vector3(0.62, -0.18, -0.76).normalize()
  for (let i = 0; i < leadPositions.count; i++) {
    const nx = leadNormals.getX(i)
    const ny = leadNormals.getY(i)
    const nz = leadNormals.getZ(i)
    const py = leadPositions.getY(i)
    const pz = leadPositions.getZ(i)
    const key = Math.max(0, nx * keyDir.x + ny * keyDir.y + nz * keyDir.z)
    const fill = Math.max(0, nx * fillDir.x + ny * fillDir.y + nz * fillDir.z)
    leadTint.copy(rubber)
    leadTint.lerp(cool, fill * fill * 0.3)
    // Narrow gold edges (high exponent), softened toward the floor and with depth.
    const reach =
      (0.55 + 0.45 * THREE.MathUtils.smoothstep(py, -2.3, 5)) *
      (0.7 + 0.3 * THREE.MathUtils.smoothstep(pz, -1, 6))
    leadTint.lerp(gold, Math.pow(key, 12) * 0.55 * reach)
    leadColors[i * 3] = leadTint.r
    leadColors[i * 3 + 1] = leadTint.g
    leadColors[i * 3 + 2] = leadTint.b
  }
  leadGeometry.setAttribute('color', new THREE.Float32BufferAttribute(leadColors, 3))

  const leadMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
  const leads = new THREE.Mesh(leadGeometry, leadMaterial)
  leads.name = 'power-leads'
  object.add(leads)

  // The authored layout is 16:9. The cords are placed in world space by place()
  // and must not be scaled, so only the leads track the viewport. On phone the
  // leads also spread wider and stretch taller while the offset keeps the floor
  // line pinned, lifting the loop bottoms clear of the logo. Once the film runs
  // and the cabinets spread outward, an extra x widening keeps the stray leads
  // clear of the aperture.
  const setViewport = (aspect: number, weight: number, spread = 0) => {
    const halfFov = Math.tan(((38 + 22 * weight) * Math.PI) / 360)
    const reach = (aspect * halfFov) / (1.7778 * Math.tan((19 * Math.PI) / 180))
    leads.scale.x = reach * (1 + 0.16 * weight) * (1 + spread * (0.08 + 0.57 * weight))
    leads.scale.y = 1 + 0.35 * weight
    leads.position.y = 2.29 * 0.35 * weight
    leads.updateMatrix()
  }

  let disposed = false
  const dispose = () => {
    if (disposed) return
    disposed = true
    cords.dispose()
    cordGeometry.dispose()
    cordMaterial.dispose()
    leads.geometry.dispose()
    leadMaterial.dispose()
    object.clear()
  }

  return { object, place, setViewport, dispose, leads, leftSag, rightSag }
}
