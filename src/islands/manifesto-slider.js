import UIkit from 'uikit/src/js/api/index.js'
import Slider from 'uikit/src/js/components/slider.js'

const room = document.getElementById('values')
const slides = [...room.querySelectorAll('.principle')]
const number = room.querySelector('[data-panel-number]')
const score = room.querySelector('.manifesto-score')
const hashIndex = () => slides.findIndex((slide) => '#' + slide.id === location.hash)
const direct = hashIndex()
const index =
  direct >= 0
    ? direct
    : Math.max(
        0,
        slides.findIndex((slide) => slide.id === history.state?.manifestoPanel),
      )
let previous = index

// UIkit owns tab selection, arrow keys and swiping. Leave real fragment links in the HTML.
score.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) event.stopPropagation()
  else event.preventDefault()
})
score.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault()
})

room.addEventListener('itemshown', ({ target }) => {
  const selected = slides.indexOf(target)
  if (selected < 0) return
  number.textContent = String(selected + 1).padStart(2, '0')
  const url = selected !== previous ? '#' + target.id : location.href
  history.replaceState({ ...history.state, manifestoPanel: target.id }, '', url)
  previous = selected
})

const { component: registerComponent } = UIkit
registerComponent('slider', Slider)
const slider = UIkit.slider(room, {
  index,
  velocity: 3.5,
  i18n: document.documentElement.lang === 'ru' ? { slideLabel: '%s из %s' } : {},
})
room.dataset.sliderReady = ''

function followAnchor() {
  const selected = hashIndex()
  if (selected < 0) return
  slider.show(selected)
  room.querySelector('.values-heading').scrollIntoView({ behavior: 'instant' })
}
if (direct >= 0) requestAnimationFrame(followAnchor)
window.addEventListener('hashchange', followAnchor)
