<script setup lang="ts">
import { onBeforeUnmount, onMounted, unref, useTemplateRef, watch } from 'vue'
import { TresCanvas, type TresContext, type TresRendererSetupContext } from '@tresjs/core'
import {
  Color,
  Group,
  MathUtils,
  PerspectiveCamera,
  Scene,
  Vector4,
  type Texture,
} from 'three/webgpu'
import type { SharedView } from './case-view'
import { SceneRenderer, stopAfterFrame } from './scene-renderer'
import { createChamber } from './chamber'
import { createProjection } from './projection'

const { target, image, shared } = defineProps<{
  target: HTMLElement
  image?: HTMLImageElement | Texture<HTMLImageElement>
  shared?: SharedView
}>()
const emit = defineEmits<{ failure: [error: unknown]; painted: [backend: string] }>()
const document = target.ownerDocument
const window = document.defaultView!
const surface = useTemplateRef<HTMLCanvasElement>('surface')
const front = target.parentElement!
const colour = new Color(front.style.getPropertyValue('--case-light').trim())
const wall = image
  ? createProjection(
      image,
      front.classList.contains('case-front--banner') || front.id === 'porsche-718-spyder',
      colour,
    )
  : null
const next = document.querySelector<HTMLAnchorElement>('.case-exit-project')!
const cover = next.querySelector('img')!
let gate: ReturnType<typeof createProjection> | undefined
let centre = 0,
  focus = 0,
  approach = 0
const bounds = new window.ResizeObserver((entries) => {
  if (entries.some((entry) => entry.target === target)) resize()
  else measure()
})
const menu = document.getElementById('site-menu')
const player = document.querySelector<HTMLDialogElement>('#showreel-dialog')
function measure() {
  if (!gate) return
  const area = cover.getBoundingClientRect()
  centre = window.scrollY + area.top + area.height / 2
  gate.extent.value = (2 * area.height) / scrollLimit
  gate.resize(camera.aspect)
  wake()
}
async function prepare() {
  if (gate || !cover.naturalWidth) return
  const copy = new Image()
  copy.src = cover.currentSrc || cover.src
  try {
    await copy.decode()
  } catch {
    return
  }
  if (disposed || !scene || gate) return
  const projection = createProjection(
    copy,
    next.classList.contains('case-exit-banner'),
    new Color(window.getComputedStyle(next).getPropertyValue('--case-light').trim()),
    true,
  )
  try {
    await renderer.compileAsync(projection.object, camera, scene)
  } catch {
    projection.dispose()
    return
  }
  if (disposed) {
    projection.dispose()
    return
  }
  gate = projection
  group.add(gate.object)
  bounds.observe(front.parentElement!)
  bounds.observe(cover)
  measure()
}
const camera = new PerspectiveCamera(MathUtils.radToDeg(2 * Math.atan(1 / 3)), 1, 0.04, 20)
const chamber = createChamber(colour)
// Lemonroom keeps its linked characters in the DOM beneath the canvas.
chamber.object.material.transparent = !wall
const group = new Group()
group.add(chamber.object)
if (wall) group.add(wall.object)
let renderer: SceneRenderer
let scene: Scene | undefined
let output: CanvasRenderingContext2D | null = null
const viewport = new Vector4()
const previous = new Vector4()
let context: TresContext | undefined
let stopSize: (() => void) | undefined
// The gallery already turns the screen into place during navigation.
let opened = target.hasAttribute('data-from-gallery') ? 1 : 0,
  x = 0,
  y = 0,
  aimX = 0,
  aimY = 0,
  desired = 0,
  slide = 0,
  disposed = false
const controller = new AbortController()
const { signal } = controller
let scrollLimit = 1
function fail(error: unknown) {
  if (!disposed) emit('failure', error)
}
function configure({ canvas }: TresRendererSetupContext) {
  renderer = new SceneRenderer(unref(canvas), fail)
  renderer.setClearColor(0x040608, wall ? 1 : 0)
  return renderer
}
function wake() {
  if (!context || disposed) return
  const paused = document.hidden || menu?.matches(':popover-open') || player?.open
  if (shared) {
    if (!paused) shared.request(paint)
  } else if (paused) context.renderer.loop.stop()
  else if (!context.renderer.loop.isActive.value) context.renderer.loop.start()
}
function scroll() {
  slide = Math.max(0, window.scrollY / scrollLimit)
  wake()
}
function reset() {
  aimX = aimY = 0
  wake()
}
function preview(link: HTMLAnchorElement) {
  if (!wall) return
  const chapter = document.getElementById(link.hash.slice(1))
  const el =
    chapter?.querySelector<HTMLImageElement>('img[data-chapter-preview]') ??
    chapter?.querySelector('img')
  const poster = chapter?.querySelector('video')?.poster
  if (!el && !poster) return
  if (el) el.loading = 'eager'
  void (el?.decode() ?? Promise.resolve())
    .then(async () => {
      if (disposed || !(link.matches(':hover') || link.matches(':focus-visible'))) return
      const copy = new Image()
      copy.src = el?.currentSrc || el?.src || poster!
      await copy.decode()
      if (disposed || !(link.matches(':hover') || link.matches(':focus-visible'))) return
      wall.show(copy)
      desired = 1
      wake()
    })
    .catch(() => {})
}
function paint(delta?: number) {
  if (disposed || !context || !scene || document.hidden) return
  try {
    if (delta !== undefined) frame(delta)
    if (output) {
      renderer.getViewport(previous)
      renderer.setViewport(viewport)
      try {
        renderer.render(scene, camera)
        output.drawImage(renderer.domElement, 0, 0)
      } finally {
        renderer.setViewport(previous)
      }
    } else renderer.render(scene, camera)
    if (!target.dataset.caseBackend)
      emit('painted', 'isWebGPUBackend' in renderer.backend ? 'WebGPU' : 'WebGL2')
    if (gate?.object.visible && !next.hasAttribute('data-screen-ready'))
      next.setAttribute('data-screen-ready', '')
    const settled =
      opened >= 1 &&
      chamber.travel.value === slide &&
      Math.abs(approach - focus) < 0.001 &&
      Math.abs(aimX - x) + Math.abs(aimY - y) < 0.002 &&
      (!wall || Math.abs(wall.blend.value - desired) < 0.001)
    if (shared) {
      if (!settled) wake()
    } else if (settled) stopAfterFrame(context)
  } catch (error) {
    fail(error)
  }
}
function resize() {
  if (!context || disposed) return
  const { sizes } = context
  const w = output ? target.clientWidth : sizes.width.value
  const h = output ? target.clientHeight : sizes.height.value
  if (!w || !h) return
  if (output) {
    viewport.set(0, 0, w, h)
    const ratio = renderer.getPixelRatio()
    const width = Math.floor(w * ratio)
    const height = Math.floor(h * ratio)
    if (output.canvas.width !== width) output.canvas.width = width
    if (output.canvas.height !== height) output.canvas.height = height
    output.globalCompositeOperation = 'copy'
  }
  const a = w / h
  scrollLimit = h
  camera.aspect = a
  camera.updateProjectionMatrix()
  measure()
  chamber.aspect.value = a
  wall?.resize(a)
  scroll()
  chamber.travel.value = slide
}
onMounted(() => shared && ready(shared.context))
async function ready(ctx: TresContext) {
  if (disposed) return
  if (shared) {
    output = surface.value!.getContext('2d')
    if (!output) return fail(new Error('Case surface unavailable'))
    renderer = shared.renderer
    scene = new Scene()
    if (wall) scene.background = new Color(0x040608)
    scene.add(group)
    if (wall) await renderer.compileAsync(wall.object, camera, scene)
    if (disposed) return
    bounds.observe(target)
  } else {
    scene = ctx.scene.value
    scene.background = null
    ctx.renderer.replaceRenderFunction((notify) => {
      paint()
      notify()
    })
  }
  context = ctx
  stopSize = watch(shared ? ctx.sizes.pixelRatio : [ctx.sizes.width, ctx.sizes.height], resize, {
    immediate: true,
    flush: 'post',
  })
  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      aimX = (e.clientX / window.innerWidth) * 2 - 1
      aimY = 1 - (e.clientY / window.innerHeight) * 2
      wake()
    },
    { signal },
  )
  document.addEventListener('pointerleave', reset, { signal })
  for (const a of front.querySelectorAll<HTMLAnchorElement>('.case-front-chapter')) {
    a.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType === 'mouse') preview(a)
      },
      { signal },
    )
    a.addEventListener(
      'focus',
      () => {
        if (a.matches(':focus-visible')) preview(a)
      },
      { signal },
    )
    const clear = () => {
      desired = 0
      wake()
    }
    a.addEventListener('pointerleave', clear, { signal })
    a.addEventListener('blur', clear, { signal })
  }
  if (cover.naturalWidth) void prepare()
  else cover.addEventListener('load', prepare, { once: true, signal })
  const highlight = () => {
    focus = Number(next.matches(':hover,:focus-visible'))
    wake()
  }
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur'])
    next.addEventListener(event, highlight, { signal })
  window.addEventListener('scroll', scroll, { passive: true, signal })
  document.addEventListener('visibilitychange', wake, { signal })
  menu?.addEventListener('toggle', wake, { signal })
  player?.addEventListener('toggle', wake, { signal })
  wake()
}
function frame(delta: number) {
  const dt = Math.min(0.055, delta)
  opened = Math.min(1, opened + dt / 1.26)
  x = MathUtils.damp(x, aimX, 6, dt)
  y = MathUtils.damp(y, aimY, 6, dt)
  if (wall) wall.blend.value = MathUtils.damp(wall.blend.value, desired, 10, dt)
  const enter = 1 - MathUtils.smoothstep(opened, 0, 1)
  const inside = MathUtils.smoothstep(slide, 0.1, 0.79)
  // Ease the room light and camera independently of anchors and the next screen.
  const { travel } = chamber
  const gap = Math.abs(slide - travel.value)
  travel.value = gap > 1 || gap < 0.0004 ? slide : MathUtils.damp(travel.value, slide, 12, dt)
  const drift = Math.sin(travel.value * 1.38) * inside * 0.37
  if (wall) {
    wall.reveal.value = 1 - enter
    wall.object.visible = inside < 1
    wall.object.position.y = inside * 0.37
    wall.exposure.value = (1 - inside) ** 3
  } else {
    chamber.object.material.opacity = inside
  }
  approach = MathUtils.damp(approach, focus, 6, dt)
  if (gate) {
    const offset = 1 - 2 * (centre / scrollLimit - slide)
    gate.object.visible = Math.abs(offset) < 2.2
    gate.offset.value = offset
    gate.object.scale.setScalar(1 + approach * 0.074)
    gate.object.rotation.y = (1 - approach) * 0.068
    gate.exposure.value = 0.75 + approach * 0.25
  }
  const narrow = MathUtils.smoothstep(camera.aspect, 0.54, 1.3)
  chamber.open.value = inside * (0.44 + narrow * 0.56)
  chamber.object.visible = inside > 0
  camera.position.set(
    x * 0.23 + drift * 0.24,
    y * 0.14 + inside * 0.04,
    3 - inside * 0.11 - drift * 0.09,
  )
  camera.lookAt(0, inside * 0.02, 0)
  camera.rotateZ(enter * (1 - enter) * 0.07)
}
onBeforeUnmount(() => {
  disposed = true
  controller.abort()
  stopSize?.()
  if (!shared) context?.renderer.loop.stop()
  next.removeAttribute('data-screen-ready')
  bounds.disconnect()
  gate?.dispose()
  chamber.dispose()
  wall?.dispose()
})
</script>
<template>
  <canvas v-if="shared" ref="surface" style="display: block; width: 100%; height: 100%" />
  <TresCanvas
    v-else
    :camera="camera"
    :renderer="configure"
    :clear-alpha="wall ? 1 : 0"
    :dpr="[1, 1.5]"
    @ready="ready"
    @before-loop="({ delta }) => frame(delta)"
    @error="fail"
  >
    <primitive :object="group" />
  </TresCanvas>
</template>
