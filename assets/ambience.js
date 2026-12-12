import { createVillage } from './village'

export function createAmbience(room, scene, reduced) {
  const village = createVillage(room.querySelector('.outside'))
  const canvas = room.querySelector('.desk')
  const ctx = canvas.getContext('2d')
  ctx.translate(-600, -390)
  const day = room.querySelector('.daylight')
  const night = room.querySelector('.moonlight')
  let clock = 0
  let lastDraw = -1
  let opening = 0
  let stirred = -5
  let splash = -5
  let turned = -5
  let nextPage = 3
  let gust = 0
  let stillTimer
  const cup = new Path2D('M976 569Q980 556 1051 566V581Q1090 574 1075 617L1050 629V640Q1022 656 976 643Z')
  const steam = new Path2D('M999 437C987 454 983 472 1007 478C1051 493 1038 518 1016 529L1035 548L1026 562H999L997 552Q957 529 995 503Q1008 497 975 486Q940 455 999 437')

  function drawCup(source) {
    // Clear the painted wisp with matching wood grain, then draw new curls.
    ctx.save()
    ctx.clip(steam)
    ctx.drawImage(source, 939, 430, 21, 132, 956, 430, 86, 132)
    ctx.restore()
    const age = clock - stirred
    if (age < .65 && !reduced.matches) {
      ctx.save()
      ctx.translate(1015, 640)
      ctx.rotate(.055 * Math.sin(age * 21) * (1 - age / .65))
      ctx.translate(-1015, -640)
      ctx.clip(cup)
      ctx.drawImage(source, 975, 555, 95, 102, 975, 555, 95, 102)
      ctx.restore()
    }
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 36; j++) {
        const p = j / 36
        const spread = 3 + p * (16 + Math.abs(gust) * 28)
        const x = 1011 + Math.sin(p * 10 - clock * 2 + i * 2) * spread + p * (gust * 50 - state.wind * 53)
        const y = 558 - p * 133
        const fade = (1 - p) * (.22 + .1 * Math.cos(p * 8 - clock * 3))
        ctx.fillStyle = 'rgba(255,232,196,' + fade + ')'
        ctx.fillRect(Math.round(x / 2) * 2, Math.round(y), 9 + 7 * p, 6)
      }
    }
    if (age < 1.9) {
      const heart = ['0110110','1111111','1111111','0111110','0011100','0001000']
      ctx.fillStyle = 'rgba(255,220,179,' + Math.min(1, (1.9 - age) * 1.8) + ')'
      const y = reduced.matches ? 494 : 538 - age * 58
      const x = 1000 - state.wind * age * 30
      heart.forEach((row, line) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '1') ctx.fillRect(x + i * 5, y + line * 5, 5, 5)
      })
    }
    const fall = clock - splash
    if (fall < .65) {
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 ? '#ffbf6b' : '#a24d1b'
        ctx.fillRect(1014 + i * 32 * fall, 565 - (240 - 24 * Math.abs(i)) * fall + 400 * fall * fall, 5, 5)
      }
    }
  }

  function drawPage(progress) {
    const span = Math.cos(Math.PI * progress) * 117
    const lift = Math.sin(Math.PI * progress)
    const x = 755 + span
    const y = 679 + span * .12 - 94 * lift
    ctx.fillStyle = span > 0 ? '#efc089' : '#ffdfaa'
    ctx.strokeStyle = '#b16a3c'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(756, 680)
    ctx.quadraticCurveTo(755 + span / 2, 661 - 52 * lift, x, y)
    ctx.lineTo(x + 63, y - 52)
    ctx.quadraticCurveTo(817 + span / 2, 604 - 52 * lift, 817, 623)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.save()
    ctx.clip()
    ctx.strokeStyle = '#b16a3c88'
    for (let i = 1; i < 6; i++) {
      const offset = 9 * i
      ctx.beginPath()
      ctx.moveTo(763 + offset, 667 - offset)
      ctx.quadraticCurveTo(755 + offset + span / 2, 660 - offset - 52 * lift, x + offset, y - offset)
      ctx.stroke()
    }
    ctx.restore()
  }

  function draw() {
    const phase = document.documentElement.dataset.phase
    const source = phase === 'light' ? day : ['dark', 'midnight'].includes(phase) ? night : scene
    ctx.clearRect(600, 390, 470, 320)
    drawCup(source)
    const progress = (clock - turned) / 1.05
    if (progress < 1 && !reduced.matches) drawPage(progress)
    village(clock, state.weather, state.wind, opening, reduced.matches)
  }

  function refreshStill() {
    if (!reduced.matches) return
    opening = Number(state.open)
    draw()
  }

  const state = {
    lamp: true,
    open: false,
    weather: 'sun',
    walk: () => {},
    get wind() { return opening + (state.weather === 'wind' ? .5 : 0) },
    openWindow() {
      state.open = !state.open
      nextPage = clock + .4
      refreshStill()
    },
    setWeather(kind) {
      room.dataset.weather = kind
      state.weather = kind
      refreshStill()
    },
    coffee() {
      stirred = clock
      clearTimeout(stillTimer)
      if (reduced.matches) {
        draw()
        stillTimer = setTimeout(() => { stirred = -5; draw() }, 1600)
      }
    },
    splash() { splash = clock },
    blow(dx) { gust = Math.max(-1, Math.min(1, gust + dx / 50)) },
    update(dt) {
      clock += dt
      gust *= Math.exp(-2.3 * dt)
      opening += (Number(state.open) - opening) * Math.min(1, dt * 5)
      if (state.wind > .35 && clock > nextPage) {
        turned = clock
        nextPage = clock + 6 + Math.random() * 10
      }
      if (clock - lastDraw < 1 / 30) return
      lastDraw = clock
      draw()
    },
    refreshStill
  }
  new MutationObserver(refreshStill).observe(document.documentElement, { attributes: true, attributeFilter: ['data-phase'] })
  return state
}
