// Port of Recollection's ContentSelector. Fixed 60 Hz integration preserves the
// original release damping on high-refresh displays. Wheel travel lasts three seconds.
export function createContentSelector(count: number, initial: number) {
  const bound = (n: number) => Math.max(0, Math.min(count - 1, n))
  let value = bound(initial),
    from = value,
    target = value,
    progress = 1,
    touching = false
  let touchSeconds: number | undefined
  let velocity = 0,
    origin = -1,
    remainder = 0,
    settling = false
  function move(index: number, immediate = false, seconds?: number) {
    touching = false
    settling = false
    velocity = 0
    remainder = 0
    from = value
    target = bound(index)
    touchSeconds = seconds
    progress = immediate || target === from ? 1 : 0
    if (progress === 1) value = target
  }
  return {
    get value() {
      return value
    },
    get active() {
      return touching || settling || progress < 1
    },
    get animating() {
      return settling || progress < 1
    },
    move,
    catch() {
      touching = true
      settling = false
      origin = progress < 1 ? -1 : Math.round(value)
      progress = 1
      from = value
      velocity = 0
    },
    drag(pixels: number) {
      if (touching) value = bound(value - pixels * 0.0005)
    },
    scrub(offset: number) {
      if (touching) value = bound(from - offset)
    },
    release(pixels: number) {
      if (!touching) return
      touching = false
      settling = true
      velocity = -pixels * 0.002
      remainder = 0
    },
    frame(dt: number) {
      if (touching) return
      if (progress < 1) {
        progress = Math.min(1, progress + dt / (touchSeconds ?? 3))
        const tail = touchSeconds ? (1 - progress) ** 3 : 2 ** (-10 * progress)
        value = progress === 1 ? target : target + (from - target) * tail
      } else if (settling) {
        remainder += dt
        while (remainder >= 1 / 60) {
          remainder -= 1 / 60
          value = bound(value + velocity)
          let nearest = Math.round(value)
          if (nearest === origin && Math.abs(value - nearest) > 0.1)
            nearest += Math.sign(value - nearest)
          target = bound(nearest)
          velocity = (velocity + ((target - value) * 0.3) / 60) * 0.85
          if (Math.abs(value - target) < 0.001 && Math.abs(velocity) < 0.0001) {
            value = target
            settling = false
            break
          }
        }
      }
    },
  }
}
