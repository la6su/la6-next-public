// Same-document service shift: the activated panel photo morphs toward the
// selected chapter's large photograph through a native view transition.
const root = document.documentElement
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let running: ViewTransition | null = null
let named: HTMLElement | null = null

const cleanup = () => {
  named?.style.removeProperty('view-transition-name')
  named = null
  root.removeAttribute('data-service-shift')
  running = null
}

window.addEventListener('pagehide', cleanup)

// Each label and print lead to the same chapter. Keep the actual entry point for Back.
const choices = document.querySelectorAll<HTMLAnchorElement>('.service-jump, .service-panel')
function select(choice: HTMLAnchorElement) {
  if (choice.classList.contains('uk-active')) return
  for (const link of choices) link.classList.toggle('uk-active', link.hash === choice.hash)
}
for (const choice of choices) {
  choice.addEventListener('focus', () => select(choice))
  // Back can scroll a different print beneath a stationary pointer.
  choice.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') select(choice)
  })
}

document.addEventListener('click', (event) => {
  if (running || event.defaultPrevented) return
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const anchor =
    event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>('.service-jump, .service-panel')
      : null
  if (!anchor) return
  const href = anchor.getAttribute('href')
  if (!href?.startsWith('#') || anchor.hasAttribute('download')) return
  if (anchor.target && anchor.target !== '_self') return
  select(anchor)
  // An equal hash pushes no entry, so there is no opener to restore later.
  if (location.hash !== href)
    history.replaceState({ ...history.state, serviceOpener: anchor.id }, '')
  if (typeof document.startViewTransition !== 'function') return
  if (reduceMotion.matches || root.dataset.visualMode === 'lite') return
  const chapter = document.getElementById(decodeURIComponent(href.slice(1)))
  if (!(chapter instanceof HTMLElement)) return
  const photo = chapter.querySelector('.service-media')
  const img = document.getElementById('service-panel-' + chapter.id)?.querySelector('img')
  if (!(photo instanceof HTMLElement) || !img) return

  event.preventDefault()
  try {
    root.setAttribute('data-service-shift', '')
    img.style.setProperty('view-transition-name', 'service-photo')
    named = img
    running = document.startViewTransition(async () => {
      const shots = [...photo.querySelectorAll<HTMLImageElement>('img')]
      for (const shot of shots) shot.loading = 'eager'
      await Promise.race([
        Promise.allSettled(shots.map((shot) => shot.decode())),
        new Promise((resolve) => setTimeout(resolve, 110)),
      ])
      img.style.removeProperty('view-transition-name')
      photo.style.setProperty('view-transition-name', 'service-photo')
      named = photo
      if (location.hash !== href) location.hash = href
      chapter.scrollIntoView({ block: 'start', behavior: 'instant' })
      chapter.focus({ preventScroll: true })
    })
    running.finished.then(cleanup, cleanup)
  } catch {
    cleanup()
    location.hash = href
  }
})

// Back into the hero: hand focus to the anchor that started the shift.
window.addEventListener('popstate', (event) => {
  const id = (event.state as { serviceOpener?: unknown } | null)?.serviceOpener
  if (typeof id !== 'string') return
  requestAnimationFrame(() => {
    if ((history.state as { serviceOpener?: unknown } | null)?.serviceOpener !== id) return
    const anchor = document.getElementById(id)
    if (anchor instanceof HTMLAnchorElement && anchor.matches('.service-jump, .service-panel'))
      anchor.focus({ preventScroll: true })
  })
})
