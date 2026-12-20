const railContainer = document.querySelector<HTMLElement>('.jlz-storyline')!
const rail = [...railContainer.querySelectorAll<HTMLAnchorElement>(':scope > a')]
const nodes = [
  document.querySelector<HTMLElement>('main > .service-hero')!,
  ...rail.map((link) => document.getElementById(link.hash.slice(1))!),
  document.querySelector<HTMLElement>('.service-ending')!,
]

let currentKey: HTMLAnchorElement | undefined
const apply = (event?: Event) => {
  const mid = innerHeight / 2
  let best = 0
  let bestDist = Infinity
  nodes.forEach((node, i) => {
    const rect = node.getBoundingClientRect()
    const start = rect.top
    const end = rect.bottom
    const dist =
      start <= mid && mid < end ? 0 : Math.min(Math.abs(start - mid), Math.abs(end - mid))
    if (dist < bestDist || dist === 0) {
      best = i
      bestDist = dist
    }
  })
  const next = rail[best - 1]
  if (next !== currentKey) {
    currentKey?.removeAttribute('aria-current')
    next?.setAttribute('aria-current', 'step')
    currentKey = next
  } else if (event?.type === 'scroll') return
  if (currentKey && !railContainer.contains(document.activeElement)) {
    const railRect = railContainer.getBoundingClientRect()
    const keyRect = currentKey.getBoundingClientRect()
    if (keyRect.left < railRect.left) railContainer.scrollLeft -= railRect.left - keyRect.left
    else if (keyRect.right > railRect.right)
      railContainer.scrollLeft += keyRect.right - railRect.right
  }
}
apply()
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(() => apply(), { threshold: [0, 0.55] })
  nodes.forEach((node) => observer.observe(node))
}
window.addEventListener('scroll', apply, { passive: true })
window.addEventListener('resize', apply)
