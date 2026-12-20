import { fps } from '../lab-media'
import { input, setDial } from './lab-dial'

const film = document.querySelector<HTMLVideoElement>('#lab-film')!
const button = document.querySelector<HTMLButtonElement>('[data-lab-play]')!
const label = button.querySelector<HTMLElement>('.lab-action-text')!
const source = document
  .querySelector<HTMLTemplateElement>('#lab-media')!
  .content.querySelector('video')!
const cues = document.querySelectorAll<HTMLButtonElement>('.lab-phases [data-seek]')
const caption = document.querySelector<HTMLElement>('#study-caption')!
const intro = caption.textContent
let start = 0
let selected = false

// The interface counts the first frame as 1. Film time starts at zero.
function display(time: number) {
  setDial(1 + Math.floor(time * fps + 0.0001))
  let observation = intro
  for (const cue of cues) {
    const frame = Math.round(Number(cue.dataset.seek) * fps) + 1
    const active = film.paused && frame === input.valueAsNumber
    cue.setAttribute('aria-pressed', String(active))
    if (active && (film.src || selected)) observation = cue.dataset.observation!
  }
  if (caption.textContent !== observation) caption.textContent = observation
}

function sync() {
  const { pause, replay, resume, play, from } = button.dataset
  let text = play
  if (!film.paused) text = pause
  else if (film.ended) text = replay
  else if (film.src && film.currentTime > 0) text = resume
  else if (start) text = from
  label.textContent = text!
  button.toggleAttribute('data-playing', !film.paused)
  display(film.src ? film.currentTime : start)
}

function openFilm() {
  if (film.src) return
  film.preload = 'auto'
  film.src = source.src
  film.controls = true
  film.currentTime = start
}

// The three printed frames work without requesting the video. Only a
// deliberate seek to a different frame or Play needs the actual footage.
for (const cue of cues) {
  cue.disabled = false
  cue.addEventListener('click', () => {
    film.pause()
    selected = true
    start = Number(cue.dataset.seek)
    if (film.src) film.currentTime = start
    else film.poster = cue.querySelector('img')!.src
    sync()
  })
}

input.addEventListener('input', () => {
  start = (input.valueAsNumber - 1) / fps
  film.pause()
  if (film.src) film.currentTime = start
  else openFilm()
  sync()
})

button.addEventListener('click', () => {
  if (!film.paused) return film.pause()
  openFilm()
  film
    .play()
    .then(() => film.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
    .catch(() => film.focus())
})

if (typeof film.requestVideoFrameCallback === 'function') {
  let callback = 0
  function follow(_: number, { mediaTime }: VideoFrameCallbackMetadata) {
    if (film.paused) return
    setDial(1 + Math.round(mediaTime * fps))
    callback = film.requestVideoFrameCallback(follow)
  }
  film.addEventListener('playing', () => {
    film.cancelVideoFrameCallback(callback)
    callback = film.requestVideoFrameCallback(follow)
  })
} else {
  film.addEventListener('timeupdate', sync)
}
for (const event of ['play', 'pause', 'ended', 'seeked']) film.addEventListener(event, sync)
const pauseIfHidden = () => {
  if (document.hidden || document.documentElement.classList.contains('menu-open')) film.pause()
}
document.addEventListener('visibilitychange', pauseIfHidden)
new MutationObserver(pauseIfHidden).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['class'],
})
new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) film.pause()
}).observe(film)
window.addEventListener('pagehide', () => film.pause())
button.hidden = false
sync()
