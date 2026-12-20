document.documentElement.dataset.js = ''
let stored
try {
  stored = localStorage.getItem('theme')
} catch {
  stored = null
}
if (stored === 'light' || stored === 'dark') document.documentElement.dataset.theme = stored
let visualMode
try {
  visualMode = localStorage.getItem('visual-mode')
} catch {
  visualMode = null
}
if (visualMode === 'lite' || (visualMode !== 'full' && navigator.connection?.saveData === true))
  document.documentElement.dataset.visualMode = 'lite'
