<script setup lang="ts">
import { createCaseReader } from './case-reader'
import { loadCaseView, type CasePaint } from './case-view'
import { onBeforeUnmount, onMounted, unref, watch } from 'vue'
import { TresCanvas, type TresContext, type TresRendererSetupContext } from '@tresjs/core'
import {
  FogExp2,
  MathUtils,
  SRGBColorSpace,
  TextureLoader,
  VideoTexture,
  type Texture,
} from 'three/webgpu'
import { SceneRenderer, stopAfterFrame } from './scene-renderer'
import { bindFilmFullscreen } from './film-fullscreen'
import { createPortfolioWorld } from './portfolio-world'
import { activeWorkIndex, navigateWork } from '../../active-work'
import { createContentSelector } from './content-selector'

const caseEntrySeconds = 0.82
const caseReturnSeconds = 0.74
const emit = defineEmits<{ failure: [error: unknown] }>()
const host = document.getElementById('screening')!
const stage = document.getElementById('scene')!
const film = document.getElementById('studio-film') as HTMLVideoElement
const nativeControl = host.querySelector<HTMLElement>('.reel-native__summary')!
const control = document.getElementById('film-control')!
const controlLabel = control.querySelector('[data-film-label]')!
const works = Array.from(host.querySelectorAll<HTMLElement>('.gallery'))
const ru = document.documentElement.lang === 'ru'
let mouseTilt = false
const controller = new AbortController(),
  { signal } = controller
const contextRoot = document.documentElement
let selected = activeWorkIndex(works, host.dataset.default)
const reelStart = selected < 0

const world = createPortfolioWorld(
  host.dataset.texture!,
  works.map((el) => ({
    id: el.id,
    url: el.dataset.panoramaImage,
    sharedCover: el.hasAttribute('data-shared-cover'),
    aspect: Number(el.dataset.panoramaAspect) || 16 / 9,
    scale: Number(el.dataset.panoramaScale) || 1,
  })),
  wake,
)
const { camera, gallery, reel } = world
const { mesh: screen } = reel
let hasProjection = false
const selector = createContentSelector(works.length, selected)
const coarsePointer = matchMedia('(pointer: coarse)')
const air = new FogExp2('#15171c', 0.043)
const ramp = MathUtils.smoothstep
const handoffSeconds = 0.82
const approachSeconds = 1.78
let context: TresContext | undefined, renderer: SceneRenderer | undefined
let stopSize: (() => void) | undefined,
  poster: Texture | undefined,
  moving: VideoTexture | undefined
let closed = false,
  readyImage = false,
  entering = false,
  turn = 0,
  intro = 0,
  videoCallback = 0
let handoff = 0
let dragging = false,
  lastDelta = 0,
  cursorX = 0,
  cursorY = 0,
  followX = 0,
  followY = 0
let navigating = false
let paintCase: CasePaint | undefined
let userPaused = true
let shown = -1
function showCaption(current: number) {
  if (current === shown) return
  works[shown]?.removeAttribute('data-current')
  works[current]?.setAttribute('data-current', '')
  shown = current
}

const reader = createCaseReader(
  works.map((el) => {
    const a = el.querySelector<HTMLAnchorElement>('[data-case]')!
    return { id: el.id, href: a.href, title: a.getAttribute('aria-label') || el.id }
  }),
  () => {
    paintCase = undefined
    navigating = false
    entering = false
    delete host.dataset.entering
    route()
    wake()
  },
  (id) => {
    // A click starts the reader and the turn together. History and
    // next-project navigation can also enter a case without that turn.
    if (entering && !navigating && works[selected]?.id === id) return
    const i = works.findIndex((el) => el.id === id)
    if (i >= 0) {
      selected = i
      selector.move(i, true)
      // The gallery is asleep while the reader is open. Its return link must already be focusable.
      showCaption(i)
      turn = 1
    }
    navigating = true
    stage.dataset.room = id
    context?.renderer.loop.stop()
  },
  (frame) => {
    if (!context || !renderer) return
    const view = {
      renderer,
      context,
      cover: gallery.cover,
      request(paint: CasePaint) {
        paintCase = paint
        wake()
      },
    }
    frame.loadCaseView = (target) => loadCaseView(target, view)
  },
)
let standby = true
let standbyTimer: number | undefined
let lastCaptionOpacity = -1
let skipOpening = stage.dataset.opened !== undefined
const dolly = reelStart && !skipOpening
let openingSeconds = 0
let approachRemaining = dolly ? 1 : 0
handoff = selected < 0 ? 0 : 1
function wake() {
  const loop = context?.renderer.loop
  if (closed || (navigating && !paintCase) || document.hidden || host.inert) loop?.stop()
  else if (loop && !loop.isActive.value) loop.start()
}
function fail(e: unknown) {
  if (!closed) {
    closed = true
    context?.renderer.loop.stop()
    emit('failure', e)
  }
}
function setPlayback() {
  if (selected < 0 && handoff === 0 && !userPaused && !document.hidden && !host.inert)
    void film.play().catch(() => {
      label()
      wake()
    })
  else film.pause()
}
function label() {
  const start = ru ? 'Смотреть шоурил' : 'Play showreel'
  const resume = ru ? 'Продолжить' : 'Resume'
  controlLabel.textContent = film.paused ? (standby ? start : resume) : ru ? 'Пауза' : 'Pause'
  control.toggleAttribute('data-started', !standby)
  control.toggleAttribute('data-playing', !film.paused)
}
function toggleFilm() {
  userPaused = !film.paused
  setPlayback()
  wake()
}
function frameAvailable() {
  if (closed) return
  if (!moving) {
    moving = new VideoTexture(film)
    moving.colorSpace = SRGBColorSpace
    reel.setMap(moving, true)
    hasProjection = true
  }
  if (selected < 0) wake()
  if (film.requestVideoFrameCallback) videoCallback = film.requestVideoFrameCallback(frameAvailable)
}
let galleryStarted = false
let galleryError: { cause: unknown } | undefined

function prepareGallery() {
  if (galleryError && selected >= 0) {
    fail(galleryError.cause)
    return
  }
  if (galleryStarted) return
  galleryStarted = true

  void gallery
    .loadEnvironment()
    .then(() => {
      if (!closed) {
        readyImage = true
        wake()
      }
    })
    .catch((error) => {
      if (!closed) {
        galleryError = { cause: error }
        if (selected >= 0) fail(error)
      }
    })
}
function route() {
  if (reader.active) return
  const next = activeWorkIndex(works, host.dataset.default)
  if (next === selected) return
  skipOpening = true
  const before = selected
  turn = 0
  dragging = false
  mouseTilt = false
  selected = next
  if (next >= 0) {
    prepareGallery()
    if (closed) return
    const seconds = coarsePointer.matches ? 0.64 + 0.08 * Math.abs(next - before) : undefined
    selector.move(next, before < 0 || !contextRoot.dataset.sceneBackend, seconds)
    gallery.preload(next)
  }
  setPlayback()
  wake()
}
function go(sign: number) {
  navigateWork(works, selected, sign)
}
function enter() {
  if (selected < 0 || entering || handoff < 0.99 || !readyImage) return
  if (shown >= 0 && shown !== selected) {
    selected = shown
    history.replaceState(history.state, '', '#' + works[shown]!.id)
  }
  if (selector.active) selector.move(selected, true)
  entering = true
  dragging = false
  host.dataset.entering = 'turn'
  reader.open(works[selected]!.querySelector<HTMLAnchorElement>('[data-case]')!.href)
  wake()
}
function timeline(delta: number) {
  if (!context || closed) return
  const paint = paintCase
  paintCase = undefined
  paint?.(delta)
  if (navigating) return
  const dt = Math.min(delta, 0.075)
  selector.frame(dt)
  if (dragging && selected >= 0) {
    const nearest = Math.round(selector.value)
    if (nearest !== selected) {
      selected = nearest
      turn = 0
      history.replaceState(history.state, '', '#' + works[nearest]!.id)
    }
    if (!selector.active) dragging = false
  }
  const current = selected < 0 ? -1 : Math.round(selector.value)
  showCaption(current)
  // The aperture, mark and camera share one clock. Exclude the initial
  // shader build and bound the first step after a stalled or hidden frame.
  if (openingSeconds < approachSeconds && contextRoot.dataset.sceneBackend) {
    openingSeconds += Math.min(dt, 1 / 30)
  }
  const opening = ramp(openingSeconds, 0, reelStart ? 0.875 : 1.45)
  intro = dolly ? MathUtils.lerp(0.21, 1, opening) : 1
  world.grade.opening.value = skipOpening ? 1 : MathUtils.lerp(reelStart ? 0.17 : 0, 1, opening)
  if (approachRemaining > 0) {
    approachRemaining = 1 - MathUtils.smootherstep(openingSeconds, 0.12, approachSeconds)
  }
  // Reverse from the current angle even if Escape interrupts the turn.
  turn = entering
    ? Math.min(1, turn + dt / caseEntrySeconds)
    : Math.max(0, turn - dt / caseReturnSeconds)
  // Both radii are fractions of the distance to the farthest corner.
  // Let the page ease out of the centre behind the moving glass.
  gallery.lens.value = entering ? 1.49 * ramp(turn, 0.34, 1) : 0
  if (entering) reader.reveal(1.2 * ramp(turn, 0.47, 1), !!paint)
  const entry = MathUtils.smootherstep(turn, 0, 0.83)
  const canBreak = selected >= 0 && readyImage
  const before = handoff
  handoff = MathUtils.clamp(
    handoff + (selected < 0 ? -dt / handoffSeconds : canBreak ? dt / handoffSeconds : 0),
    0,
    1,
  )
  const h = ramp(handoff, 0, 1)
  world.grade.gallery.value = h
  if (before !== handoff) {
    host.toggleAttribute('data-crossing', handoff > 0 && handoff < 0.88)
    if (before > 0 && handoff === 0) setPlayback()
  }
  followX = MathUtils.damp(followX, cursorX, 6, dt)
  followY = MathUtils.damp(followY, cursorY, 6, dt)
  const portrait = world.setView(
    h,
    entry,
    intro,
    followX,
    followY,
    selected,
    !moving,
    approachRemaining,
  )
  // The travelling glass edge passes the centre as the mark turns edge-on.
  gallery.crossing.value = ramp(handoff, 0.11, 0.94)

  const galleryReveal = ramp(handoff, 0.22, 0.52) * ramp(intro, 0, 0.8)
  const captionOpacity =
    Math.round(
      1000 *
        galleryReveal *
        (1 - ramp(Math.abs(selector.value - current), 0.18, 0.5)) *
        (1 - ramp(entry, 0.01, 0.43)) *
        ramp(handoff, 0.7, 0.96),
    ) / 1000
  if (captionOpacity !== lastCaptionOpacity) {
    lastCaptionOpacity = captionOpacity
    host.style.setProperty('--caption-opacity', String(captionOpacity))
  }

  const tiltWeight =
    mouseTilt && works[selected]?.id === 'iserv' && !dragging && !selector.active && handoff === 1
      ? 1 - entry
      : 0
  gallery.frame(selector.value, portrait, galleryReveal, followX * tiltWeight, followY * tiltWeight)
  screen.visible = hasProjection && handoff < 0.94
  gallery.mesh.visible = readyImage && handoff > 0
}
function createRenderer({ canvas }: TresRendererSetupContext) {
  renderer = new SceneRenderer(unref(canvas), fail)
  renderer.setClearColor(0x121418, 0)
  return renderer
}
function ready(ctx: TresContext) {
  context = ctx
  ctx.scene.value.background = null
  ctx.scene.value.fog = air
  stopSize = watch([ctx.sizes.width, ctx.sizes.height, ctx.sizes.pixelRatio], wake, {
    flush: 'post',
  })
  let warmup: 'cold' | 'pending' | 'ready' = dolly ? 'cold' : 'ready'
  async function prepareFirstFrame(renderer: SceneRenderer, notify: () => void) {
    const webGPU = 'isWebGPUBackend' in renderer.backend
    if (!webGPU || typeof globalThis.scheduler?.yield === 'function') {
      await world.compileScreening(renderer, ctx.scene.value)
    }
    if (!webGPU || closed || document.hidden || host.inert || selected >= 0) return
    renderer.render(ctx.scene.value, camera)
    prepareGallery()
    notify()
    const surface = renderer.getContext() as GPUCanvasContext
    await surface.getConfiguration?.()?.device.queue.onSubmittedWorkDone()
  }
  ctx.renderer.replaceRenderFunction((notify) => {
    if (closed || !renderer || document.hidden) return
    if (navigating) {
      if (!paintCase) stopAfterFrame(ctx)
      return
    }
    if (
      warmup === 'pending' ||
      (selected < 0 && !hasProjection) ||
      (selected >= 0 &&
        (!readyImage || (!contextRoot.dataset.sceneBackend && !gallery.bannerReady(selected))))
    ) {
      stopAfterFrame(ctx)
      return
    }
    try {
      if (warmup === 'cold' && selected < 0 && !contextRoot.dataset.sceneBackend) {
        warmup = 'pending'
        stopAfterFrame(ctx)
        prepareFirstFrame(renderer, notify).then(() => {
          if (closed) return
          warmup = 'ready'
          wake()
        }, fail)
        return
      }
      renderer.render(ctx.scene.value, camera)
      if (selected < 0) prepareGallery()
      if (entering && turn === 1) {
        navigating = true
        host.dataset.entering = 'open'
        stage.dataset.room = works[selected]!.id
        stage.dataset.playing = 'false'
        if (!paintCase) stopAfterFrame(ctx)
        notify()
        return
      }
      delete contextRoot.dataset.sceneLoading
      if (!contextRoot.dataset.sceneBackend) {
        stage.dataset.opened = ''
        const focusOnFilm =
          document.activeElement === nativeControl || document.activeElement === film
        contextRoot.dataset.sceneBackend =
          'isWebGPUBackend' in renderer.backend ? 'WebGPUBackend' : 'WebGLBackend'
        if (focusOnFilm) control.focus({ preventScroll: true })
      }
      const screen = selected < 0 ? 'reel' : works[selected]!.id
      const room = world.object.userData.room
      if (stage.dataset.room !== room) stage.dataset.room = room
      if (stage.dataset.screen !== screen) stage.dataset.screen = screen
      const cameraMoving =
        Math.abs(cursorX - followX) > 0.002 || Math.abs(cursorY - followY) > 0.002
      const animating =
        world.grade.opening.value < 1 ||
        intro < 1 ||
        approachRemaining > 0 ||
        handoff !== (selected < 0 ? 0 : 1) ||
        selector.animating ||
        cameraMoving ||
        entering ||
        turn > 0
      // Holding a slide keeps the gesture active without driving the render loop.
      const playing = String(animating || selector.active)
      if (stage.dataset.playing !== playing) stage.dataset.playing = playing
      notify()
      if (!animating && (selected >= 0 || film.paused || 'requestVideoFrameCallback' in film)) {
        stopAfterFrame(ctx)
        if (standby && selected < 0 && !host.inert && !document.hidden && !signal.aborted) {
          window.clearTimeout(standbyTimer)
          standbyTimer = window.setTimeout(wake, 50)
        }
      }
    } catch (e) {
      fail(e)
    }
  })
  wake()
}

onMounted(() => {
  bindFilmFullscreen(film, document.getElementById('film-fullscreen')!, signal, (paused) => {
    userPaused = paused
  })
  void new TextureLoader()
    .loadAsync(film.poster)
    .then((tex) => {
      if (closed) {
        tex.dispose()
        return
      }
      if (selected < 0) world.prepareRoom()
      tex.colorSpace = SRGBColorSpace
      poster = tex
      if (!moving) {
        reel.setMap(tex, false)
        hasProjection = true
      }
      wake()
    })
    .catch(fail)
  if (selected >= 0) prepareGallery()
  if (film.requestVideoFrameCallback) videoCallback = film.requestVideoFrameCallback(frameAvailable)
  else film.addEventListener('loadeddata', frameAvailable, { signal })
  film.addEventListener(
    'play',
    () => {
      standby = false
      wake()
    },
    { signal, once: true },
  )
  film.addEventListener('play', label, { signal })
  film.addEventListener('pause', label, { signal })
  control.addEventListener('click', toggleFilm, { signal })
  label()
  setPlayback()
  host.addEventListener(
    'click',
    (event) => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return
      const link = (event.target as Element).closest<HTMLAnchorElement>('a')
      if (!link) return
      if (
        link.hasAttribute('data-case') &&
        contextRoot.dataset.sceneBackend &&
        handoff === 1 &&
        readyImage
      ) {
        event.preventDefault()
        enter()
      }
    },
    { signal },
  )
  let start:
    | {
        down: PointerEvent
        previous: PointerEvent
        width: number
        axis?: 'x' | 'y'
        work: number
      }
    | undefined
  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (e.isPrimary && e.pointerType !== 'mouse') {
        mouseTilt = false
        resetPointer()
      }
      if (e.isPrimary && e.button === 0 && !entering) {
        start = {
          down: e,
          previous: e,
          width: Math.max(1, stage.clientWidth),
          work: selected,
        }
        lastDelta = 0
        if (selected >= 0 && e.pointerType !== 'touch') {
          selector.catch()
          dragging = true
          wake()
        }
        stage.setPointerCapture(e.pointerId)
      }
    },
    { signal },
  )
  function resetPointer() {
    if (!cursorX && !cursorY) return
    cursorX = 0
    cursorY = 0
    wake()
  }
  stage.addEventListener('pointerleave', resetPointer, { signal })
  window.addEventListener('blur', resetPointer, { signal })
  // Cancel the native fling once the gallery claims a swipe. Otherwise
  // Chromium can discard the first link tap immediately after release.
  function cancelPan(event: TouchEvent) {
    if (start?.axis && event.cancelable && event.touches.length === 1) event.preventDefault()
  }
  stage.addEventListener(
    'pointermove',
    (event) => {
      if (!event.isPrimary) return
      if (event.pointerType === 'mouse') {
        mouseTilt = true
        stage.style.cursor = selected >= 0 ? 'pointer' : ''
        cursorX = MathUtils.clamp((event.clientX / innerWidth) * 2 - 1, -1, 1)
        cursorY = MathUtils.clamp(1 - (event.clientY / innerHeight) * 2, -1, 1)
        wake()
      }
      if (start && selected >= 0 && !entering) {
        if (event.pointerType === 'touch') {
          // Wait for intent before interrupting a slide. A stationary finger
          // needs no frames, and vertical gestures must not scrub the image.
          const dx = event.clientX - start.down.clientX
          if (!start.axis) {
            const dy = event.clientY - start.down.clientY
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return
            start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
            stage.addEventListener('touchmove', cancelPan, { once: true, passive: false, signal })
            if (start.axis === 'x') {
              start.work = Math.round(selector.value)
              selector.catch()
              dragging = true
            }
          }
          if (start.axis === 'y') return
          selector.scrub(dx / start.width)
        } else {
          lastDelta = event.clientX - start.previous.clientX
          start.previous = event
          selector.drag(lastDelta)
        }
        wake()
      }
    },
    { signal },
  )
  stage.addEventListener(
    'pointercancel',
    (event) => {
      if (!event.isPrimary || !start) return
      if (start.axis === 'x') selector.move(start.work, false, 0.32)
      else selector.release(0)
      start = undefined
      mouseTilt = false
      resetPointer()
      wake()
    },
    { signal },
  )
  stage.addEventListener(
    'pointerup',
    (e) => {
      if (!start || !e.isPrimary) return
      const gesture = start
      start = undefined
      if (entering) return
      const dx = e.clientX - gesture.down.clientX,
        dy = e.clientY - gesture.down.clientY
      const distance = Math.abs(dx) > Math.abs(dy) ? dx : dy
      if (selected >= 0 && gesture.axis === 'x') {
        const travel = Math.abs(dx) / gesture.width
        const flick = travel >= 0.09 && Math.abs(dx) > 0.45 * (e.timeStamp - gesture.down.timeStamp)
        const step = travel >= 0.2 || flick ? -Math.sign(dx) : 0
        const target = MathUtils.clamp(gesture.work + step, 0, works.length - 1)
        gallery.preload(target)
        selector.move(target, false, 0.42)
        wake()
        return
      }
      if (selected >= 0 && e.pointerType !== 'touch') {
        selector.release(e.timeStamp - gesture.previous.timeStamp > 90 ? 0 : lastDelta)
        wake()
      }
      if (Math.abs(distance) > 32 && (selected < 0 || Math.abs(dy) > Math.abs(dx))) {
        dragging = false
        go(distance < 0 ? 1 : -1)
      } else if (!gesture.axis && Math.abs(distance) < 10) {
        if (selected < 0) toggleFilm()
        else enter()
      }
    },
    { signal },
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (reader.active) {
        if (e.key === 'Escape' && !e.repeat && !document.querySelector('.world-reader[open]'))
          history.back()
        return
      }
      if (document.fullscreenElement === film || film.matches('video[data-native-fullscreen]'))
        return
      if (host.inert || entering || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) go(1)
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) go(-1)
      else if (e.target instanceof Element && e.target.closest('a,button,video')) return
      else if (e.key === 'Enter' && contextRoot.dataset.sceneBackend) {
        if (selected < 0) go(1)
        else enter()
      } else if (e.key === ' ' && selected < 0) toggleFilm()
      else return
      e.preventDefault()
    },
    { signal },
  )
  window.addEventListener('hashchange', route, { signal })
  function syncPlayback() {
    setPlayback()
    wake()
  }
  document.addEventListener('visibilitychange', syncPlayback, { signal })
  document.getElementById('site-menu')?.addEventListener('toggle', syncPlayback, { signal })
})
onBeforeUnmount(() => {
  reader.dispose()
  window.clearTimeout(standbyTimer)
  closed = true
  controller.abort()
  stopSize?.()
  context?.renderer.loop.stop()
  if (videoCallback) film.cancelVideoFrameCallback(videoCallback)
  film.pause()
  world.dispose()
  poster?.dispose()
  moving?.dispose()
  delete host.dataset.entering
  delete host.dataset.crossing
  control.removeAttribute('data-started')
  host.style.removeProperty('--caption-opacity')
  const focusOnControl =
    !!contextRoot.dataset.sceneBackend &&
    document.visibilityState === 'visible' &&
    document.activeElement === control
  delete contextRoot.dataset.sceneBackend
  if (focusOnControl) nativeControl.focus({ preventScroll: true })
})
</script>
<template>
  <TresCanvas
    :camera="camera"
    :renderer="createRenderer"
    :clear-alpha="0"
    :dpr="[1, 1.5]"
    @ready="ready"
    @before-loop="({ delta }) => timeline(delta)"
    @error="fail"
  >
    <primitive :object="world.object" />
  </TresCanvas>
</template>
