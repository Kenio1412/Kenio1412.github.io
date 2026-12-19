// The scenery and carriages are static sprites. Only the stars, steam and
// headlight need repainting, even when the train crosses the viaduct.
export function animateValley(valley, reduced) {
  const story = valley.closest('.story')
  const train = valley.querySelector('.express')
  const ctx = valley.querySelector('canvas').getContext('2d')
  const stars = Array.from({ length: 14 }, (_, i) => [(i * 89 + 110) % 471, 20 + i * 37 % 45])
  let travel = 0, beam = 0, time = 0
  let visible = false, frame, last = 0, lastOffset

  function glow(x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
    light.addColorStop(0, color)
    light.addColorStop(1, 'transparent')
    ctx.fillStyle = light
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  function draw() {
    const offset = reduced.matches ? 0 : Math.round(travel - 14)
    if (offset !== lastOffset) {
      train.style.transform = 'translateX(' + offset * 100 / 244 + '%)'
      lastOffset = offset
    }
    ctx.clearRect(0, 0, 480, 150)
    for (const [i, [x, y]] of stars.entries()) {
      ctx.globalAlpha = Math.max(0, Math.cos(i * 13 + time * 1.1)) ** 5
      glow(x, y, 5, '#ffb24c6b')
      ctx.fillStyle = '#ffdaa1'
      ctx.fillRect(x - 1, y, 3, 1)
      ctx.fillRect(x, y - 1, 1, 3)
    }
    for (let i = 0; i < 34; i++) {
      const p = (i + time * 6) % 34 / 34
      const x = Math.round(323 + offset - 96 * p * p)
      const y = Math.round(80 - Math.sin(p * 1.6) * 19 + Math.sin(p * 13) * 2 + Math.sin(i + time) * 1.5)
      const r = Math.round(1 + 5 * p)
      ctx.globalAlpha = (1 - p) * .46
      ctx.fillStyle = '#ffdaac'
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
      ctx.fillStyle = '#f5a184'
      ctx.fillRect(x - r, y, r * 2, r + 1)
    }
    if (beam > .01) {
      ctx.globalAlpha = beam
      glow(330 + offset, 93, 30, '#ffb332c5')
      glow(330 + offset, 93, 12, '#fffba8dc')
    }
    ctx.globalAlpha = 1
  }

  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now - last < 60) return
    const dt = Math.min(.1, (now - last) / 1000)
    last = now
    time += dt
    const active = story.matches(':hover, :focus-visible, :active')
    beam += (Number(active) - beam) * dt * 4
    travel += (68 - travel) * (1 - Math.exp(-dt * (.066 + .16 * beam)))
    draw()
  }

  function sync() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    draw()
    if (!reduced.matches) frame = requestAnimationFrame(tick)
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(valley)
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
}
