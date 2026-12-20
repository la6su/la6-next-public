import { activeWorkIndex } from '../active-work'

const host = document.querySelector<HTMLElement>('#screening')!
const works = Array.from(host.querySelectorAll<HTMLElement>('.gallery'))
const motion = matchMedia('(prefers-reduced-motion: reduce)')

const IDLE_DELAY = 15000
const LEAVE_DELAY = 420

let layer: HTMLElement | undefined
let version = 0
let idleTimer: ReturnType<typeof setTimeout> | undefined
let removalTimer: ReturnType<typeof setTimeout> | undefined
let held = false
let creating: AbortController | undefined
let stopSignal: (() => void) | undefined

const scene = document.querySelector<HTMLElement>('#scene')
const workIndex = document.getElementById('work-index')
const overlayOpen = (): boolean =>
  Boolean(
    document.querySelector('dialog[open]') ||
    (typeof workIndex?.showPopover === 'function' && workIndex.matches(':popover-open')),
  )

const eligibleWork = (): string | undefined => {
  const work = works[activeWorkIndex(works, host.dataset.default)]
  const id = work?.id
  if (!work || !id) return undefined
  const blocked =
    work.hidden ||
    scene?.dataset.screen !== id ||
    scene.dataset.playing !== 'false' ||
    held ||
    document.hidden ||
    host.inert ||
    host.dataset.entering !== undefined ||
    host.dataset.crossing !== undefined ||
    overlayOpen() ||
    motion.matches ||
    document.documentElement.dataset.visualMode === 'lite'
  return blocked ? undefined : id
}

const clearPause = (instant = false): void => {
  version += 1
  creating?.abort()
  creating = undefined
  stopSignal?.()
  stopSignal = undefined
  if (idleTimer !== undefined) {
    clearTimeout(idleTimer)
    idleTimer = undefined
  }
  if (!layer) return
  if (instant) {
    if (removalTimer !== undefined) {
      clearTimeout(removalTimer)
      removalTimer = undefined
    }
    layer.remove()
    layer = undefined
    return
  }
  if (layer.hasAttribute('data-leaving')) return
  const node = layer
  node.dataset.leaving = 'true'
  removalTimer = setTimeout(() => {
    removalTimer = undefined
    node.remove()
    if (layer === node) layer = undefined
  }, LEAVE_DELAY)
}

const showPause = async (): Promise<void> => {
  const id = eligibleWork()
  if (!id || layer || creating) return
  const stamp = version
  const controller = new AbortController()
  creating = controller
  try {
    const { createGallerySignal } = await import('./gallery-signal')
    const result = await createGallerySignal(controller.signal)
    if (controller.signal.aborted || stamp !== version || layer || eligibleWork() !== id) {
      result.dispose()
      return
    }
    stopSignal = result.dispose
    layer = result.element
    host.append(layer)
    const node = layer
    requestAnimationFrame(() => {
      if (layer === node && !node.hasAttribute('data-leaving')) node.dataset.ready = ''
    })
  } catch {
    if (controller.signal.aborted || stamp !== version) return
    try {
      const { createPauseArtwork } = await import('./gallery-pause-art')
      if (stamp !== version || layer || eligibleWork() !== id) return
      layer = createPauseArtwork(id)
      host.append(layer)
    } catch {
      if (stamp === version) layer = undefined
    }
  } finally {
    if (creating === controller) creating = undefined
  }
}

const arm = (): void => {
  if (idleTimer !== undefined) {
    clearTimeout(idleTimer)
    idleTimer = undefined
  }
  if (creating || (layer && !layer.hasAttribute('data-leaving')) || !eligibleWork()) return
  idleTimer = setTimeout(() => {
    idleTimer = undefined
    void showPause()
  }, IDLE_DELAY)
}

const CONTROLS =
  'a[href], button, input, select, textarea, summary, [contenteditable], [role="button"]'
const NAVIGATION_KEYS = new Set([
  ' ',
  'Spacebar',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'End',
  'Home',
  'PageDown',
  'PageUp',
])

const inScene = (target: EventTarget | null): boolean =>
  target instanceof Element && scene !== null && scene.contains(target)
const onControl = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(CONTROLS) !== null
const modifier = (event: KeyboardEvent): boolean => event.ctrlKey || event.metaKey || event.altKey

const activity = (): void => {
  clearPause()
  arm()
}

const swallowable = (target: EventTarget | null): boolean =>
  Boolean(layer) && inScene(target) && !onControl(target)

const onPointerDown = (event: PointerEvent): void => {
  if (event.isPrimary && event.button === 0) held = true
  if (swallowable(event.target)) {
    event.stopPropagation()
  }
  activity()
}

const onPointerRelease = (): void => {
  held = false
  activity()
}

const onKeyDown = (event: KeyboardEvent): void => {
  if (
    layer &&
    !onControl(event.target) &&
    !modifier(event) &&
    (event.key === 'Enter' || NAVIGATION_KEYS.has(event.key))
  ) {
    event.stopImmediatePropagation()
    event.preventDefault()
  }
  activity()
}

window.addEventListener('pointerdown', onPointerDown, { capture: true })
window.addEventListener('pointerup', onPointerRelease, { capture: true })
window.addEventListener('pointercancel', onPointerRelease, { capture: true })
window.addEventListener('keydown', onKeyDown, { capture: true })
window.addEventListener('wheel', activity, { capture: true, passive: true })
window.addEventListener('pointermove', activity)
window.addEventListener('focusin', activity)
let hiddenWork: string | undefined

const reset = (): void => {
  clearPause(true)
  arm()
}

const releaseHeld = (): void => {
  held = false
}

const onVisibilityChange = (): void => {
  if (document.hidden) {
    hiddenWork = works[activeWorkIndex(works, host.dataset.default)]?.id
    releaseHeld()
    clearPause(true)
    return
  }
  const id = hiddenWork
  hiddenWork = undefined
  if (id !== undefined && eligibleWork() === id) void showPause()
  else arm()
}

const onToggle = (event: Event): void => {
  const target = event.target
  if (
    target === workIndex ||
    target instanceof HTMLDialogElement ||
    (target instanceof Element && target.id === 'site-menu')
  )
    reset()
}

window.addEventListener('hashchange', reset)
window.addEventListener('pageshow', reset)
window.addEventListener('pagehide', () => {
  hiddenWork = undefined
  releaseHeld()
  clearPause(true)
})
window.addEventListener('visualmodechange', reset)
document.addEventListener('visibilitychange', onVisibilityChange)
document.addEventListener('toggle', onToggle, { capture: true })
motion.addEventListener('change', reset)

// A window blur from switching apps only gives `held` back, it never pauses.
window.addEventListener('blur', () => {
  if (held) {
    releaseHeld()
    arm()
  }
})

const lifecycle = new MutationObserver(reset)
if (scene)
  lifecycle.observe(scene, { attributes: true, attributeFilter: ['data-screen', 'data-playing'] })
lifecycle.observe(host, {
  attributes: true,
  attributeFilter: ['inert', 'data-entering', 'data-crossing'],
})

arm()
