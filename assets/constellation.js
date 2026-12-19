// Coordinates follow the original attic painting. The village renderer clips
// this sky to the glass before adding rain, fog and the open window frame.
const stars = [
  [1583,257], [1581,233], [1594,204], [1584,189], [1581,148], [1606,164],
  [1637,162], [1658,143], [1661,181], [1648,204], [1667,234], [1665,257],
  [1699,257], [1719,241], [1738,242], [1748,253]
]
const bright = new Set([0, 4, 7, 10, 13, 15])

function glow(ctx, x, y, r, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'transparent')
  ctx.fillStyle = gradient
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

function paintSky(ctx) {
  glow(ctx, 1720, 145, 115, '#9fb9ff75')
  glow(ctx, 1720, 145, 51, '#faf3b666')
  glow(ctx, 1570, 181, 180, '#5e8dff38')
  for (let i = 0; i < 218; i++) {
    ctx.fillStyle = ['#fff1bdb0', '#e0edff69', '#96a8ff94', '#ffdcc982'][i % 4]
    const size = i % 6 ? 2 : 3
    ctx.fillRect(1157 + i * 439 % 790, 52 + (i * i * 129 + i * 611) % 212, size, size)
  }
}

function traceCat(ctx, progress) {
  ctx.lineWidth = 1.8
  ctx.strokeStyle = '#ffefc5dc'
  for (const [i, [x, y]] of stars.entries()) {
    const amount = Math.min(1, progress - i)
    if (amount <= 0) break
    if (i) {
      const [a, b] = stars[i - 1]
      ctx.beginPath()
      ctx.moveTo(a, b)
      ctx.lineTo(a + (x - a) * amount, b + (y - b) * amount)
      if (i === 11 && amount === 1) ctx.lineTo(...stars[0])
      ctx.stroke()
    }
    if (amount < .6) continue
    if (bright.has(i)) {
      glow(ctx, x, y, 21, '#ffb455be')
      ctx.fillStyle = '#ffe6a4'
      ctx.fillRect(x - 1, y - 8, 2, 16)
      ctx.fillRect(x - 6, y - 1, 12, 2)
    } else glow(ctx, x, y, 11, '#bcd3ffb2')
    ctx.fillStyle = '#fffdda'
    ctx.fillRect(x - 2, y - 2, 4, 4)
  }
}

export function createConstellation() {
  let sky, started, complete
  return (ctx, active, t, still) => {
    if (!active) {
      started = undefined
      return
    }
    // Allocate only on discovery, then reuse the final frame.
    if (!sky) {
      sky = document.createElement('canvas')
      sky.width = 830
      sky.height = 300
    }
    if (started === undefined) {
      started = t
      complete = false
    }
    const age = still ? 4 : t - started
    if (!complete) {
      const layer = sky.getContext('2d')
      layer.setTransform(1, 0, 0, 1, -1140, 0)
      layer.clearRect(1140, 0, sky.width, sky.height)
      paintSky(layer)
      const progress = (age - .9) * stars.length / 2.4
      traceCat(layer, progress)
      complete = progress >= stars.length
    }
    ctx.save()
    ctx.globalAlpha = Math.min(1, Math.max(0, age - .5))
    ctx.drawImage(sky, 1140, 0)
    ctx.restore()
  }
}
