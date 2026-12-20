// The films share a 24 fps timebase. Keep stills usable without decoding a movie.
export const fps = 24
function shots(dir: string, frames: number[]) {
  return frames.map((frame, i) => ({
    frame,
    src: '/design/studies/' + dir + '/phase-' + (i + 1) + '.webp',
    time: '0:' + (frame / fps).toFixed(2).padStart(5, '0'),
  }))
}
export const studyMedia = {
  threshold: {
    frames: 72,
    poster: '/design/studies/threshold/phone-390.jpg',
    film: '/design/studies/threshold/threshold.mp4',
    shots: shots('threshold', [5, 26, 59]),
  },
  register: {
    frames: 72,
    poster: '/design/studies/register/filmstrip-390.jpg',
    film: '/design/studies/register/register.mp4',
    shots: shots('register', [0, 22, 36]),
  },
  drape: {
    frames: 240,
    poster: '/design/studies/material-cut/portrait.webp',
    film: '/design/studies/material-cut/cut.mp4',
    shots: shots('material-cut', [0, 100, 180]),
  },
}
