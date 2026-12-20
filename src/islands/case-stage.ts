import { loadCaseView, type CaseFrame } from '../components/scene/case-view'
import './link-return'

for (const control of document.querySelectorAll<HTMLInputElement>('.case-scrub-control input')) {
  const label = control.parentElement!
  const frame = label.parentElement!
  const update = () => frame.style.setProperty('--position', control.value + '%')
  update()
  label.hidden = false
  control.addEventListener('input', update)
}

const target = document.querySelector<HTMLElement>('.case-stage')!
target.toggleAttribute('data-from-gallery', !!window.frameElement?.closest('.world-reader'))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let visible = false
let pending = false
let failed = false
let app: import('vue').App | undefined
const allowed = () =>
  !failed && !motion.matches && document.documentElement.dataset.visualMode !== 'lite'

function release() {
  app?.unmount()
  app = undefined
  delete target.dataset.caseBackend
}

function fallback(error: unknown) {
  failed = true
  console.warn('Using the project photograph', error)
  queueMicrotask(release)
}

async function start() {
  if (!allowed()) return release()
  if (!visible || pending || app || document.hidden || document.readyState !== 'complete') return
  pending = true
  try {
    const reader = window.frameElement as CaseFrame | null
    const load = reader?.loadCaseView ?? loadCaseView
    const { image, createApp, CaseStage, shared } = await load(target)
    if (!allowed() || !visible || document.hidden || reader !== window.frameElement) return
    app = createApp(CaseStage, {
      target,
      image,
      shared,
      onFailure: fallback,
      onPainted: (backend: string) => {
        target.dataset.caseBackend = backend
      },
    })
    app.config.errorHandler = fallback
    app.mount(target)
  } catch (error) {
    fallback(error)
  } finally {
    pending = false
  }
}

let openingChapter = !!document
  .getElementById(location.hash.slice(1))
  ?.closest('main > :not(.case-front)')
const observer = new IntersectionObserver(
  (entries) => {
    // Opening the reader can queue both the hidden and the visible state
    // of this one cover before the observer runs.
    const inView = (entries.at(-1)?.intersectionRatio ?? 0) >= 0.5
    if (!inView) openingChapter = false
    visible = inView && !openingChapter
    void start()
  },
  { threshold: 0.5 },
)
observer.observe(target.parentElement!)
motion.addEventListener('change', start)
window.addEventListener('load', start, { once: true })
window.addEventListener('visualmodechange', start)
document.addEventListener('visibilitychange', start)
window.addEventListener('pagehide', release)
window.addEventListener('pageshow', (event) => {
  void start()
  if (event.persisted || location.hash !== '#discuss') return
  // The reader's scroll position belongs to the old frame, not this document.
  requestAnimationFrame(() => {
    document.getElementById('next')!.scrollIntoView({ behavior: 'instant' })
    document.getElementById('discuss')!.focus({ preventScroll: true })
  })
})
