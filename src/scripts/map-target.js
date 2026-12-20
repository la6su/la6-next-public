;(() => {
  const image = document.querySelector('.map-ar-target[data-src]')
  const chapter = document.querySelector('.case-front-chapter[href="#try-ar"]')
  const pending = new AbortController()
  function load(element) {
    if (element === image) pending.abort()
    near.unobserve(element)
    element.src = element.dataset.src
  }
  const near = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) load(entry.target)
      }
    },
    { rootMargin: '32px' },
  )
  image.hidden = false
  near.observe(image)
  for (const still of document.querySelectorAll('.map-ar-still[data-src]')) near.observe(still)
  for (const event of ['pointerenter', 'focus', 'click']) {
    chapter.addEventListener(event, () => load(image), { signal: pending.signal })
  }
})()
