// Motion from the portfolio BlurFade study (27f543a).
export function revealLetters(heading: HTMLElement): Animation[] {
  const duration = heading.tagName === 'H1' ? 1500 : 550
  const letters: HTMLElement[] = []
  const originals = new Map<HTMLElement, Text>()
  const label = heading.getAttribute('aria-label')
  const accessibleName = [...heading.childNodes]
    .map((node) => node.textContent?.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (node.data.trim() && !node.parentElement?.closest('sup, [aria-hidden="true"]'))
      textNodes.push(node)
  }

  for (const node of textNodes) {
    const run = document.createElement('span')
    run.setAttribute('aria-hidden', 'true')
    for (const token of node.data.split(/(\s+)/u)) {
      if (!token.trim()) {
        run.append(token)
        continue
      }
      const word = document.createElement('span')
      word.style.whiteSpace = 'nowrap'
      for (const character of token) {
        const glyph = document.createElement('span')
        glyph.style.display = 'inline-block'
        glyph.textContent = character
        word.append(glyph)
        letters.push(glyph)
      }
      run.append(word)
    }
    originals.set(run, node)
    node.replaceWith(run)
  }
  if (!letters.length) return []
  if (label === null) heading.setAttribute('aria-label', accessibleName)

  const easing = 'cubic-bezier(.333,1,.667,1)'
  const animations = letters.map((glyph, index) => {
    const angle = (Math.random() - 0.5) * 30
    return glyph.animate(
      [
        { opacity: 0, transform: `translateY(20px) rotate(${angle}deg)` },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: duration * 0.7,
        delay: (duration * 0.3 * index) / letters.length,
        easing,
        fill: 'backwards',
      },
    )
  })
  // One blur pass for the line, while each glyph keeps its own trajectory.
  animations.push(
    heading.animate([{ filter: 'blur(8px)' }, { filter: 'blur(0)' }], {
      duration: duration * 0.7,
      easing,
    }),
  )
  Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
    for (const [run, original] of originals) run.replaceWith(original)
    if (label === null) heading.removeAttribute('aria-label')
  })
  return animations
}
