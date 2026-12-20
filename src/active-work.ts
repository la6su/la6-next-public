export function activeWorkIndex(works: HTMLElement[], defaultId: string | undefined) {
  const id = location.hash.slice(1)
  const index = works.findIndex((work) => work.id === id)
  if (index >= 0) return index
  if (id === 'works' || id === 'afterlight') return 0
  if (['reel', 'fault', 'shear', 'fold'].includes(id)) return -1
  return works.findIndex((work) => work.id === defaultId)
}

export function navigateWork(works: HTMLElement[], selected: number, direction: number) {
  if (direction < 0 && selected < 0) return
  if (direction < 0 && selected === 0) {
    location.hash = 'reel'
    return
  }
  const next = selected < 0 ? 0 : Math.max(0, Math.min(works.length - 1, selected + direction))
  if (works[next]) location.hash = works[next].id
}
