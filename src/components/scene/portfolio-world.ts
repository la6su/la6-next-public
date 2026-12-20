import {
  Group,
  PerspectiveCamera,
  MathUtils,
  type Object3D,
  type Scene,
  type WebGPURenderer,
} from 'three/webgpu'
import { createScreeningRoom } from './screening-room'
import { createGrade } from './grading'
import { createProjectScreen } from './project-screen'
import { createPanoramicFilm } from './panoramic-film'
import { casePanel } from './curved-display'

export interface Work {
  id: string
  sharedCover: boolean
  url?: string
  aspect: number
  scale: number
}

export function createPortfolioWorld(environment: string, works: Work[], onReady: () => void) {
  const object = new Group()
  const camera = new PerspectiveCamera(38, 1, 0.055, 160)
  const room = createScreeningRoom(camera, onReady)
  const grade = createGrade()
  const gallery = createProjectScreen(environment, works, onReady)
  const reel = createPanoramicFilm(gallery.mesh.geometry, gallery.filmOpacity)
  object.add(room.object, grade.object, gallery.mesh, reel.mesh)

  function compileScreening(renderer: WebGPURenderer, scene: Scene) {
    scene.updateMatrixWorld()
    const jobs: Promise<void>[] = []
    function compile(part: Object3D) {
      if (!part.visible) return
      if (part instanceof Group) part.children.forEach(compile)
      else jobs.push(renderer.compileAsync(part, camera, scene))
    }
    compile(room.body)
    compile(grade.object)
    compile(reel.mesh)
    return Promise.all(jobs)
  }

  let fov = 38
  const setView = (
    h: number,
    entry: number,
    intro: number,
    followX: number,
    followY: number,
    selected: number,
    standby = true,
    approach = 0,
  ): number => {
    const a = camera.aspect || 1
    const p = MathUtils.clamp((1.1 - a) / 0.55, 0, 1)
    room.setFrame(p, a, h, followX, followY, intro, standby, approach)
    const f = MathUtils.lerp(38 + 22 * p, 60 - 3 * p, h)
    if (f !== fov) {
      fov = f
      camera.fov = f
      camera.updateProjectionMatrix()
    }
    // Cinematic approach: `approach` is the remaining progress (1 at the
    // first frame, 0 at rest). The camera starts back, low and slightly
    // off-axis with a tiny roll, then dollies in to the exact reel rest.
    // Early interactions fade the extra offsets through the handoff so the
    // gallery and entry poses are untouched.
    const settle = approach * (1 - h)
    const openingT = Math.tan(((38 + 22 * p) * Math.PI) / 360)
    const openingZ =
      Math.max(15.5, 1 + 3.7 / (openingT * a)) + MathUtils.lerp(5.6, 4.2, p) * approach
    const galleryZ = MathUtils.lerp(4.95, MathUtils.clamp(2.4 / (openingT * a), 4.2, 10), p)
    // On tall phones the caption needs two lines below the arc. Blend the
    // offset out before matching the case camera, including on the way back.
    const lift = 0.53 * (1 - MathUtils.smoothstep(a, 0.5, 0.78)) * h * (1 - entry)
    // Keep the same photograph in register as the diagonal screen faces
    // the visitor. The centre of the gallery arc stays at z = -3.
    const work = works[selected]
    if (entry && work?.sharedCover) {
      const panel = casePanel(a, work.aspect, true)
      const unit = (galleryZ + 3) * Math.tan(MathUtils.degToRad(f / 2))
      const scale = (panel.height * unit) / 5.75
      const centre = panel.bottom + panel.height / 2
      const depth = 1 - 0.54 * entry
      gallery.mesh.scale.set(
        MathUtils.lerp(1, scale / MathUtils.lerp(work.scale, 1, p), entry),
        MathUtils.lerp(1, scale, entry),
        depth,
      )
      gallery.mesh.position.set(
        0,
        0.56 * (1 - gallery.mesh.scale.y) + centre * unit * entry,
        3 * (depth - 1),
      )
    } else {
      gallery.mesh.scale.setScalar(1)
      gallery.mesh.position.set(0, 0, 0)
    }
    camera.position.set(
      MathUtils.lerp(MathUtils.lerp(0.24, -2.3 + 1.95 * p, h), 0, entry) +
        followX * MathUtils.lerp(0.36, 0.09, h) * (1 - entry) +
        settle * MathUtils.lerp(-1.34, -0.4, p),
      MathUtils.lerp(0.72, 0.56, entry) -
        lift +
        followY * MathUtils.lerp(0.16, 0.05, h) * (1 - entry) +
        settle * -0.7,
      MathUtils.lerp(openingZ, galleryZ, h) - (work?.sharedCover ? 0 : entry * 0.55),
    )
    camera.lookAt(0.25 * h * (1 - entry), MathUtils.lerp(0.45 + 0.22 * h, 0.56, entry) - lift, -3)
    camera.rotateZ((0.102 - 0.075 * p) * h * (1 - entry) - 0.024 * settle)
    camera.updateMatrixWorld()
    object.userData.room = entry > 0.27 ? works[selected]?.id : h > 0.51 ? 'gallery' : 'screening'
    return p
  }

  const dispose = () => {
    room.dispose()
    grade.dispose()
    gallery.dispose()
    reel.dispose()
  }

  return {
    object,
    camera,
    gallery,
    reel,
    grade,
    prepareRoom: room.prepare,
    compileScreening,
    setView,
    dispose,
  }
}
