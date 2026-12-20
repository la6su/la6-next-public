import './gallery-pause'
import { activeWorkIndex, navigateWork } from '../active-work'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.documentElement
let app: import('vue').App | undefined
let pending = false
let failed = false

const host = document.querySelector<HTMLElement>('#screening')!
const wheelWorks = Array.from(host.querySelectorAll<HTMLElement>('.gallery'))
const player = document.querySelector<HTMLDetailsElement>('.reel-native')
const index = document.querySelector<HTMLElement>('#work-index')
let lastWheel = -Infinity
let lastWheelStep = -Infinity
let wheelTravel = 0
let wheelDirection = 0
let wheelConsumed = false
host.addEventListener(
  'wheel',
  (event) => {
    if (
      event.ctrlKey ||
      host.inert ||
      player?.open ||
      document.fullscreenElement ||
      document.querySelector('dialog[open]') ||
      (typeof index?.showPopover === 'function' && index.matches(':popover-open')) ||
      host.dataset.entering !== undefined ||
      root.dataset.sceneLoading !== undefined
    )
      return
    const target = event.target
    if (target instanceof Element && target.closest('#work-index, dialog, .reel-native[open]'))
      return
    const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
    if (!Number.isFinite(delta) || delta === 0) return
    const now = performance.now()
    const direction = Math.sign(delta)
    if (now - lastWheel > 180 || direction !== wheelDirection) {
      wheelTravel = 0
      wheelConsumed = false
    }
    lastWheel = now
    wheelDirection = direction
    wheelTravel += delta
    const discreteStep = Math.abs(delta) >= 48 && now - lastWheelStep >= 220
    if ((!wheelConsumed && Math.abs(wheelTravel) >= 8) || discreteStep) {
      wheelConsumed = true
      wheelTravel = 0
      lastWheelStep = now
      navigateWork(wheelWorks, activeWorkIndex(wheelWorks, host.dataset.default), direction)
    }
  },
  { passive: true },
)

const film = player?.querySelector('video')
if (player && film) {
  player.addEventListener('toggle', () => {
    if (root.dataset.sceneBackend) return
    if (player.open) {
      if (app) {
        release()
        player.open = true
      }
      void film.play().catch(() => film.focus())
    } else {
      film.pause()
      void sync()
    }
  })
  window.addEventListener('hashchange', () => {
    if (!root.dataset.sceneBackend) player.open = false
  })
  window.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      player.open &&
      !root.dataset.sceneBackend &&
      !document.fullscreenElement
    ) {
      player.open = false
      player.querySelector('summary')?.focus()
    }
  })
}

if (index) {
  const links = Array.from(index.querySelectorAll<HTMLAnchorElement>('a[data-index-work]'))
  const works = Array.from(document.querySelectorAll<HTMLElement>('.gallery'))
  index.addEventListener('beforetoggle', () => {
    if (index.matches(':popover-open')) return
    const selected = activeWorkIndex(works, document.getElementById('screening')?.dataset.default)
    const current = links[Math.max(0, selected)]
    index.querySelector('[aria-current]')?.removeAttribute('aria-current')
    current?.setAttribute('aria-current', 'location')
  })
  index.addEventListener('toggle', () => {
    if (index.matches(':popover-open'))
      index.querySelector<HTMLAnchorElement>('[aria-current]')?.focus()
  })
  index.addEventListener('keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const at = links.findIndex((link) => link === event.target)
    let next: number
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = Math.min(links.length - 1, at + 1)
        break
      case 'ArrowUp':
      case 'ArrowLeft':
        next = Math.max(0, at - 1)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = links.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
    links[next]?.focus()
  })

  index.addEventListener('click', (event) => {
    if (
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.defaultPrevented
    )
      return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-index-work]')
    if (!link) return
    index.hidePopover()
    const title = document.getElementById('case-title-' + link.dataset.indexWork)
    let frames = 0
    const focusSelection = () => {
      if (title?.getClientRects().length) title.focus({ preventScroll: true })
      else if (++frames < 120) requestAnimationFrame(focusSelection)
    }
    requestAnimationFrame(focusSelection)
  })
}

function release() {
  app?.unmount()
  app = undefined
  delete root.dataset.sceneBackend
  delete root.dataset.sceneLoading
}

function permitted() {
  return !failed && !motion.matches && root.dataset.visualMode !== 'lite'
}

async function sync() {
  if (!permitted()) {
    if (history.state?.portfolioCase && location.pathname.includes('/works/')) {
      location.replace(location.href)
      return
    }
    return release()
  }
  if (app || pending || player?.open || document.hidden || document.readyState !== 'complete')
    return

  pending = true
  try {
    const [{ createApp }, { default: Interval }] = await Promise.all([
      import('vue'),
      import('../components/scene/Interval.vue'),
    ])

    if (!permitted() || player?.open || document.hidden) return release()

    const failure = (error: unknown) => {
      failed = true
      console.warn('Showing the still edition', error)
      queueMicrotask(release)
    }

    app = createApp(Interval, { onFailure: failure })
    app.config.errorHandler = failure
    app.mount('#scene')
  } catch (error) {
    failed = true
    console.warn('Showing the still edition', error)
    release()
  } finally {
    pending = false
  }
}

motion.addEventListener('change', sync)
document.addEventListener('visibilitychange', sync)
window.addEventListener('pagehide', release)
window.addEventListener('pageshow', sync)
window.addEventListener('visualmodechange', sync)
window.addEventListener('load', sync, { once: true })
void sync()
