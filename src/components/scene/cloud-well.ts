import * as THREE from 'three'
import fragmentShader from './cloud-well.frag?raw'

export type WellHandle = {
  start(): void
  stop(): void
  setLayers(count: number): void
  dispose(): void
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v))
export const createCloudWell = async (canvas: HTMLCanvasElement): Promise<WellHandle> => {
  canvas.style.setProperty('touch-action', 'pan-y')

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
  })

  let relief: THREE.Texture
  try {
    relief = await new THREE.TextureLoader().loadAsync('/assets/lab/cloud-well-relief.webp')
  } catch (error) {
    renderer.dispose()
    throw error
  }

  const uniforms = {
    uTime: { value: 0 },
    uLayers: { value: 7 },
    uView: { value: new THREE.Vector2(0, 0) },
    uAspect: { value: 1 },
    uRelief: { value: relief },
  }

  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader:
        'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    }),
  )

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  camera.position.z = 1

  const target = new THREE.Vector2(0, 0)
  const aim = new THREE.Vector2(0, 0)
  const ratio = Math.min(window.devicePixelRatio || 1, 1.15)
  renderer.setPixelRatio(ratio)

  const render = (): void => {
    uniforms.uView.value.copy(aim)
    renderer.render(quad, camera)
  }

  const resize = (): void => {
    const box = canvas.getBoundingClientRect()
    if (box.width < 1 || box.height < 1) return
    const w = Math.max(1, Math.min(box.width, 1152 / ratio))
    const h = Math.max(1, Math.round((w * box.height) / box.width))
    renderer.setSize(w, h, false)
    uniforms.uAspect.value = w / h
    render()
  }

  const fromPointer = (event: PointerEvent): void => {
    const box = canvas.getBoundingClientRect()
    if (box.width < 1 || box.height < 1) return
    target.set(
      clamp(((event.clientX - box.left) / box.width) * 2 - 1),
      clamp(1 - ((event.clientY - box.top) / box.height) * 2),
    )
  }

  const pointerDown = (event: PointerEvent): void => {
    canvas.setPointerCapture?.(event.pointerId)
    fromPointer(event)
  }
  const pointerMove = (event: PointerEvent): void => fromPointer(event)
  const keyDown = (event: KeyboardEvent): void => {
    const step = 0.15
    if (event.key === 'ArrowLeft') target.x = clamp(target.x - step)
    else if (event.key === 'ArrowRight') target.x = clamp(target.x + step)
    else if (event.key === 'ArrowUp') target.y = clamp(target.y + step)
    else if (event.key === 'ArrowDown') target.y = clamp(target.y - step)
    else return
    event.preventDefault()
  }

  let running = false
  let raf = 0
  let previous = 0
  let contextLost = false
  let time = 0

  const loop = (now: number): void => {
    if (!running || contextLost) return
    const dt = Math.min((now - previous) / 1000, 0.06)
    previous = now
    time += dt
    uniforms.uTime.value = time
    aim.lerp(target, Math.min(1, dt * 6))
    render()
    raf = requestAnimationFrame(loop)
  }

  const start = (): void => {
    if (running || contextLost) return
    running = true
    previous = performance.now()
    raf = requestAnimationFrame(loop)
  }

  const stop = (): void => {
    running = false
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  const lost = (event: Event): void => {
    event.preventDefault()
    contextLost = true
    stop()
  }
  const restored = (): void => {
    contextLost = false
    resize()
  }

  canvas.addEventListener('pointerdown', pointerDown)
  canvas.addEventListener('pointermove', pointerMove)
  canvas.addEventListener('keydown', keyDown)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)

  resize()

  // Scrubbing a paused scene costs just one frame. Do not start an idle loop.
  const setLayers = (count: number) => {
    uniforms.uLayers.value = count
    if (!running && !contextLost) render()
  }

  const dispose = (): void => {
    stop()
    observer.disconnect()
    canvas.removeEventListener('pointerdown', pointerDown)
    canvas.removeEventListener('pointermove', pointerMove)
    canvas.removeEventListener('keydown', keyDown)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', restored)

    relief?.dispose()
    quad.geometry.dispose()
    ;(quad.material as THREE.Material).dispose()
    renderer.dispose()
  }

  return { start, stop, setLayers, dispose }
}
