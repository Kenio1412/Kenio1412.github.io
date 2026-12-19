// Fill in the area hidden by the sleeping cat using adjacent trees,
// the wooden sill and a repeating square of the same checked blanket.
export function createWalk(room, scene, reduced) {
  const trail = document.querySelector('.recent')
  const cat = room.querySelector('.cat')
  const day = room.querySelector('.daylight')
  const night = room.querySelector('.moonlight')
  const patch = document.createElement('canvas')
  patch.width = 260
  patch.height = 140
  patch.className = 'vacant'
  const sprite = patch.cloneNode()
  sprite.className = 'jump'
  const outline = new Path2D('M1546 569Q1543 554 1557 534L1555 506L1581 519Q1648 469 1727 504Q1779 530 1768 585Q1764 615 1626 605L1610 597Q1548 608 1546 569')
  const ctx = patch.getContext('2d')
  ctx.translate(-1530, -480)
  // Use the uneven treeline as the edge of the patch, not the cat silhouette.
  const clearing = new Path2D('M1538 560L1538 537L1546 530L1543 522L1550 519L1547 506L1559 504L1567 496L1589 502L1601 493L1607 495L1617 487L1628 490L1641 481L1651 485L1663 480L1670 484L1687 480L1697 489L1712 484L1721 491L1734 489L1746 501L1759 498L1756 507L1767 513L1762 523L1774 533L1776 579Q1770 620 1623 607L1607 598Q1540 608 1538 560Z')
  ctx.clip(clearing)
  const moving = sprite.getContext('2d')
  moving.translate(-1530, -480)
  moving.clip(outline)
  moving.drawImage(scene, 0, 0)
  patch.setAttribute('aria-hidden', 'true')
  sprite.setAttribute('aria-hidden', 'true')
  room.insertBefore(patch, room.querySelector('.leaves'))
  room.append(sprite)
  let away = false
  let idle = 0
  let returnTimer
  let returnAt = 0
  let lastPhase
  let hop
  const prints = []

  function backdrop() {
    lastPhase = document.documentElement.dataset.phase
    const source = lastPhase === 'light' ? day : ['midnight','dark'].includes(lastPhase) ? night : scene
    ctx.drawImage(source, 1205, 451, 105, 93, 1530, 480, 136, 93)
    ctx.save()
    ctx.translate(1666, 480)
    ctx.scale(-1, 1)
    ctx.drawImage(source, 1205, 451, 105, 93, -136, 0, 136, 93)
    ctx.restore()
    ctx.save()
    ctx.translate(1530, 556)
    ctx.transform(1, .046, 0, 1, 0, 0)
    ctx.drawImage(source, 1370, 551, 90, 32, 0, 0, 260, 32)
    for (let x = 0; x < 260; x += 52) {
      ctx.drawImage(source, 1492, 588, 52, 19, x, 23, 52, 20)
    }
    ctx.restore()
  }

  function goHome() {
    clearTimeout(returnTimer)
    idle = 0
    away = false
    cat.disabled = false
    room.classList.remove('away')
    hop?.cancel()
    for (const print of prints) print.remove()
    prints.length = 0
  }

  function depart() {
    if (away) return
    away = true
    cat.disabled = true
    backdrop()
    room.classList.add('away')
    if (!reduced.matches) {
      hop = sprite.animate([
        { transform: 'translate(0,0)' },
        { transform: 'translate(-18%,-17%) rotate(-6deg)', offset: .32 },
        { transform: 'translate(-48%,26%) rotate(-18deg)', offset: .6 },
        { transform: 'translate(-75%,240%) rotate(-21deg)' }
      ], { duration: 670, easing: 'ease-in' })
    }
    for (let i = 0; i < 6; i++) {
      const print = document.createElement('button')
      print.type = 'button'
      print.className = 'track'
      print.setAttribute('aria-label', '跟着脚印找猫')
      print.style.left = (74 - 5 * i) + '%'
      print.style.top = (-65 + i * 15 + i % 2 * 9) + 'px'
      print.style.transform = 'rotate(' + (208 + 18 * Math.sin(i)) + 'deg)'
      print.style.animationDelay = (.55 + i * .26) + 's'
      const discover = () => {
        print.hidden = true
        returnAt = 2.8
        clearTimeout(returnTimer)
        returnTimer = setTimeout(goHome, 3500)
      }
      // Touch sends pointerenter before the tap. Keep the print under the
      // finger until click so the gesture cannot hit the scene underneath.
      print.onpointerenter = event => {
        if (event.pointerType === 'mouse') discover()
      }
      print.onclick = discover
      trail.append(print)
      prints.push(print)
    }
    returnAt = 0
    returnTimer = setTimeout(goHome, 14500)
  }

  function resetIdle() { idle = 0 }
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll']) {
    window.addEventListener(type, resetIdle, { passive: true })
  }
  return {
    depart,
    goHome,
    get away() { return away },
    get found() { return returnAt > 0 },
    update(dt) {
      if (away && lastPhase !== document.documentElement.dataset.phase) backdrop()
      returnAt = Math.max(0, returnAt - dt)
      if (away || document.querySelector('dialog[open]') || cat.matches(':focus-visible')) return
      idle += dt
      if (idle > 45) depart()
    }
  }
}
