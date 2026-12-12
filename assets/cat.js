// All positions below are in the attic painting's 1983 × 793 coordinate space.
export function createCat(room, scene) {
  const button = room.querySelector('.cat')
  const canvas = document.createElement('canvas')
  canvas.className = 'tabby'
  canvas.width = 350
  canvas.height = 193
  canvas.setAttribute('aria-hidden', 'true')
  room.insertBefore(canvas, room.querySelector('.leaves'))
  const ctx = canvas.getContext('2d')
  ctx.translate(-1440, -430)
  ctx.imageSmoothingEnabled = false
  const kitten = createKitten(room)
  button.hidden = false

  let time = 0
  let awakeUntil = 0
  let nextPeek = 14
  let peekUntil = 0
  let hiddenUntil = 0
  let pet = -5
  let bat = -5
  let shake = -5
  let alert = 0
  let lastDraw = -1
  let gazeX = 0
  let gazeY = 0
  const head = new Path2D('M1559 535L1557 510L1580 523L1599 522L1610 508Q1623 507 1631 538Q1653 592 1588 596Q1524 592 1559 535')
  const tail = new Path2D('M1615 592Q1617 577 1640 580L1693 586L1684 605L1630 604Q1615 603 1615 592')

  function paintPart(path, dx, dy, angle, cx, cy) {
    ctx.save()
    ctx.translate(cx + dx, cy + dy)
    ctx.rotate(angle)
    ctx.translate(-cx, -cy)
    ctx.clip(path)
    ctx.drawImage(scene, 0, 0)
    ctx.restore()
  }

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }

  function draw(stretch, swat, shakeAngle, yawn) {
    ctx.clearRect(1440, 430, 350, 193)
    const lift = Math.round(10 * alert + 5 * stretch)
    const flick = Math.max(0, Math.sin(time * 1.35)) ** 6
    if (flick > .04) paintPart(tail, 0, 0, .18 * flick, 1693, 595)

    const brown = '#411720'
    if (lift || shakeAngle) {
      // Reveal the tucked paws when the head lifts.
      for (const x of [1564, 1590]) {
        rect(x, 577, 26, 14, '#a24f29')
        rect(x + 3, 589, 20, 5, '#a24f29')
        rect(x + 2, 579, 22, 11, '#ffce96')
        rect(x + 5, 588, 16, 4, '#ffce96')
        rect(x + 7, 588, 2, 4, '#cb794a')
        rect(x + 13, 588, 2, 4, '#cb794a')
      }
      paintPart(head, 0, -lift, shakeAngle, 1590, 567)
    }
    if (alert > .45 && !shakeAngle && stretch < .1 && !yawn && time % 3.8 > .15) {
      for (const x of [1559, 1591]) {
        const y = 567 - lift
        rect(x - 5, y - 5, 10, 11, brown)
        rect(x - 7, y - 3, 14, 7, brown)
        rect(x - 4 + gazeX, y - 4 + gazeY, 4, 4, '#fff9d5')
        rect(x + 2, y + 2, 3, 2, '#d68647')
      }
    }
    if (yawn) {
      rect(1568, 584 - lift, 10, yawn, brown)
      rect(1570, 582 - lift + yawn, 6, 3, '#fc8e75')
    }
    if (swat || stretch) {
      ctx.save()
      ctx.translate(1580, 591)
      ctx.rotate(swat * .48)
      const reach = Math.round(swat * 75 + stretch * 36)
      rect(-reach, -3, reach + 8, 13, '#873518')
      rect(-reach, -5, reach + 8, 12, '#dd6a2c')
      rect(-reach, -6, reach + 5, 9, '#f79644')
      rect(-reach, -6, reach, 3, '#ffbd69')
      for (let x = -reach + 16; x < -3; x += 15) {
        rect(x, -6, 6, 5, '#c55923')
        rect(x + 2, -1, 4, 3, '#cf6627')
      }
      rect(-reach - 9, -9, 21, 19, brown)
      rect(-reach - 12, -6, 24, 13, '#ffcd8e')
      rect(-reach - 8, -8, 19, 12, '#fff0c3')
      rect(-reach - 6, 2, 2, 5, '#b25e39')
      rect(-reach, 2, 2, 5, '#b25e39')
      ctx.restore()
    }
    if (stretch) {
      const y = 486 - (time - pet) * 30
      rect(1599, y, 8, 5, '#ff8173')
      rect(1612, y, 8, 5, '#ff8173')
      for (let i = 0; i < 4; i++) rect(1596 + i * 4, y + 5 + i * 4, 28 - i * 8, 4, '#ff8173')
    } else if (alert < .1) {
      for (let i = 0; i < 2; i++) {
        const phase = (time * .3 + i * .5) % 1
        ctx.globalAlpha = .85 * Math.sin(phase * Math.PI)
        const x = 1542 - phase * 38, y = 525 - phase * 56
        for (let k = 0; k < 5; k++) {
          rect(x + (k === 0 || k === 4 ? 0 : 12 - k * 3), y + k * 3,
            k === 0 || k === 4 ? 15 : 3, 3, '#ffe5a6')
        }
      }
      ctx.globalAlpha = 1
    }
  }

  function petCat() {
    pet = time
    awakeUntil = time + 7
  }
  button.addEventListener('click', petCat)

  function update(dt, pointer, leaves, night) {
    time += dt
    if (time > nextPeek) {
      nextPeek = time + 32
      peekUntil = time + 7
    }
    const peeking = time < peekUntil
    if (peeking && pointer && pointer.y > 660 && Math.abs(pointer.x - kitten.center) < 136) {
      hiddenUntil = time + .8
    }
    const hiding = time < hiddenUntil
    kitten.style.transform = !peeking || hiding ? 'translateY(110%)' : 'translateY(0)'
    kitten.classList.toggle('paw', peeking && hiding)
    let target = null
    let closest = night ? 85 : 140
    if (pointer && Math.hypot(pointer.x - 1610, pointer.y - 551) < 230) target = pointer
    for (const leaf of leaves) {
      if (leaf.rest) continue
      const distance = Math.hypot(leaf.x - 1580, leaf.y - 556)
      if (distance < closest) {
        closest = distance
        target = leaf
      }
      if (time - Math.max(bat, shake, pet) < 1) continue
      if (leaf.x > 1552 && leaf.x < 1635 && leaf.y > 509 && leaf.y < 556) {
        shake = time
        leaf.launch(-216, -330)
      } else if (leaf.x > 1470 && leaf.x <= 1552 && leaf.y > 516 && leaf.y < 606) {
        bat = time
        leaf.launch(-375, -280)
      }
    }
    if (target || button.matches(':focus-visible')) awakeUntil = Math.max(awakeUntil, time + (night ? 1.4 : 3))
    if (target) {
      gazeX = Math.sign(target.x - 1575) * 2
      gazeY = Math.sign(target.y - 564) * 2
    }
    alert += ((time < awakeUntil ? 1 : 0) - alert) * Math.min(1, dt * 7)
    if (time - lastDraw < 1 / 24) return
    lastDraw = time
    const pulse = (start, duration) => time - start < duration ? Math.sin((time - start) / duration * Math.PI) : 0
    const yawn = awakeUntil && time > awakeUntil ? Math.round(pulse(awakeUntil, .85) * 11) : 0
    const angle = time - shake < .52 ? Math.sin((time - shake) * 36) * .15 : 0
    draw(pulse(pet, 1.4), pulse(bat, .44), angle, yawn)
  }

  return { update, kitten, destroy() {
    button.hidden = true
    button.removeEventListener('click', petCat)
    canvas.remove()
    kitten.remove()
  } }
}

function createKitten(room) {
  const kitten = document.createElement('div')
  kitten.className = 'kitten'
  kitten.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.width = 29
  canvas.height = 17
  const ctx = canvas.getContext('2d')
  const colors = { '#': '#4c201c', o: '#f49542', r: '#b85423', p: '#ff9977', w: '#ffe9b2' }
  const half = [
    '   ##', '   #o##', '   #woo##', '   #wppoo#####',
    '   #wpppooorro#', '   #ooooooorrro', '  #ooorrooooroo',
    '  #oooooooooooo', ' #rroo###ooooow', ' #oooow##ooooww', ' #rroo###ooowww',
    ' #ooopppowwww##', '##wwwwwwwwwwww#', ' #wwwwwwwwwww#w',
    '   ###########', '  #wwwww#', '  #w#w#w#'
  ]
  half.forEach((row, y) => [...row].forEach((symbol, x) => {
    if (!colors[symbol]) return
    ctx.fillStyle = colors[symbol]
    ctx.fillRect(x, y, 1, 1)
    ctx.fillRect(28 - x, y, 1, 1)
  }))
  kitten.style.transform = 'translateY(110%)'
  kitten.append(canvas)
  room.append(kitten)
  return kitten
}
