import { dial, input } from './lab-dial'
const root = document.documentElement
const scene = document.querySelector<HTMLElement>('#july-scene')!
const frame = scene.querySelector<HTMLElement>('.july-frame')!
const plate = frame.querySelector('img')!
const distance = frame.querySelector<HTMLElement>('.july-distance')!
const control = document.querySelector<HTMLButtonElement>('.july-toggle')!
const action = control.querySelector<HTMLElement>('.lab-action-text')!
let createProjector: typeof import('./july-projector').projector | undefined
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let visible = false
let paused = true
let played = false
let player: ReturnType<NonNullable<typeof createProjector>>
let loaded = ''
let failed = false
let timer = 0,
  start = 0,
  seconds = 0,
  next = 0

function draw() {
  if (!player) return
  const heat = input.valueAsNumber
  if (heat) player.draw(seconds, heat / 50)
}
function render(now: number) {
  if (now >= next) {
    seconds += Math.min(0.1, (now - start) / 1000)
    start = now
    next = Math.max(next + 1000 / 24, now + 1)
    draw()
  }
  timer = requestAnimationFrame(render)
}
function update() {
  cancelAnimationFrame(timer)
  const enabled = !reduced.matches && root.dataset.visualMode !== 'lite'
  const inView = enabled && visible && !document.hidden && !root.classList.contains('menu-open')
  control.hidden = !enabled
  dial.hidden = !enabled || failed
  action.textContent = !played
    ? control.dataset.start!
    : paused
      ? control.dataset.resume!
      : control.dataset.pause!
  control.toggleAttribute('data-playing', !paused)
  frame.toggleAttribute('data-running', inView && !paused)
  if (!enabled) {
    frame.style.removeProperty('--plate')
    move(0, 0)
    player?.dispose()
    player = undefined
    loaded = ''
    return
  }
  if (!inView || !createProjector || !plate.complete || !plate.naturalWidth) return
  if (loaded !== plate.currentSrc) frame.style.setProperty('--plate', `url("${plate.currentSrc}")`)
  if (failed) return
  if (!player) {
    player = createProjector(distance)
    if (!player) {
      failed = true
      dial.hidden = true
      const status = document.querySelector<HTMLElement>('.lab-status')!
      status.textContent = status.dataset.error!
      return
    }
    player.canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        if (event.target !== player?.canvas) return
        failed = true
        update()
        player?.dispose()
        player = undefined
      },
      { once: true },
    )
  }
  if (loaded !== plate.currentSrc) {
    player.upload(plate)
    player.resize()
    loaded = plate.currentSrc
  }
  player.canvas.hidden = input.valueAsNumber === 0
  draw()
  if (!paused && input.valueAsNumber > 0) {
    start = performance.now()
    next = start + 1000 / 24
    timer = requestAnimationFrame(render)
  }
}

async function activate(play: boolean) {
  if (control.disabled) return
  if (!createProjector) {
    control.disabled = true
    try {
      createProjector = (await import('./july-projector')).projector
    } catch {
      // The sky and grazing herd can still run without heat distortion.
      createProjector = () => undefined
    } finally {
      control.disabled = false
    }
  }
  if (play) {
    paused = !paused
    played = true
    if (!paused) scene.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  update()
}
control.addEventListener('click', () => activate(true))
input.addEventListener('input', () => activate(false))
function move(x: number, y: number) {
  // The distant pasture follows 16% of the foreground camera travel.
  frame.style.setProperty('--look-x', `${x * 0.46}%`)
  frame.style.setProperty('--look-y', `${y * 0.35}%`)
}
scene.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !frame.hasAttribute('data-running')) return
  const box = scene.getBoundingClientRect()
  move(
    1 - ((event.clientX - box.left) / box.width) * 2,
    1 - ((event.clientY - box.top) / box.height) * 2,
  )
})
scene.addEventListener('pointerleave', () => {
  if (!paused) move(0, 0)
})
new ResizeObserver(() => {
  if (player && plate.complete) player.resize()
  update()
}).observe(frame)
new IntersectionObserver(
  ([entry]) => {
    const shown = entry?.intersectionRatio ?? 0
    visible = shown >= 0.035
    update()
  },
  { threshold: 0.035 },
).observe(scene)
new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['class'] })
plate.addEventListener('load', update)
reduced.addEventListener('change', update)
window.addEventListener('visualmodechange', update)
document.addEventListener('visibilitychange', update)
window.addEventListener('pageshow', update)
window.addEventListener('pagehide', () => {
  cancelAnimationFrame(timer)
})
