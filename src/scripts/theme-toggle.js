const root = document.documentElement
const button = document.getElementById('theme-toggle')
const scheme = matchMedia('(prefers-color-scheme: dark)')
if (button) {
  button.hidden = false
  const isDark = () => {
    if (root.dataset.theme) return root.dataset.theme === 'dark'
    const supported = getComputedStyle(root).colorScheme
    return supported === 'dark' || (supported !== 'light' && scheme.matches)
  }
  const syncState = () => button.setAttribute('aria-pressed', String(isDark()))

  syncState()
  scheme.addEventListener('change', () => {
    if (!root.dataset.theme) syncState()
  })

  button.addEventListener('click', () => {
    const dark = isDark()
    root.dataset.theme = dark ? 'light' : 'dark'
    syncState()
    try {
      localStorage.setItem('theme', dark ? 'light' : 'dark')
    } catch {
      return
    }
  })
}

const visualButton = document.getElementById('visual-mode-toggle')
if (visualButton instanceof HTMLButtonElement) {
  const syncVisualState = () => {
    visualButton.setAttribute('aria-pressed', String(root.dataset.visualMode === 'lite'))
    visualButton.hidden = false
  }
  syncVisualState()
  visualButton.addEventListener('click', () => {
    if (root.dataset.visualMode === 'lite') delete root.dataset.visualMode
    else root.dataset.visualMode = 'lite'
    try {
      localStorage.setItem('visual-mode', root.dataset.visualMode === 'lite' ? 'lite' : 'full')
    } catch {
      syncVisualState()
      window.dispatchEvent(new Event('visualmodechange'))
      return
    }
    syncVisualState()
    window.dispatchEvent(new Event('visualmodechange'))
  })
}
