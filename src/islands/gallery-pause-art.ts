import '../styles/gallery-pause.css'

type PauseArt = {
  readonly id: string
  readonly file: string
}

const pauseArt: readonly PauseArt[] = [
  { id: 'art-concept', file: 'plum-drape-480.webp' },
  { id: 'iserv', file: 'keycap-480.webp' },
  { id: 'regionzhilstroy', file: 'moving-box-mark-400.webp' },
  { id: 'mospal', file: 'ar-postcard-640.webp' },
  { id: 'porsche-718-spyder', file: 'cover-640.webp' },
  { id: 'itsalive-studio', file: 'robot-480.webp' },
  { id: 'myata-platinum', file: 'catalog-dish-360.webp' },
  { id: 'embroidered-map-chuvashia', file: 'cover-320.webp' },
]

export function createPauseArtwork(workId: string): HTMLElement {
  const artwork = document.createElement('div')
  artwork.className = 'gallery-pause'
  artwork.setAttribute('aria-hidden', 'true')
  artwork.dataset.work = workId

  const selected = pauseArt.findIndex((art) => art.id === workId)
  const rotation = selected < 0 ? 0 : selected
  const ordered = [...pauseArt.slice(rotation), ...pauseArt.slice(0, rotation)]

  ordered.forEach((art, slot) => {
    const mark = document.createElement('span')
    mark.className = 'pause-mark'
    mark.dataset.piece = art.id
    mark.dataset.slot = String(slot)
    mark.style.setProperty('--image', `url("/assets/projects/${art.id}/${art.file}")`)
    artwork.append(mark)
  })

  return artwork
}
