// Decide before first paint, without delaying the ordinary page on repeat visits.
;(() => {
  const net = navigator.connection
  if (location.hash || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches ||
      net?.saveData || ['slow-2g', '2g'].includes(net?.effectiveType)) return
  try {
    if (localStorage.getItem('kenio-opening-v1')) return
  } catch { return }
  const root = document.documentElement
  const preload = document.createElement('link')
  preload.rel = 'preload'
  preload.as = 'image'
  preload.href = '/images/station.webp'
  document.head.append(preload)
  root.dataset.arriving = ''
  // Always reveal the working homepage if the art or animation fails to load.
  const events = new AbortController()
  const options = { signal: events.signal }
  const cancel = () => {
    delete root.dataset.arriving
    events.abort()
  }
  window.addEventListener('pointerdown', cancel, options)
  window.addEventListener('keydown', e => { if (e.key === 'Escape') cancel() }, options)
  setTimeout(cancel, 1600)
})()
