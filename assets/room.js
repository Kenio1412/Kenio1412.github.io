import { createCat } from './cat'
import { lightRoom } from './lighting'

const attic = document.querySelector('.attic')
const room = attic.querySelector('.room')
const scene = room.querySelector('.scene')
const layer = room.querySelector('.leaves')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const width = 1983
const height = 793
const random = (min, max) => min + Math.random() * (max - min)

function play() {
  const cat = createCat(room, scene)
  const events = new AbortController()
  const options = { passive: true, signal: events.signal }
  const leaves = []
  let scale, left, right
  let pointer, held, vortex
  let trail = []
  let time = 0
  let frame
  let lastFrame = performance.now()

  function resize() {
    const bounds = room.getBoundingClientRect()
    const viewport = attic.getBoundingClientRect()
    scale = bounds.height / height
    left = (viewport.left - bounds.left) / scale
    right = (viewport.right - bounds.left) / scale
    cat.kitten.center = (cat.kitten.offsetLeft + cat.kitten.offsetWidth / 2) / scale
    release()
    pointer = null
    trail = []
    for (const leaf of leaves) {
      if (leaf.x < left || leaf.x > right) seed(leaf)
    }
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(attic)

  function seed(leaf) {
    leaf.x = random(Math.max(1140, left + 20), right - 24)
    leaf.y = -20
    leaf.vx = leaf.vy = leaf.spin = leaf.rest = 0
    leaf.angle = random(-60, 70)
    leaf.speed = random(50, 86)
    leaf.phase = random(0, 6.28)
    leaf.size = random(.65, 1.15)
    leaf.freeAt = 0
  }

  function addLeaf() {
    const leaf = {
      el: document.createElement('i'),
      launch(vx, vy) {
        if (held === this) held = null
        this.vx = vx
        this.vy = vy
        this.spin = vx * 1.4
        this.rest = 0
        this.freeAt = time + .45
      }
    }
    seed(leaf)
    leaves.push(leaf)
    layer.append(leaf.el)
    return leaf
  }

  layer.replaceChildren()
  layer.classList.add('playing')
  for (let i = 0; i < 8; i++) {
    const leaf = addLeaf()
    leaf.y = i * 90 + 20
    if (i === 5) leaf.x = 1510
  }

  function release(vx = 0, vy = 0) {
    if (held) held.launch(vx, vy)
  }

  function localPoint(event) {
    const bounds = room.getBoundingClientRect()
    return { x: (event.clientX - bounds.left) / scale, y: (event.clientY - bounds.top) / scale,
      at: event.timeStamp }
  }

  function trackCircle(point) {
    if (trail.length && Math.hypot(point.x - trail.at(-1).x, point.y - trail.at(-1).y) < 12) return
    trail.push(point)
    trail = trail.filter(p => point.at - p.at < 1250)
    if (trail.length < 8) return
    // Signed area distinguishes a loop from a straight back-and-forth sweep.
    let area = 0
    for (let i = 0; i < trail.length - 1; i++) {
      const a = trail[i], b = trail[i + 1]
      area += (a.x - point.x) * (b.y - point.y) - (b.x - point.x) * (a.y - point.y)
    }
    if (Math.abs(area) < 18000 || Math.hypot(point.x - trail[0].x, point.y - trail[0].y) > 84) return
    vortex = {
      x: trail.reduce((sum, p) => sum + p.x, 0) / trail.length,
      y: trail.reduce((sum, p) => sum + p.y, 0) / trail.length,
      direction: Math.sign(area), until: time + 1.15
    }
    trail = []
  }

  function move(event) {
    if (!event.isPrimary) return
    const previous = pointer
    pointer = localPoint(event)
    if (!previous) return
    const dx = pointer.x - previous.x, dy = pointer.y - previous.y
    const length = Math.hypot(dx, dy)
    if (!length) return
    const speed = length * 1000 / Math.max(12, pointer.at - previous.at)
    if (held && speed > 950) release(dx / length * 265, dy / length * 200 - 80)
    trackCircle(pointer)
    for (const leaf of leaves) {
      if (leaf === held) continue
      const distance = Math.hypot(leaf.x - pointer.x, leaf.y - pointer.y)
      if (distance > 215) continue
      const force = Math.min(1, speed / 600) * (1 - distance / 215)
      if (leaf.rest && force > .12) leaf.launch(dx * 3, -265)
      const strength = Math.min(4, 380 / length) * force
      leaf.vx = Math.max(-600, Math.min(600, leaf.vx + dx * strength))
      leaf.vy = Math.max(-500, Math.min(480, leaf.vy + (dy - length * .22) * strength))
      leaf.spin += dx * strength * .9
    }
  }

  function leave() {
    release()
    pointer = null
    trail = []
  }
  attic.addEventListener('pointermove', move, options)
  attic.addEventListener('pointerdown', event => {
    if (event.isPrimary) pointer = localPoint(event)
  }, options)
  attic.addEventListener('pointerleave', leave, options)
  attic.addEventListener('pointercancel', leave, options)
  window.addEventListener('blur', leave, options)
  window.addEventListener('scroll', leave, options)
  attic.addEventListener('click', event => {
    if (event.target.closest('button, h1, p') || !window.getSelection().isCollapsed) return
    const point = localPoint(event)
    const caught = held
    release(random(-80, 80), -455)
    for (const leaf of leaves) {
      const dx = leaf.x - point.x, dy = leaf.y - point.y
      const distance = Math.hypot(dx, dy)
      if (leaf === caught || distance > 380) continue
      const force = (380 - distance) / Math.max(1, distance)
      leaf.launch(dx * force, dy * force - 195)
    }
    const ring = document.createElement('span')
    ring.className = 'gust'
    ring.style.left = point.x / width * 100 + '%'
    ring.style.top = point.y / height * 100 + '%'
    layer.append(ring)
    ring.addEventListener('animationend', () => ring.remove())
    if (leaves.length < 14) {
      const leaf = addLeaf()
      leaf.x = Math.min(right - 30, Math.max(left + 30, point.x + random(-80, 80)))
    }
  }, options)

  function drift(leaf, dt, night) {
    if (leaf === held) {
      leaf.x = pointer.x
      leaf.y = pointer.y - 15 + 3 * Math.sin(time * 5)
      return
    }
    if (leaf.rest) return
    if (vortex && time < vortex.until) {
      const dx = leaf.x - vortex.x, dy = leaf.y - vortex.y
      const distance = Math.hypot(dx, dy)
      if (distance < 300) {
        const pull = (300 - distance) * 12 * dt / Math.max(30, distance)
        leaf.vx += (-dy * vortex.direction - dx * .8) * pull
        leaf.vy += (dx * vortex.direction - dy * .8) * pull
        leaf.spin = 450 * vortex.direction
      }
    }
    const breeze = Math.sin(time * 1.7 + leaf.phase)
    const lastY = leaf.y
    // A low draught collects slow leaves into two small, sweepable piles.
    if (leaf.y > 640 && Math.abs(leaf.vx) < 180) {
      const pile = leaf.x < 1460 ? 1250 : 1680
      leaf.vx += (pile + 38 * Math.cos(leaf.phase) - leaf.x) * 3 * dt
    }
    leaf.x += (leaf.vx + breeze * 43 - 8) * dt
    leaf.y += (leaf.vy + leaf.speed * (night ? .75 : 1) + breeze * 12) * dt
    leaf.angle += leaf.spin * dt
    leaf.vx *= Math.exp(-2.2 * dt)
    leaf.vy *= Math.exp(-2.6 * dt)
    leaf.spin *= Math.exp(-2.8 * dt)
    if (leaf.x < left + 12 || leaf.x > right - 12) {
      leaf.x = Math.max(left + 12, Math.min(right - 12, leaf.x))
      leaf.vx *= -.55
    }
    if (leaf.y < -40) {
      leaf.y = -40
      leaf.vy = 0
    }
    if (pointer && !held && time >= leaf.freeAt && leaf.y >= lastY &&
        Math.abs(leaf.x - pointer.x) < 35 && Math.abs(leaf.y - pointer.y + 15) < 21) {
      held = leaf
      return
    }
    const onSill = leaf.x > 1380 && leaf.x < 1540 && lastY < 582 && leaf.y >= 582
    if (leaf.y >= 780 || (onSill && leaf.phase < 2)) {
      leaf.y = onSill ? 582 : random(767, 783)
      leaf.rest = time + random(4, 9)
      leaf.angle = random(-70, 30)
    }
  }

  function animate(now) {
    const dt = Math.max(0, Math.min((now - lastFrame) / 1000, .05))
    lastFrame = now
    time += dt
    const night = ['dark', 'midnight'].includes(document.documentElement.dataset.phase)
    cat.update(dt, pointer, leaves, night)
    for (let i = leaves.length - 1; i >= 0; i--) {
      const leaf = leaves[i]
      if (leaf.rest && leaf.rest <= time) {
        if (leaves.length > 8) {
          leaf.el.remove()
          leaves.splice(i, 1)
          continue
        }
        seed(leaf)
      }
      drift(leaf, dt, night)
      const angle = leaf.angle + (leaf.rest ? 0 : Math.sin(time * 2 + leaf.phase) * 38)
      const x = leaf.x * scale, y = leaf.y * scale
      leaf.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}deg) scale(${leaf.size})`
      leaf.el.style.opacity = leaf.rest ? Math.min(1, leaf.rest - time) : Math.max(0, Math.min(1, (leaf.y + 18) / 55))
    }
    frame = requestAnimationFrame(animate)
  }

  let inView = true
  function syncPlayback() {
    cancelAnimationFrame(frame)
    leave()
    if (inView && !document.hidden) frame = requestAnimationFrame(animate)
  }
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    syncPlayback()
  })
  visibility.observe(attic)
  document.addEventListener('visibilitychange', syncPlayback, options)
  syncPlayback()
  return () => {
    events.abort()
    observer.disconnect()
    visibility.disconnect()
    cancelAnimationFrame(frame)
    cat.destroy()
    layer.replaceChildren()
  }
}

function start() {
  lightRoom(scene, room.querySelector('.lights'))
  let stop
  function syncMotion() {
    if (stop) stop()
    stop = reduced.matches ? null : play()
  }
  syncMotion()
  reduced.addEventListener('change', syncMotion)
}

if (scene.complete && scene.naturalWidth) start()
else scene.addEventListener('load', start, { once: true })
