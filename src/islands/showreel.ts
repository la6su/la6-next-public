const dialog = document.querySelector<HTMLDialogElement>('#showreel-dialog')
const triggers = document.querySelectorAll<HTMLAnchorElement>('[data-showreel-trigger]')
const title = dialog?.querySelector<HTMLElement>('#showreel-title')
const description = dialog?.querySelector<HTMLElement>('#showreel-description')
const video = dialog?.querySelector<HTMLVideoElement>('video')
const close = dialog?.querySelector<HTMLButtonElement>('.jlz-showreel-dialog__close')
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')

motionPreference.addEventListener('change', (event) => {
  if (event.matches) video?.pause()
})

if (dialog && video && typeof dialog.showModal === 'function') {
  for (const trigger of triggers) {
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.setAttribute('aria-controls', dialog.id)
    trigger.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0)
        return
      event.preventDefault()
      video.src = trigger.href
      if (title)
        title.textContent =
          trigger.dataset.showreelTrigger ||
          trigger.getAttribute('aria-label') ||
          trigger.textContent
      if (description) {
        const ids = trigger.getAttribute('aria-describedby')?.match(/\S+/g) ?? []
        description.textContent = ids
          .map((id) => document.getElementById(id)?.textContent?.trim())
          .filter(Boolean)
          .join(' ')
        if (description.textContent) dialog.setAttribute('aria-describedby', description.id)
        else dialog.removeAttribute('aria-describedby')
      }
      dialog.showModal()
      void video.play().catch(() => {})
    })
  }
}

close?.addEventListener('click', () => dialog?.close())

dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close()
})

dialog?.addEventListener('close', () => {
  // A deferred close event from the previous dialog can arrive after reopening.
  if (dialog.open) return
  if (!video) return
  video.pause()
  video.removeAttribute('src')
  video.load()
})
