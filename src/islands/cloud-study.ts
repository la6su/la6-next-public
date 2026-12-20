import type { WellHandle } from '../components/scene/cloud-well'
import { input, dial } from './lab-dial'
const canvas = document.getElementById('cloud-canvas') as HTMLCanvasElement
const cover = document.getElementById('cloud-cover') as HTMLImageElement
const btn = document.getElementById('cloud-toggle') as HTMLButtonElement
const status = document.querySelector<HTMLElement>('.lab-status')!
const text = (k: 'start' | 'pause' | 'resume') => btn.dataset[k] ?? k
let well: WellHandle | null = null
let io: IntersectionObserver | null = null
let busy = false
let manual = false
let played = false
let active = true

btn.hidden = false
btn.disabled = false
btn.setAttribute('aria-pressed', 'false')
const action = btn.querySelector<HTMLElement>('.lab-action-text')!
action.textContent = text('start')

function label() {
  action.textContent = well && played ? (manual ? text('pause') : text('resume')) : text('start')
  btn.setAttribute('aria-pressed', String(!!well && manual))
}

function poster(shown: boolean) {
  cover.hidden = !shown
  canvas.hidden = shown
}

function ensure() {
  if (
    well &&
    manual &&
    active &&
    !document.hidden &&
    !document.documentElement.classList.contains('menu-open')
  ) {
    played = true
    well.start()
  }
}

function pause() {
  if (well) well.stop()
}

function fail(e: unknown) {
  well?.dispose()
  well = null
  manual = false
  poster(true)
  status.textContent = status.dataset.error!
  dial.hidden = true
  console.error(e)
  label()
}

async function boot() {
  const mod = await import('../components/scene/cloud-well')
  well = await mod.createCloudWell(canvas)
  dial.hidden = false
  status.textContent = ''
  poster(false)
  well.setLayers(input.valueAsNumber)
  if (manual) {
    canvas.focus({ preventScroll: true })
    canvas.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  observe()
  label()
  ensure()
}

function observe() {
  if (io) return
  io = new IntersectionObserver(
    (entries) => {
      active = entries.some((entry) => entry.isIntersecting)
      if (active) ensure()
      else pause()
    },
    { threshold: 0.01 },
  )
  io.observe(canvas)
}

function unobserve() {
  if (io) {
    io.disconnect()
    io = null
  }
}

async function activate(play: boolean) {
  if (busy) return
  busy = true
  btn.disabled = true
  try {
    if (!well) {
      manual = play
      await boot()
    } else {
      manual = !manual
      if (manual) ensure()
      else pause()
    }
  } catch (e) {
    fail(e)
  }
  busy = false
  btn.disabled = false
  label()
}

btn.addEventListener('click', () => activate(true))
input.addEventListener('input', () => {
  if (well) well.setLayers(input.valueAsNumber)
  else activate(false)
})

new MutationObserver(() => {
  if (document.documentElement.classList.contains('menu-open')) pause()
  else ensure()
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) ensure()
  else pause()
})

window.addEventListener('pageshow', (e: PageTransitionEvent) => {
  if (!e.persisted) return
  observe()
  if (well) label()
  ensure()
})

addEventListener('pagehide', (e: PageTransitionEvent) => {
  pause()
  unobserve()
  if (well && !e.persisted) {
    well.dispose()
    well = null
  }
})
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  fail(new Error('WebGL context lost'))
})
