// Select the brief before first paint. The gallery links finish parsing later.
;(() => {
  const mail = document.querySelector('.studio-mail')
  const button = document.querySelector('.contact-copy-mail')
  const status = document.querySelector('.contact-feedback')
  let reset
  button.hidden = false
  button.addEventListener('click', async () => {
    const address = mail.querySelector('span')
    try {
      await navigator.clipboard.writeText(address.textContent)
      status.textContent = button.dataset.done
    } catch {
      window.getSelection().selectAllChildren(address)
      status.textContent = button.dataset.manual
    }
    clearTimeout(reset)
    reset = setTimeout(() => (status.textContent = ''), 4000)
  })

  const back = document.querySelector('.contact-return')
  // Only the link back to this case should crossfade.
  addEventListener('pageswap', ({ viewTransition, activation }) => {
    if (!viewTransition) return
    if (
      document.documentElement.dataset.visualMode === 'lite' ||
      activation?.entry?.url !== back.href
    )
      viewTransition.skipTransition()
  })

  // The dot follows the studio's 24-hour day, including daylight saving time.
  const clock = document.querySelector('#location time')
  const hour = document.querySelector('.contact-hour')
  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Nicosia',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  let tick
  function showTime() {
    clearTimeout(tick)
    if (document.hidden) return
    const now = new Date()
    clock.textContent = localTime.format(now)
    clock.hidden = false
    const [h, m] = clock.textContent.split(':').map(Number)
    hour.setAttribute('transform', 'rotate(' + (h * 15 + m / 4) + ' 200 200)')
    tick = setTimeout(showTime, 60000 - (now.getTime() % 60000))
  }
  document.addEventListener('visibilitychange', showTime)
  showTime()

  const work = new URLSearchParams(location.search).get('work')
  if (!work) return
  const project = JSON.parse(back.dataset.projects).find((item) => item.id === work)
  if (!project) return

  document.querySelector('.contact-cue').hidden = true
  back.href = project.href
  back.append(project.title)
  back.hidden = false
  document.querySelector('.contact-lead').textContent = project.prompt
  document
    .querySelector('.contact-room')
    .style.setProperty('--reflection', 'url("' + project.reflection + '")')
  mail.search = '?subject=' + encodeURIComponent(project.subject + ' · ' + project.title)

  document.addEventListener('DOMContentLoaded', () => {
    for (const link of document.querySelectorAll('#explore, [data-menu-tab="works"]')) {
      link.hash = project.id
    }
  })
})()
