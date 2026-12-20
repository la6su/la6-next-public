import { revealLetters } from './title-reveal.ts'

const preference = matchMedia('(prefers-reduced-motion: reduce)')
const enabled = () => !preference.matches && document.documentElement.dataset.visualMode !== 'lite'
const headings = document.querySelectorAll('[data-letter-reveal]')
const entries = document.querySelectorAll('[data-reveal]')
const running = new Set()

function upcoming() {
  // A direct fragment can still be scrolling into place when the page loads.
  const anchor = document.getElementById(location.hash.slice(1))
  const fold = innerHeight + Math.max(0, anchor?.getBoundingClientRect().top ?? 0)
  return [...entries].filter((item) => item.getBoundingClientRect().top >= fold)
}

async function mount() {
  if (!headings.length && !upcoming().length) return
  const { default: scrollspy } = await import('./scrollspy.js')

  // Only arm content still below the viewport after the import.
  const below = upcoming()
  if (below.length) {
    for (const item of below) item.dataset.scrollEntry = ''
    scrollspy(document.body, {
      target: '[data-scroll-entry]',
      cls: 'uk-animation-studio-entry',
      margin: '0px 0px -24px 0px',
      hidden: false,
      repeat: false,
    })
  }
  for (const element of headings) {
    element.addEventListener(
      'inview',
      () => {
        if (!enabled()) return
        for (const animation of revealLetters(element)) {
          running.add(animation)
          animation.finished.then(
            () => running.delete(animation),
            () => running.delete(animation),
          )
        }
      },
      { once: true },
    )
    scrollspy(element, { hidden: false, repeat: false })
  }
}

function finish() {
  for (const animation of running) animation.finish()
}

if (
  (headings.length || entries.length) &&
  'IntersectionObserver' in window &&
  typeof Element.prototype.animate === 'function'
) {
  const navigation = performance.getEntriesByType('navigation')[0]
  let started = false
  function syncPreference() {
    if (!enabled()) {
      finish()
    } else if (!started && navigation?.type !== 'back_forward') {
      started = true
      void mount().catch((error) => {
        for (const item of entries) delete item.dataset.scrollEntry
        console.warn('Scrollspy unavailable', error)
      })
    }
  }

  if (!headings.length && document.readyState !== 'complete') {
    window.addEventListener('load', syncPreference, { once: true })
  } else syncPreference()
  preference.addEventListener('change', syncPreference)
  window.addEventListener('visualmodechange', syncPreference)
  window.addEventListener('pagehide', finish)
}
