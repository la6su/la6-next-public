const scene = document.querySelector<HTMLElement>('#journal-july')!
const frame = scene.querySelector<HTMLElement>('.july-frame')!
const image = scene.querySelector<HTMLImageElement>('img')!
const button = scene.querySelector<HTMLButtonElement>('.journal-july-toggle')!
const label = button.querySelector('span')!
const preference = matchMedia('(prefers-reduced-motion: reduce)')
let visible = false
let playing = false

function update() {
  const enabled = !preference.matches && document.documentElement.dataset.visualMode !== 'lite'
  button.hidden = !enabled
  frame.toggleAttribute('data-running', enabled && playing && visible && !document.hidden)
  button.setAttribute('aria-pressed', String(playing && enabled))
  label.textContent = playing && enabled ? button.dataset.pause! : button.dataset.play!
}
function setPlate() {
  frame.style.setProperty('--plate', `url("${image.currentSrc}")`)
}
button.addEventListener('click', () => {
  playing = !playing
  update()
})
image.addEventListener('load', setPlate)
if (image.complete) setPlate()
new IntersectionObserver(
  ([entry]) => {
    visible = !!entry?.isIntersecting
    update()
  },
  { threshold: 0.05 },
).observe(scene)
preference.addEventListener('change', update)
document.addEventListener('visibilitychange', update)
window.addEventListener('visualmodechange', update)
update()
