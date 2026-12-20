import type { CaseFrame } from './case-view'

export interface CaseEntry {
  id: string
  href: string
  title: string
}
export interface CaseReader {
  open(href: string): void
  reveal(radius: number, painted: boolean): void
  dispose(): void
  readonly active: boolean
}

type State = Record<string, unknown>

export function createCaseReader(
  entries: CaseEntry[],
  onReturn: () => void,
  onCase: (id: string) => void,
  prepareFrame: (frame: CaseFrame) => void,
): CaseReader {
  const base = location.href
  const origin = location.origin
  const works = new Set(['/works', '/ru/works'])
  const url = (href: string): URL => new URL(href, base)
  const entry = (href: string): CaseEntry | undefined => {
    const a = url(href)
    if (a.origin !== origin) return undefined
    return entries.find((e) => url(e.href).pathname === a.pathname)
  }

  let dialog: HTMLDialogElement | null = null
  let frame: CaseFrame | null = null
  let active = false
  let disposed = false
  let current: CaseEntry | null = null
  let currentUrl = base
  const originalTitle = document.title
  const state = (): State => (history.state ?? {}) as State

  const ensureDialog = (): HTMLDialogElement => {
    if (!dialog) {
      dialog = document.createElement('dialog')
      dialog.className = 'world-reader'
      dialog.addEventListener('cancel', (event: Event) => {
        event.preventDefault()
        history.back()
      })
      dialog.setAttribute('aria-modal', 'true')
      document.body.appendChild(dialog)
    }
    return dialog
  }

  const restoreFocus = (id: string | null): void => {
    if (!id) return
    const heading = document.getElementById('case-title-' + id)
    if (heading instanceof HTMLElement) {
      heading.focus({ preventScroll: true })
    }
  }

  const close = (returnToCases: boolean, deferFocus = false): void => {
    const id = current?.id ?? null
    active = false
    current = null
    if (dialog?.open) dialog.close()
    dialog?.style.removeProperty('--case-aperture')
    if (frame) {
      frame.remove()
      frame = null
    }
    document.title = originalTitle
    if (returnToCases) {
      onReturn()
      if (deferFocus) {
        requestAnimationFrame(() => {
          if (disposed || active) return
          if (document.activeElement && document.activeElement !== document.body) return
          restoreFocus(id)
        })
      } else {
        restoreFocus(id)
      }
    }
  }

  const handleFrameLoad = (next: HTMLIFrameElement): void => {
    if (!active || frame !== next || !next.isConnected) return
    const d = ensureDialog()
    if (!d.open) d.showModal()
    next.focus()
    try {
      const doc = next.contentDocument
      if (!doc?.querySelector('#main-content')) throw new Error('inaccessible frame')
      document.title = doc.title
      d.setAttribute('aria-label', current?.title ?? next.title)
      doc.addEventListener('click', onFrameClick, false)
      doc.addEventListener('keydown', onFrameKey, false)
    } catch {
      if (active && frame === next) location.replace(currentUrl)
    }
  }

  const handleFrameError = (next: HTMLIFrameElement): void => {
    if (!active || frame !== next || !next.isConnected) return
    location.replace(currentUrl)
  }

  const bindFrame = (next: HTMLIFrameElement): void => {
    next.onload = () => handleFrameLoad(next)
    next.onerror = () => handleFrameError(next)
  }

  const activate = (found: CaseEntry, href: string, push: boolean, reuse = false): void => {
    if (active && current === found) return
    current = found
    currentUrl = url(href).href
    active = true
    if (push) history.pushState({ ...state(), portfolioCase: found.id }, '', href)
    document.title = found.title

    if (reuse && frame) {
      const next = frame
      next.title = found.title
      bindFrame(next)
      try {
        const frameWindow = next.contentWindow
        if (frameWindow) frameWindow.location.replace(currentUrl)
        else location.replace(currentUrl)
      } catch {
        location.replace(currentUrl)
      }
      onCase(found.id)
      return
    }

    const d = ensureDialog()
    const next = document.createElement('iframe')
    prepareFrame(next)
    next.title = found.title
    next.tabIndex = 0
    bindFrame(next)
    next.setAttribute('src', currentUrl)
    if (frame) d.replaceChild(next, frame)
    else d.appendChild(next)
    frame = next

    onCase(found.id)
  }

  const onPopState = (): void => {
    const found = entry(location.href)
    if (found) activate(found, location.href, false)
    else if (active) close(true, true)
  }

  const onFrameKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const target = event.target as Node | null
    const owner = target?.nodeType === 9 ? (target as Document) : (target?.ownerDocument ?? null)
    if (document.fullscreenElement || owner?.fullscreenElement) return
    if (owner?.querySelector('dialog[open]')) return
    event.preventDefault()
    history.back()
  }

  const onFrameClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return
    const anchor = (event.target as Element | null)?.closest?.('a')
    if (!anchor) return
    const target = anchor.getAttribute('target')
    if (target === '_blank' || anchor.hasAttribute('download')) return

    const href = anchor.getAttribute('href')
    if (!href) return
    let a: URL
    try {
      a = new URL(href, frame?.contentWindow?.location.href ?? location.href)
    } catch {
      return
    }

    const frameLocation = frame?.contentWindow?.location
    if (
      frameLocation &&
      a.origin === origin &&
      a.pathname === frameLocation.pathname &&
      a.search === frameLocation.search
    ) {
      if (a.hash && a.hash !== frameLocation.hash) {
        event.preventDefault()
        frameLocation.replace(a.href)
      }
      return
    }

    const found = entry(a.href)
    if (found) {
      if (found === current) return
      event.preventDefault()
      activate(found, a.href, true, anchor.matches('.case-exit-project'))
      return
    }

    if (
      a.origin === origin &&
      works.has(a.pathname) &&
      entries.some((e) => url(e.href).pathname.startsWith(a.pathname + '/'))
    ) {
      event.preventDefault()
      history.pushState({ ...state(), portfolioCase: undefined }, '', a.href)
      close(true)
      return
    }

    if (a.origin === origin) {
      event.preventDefault()
      if (anchor.id === 'discuss') history.replaceState(state(), '', '#discuss')
      location.assign(a.href)
      return
    }

    if (!target || target === '_self' || target === '_top') {
      event.preventDefault()
      location.assign(a.href)
    }
  }

  window.addEventListener('popstate', onPopState)
  if (history.state?.portfolioCase)
    queueMicrotask(() => {
      if (!disposed) onPopState()
    })

  return {
    reveal(radius, painted) {
      // Give the first canvas copy its own frame before compositing the page.
      // An opening mask always gets the photograph, even if 3D is late.
      const layer = frame?.style
      if (layer?.opacity) {
        if (radius > 0) layer.removeProperty('opacity')
        else if (painted) requestAnimationFrame(() => layer.removeProperty('opacity'))
      }
      dialog?.style.setProperty('--case-aperture', radius * 100 + '%')
    },
    open(href: string): void {
      const found = entry(href)
      if (!found) location.assign(url(href).href)
      else {
        activate(found, href, true)
        if (frame?.loadCaseView) frame.style.opacity = '0'
      }
    },
    dispose(): void {
      disposed = true
      window.removeEventListener('popstate', onPopState)
      close(false)
      if (dialog) {
        dialog.remove()
        dialog = null
      }
      document.title = originalTitle
    },
    get active(): boolean {
      return active
    },
  }
}
