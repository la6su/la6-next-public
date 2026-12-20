export function bindFilmFullscreen(
  film: HTMLVideoElement,
  trigger: HTMLElement,
  signal: AbortSignal,
  onExit: (paused: boolean) => void,
): void {
  const nativeFilm = film as HTMLVideoElement & { webkitEnterFullscreen?: () => void }
  if (!document.fullscreenEnabled && !nativeFilm.webkitEnterFullscreen) return

  const details = film.closest('details')
  trigger.hidden = false

  let wasOpen = details?.open ?? false

  const finish = (): void => {
    delete film.dataset.nativeFullscreen
    if (details) details.open = wasOpen
    onExit(film.paused)
    if (trigger.isConnected) trigger.focus()
  }

  trigger.addEventListener(
    'click',
    () => {
      if (!details) return
      wasOpen = details.open
      details.open = true
      film.dataset.nativeFullscreen = ''
      try {
        if (document.fullscreenEnabled) void film.requestFullscreen().catch(finish)
        else nativeFilm.webkitEnterFullscreen?.()
      } catch {
        finish()
      }
    },
    { signal },
  )

  document.addEventListener(
    'fullscreenchange',
    () => {
      if (film.dataset.nativeFullscreen !== undefined && !document.fullscreenElement) finish()
    },
    { signal },
  )

  film.addEventListener('webkitendfullscreen', finish, { signal })

  signal.addEventListener('abort', () => {
    if (document.fullscreenElement === film) void document.exitFullscreen?.().catch(() => {})
    delete film.dataset.nativeFullscreen
    if (details) details.open = wasOpen
    trigger.hidden = true
  })
}
