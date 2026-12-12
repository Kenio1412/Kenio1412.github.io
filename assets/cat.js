// All positions below are in the attic painting's 1983 × 793 coordinate space.
export function createCat(room, scene, effects, walk) {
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
  let chasing = null
  let aimX = 0
  let aimY = 0
  let shake = -5
  let alert = 0
  let lastDraw = -1
  let gazeX = 0
  let gazeY = 0
  let open = false
  let lookUntil = 0
  const head = new Path2D('M1560 535L1557 510L1581 524L1599 523L1611 509Q1624 507 1631 539Q1643 565 1621 581Q1594 607 1559 588Q1535 570 1560 535')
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

  function fill(path, color) {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }

  // The same rounded foreleg slides out from under the cheek. The head
  // covers the upper leg, so only the wrist and toes clear the sill.
  function frontPaw(x, y, angle) {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(1470, 500, 119, 96, 12)
    ctx.clip()
    ctx.translate(Math.round(x), Math.round(y))
    ctx.rotate(angle)
    fill('M-14 3Q-15 -9 -4 -11Q9 -14 22 -10Q40 -19 80 -10L80 10Q39 5 17 12Q-10 17 -14 3', '#60201b')
    fill('M-8 1Q-4 -12 20 -9Q44 -18 80 -9L80 8Q41 2 17 10L0 11Z', '#b54919')
    fill('M2 -8Q19 -6 31 -12Q46 -16 65 -10L60 1Q38 -3 19 6L4 6Z', '#ee812b')
    fill('M13 -9Q26 -12 46 -14L32 -10L17 -5Z', '#ffb149')
    fill('M23 -10Q25 -6 23 0Q30 -4 30 -12 M37 -13Q39 -8 36 -3Q43 -6 44 -14', '#a84015')
    fill('M-13 3Q-13 -10 -3 -10Q10 -13 18 -8Q10 -6 13 0L10 -1L11 6L8 4L10 11Q-10 15 -13 3', '#ec995f')
    fill('M-13 2Q-12 -10 0 -10L13 -9L8 -6L11 -6L6 -1L7 5L3 4Q-8 10 -13 2', '#ffd195')
    fill('M-12 -1Q-11 -10 2 -10L7 -9L2 -7Q-6 -7 -12 -1', '#fff0bf')
    fill('M-9 9Q-11 5 -8 2L-7 9 M-3 12Q-5 6 -1 4L-1 12', '#b75634')
    ctx.restore()
  }

  function draw(nuzzle, paw, shakeAngle, yawn) {
    ctx.clearRect(1440, 430, 350, 193)
    const lift = Math.round(7 * alert + 4 * nuzzle + 8 * paw.lift)
    const lean = Math.round(-3 * nuzzle - 2 * paw.lift)
    const flick = Math.max(0, Math.sin(time * 1.35)) ** 6
    if (flick > .04) paintPart(tail, 0, 0, .055 * flick, 1693, 595)

    const brown = '#411720'
    if (lift || shakeAngle) {
      // Backfill the small strip of window and blanket exposed by the chin.
      ctx.save()
      ctx.clip(new Path2D('M1554 509H1570V591Q1546 585 1545 565L1554 537Z'))
      ctx.drawImage(scene, 1520, 509, 25, 82, 1545, 509, 25, 82)
      ctx.restore()
      fill('M1561 568Q1568 601 1614 594L1632 562Z', '#973918')
      fill('M1566 570Q1572 600 1615 588L1627 564Z', '#e98038')
      fill('M1564 570Q1569 594 1608 589L1614 585L1609 586L1620 577L1616 579L1625 566Z', '#ffbf84')
      frontPaw(paw.x, paw.y, paw.angle)
      fill('M1580 586Q1589 572 1618 579L1614 593Q1577 602 1580 586', '#ce6a39')
      fill('M1581 586Q1586 578 1609 582L1604 590Q1587 598 1581 586', '#ffbf84')
      fill('M1588 595L1589 589L1590 595 M1595 594L1596 589L1597 594', '#b85a2c')
      paintPart(head, lean, -lift, shakeAngle - nuzzle * .083 - paw.lift * .04, 1590, 567)
    }
    if (alert > .45 && !shakeAngle && !nuzzle && !yawn && time % 3.8 > .15) {
      for (const x of [1559 + lean, 1591 + lean]) {
        const y = 567 - lift
        rect(x - 4, y - 6, 8, 12, brown)
        rect(x - 6, y - 4, 12, 8, brown)
        rect(x - 4 + gazeX, y - 4 + gazeY, 4, 4, '#fff9d5')
        rect(x + 2, y + 2, 3, 2, '#d68647')
      }
    }
    if (yawn) {
      rect(1568, 584 - lift, 10, yawn, brown)
      rect(1570, 582 - lift + yawn, 6, 3, '#fc8e75')
    }
    if (nuzzle) {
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
    chasing = null
    bat = -5
    pet = time
    awakeUntil = time + 7
  }
  button.addEventListener('click', petCat)

  function pawPose() {
    const age = time - bat
    const rest = { x: 1571, y: 584, angle: 0, lift: 0 }
    if (age >= .65) return rest
    // Wind up, flick down through the leaf, then settle on the blanket.
    const lift = Math.sin(Math.PI * age / .65)
    const reach = age < .11 ? 0 : age < .24
      ? Math.sin((age - .11) / .13 * Math.PI / 2)
      : (1 + Math.cos((age - .24) / .41 * Math.PI)) / 2
    const arc = Math.sin(Math.PI * Math.min(1, age / .42))
    const rise = (rest.y - aimY) * reach * arc
    return {
      x: rest.x + (aimX - rest.x) * reach,
      y: rest.y - rise,
      angle: rise / 62,
      lift
    }
  }

  function update(dt, pointer, leaves, night) {
    time += dt
    if (time > nextPeek) {
      nextPeek = time + 32
      peekUntil = time + 7
    }
    const peeking = walk.found || (!walk.away && time < peekUntil)
    if (peeking && pointer && pointer.y > 660 && Math.abs(pointer.x - kitten.center) < 136) {
      hiddenUntil = time + .8
    }
    const hiding = time < hiddenUntil
    kitten.style.transform = !peeking || hiding ? 'translateY(110%)' : 'translateY(0)'
    kitten.classList.toggle('paw', peeking && hiding)
    if (walk.away) return
    if (effects.open !== open) {
      open = effects.open
      if (open) lookUntil = time + 2.6
    }
    const sleepy = !effects.lamp || effects.weather === 'snow'
    let target = null
    let closest = sleepy ? 58 : night ? 85 : 140
    if (pointer && Math.hypot(pointer.x - 1610, pointer.y - 551) < 230) target = pointer
    for (const leaf of leaves) {
      if (leaf.rest) continue
      const distance = Math.hypot(leaf.x - 1580, leaf.y - 556)
      if (distance < closest) {
        closest = distance
        target = leaf
      }
      if (time < lookUntil || time - Math.max(bat, shake, pet) < 1 || time - pet < 1.4) continue
      if (leaf.x > 1552 && leaf.x < 1635 && leaf.y > 509 && leaf.y < 556) {
        shake = time
        leaf.launch(-216, -330)
      } else if (leaf.x > 1494 && leaf.x <= 1552 && leaf.y > 530 && leaf.y < 588) {
        bat = time
        chasing = leaf
        aimX = Math.max(1508, Math.min(1528, leaf.x))
        aimY = Math.max(560, Math.min(583, leaf.y + 16))
      }
    }
    const paw = pawPose()
    if (time - bat > .34) chasing = null
    if (chasing && time - bat > .15 && Math.hypot(chasing.x - paw.x, chasing.y - paw.y) < 25) {
      chasing.launch(-375, -280)
      chasing = null
    }
    if (time < lookUntil) target = {x: 1400, y: 200}
    if (target || button.matches(':focus-visible')) awakeUntil = Math.max(awakeUntil, time + (sleepy ? .75 : night ? 1.4 : 3))
    if (target) {
      gazeX = Math.sign(target.x - 1575) * 2
      gazeY = Math.sign(target.y - 564) * 2
    }
    alert += ((time < awakeUntil ? 1 : 0) - alert) * Math.min(1, dt * 7)
    if (!paw.lift && time - lastDraw < 1 / 24) return
    lastDraw = time
    const pulse = (start, duration) => time - start < duration ? Math.sin((time - start) / duration * Math.PI) : 0
    const yawn = awakeUntil && time > awakeUntil ? Math.round(pulse(awakeUntil, .85) * 11) : 0
    const angle = time - shake < .52 ? Math.sin((time - shake) * 36) * .15 : 0
    draw(pulse(pet, 1.4), paw, angle, yawn)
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
