import { words } from '../lab-words'
import type { Lang } from '../site'
import type { createWordStage } from '../components/scene/words/stage'

const room = document.querySelector<HTMLElement>('.word-room')!
const field = room.querySelector<HTMLElement>('.word-field')!
const poster = field.querySelector('img')!
const canvas = field.querySelector('canvas')!
const nav = room.querySelector('nav')!
const slider = nav.querySelector('input')!
const lang = document.documentElement.lang as Lang
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const menu = document.querySelector('#site-menu')
const at = (i: number) => words[(i + words.length) % words.length]!
let selected = 0
let stage: ReturnType<typeof createWordStage> | undefined
let boot: Promise<void> | undefined
let ready = false
let failed = false
let raf = 0
let last = 0
let phase = 0
let activeUntil = 0
let x = 0,
  y = 0,
  aimX = 0,
  aimY = 0
let progress = 0
let hold = 0
let downX = 0,
  downY = 0
let dragging = false
let visible = true

function progressTo(value: number) {
  progress = value
  slider.valueAsNumber = Math.round(value * 100)
  room.style.setProperty('--progress', String(value))
}

function draw(now: number) {
  raf = 0
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
  last = now
  if (hold) {
    progressTo(Math.min(1, Math.max(0, (now - hold - 160) / 1250)))
    if (progress === 1) {
      advance(1)
      return
    }
  } else if (!dragging && progress) {
    progressTo(Math.max(0, progress - dt * 3.4))
  }
  if (ready && stage) {
    x += (aimX - x) * (1 - Math.exp(-dt * 9))
    y += (aimY - y) * (1 - Math.exp(-dt * 9))
    phase += dt * (0.28 + Math.min(3, Math.hypot(x - aimX, y - aimY) * 3) + progress * 2)
    stage.draw(x, y, phase, progress)
  }
  if (hold || (!dragging && progress > 0) || (ready && now < activeUntil))
    raf = requestAnimationFrame(draw)
}
function wake(ms = 0) {
  if (!visible || document.hidden || menu?.matches(':popover-open')) return
  const now = performance.now()
  if (ms) activeUntil = now + ms
  if (raf) return
  last = now
  raf = requestAnimationFrame(draw)
}

function showPoster() {
  poster.src = '/assets/lab/' + at(selected).id + '-' + lang + '.webp'
  poster.hidden = false
  canvas.hidden = true
}

function still() {
  ready = false
  showPoster()
  stage?.dispose()
  stage = undefined
}

function canRender() {
  return !failed && !reduced.matches && document.documentElement.dataset.visualMode !== 'lite'
}

async function start() {
  if (boot || !canRender()) return
  const word = at(selected)
  boot = (async () => {
    try {
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
      if (!context) {
        failed = true
        return
      }
      const { createWordStage } = await import('../components/scene/words/stage')
      if (!canRender() || word !== at(selected)) return
      stage ??= createWordStage(canvas, context)
      if (!(await stage.select(word, lang)) || word !== at(selected) || !stage) return
      const switching = !canvas.hidden
      canvas.hidden = false
      stage.resize()
      stage.draw(x, y, phase, progress)
      ready = true
      poster.hidden = true
      if (switching)
        field.animate(
          [
            { opacity: 0.18, scale: 0.9 },
            { opacity: 1, scale: 1 },
          ],
          {
            duration: 460,
            easing: 'cubic-bezier(.16,.76,.26,1)',
          },
        )
      wake(1600)
    } catch {
      failed = true
      still()
    }
  })()
  await boot
  boot = undefined
  if (word !== at(selected)) void start()
}

function show() {
  selected = Math.max(
    0,
    words.findIndex((w) => w.id === location.hash.slice(1)),
  )
  const word = at(selected)
  ready = false
  dragging = false
  progressTo(0)
  hold = 0
  phase = 0
  aimX = x = aimY = y = 0
  if (canvas.hidden) showPoster()
  room.dataset.word = word.id
  room.querySelector('[data-index]')!.textContent = '0' + (selected + 1)
  field.querySelector('h2')!.textContent = word[lang]
  for (const [rel, word] of [
    ['prev', at(selected - 1)],
    ['next', at(selected + 1)],
  ] as const) {
    const link = nav.querySelector<HTMLAnchorElement>('a[rel="' + rel + '"]')!
    link.href = '#' + word.id
    link.querySelector('span')!.textContent = word[lang]
  }
}

function advance(by: number) {
  hold = 0
  location.hash = at(selected + by).id
}

function steer(e: PointerEvent) {
  const rect = canvas.hidden ? poster.getBoundingClientRect() : canvas.getBoundingClientRect()
  aimX = Math.max(-1, Math.min(1, (2 * (e.clientX - rect.left)) / rect.width - 1))
  aimY = Math.max(-1, Math.min(1, 1 - (2 * (e.clientY - rect.top)) / rect.height))
  if (!ready) void start()
  else wake(1700)
}
field.addEventListener('pointermove', (e) => {
  if (!e.isPrimary || (!e.movementX && !e.movementY && e.pointerType === 'mouse')) return
  if (hold && Math.hypot(e.clientX - downX, e.clientY - downY) > 18) hold = 0
  steer(e)
})
field.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary) return
  field.setPointerCapture(e.pointerId)
  downX = e.clientX
  downY = e.clientY
  steer(e)
  hold = performance.now()
  wake()
})
field.addEventListener('lostpointercapture', () => {
  hold = 0
  wake()
})
field.addEventListener('contextmenu', (e) => e.preventDefault())

slider.addEventListener('input', () => {
  dragging = true
  progressTo(slider.valueAsNumber / 100)
  if (!ready) void start()
  wake(900)
})
slider.addEventListener('change', () => {
  dragging = false
  if (progress >= 0.96) advance(1)
  else wake()
})
slider.addEventListener('pointercancel', () => {
  dragging = false
  wake()
})
slider.addEventListener('keydown', (e) => {
  const backward = ['ArrowLeft', 'ArrowDown', 'Home'].includes(e.key)
  if (backward || ['ArrowRight', 'ArrowUp', 'Enter', ' ', 'End'].includes(e.key)) {
    e.preventDefault()
    if (!e.repeat) advance(backward ? -1 : 1)
  }
})

function updateVisibility() {
  hold = 0
  dragging = false
  cancelAnimationFrame(raf)
  raf = 0
  progressTo(0)
  wake()
}
new IntersectionObserver(([entry]) => {
  visible = !!entry?.isIntersecting
  updateVisibility()
}).observe(room)
new ResizeObserver(() => {
  if (ready) {
    stage?.resize()
    wake()
  }
}).observe(canvas)
canvas.addEventListener('webglcontextlost', () => {
  failed = true
  still()
})
reduced.addEventListener('change', still)
window.addEventListener('visualmodechange', still)
document.addEventListener('visibilitychange', updateVisibility)
menu?.addEventListener('toggle', updateVisibility)
window.addEventListener('hashchange', () => {
  show()
  void start()
})
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) stage?.dispose()
})
nav.hidden = false
show()
