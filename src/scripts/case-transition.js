;(() => {
  const root = document.documentElement
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

  if (location.hash === '#discuss') {
    // At this anchor the next cover is in the first viewport.
    document.addEventListener(
      'readystatechange',
      () => {
        const exit = document.getElementById('next')
        exit.querySelector('.case-exit-project img').loading = 'eager'
        exit.scrollIntoView({ behavior: 'instant' })
      },
      { once: true },
    )
  }

  const allowed = () => root.dataset.visualMode !== 'lite' && !reduceMotion.matches

  const isNextProject = (event) => {
    const exit = document.querySelector('.case-exit-project')
    if (!exit || !allowed()) return false
    const { top, bottom } = exit.getBoundingClientRect()
    if (bottom <= 0 || top >= innerHeight) return false
    const activation = event.activation
    if (!activation) return false
    const type = activation.navigationType
    if (type !== 'push' && type !== 'replace') return false
    return activation.entry?.url === exit.href
  }

  const settle = (transition) => {
    const clear = () => {
      delete root.dataset.caseShift
    }
    transition.finished.then(clear, clear)
  }

  addEventListener('pageswap', (event) => {
    const transition = event.viewTransition
    if (!transition) return
    if (!isNextProject(event)) {
      transition.skipTransition()
      return
    }
    root.dataset.caseShift = 'out'
    settle(transition)
  })

  addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition
    if (!transition) return
    // Only a move between projects carries the next cover across.
    if (location.hash === '#discuss') return
    root.dataset.caseShift = 'in'
    settle(transition)
  })
})()
