import {
  Mesh,
  MeshBasicNodeMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  TextureLoader,
  Vector4,
  WebGPURenderer,
} from 'three/webgpu'
import { uniform } from 'three/tsl'
import terminalAtlas from '../../design/studies/screening/terminal.webp?inline'
import { createTerminalSignal } from '../components/scene/terminal-signal'
import '../styles/gallery-pause.css'

// A separate, capped renderer is created only after the gallery has gone idle.
export async function createGallerySignal(signal: AbortSignal) {
  const element = document.createElement('div')
  element.className = 'gallery-pause gallery-signal'
  element.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  element.append(canvas)
  const renderer = new WebGPURenderer({
    canvas,
    antialias: false,
    alpha: false,
    // Keep the idle canvas independent of the active WebGPU device.
    forceWebGL: true,
    powerPreference: 'low-power',
  })
  let initialized = false
  let texture: Awaited<ReturnType<TextureLoader['loadAsync']>> | undefined
  const geometry = new PlaneGeometry(2, 2)
  const material = new MeshBasicNodeMaterial()
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  camera.position.z = 1
  const bounds = uniform(new Vector4(9.4, 5.16, 0, 0))
  let timer: number | undefined
  let stopped = false
  let pending: Promise<void> | undefined

  function resize() {
    const width = Math.max(1, innerWidth)
    const height = Math.max(1, innerHeight)
    bounds.value.set(((width / height) * 5.16 * 4.65) / (8.7 * 0.52), 5.16, 0, 0)
    renderer.setPixelRatio(0.75)
    renderer.setSize(width, height, false)
  }
  function dispose() {
    if (stopped) return
    stopped = true
    if (timer !== undefined) clearTimeout(timer)
    window.removeEventListener('resize', resize)
    const release = () => {
      geometry.dispose()
      material.dispose()
      texture?.dispose()
      if (initialized) renderer.dispose()
    }
    void (pending ?? Promise.resolve()).then(release, release)
  }
  function draw() {
    if (stopped) return
    pending = renderer.renderAsync(scene, camera)
    void pending.then(
      () => {
        pending = undefined
        if (!stopped) timer = window.setTimeout(draw, 1000 / 24)
      },
      () => dispose(),
    )
  }
  try {
    await renderer.init()
    initialized = true
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
    texture = await new TextureLoader().loadAsync(terminalAtlas)
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
    material.colorNode = createTerminalSignal(texture, uniform(1), bounds)
    scene.add(new Mesh(geometry, material))
    resize()
    await renderer.renderAsync(scene, camera)
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
    window.addEventListener('resize', resize)
    timer = window.setTimeout(draw, 1000 / 24)
    return { element, dispose }
  } catch (error) {
    dispose()
    throw error
  }
}
