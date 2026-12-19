import { makeStation, glow } from './opening-station'
import { createScore } from './opening-sound'

const duration = 4.8
const contact = 2.82
const seen = 'kenio-opening-v1'
const mix = (a, b, u) => a + (b - a) * u
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

// Camera coordinates stay in the same 1983 × 793 space as the interactive
// room. Only the crop changes. The final transform is exactly the identity.
function camera(w, h, night) {
  const aspect = w / h
  const portrait = aspect < 1.6
  const focus = { x: portrait ? .63 : .67, y: .54 }
  const hit = { x: portrait ? .22 : .32, y: .47 }
  const home = { x: (2.5 - aspect) * 793 * .88, y: 0, height: 793 }
  const windowHeight = night ? 260 : Math.min(428, 680 / aspect)
  const windowView = {
    x: (night ? 1720 : 1760) - focus.x * aspect * windowHeight,
    y: (night ? 145 : 256) - focus.y * windowHeight,
    height: windowHeight
  }
  const catHeight = Math.min(280, 480 / aspect)
  const catView = { x: 1508 - hit.x * aspect * catHeight, y: 545 - hit.y * catHeight, height: catHeight }

  function frame(t) {
    const zoomOut = t > 3.21
    const a = zoomOut ? catView : windowView
    const b = zoomOut ? home : catView
    const u = zoomOut ? ease(t, 3.21, 4.5) : ease(t, 1.31, 2.56)
    const height = mix(a.height, b.height, u)
    const scale = h / height
    const dx = home.x * h / 793 - mix(a.x, b.x, u) * scale
    const dy = -mix(a.y, b.y, u) * scale
    return 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + 793 / height + ')'
  }
  return { focus, hit, frame }
}

// A low gust from the platform, a floating descent and an impulse at the paw.
// The last curve aims at the actual title star, including after a rotation.
function flight(t, hit, star, breeze) {
  const gust = ease(t, .18, 1.24)
  const fall = ease(t, 1.24, contact)
  const travel = Math.min(1, Math.max(0, (t - contact) / 1.57))
  const bounce = 1 - (1 - travel) ** 2
  const sway = Math.sin(fall * Math.PI * 2) * (breeze ? .105 : .069)
  const x = mix(.56, .46, gust) - Math.sin(gust * Math.PI) * .11 +
    (hit.x - .46) * fall + sway + (star.x - hit.x) * bounce
  const y = mix(.83, .42, gust) - Math.sin(gust * Math.PI) * .12 +
    (hit.y - .42) * fall - Math.sin(fall * Math.PI) * .105 +
    (star.y - hit.y) * bounce - Math.sin(Math.PI * bounce) * .23
  return { x, y }
}

function scatter(ctx, x, y, age, size, snow) {
  if (age < 0 || age >= .65) return
  const u = age / .65
  ctx.globalAlpha = 1 - u
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4
    const r = (1 - (1 - u) ** 3) * size * (1 + i % 3 * .4)
    const px = x + Math.cos(a) * r
    const py = y + Math.sin(a) * r + u * u * size
    const s = Math.max(1, size * .065 * (1 - u))
    ctx.fillStyle = snow ? '#dafaff' : i % 2 ? '#ffce69' : '#fff7ca'
    ctx.fillRect(px - s, py, 3*s, s)
    ctx.fillRect(px, py - s, s, 3*s)
  }
  ctx.globalAlpha = 1
}

export function setupOpening(attic, walk, resetView, signal) {
  const root = document.documentElement
  const room = attic.querySelector('.room')
  const greeting = attic.querySelector('.greeting')
  const overlay = attic.querySelector('#opening')
  const replay = document.querySelector('#replay')
  const canvas = overlay.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const leaf = overlay.querySelector('.catch')
  const sound = overlay.querySelector('.sound')
  const skip = overlay.querySelector('.skip-film')
  const score = createScore(sound)
  const image = new Image()
  const options = { signal }
  let take, loading = false

  function measure() {
    if (!take) return
    const box = attic.getBoundingClientRect()
    const star = greeting.querySelector('.spark').getBoundingClientRect()
    const w = box.width, h = box.height
    if (!w || !h) return stop()
    const dpr = Math.min(devicePixelRatio, 2, 2160 / w)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
    Object.assign(take, {
      w, h, view: camera(w, h, take.night),
      star: { x: (star.left + star.width / 2 - box.left) / w, y: (star.top + star.height / 2 - box.top) / h }
    })
    // A resize clears the bitmap after the last animation frame. Repaint
    // immediately so a phone rotation never exposes a frame underneath.
    draw(take.t)
  }

  function stop() {
    delete root.dataset.arriving
    loading = false
    if (!take) return
    const focused = overlay.contains(document.activeElement)
    take = null
    score.stop()
    overlay.hidden = true
    canvas.width = canvas.height = 1
    room.inert = greeting.inert = false
    attic.classList.remove('opening', 'framing')
    for (const name of ['--camera', '--reveal', '--sparkle', '--shine', '--controls']) attic.style.removeProperty(name)
    if (focused) replay.focus({ preventScroll: true })
  }

  function draw(t) {
    const { w, h, view, star, station, snow, wind, caught } = take
    const size = Math.min(w, h)
    attic.classList.toggle('framing', t < 4.5)
    if (t < 4.5) attic.style.setProperty('--camera', view.frame(t))
    attic.style.setProperty('--reveal', ease(t, 3.6, 4.57))
    attic.style.setProperty('--controls', 1 - ease(t, 4.15, 4.64))
    const twinkle = ease(t, 4.16, 4.36) - ease(t, 4.36, duration)
    attic.style.setProperty('--sparkle', ease(t, 4.16, 4.34))
    attic.style.setProperty('--shine', 1 + twinkle * .7)
    ctx.clearRect(0, 0, w, h)
    const dissolve = ease(t, 1.08, 1.34)
    if (dissolve < 1) {
      const lamp = station(ctx, t, w, h, view.focus, room.dataset.weather)
      // Dissolve the whole shot together, including the moving train and steam.
      if (dissolve) {
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        ctx.globalAlpha = dissolve
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, w, h)
        ctx.restore()
      }
      if (t < .17) {
        ctx.globalAlpha = 1 - ease(t, 0, .17)
        ctx.fillStyle = '#281221'
        ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1
      }
      const halo = ease(t, .83, 1.18) - ease(t, 1.18, 1.34)
      if (halo) glow(ctx, lamp.x, lamp.y, size * .68 * halo, '#fff5c7ef')
    }
    if (t > 1.04 && t < 1.54) {
      const flash = ease(t, 1.04, 1.21) - ease(t, 1.21, 1.54)
      ctx.globalAlpha = flash
      glow(ctx, view.focus.x * w, view.focus.y * h, w * .76, take.night ? '#d1dcfffb' : '#ffe3a5fc')
      ctx.globalAlpha = 1
    }

    const point = flight(t, view.hit, star, wind)
    const x = point.x * w, y = point.y * h
    const emerge = ease(t, .18, .41)
    const shrink = ease(t, 3.08, 4.38)
    const scale = (.45 + .48 * ease(t, .48, 1.4) - .18 * ease(t, 1.55, 2.56)) * (1 - shrink)
    const angle = 38 * Math.sin(t * 5) + 120 * ease(t, .33, 1.35) - 95 * ease(t, 1.38, 2.61) + 310 * ease(t, contact, 4.4)
    leaf.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)'
    leaf.style.setProperty('--flutter', 'rotate(' + angle + 'deg) scale(' + scale + ') scaleX(' + (.82 + .18 * Math.cos(t * 10)) + ')')
    leaf.style.opacity = caught ? 0 : emerge
    leaf.disabled = !!caught || t < .18 || t >= contact
    if (caught) {
      scatter(ctx, caught.x * w, caught.y * h, t - caught.t, size * .11, snow)
      if (t > 2.68 && t < 3.62) {
        const at = Math.max(2.68, caught.t)
        const p = Math.max(0, (t - at) / (3.62 - at))
        ctx.globalAlpha = Math.sin(Math.PI * p)
        const s = size / 82
        const left = w * .5, top = h * (.23 - .08 * p)
        ctx.fillStyle = '#ffdf82'
        ctx.fillRect(left, top, s*2, s*5)
        ctx.fillRect(left, top+s*6, s*2, s*2)
        ctx.globalAlpha = 1
      }
    } else {
      scatter(ctx, view.hit.x * w, view.hit.y * h, t - contact, size * .069, snow)
    }
    if (t > contact && t < 4.4) {
      for (let i = 0; i < 11; i++) {
        const tail = flight(Math.max(contact, t - i * .026), view.hit, star, wind)
        ctx.globalAlpha = .8 * (1 - i / 11) * (1 - ease(t, 4.2, 4.4))
        ctx.fillStyle = snow ? '#effdff' : '#ffdf8c'
        const s = Math.max(2, size / 100)
        ctx.fillRect(tail.x * w, tail.y * h + Math.sin(i*2) * i, s, s)
      }
      ctx.globalAlpha = 1
    }
    if (twinkle > 0) glow(ctx, star.x * w, star.y * h, size * .18 * twinkle, '#ffba5199')
    scatter(ctx, star.x * w, star.y * h, t - 4.28, size * .075, snow)
  }

  async function begin(auto) {
    if (loading || take || attic.classList.contains('dreaming') || document.querySelector('dialog[open]')) return
    loading = true
    try {
      if (!image.src || (image.complete && !image.naturalWidth)) image.src = '/images/station.webp'
      await image.decode()
      if (!loading || signal.aborted || document.hidden ||
          (auto && (!root.hasAttribute('data-arriving') || scrollY > 0))) return
      const night = ['dark', 'midnight'].includes(root.dataset.phase)
      let guests = false
      try {
        localStorage.setItem(seen, '1')
        if (room.classList.contains('reunited')) {
          guests = !localStorage.getItem('kenio-opening-guests') || Math.random() < 1/3
          if (guests) localStorage.setItem('kenio-opening-guests', '1')
        }
      } catch {}
      const station = makeStation(image, night, guests)
      walk.goHome()
      attic.classList.add('opening')
      resetView()
      const snow = room.dataset.weather === 'snow'
      take = { night, station, snow, wind: room.dataset.weather === 'wind', t: 0, start: performance.now() }
      overlay.classList.toggle('snow', snow)
      leaf.setAttribute('aria-label', snow ? '抢先接住雪花' : '抢先接住枫叶')
      overlay.hidden = false
      room.inert = greeting.inert = true
      measure()
      if (take) score.play(0, false)
    } catch {
      stop()
    } finally {
      loading = false
      delete root.dataset.arriving
    }
  }

  function tick(now) {
    if (!take) return
    take.t = Math.max(0, (now - take.start) / 1000)
    if (take.t >= duration) return stop()
    try { draw(take.t) } catch { return stop() }
    return take
  }

  function catchLeaf() {
    if (!take || take.caught || take.t >= contact) return
    take.caught = { ...flight(take.t, take.view.hit, take.star, take.wind), t: take.t }
    score.play(take.t, true)
  }

  leaf.addEventListener('pointerdown', catchLeaf, options)
  leaf.addEventListener('click', catchLeaf, options)
  sound.addEventListener('click', () => { if (take) score.toggle(take.t, take.caught) }, options)
  skip.addEventListener('click', stop, options)
  overlay.addEventListener('click', event => {
    event.stopPropagation()
    if (event.target === overlay && take && (!take.caught || take.t - take.caught.t >= .35)) stop()
  }, options)
  for (const event of ['pointermove', 'pointerdown']) {
    overlay.addEventListener(event, e => e.stopPropagation(), options)
  }
  replay.disabled = false
  replay.addEventListener('click', () => begin(false), options)
  document.addEventListener('pointerdown', e => {
    if (!overlay.contains(e.target) && !replay.contains(e.target)) stop()
  }, { ...options, capture: true })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop() }, options)
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() }, options)
  window.addEventListener('scroll', stop, { ...options, passive: true })
  window.addEventListener('pagehide', stop, options)
  signal.addEventListener('abort', () => {
    stop()
    score.destroy()
    replay.disabled = true
  }, { once: true })
  if (root.hasAttribute('data-arriving')) begin(true)
  return { tick, measure, get active() { return Boolean(take) } }
}
