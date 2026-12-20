import { CanvasTexture, Scene, Camera, Vector2, WebGLRenderer, type Mesh, type Points } from 'three'
import type { Word } from '../../../lab-words'
import type { Lang } from '../../../site'

const scenes = {
  wave: () => import('./wave'),
  swarm: () => import('./swarm'),
  echo: () => import('./echo'),
}

function lettering(text: string) {
  const surface = document.createElement('canvas')
  const pen = surface.getContext('2d')!
  const font = '660 340px "LA6 Rez"'
  pen.font = font
  const m = pen.measureText(text)
  surface.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + 10
  surface.height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + 10
  pen.font = font
  pen.fillStyle = 'white'
  pen.fillText(text, 5 + m.actualBoundingBoxLeft, 5 + m.actualBoundingBoxAscent)
  return surface
}

export type WordUniforms = {
  aim: { value: Vector2 }
  fit: { value: Vector2 }
  size: { value: Vector2 }
  phase: { value: number }
  pixels: { value: number }
  pull: { value: number }
  glyph: { value: CanvasTexture }
}
export function createWordStage(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new Camera()
  const fit = new Vector2()
  const aim = new Vector2()
  const phase = { value: 0 }
  const pixels = { value: 0 }
  const pull = { value: 0 }
  let glyph: CanvasTexture | undefined
  let objects: (Mesh | Points)[] = []
  let request = 0
  function clear() {
    scene.clear()
    glyph?.dispose()
    objects.forEach((object) => {
      object.geometry.dispose()
      if (!Array.isArray(object.material)) object.material.dispose()
    })
    objects = []
  }
  return {
    async select(word: Word, lang: Lang) {
      const token = ++request
      const title = word[lang].toUpperCase()
      const [effect] = await Promise.all([
        scenes[word.id](),
        document.fonts.load('660 340px "LA6 Rez"', title),
      ])
      if (token !== request) return false
      clear()
      const mask = lettering(title)
      glyph = new CanvasTexture(mask)
      const width = word.id === 'wave' ? 1.31 : 1.38
      const size = new Vector2(width, (width * mask.height) / mask.width)
      objects = effect.create({
        aim: { value: aim },
        fit: { value: fit },
        size: { value: size },
        phase,
        pull,
        pixels,
        glyph: { value: glyph },
      })
      for (const object of objects) {
        object.frustumCulled = false
        scene.add(object)
      }
      return true
    },
    resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      const pixel = Math.min(devicePixelRatio, 1.8, Math.sqrt(1800000 / (w * h)))
      renderer.setSize(Math.round(w * pixel), Math.round(h * pixel), false)
      pixels.value = canvas.width
      fit.set(1, w / h)
    },
    draw(x: number, y: number, t: number, progress: number) {
      aim.set(x, y)
      phase.value = t
      pull.value = progress
      renderer.render(scene, camera)
    },
    dispose() {
      request++
      clear()
      renderer.dispose()
    },
  }
}
