import { activeWorkIndex } from '../active-work'

const menu = document.getElementById('site-menu')!
const screening = document.getElementById('screening')
const works = Array.from(document.querySelectorAll<HTMLElement>('#screening .gallery'))
const language = menu.querySelector<HTMLAnchorElement>('[data-language]')!
const alternatePath = language.pathname
const background = screening ?? document.getElementById('main-content')
const native = typeof menu.showPopover === 'function'
const opener = document.querySelector<HTMLElement>(
  native ? '.portfolio-menu-button' : '.portfolio-menu-fallback',
)!
const close = menu.querySelector<HTMLElement>(native ? '.menu-close' : '.menu-close-fallback')!
const fallbackLink = menu.querySelector<HTMLAnchorElement>('.menu-close-fallback')!
const list = menu.querySelector<HTMLUListElement>('.menu-results')!
const projection = menu.querySelector<HTMLElement>('.menu-projection')!
const filters = [...menu.querySelectorAll<HTMLButtonElement>('[data-menu-filter]')]
const entries = [...list.querySelectorAll<HTMLAnchorElement>('.menu-entry')]
let visible = entries
let active: HTMLAnchorElement | undefined
let open = false
let wasInert = false
let previewToken = 0
let previewUrl: string | undefined
let previewTimer: ReturnType<typeof setTimeout> | undefined
let returnHash = location.hash === '#site-menu' ? '' : location.hash

function syncLocation() {
  const hash = !native && location.hash === '#site-menu' ? returnHash : location.hash
  language.href = alternatePath + location.search + hash
  if (!screening || (!native && location.hash === '#site-menu')) return
  const current = works[activeWorkIndex(works, screening.dataset.default)]?.id
  for (const link of entries) {
    if (!link.dataset.menuWork && !link.dataset.menuTab) continue
    const selected = link.dataset.menuWork
      ? link.dataset.menuWork === current
      : link.dataset.menuTab === (current ? 'works' : 'reel')
    if (selected) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
  if (current) {
    const gallery = entries.find((link) => link.dataset.menuTab === 'works')
    const preview = entries.find((link) => link.dataset.menuWork === current)?.dataset.preview
    if (gallery && preview) gallery.dataset.preview = preview
  }
}

function showPreview(url: string | undefined) {
  if (open && url && url === previewUrl) return
  window.clearTimeout(previewTimer)
  const token = ++previewToken
  if (!open || !url) {
    previewUrl = undefined
    projection.replaceChildren()
    return
  }
  previewUrl = url
  previewTimer = setTimeout(() => {
    const image = new Image()
    image.alt = ''
    image.decoding = 'async'
    image.src = url
    image
      .decode()
      .then(() => {
        if (token === previewToken) projection.replaceChildren(image)
      })
      .catch(() => {
        if (token === previewToken) {
          previewUrl = undefined
          projection.replaceChildren()
        }
      })
  }, 65)
}

function selectEntry(entry?: HTMLAnchorElement) {
  active?.removeAttribute('data-active')
  active = entry
  active?.setAttribute('data-active', '')
  showPreview(entry?.dataset.preview)
}

function showSection(kind: string) {
  visible = entries.filter((entry) => {
    const matches = entry.dataset.kind === kind
    entry.parentElement!.hidden = !matches
    return matches
  })
  for (const button of filters)
    button.setAttribute('aria-pressed', String(button.dataset.menuFilter === kind))
  const current = visible.find((entry) => entry.hasAttribute('aria-current'))
  selectEntry(current ?? visible[0])
  list.scrollTop = 0
  current?.scrollIntoView({ block: 'nearest' })
}

function setOpen(next: boolean) {
  if (open === next) return
  open = next
  document.documentElement.classList.toggle('menu-open', open)
  if (background) {
    if (open) wasInert = background.inert
    background.inert = open || wasInert
  }
  if (open) {
    syncLocation()
    const inCase = entries.some(
      (entry) => entry.dataset.menuWork && entry.getAttribute('aria-current') === 'page',
    )
    showSection(inCase ? 'work' : 'studio')
    const first = matchMedia('(hover: hover) and (pointer: fine)').matches
      ? (active ?? close)
      : close
    first.focus({ preventScroll: true })
  } else {
    if (document.activeElement === document.body || menu.contains(document.activeElement))
      opener.focus({ preventScroll: true })
    selectEntry()
  }
}

function closeMenu() {
  if (native) menu.hidePopover()
  else if (returnHash) location.hash = returnHash
  else {
    history.replaceState(history.state, '', location.pathname + location.search)
    setOpen(false)
    syncLocation()
  }
}

menu.querySelector<HTMLElement>('.menu-filters')!.hidden = false
for (const button of filters)
  button.addEventListener('click', () => showSection(button.dataset.menuFilter!))
for (const entry of entries) {
  entry.addEventListener('focus', () => selectEntry(entry))
  entry.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return
    selectEntry(entry)
    if (list.contains(document.activeElement)) entry.focus({ preventScroll: true })
  })
}

menu.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
    return
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu()
    return
  }
  if (event.key === 'Tab') {
    const items = [...menu.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')].filter(
      (item) => item.getClientRects().length > 0,
    )
    const edge = event.shiftKey ? items[0] : items.at(-1)
    if (document.activeElement === edge) {
      event.preventDefault()
      ;(event.shiftKey ? items.at(-1) : items[0])?.focus()
    }
    return
  }
  const target = event.target
  const onFilter = target instanceof HTMLButtonElement && filters.includes(target)
  if (onFilter && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
    event.preventDefault()
    const next = filters.find((button) => button !== target)!
    next.focus()
    next.click()
    return
  }
  if (!(
    onFilter ||
    target === close ||
    (target instanceof HTMLAnchorElement && list.contains(target))
  ))
    return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const down = event.key === 'ArrowDown'
    const from = target instanceof HTMLAnchorElement ? visible.indexOf(target) : -1
    const index =
      from < 0
        ? down
          ? 0
          : visible.length - 1
        : (from + (down ? 1 : -1) + visible.length) % visible.length
    const next = visible[index]!
    next.focus({ preventScroll: true })
    next.scrollIntoView({ block: 'nearest' })
  }
})

if (native) {
  menu.addEventListener('toggle', () => setOpen(menu.matches(':popover-open')))
  list.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey)
      return
    const link =
      event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
    if (
      link &&
      link.hash &&
      link.origin === location.origin &&
      link.pathname === location.pathname &&
      link.search === location.search
    )
      closeMenu()
  })
} else {
  setOpen(location.hash === '#site-menu')
  window.addEventListener('hashchange', (event) => {
    if (location.hash === '#site-menu') {
      returnHash = new URL(event.oldURL).hash
      fallbackLink.href =
        returnHash ||
        (screening ? (screening.dataset.default ? '#works' : '#reel') : '#main-content')
    }
    setOpen(location.hash === '#site-menu')
  })
}
syncLocation()
window.addEventListener('pageshow', syncLocation)
window.addEventListener('hashchange', syncLocation)
