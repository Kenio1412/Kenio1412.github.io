import { engine } from './pixels'
import { createConstellation } from './constellation'

// The painting uses a fixed coordinate system. Clip the weather to the panes
// so precipitation stays behind the frame, the flower pot and the cat.
const panes = new Path2D(
  'M1157 0H1315V71L1157 86Z M1157 108L1315 95V324H1157Z M1157 347H1315V546L1160 537Z ' +
  'M1368 0H1941V15L1368 67Z M1368 89L1941 38V434L1888 466L1856 564L1766 562Q1750 469 1610 496L1580 520L1556 508L1544 559L1368 551V347H1530V324H1368Z'
)
const houses = [
  [[1445,1464,1499,1518], 493, 8, 16],
  [[1620,1633], 414, 6, 12],
  [[1654,1666,1675], 414, 5, 12],
  [[1741,1755], 417, 6, 10],
  [[1805,1831], 453, 10, 18],
  [[1538], 395, 7, 10]
]
const rand = (low, high) => low + Math.random() * (high - low)

function drawSash(ctx, opening) {
  if (opening < .01) return
  ctx.save()
  // The pane swings behind the sleeping tabby and the poinsettia.
  ctx.clip(new Path2D('M1340 0H1960V420L1900 461L1860 469L1849 552L1780 558Q1761 459 1612 498L1580 518L1554 506L1542 560L1340 570Z'))
  ctx.globalAlpha = Math.min(1, opening * 5)
  const x = 1368 + 180 * opening
  const top = 90 - 63 * opening
  const bottom = 550 + 9 * opening
  ctx.fillStyle = '#bbdeff0c'
  ctx.beginPath()
  ctx.moveTo(x, top)
  ctx.lineTo(1940, 38)
  ctx.lineTo(1940, 565)
  ctx.lineTo(x, bottom)
  ctx.closePath()
  ctx.fill()
  for (const [color, width] of [['#270f12', 19], ['#7e351c', 14], ['#a04c25', 5]]) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  ctx.fillStyle = '#ffb34e'
  ctx.fillRect(x - 9, 307, 3, 39)
  ctx.fillStyle = '#452011'
  ctx.fillRect(x - 4, 317, 42, 12)
  ctx.fillStyle = '#d58536'
  ctx.fillRect(x, 318, 36, 5)
  ctx.restore()
}

export function createVillage(canvas) {
  const room = canvas.closest('.room')
  const attic = room.closest('.attic')
  const constellation = createConstellation()
  const ctx = canvas.getContext('2d')
  ctx.translate(-1140, 0)
  const drops = Array.from({length: 144}, () => ({
    x: rand(1140, 1940), y: rand(0, 570), speed: rand(.4, 1.1), size: rand(2, 5)
  }))
  let phase, entered
  let nextCar = rand(7, 14)
  let nextSky = rand(2, 5)

  function lights(t, elapsed, still) {
    const dusk = phase === 'sunset'
    const dark = phase === 'dark' || phase === 'midnight'
    houses.forEach(([windows, top, width, height], index) => {
      const on = dark || (dusk && (still || elapsed > index * 1.3))
      for (const x of windows) {
        if (!on) {
          ctx.fillStyle = '#432237dc'
          ctx.fillRect(x - 1, top - 1, width + 2, height + 2)
          continue
        }
        ctx.fillStyle = '#ffd77996'
        ctx.shadowBlur = 12 + 3 * Math.sin(t * 1.8 + index)
        ctx.shadowColor = '#ff9628'
        ctx.fillRect(x, top, width, height)
        ctx.shadowBlur = 0
      }
    })
  }

  function sky(t) {
    const age = t - nextSky
    if (age < 0) return
    if (phase === 'dawn') {
      for (let i = 0; i < 5; i++) {
        const x = Math.round(1390 + age * 92 - i * 29)
        const y = Math.round(230 - age * 20 + Math.abs(2 - i) * 9)
        const flap = Math.sin(t * 12 + i * .7) > 0 ? -3 : 2
        ctx.fillStyle = '#442134'
        ctx.fillRect(x - 6, y + flap, 5, 2)
        ctx.fillRect(x + 2, y + flap, 5, 2)
        ctx.fillRect(x - 2, y, 5, 3)
      }
    } else if ((phase === 'dark' || phase === 'midnight') && age < 1.1) {
      ctx.save()
      for (let i = 0; i < 24; i++) {
        ctx.globalAlpha = (1 - i / 24) * Math.sin(age * Math.PI / 1.1)
        ctx.fillStyle = '#fff3bc'
        ctx.fillRect(1870 - age * 300 + 4 * i, 75 + age * 152 - 2 * i, 5, 3)
      }
      ctx.restore()
    }
    if (age > 8) nextSky = t + rand(13, 35)
  }

  function villageLife(t, wind) {
    for (const [x, y] of [[1475, 431], [1852, 397]]) {
      for (let i = 0; i < 9; i++) {
        const progress = (t * .18 + i / 9) % 1
        const size = Math.round(4 + progress * 12)
        ctx.fillStyle = 'rgba(255,226,199,' + (.32 * (1 - progress)) + ')'
        ctx.fillRect(x + progress * (14 - wind * 45) + 8 * Math.sin(9 * progress + t) - size / 2,
          y - progress * 94, size, size)
      }
    }
    // Draw the small road in the gap between the two distant ridges.
    for (let step = 0; step < 90; step++) {
      ctx.fillStyle = '#f0b68354'
      ctx.fillRect(1820 - step, 332 + Math.round(Math.sin(step / 20) * 3 + step / 6), 1, 2)
    }
    const age = t - nextCar
    if (age < 0) return
    if (age > 5) {
      nextCar = t + rand(24, 47)
      return
    }
    const step = Math.round(18 * age)
    const x = 1820 - step
    const y = 329 + Math.round(Math.sin(step / 20) * 3 + step / 6)
    if (room.classList.contains('railway') && (phase === 'dark' || phase === 'midnight')) {
      ctx.save()
      ctx.translate(x, y + 4)
      ctx.rotate(-.16)
      ctx.scale(-.32, .32)
      engine(ctx, 0, 0, t, ['rabbit', 'owl', 'fox'])
      ctx.restore()
      return
    }
    ctx.fillStyle = '#492537'
    ctx.fillRect(x, y, 10, 4)
    ctx.fillRect(x + 2, y - 2, 6, 3)
    ctx.fillStyle = '#ffc76d'
    ctx.fillRect(x - 1, y + 1, 3, 2)
    ctx.fillRect(x + 3, y - 2, 3, 2)
    ctx.fillStyle = '#ff7340'
    ctx.fillRect(x + 8, y, 2, 2)
  }

  function weather(t, kind, wind, open) {
    const fog = kind === 'fog'
    const rain = kind === 'rain'
    const snow = kind === 'snow'
    if (fog || rain || snow) {
      const mist = ctx.createLinearGradient(0, 25, 0, 555)
      mist.addColorStop(0, '#58668a68')
      mist.addColorStop(.55, fog ? '#e1d6cdce' : rain ? '#53567685' : '#ccd4e86b')
      mist.addColorStop(1, '#bccbe01c')
      ctx.fillStyle = mist
      ctx.fillRect(1140, 0, 830, 600)
    }
    for (const [i, p] of drops.entries()) {
      const x = p.x + Math.sin(t * 1.2 + i) * (snow ? 24 : 7)
      if (rain) {
        const y = (p.y + t * p.speed * 690) % 580
        ctx.fillStyle = '#d7eaff70'
        ctx.fillRect(x, y, 1.5, 13 * p.speed)
        if (i % 5 === 0 && (!open || x > 1550)) {
          const bead = (p.y + t * p.speed * 43) % 560
          ctx.fillStyle = '#aac7dd57'
          ctx.fillRect(x, bead - 24, 2, 23)
          ctx.fillStyle = '#fff8e9ba'
          ctx.fillRect(x - 1, bead, 4, 5)
        }
      } else if (snow) {
        const y = (p.y + t * p.speed * 70) % 575
        ctx.fillStyle = p.size > 3 ? '#fff8eb' : '#f2f5ff99'
        ctx.fillRect(x - y * wind * .16, y, p.size, p.size)
      } else if (fog && i < 6) {
        const y = 210 + i * 44
        const haze = ctx.createRadialGradient(x, y, 5, x, y, 172)
        haze.addColorStop(0, '#ffeedb40')
        haze.addColorStop(1, '#ffeedb00')
        ctx.fillStyle = haze
        ctx.fillRect(x - 172, y - 172, 344, 344)
      }
    }
    if (snow) {
      ctx.fillStyle = '#f9f3e6'
      for (const [start, end, y] of [[1156,1316,324], [1368,1528,324], [1368,1540,550]]) {
        for (let x = start; x < end; x += 5) {
          const depth = 6 + Math.sin(x / 12) * 2 + Math.cos(x / 5) * 2
          ctx.fillRect(x, y - depth, 5, depth)
        }
      }
    }
  }

  return function draw(t, kind, wind, opening, still) {
    const current = document.documentElement.dataset.phase
    if (phase !== current) {
      phase = current
      entered = t
      nextSky = t + rand(2, 6)
    }
    ctx.clearRect(1140, 0, 830, 600)
    ctx.save()
    ctx.clip(panes)
    const showStars = phase === 'midnight' && room.classList.contains('unlit') && !attic.classList.contains('desk-view')
    constellation(ctx, showStars, t, still)
    lights(t, t - entered, still)
    if (!still) {
      sky(t)
      villageLife(t, wind)
    }
    weather(t, kind, wind, opening > .5)
    ctx.restore()
    drawSash(ctx, opening)
  }
}
