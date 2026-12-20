const destinations = [
  ...document.querySelectorAll<HTMLAnchorElement>(
    ':is(main, footer) a[href]:not([href^="#"]):not([data-showreel-trigger])',
  ),
]

let pendingLink: HTMLAnchorElement | null = null

window.addEventListener('click', (event) => {
  pendingLink = null
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const target = event.target
  const anchor = target instanceof Element ? target.closest('a[href]') : null
  if (!(anchor instanceof HTMLAnchorElement) || !destinations.includes(anchor)) return
  if (anchor.hasAttribute('download')) return
  if (anchor.target && anchor.target !== '_self') return
  const delayedEntry =
    !event.defaultPrevented ||
    (anchor.matches('[data-case]') && Boolean(anchor.closest('#screening[data-entering]')))
  if (!delayedEntry) return
  pendingLink = anchor
})

window.addEventListener('pagehide', () => {
  const link = pendingLink
  pendingLink = null
  if (link || history.state?.returnLink || history.state?.serviceReturn)
    history.replaceState(
      {
        ...history.state,
        serviceReturn: undefined,
        returnLink: link?.href,
        returnLinkId: link?.id || undefined,
      },
      '',
    )
})

window.addEventListener('pageshow', (event) => {
  pendingLink = null
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (!event.persisted && navigation?.type !== 'back_forward') return
  const href = history.state?.returnLink ?? history.state?.serviceReturn
  const link =
    destinations.find((item) => item.id === history.state?.returnLinkId && item.href === href) ??
    destinations.find((item) => item.href === href)
  link?.focus({ preventScroll: true })
})
