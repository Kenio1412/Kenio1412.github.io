// Two light passes over the original pixel art, computed once. CSS blends
// them with the sunset throughout the day, without repainting every frame.
export function lightRoom(scene, lights) {
  const day = document.createElement('canvas')
  day.className = 'daylight'
  day.width = scene.naturalWidth
  day.height = scene.naturalHeight
  const night = day.cloneNode()
  night.className = 'moonlight'
  const sun = day.getContext('2d')
  const moon = night.getContext('2d')
  sun.drawImage(scene, 0, 0)
  const morning = sun.getImageData(0, 0, day.width, day.height)
  const evening = moon.createImageData(day.width, day.height)
  const a = morning.data
  const b = evening.data

  for (let y = 0; y < day.height; y++) {
    for (let x = 0; x < day.width; x++) {
      const i = (y * day.width + x) * 4
      const r = a[i], g = a[i + 1], blue = a[i + 2]
      const glass = ((x > 1156 && x < 1316 && y < 545) ||
        (x > 1367 && x < 1942 && y < 550 + (x - 1367) * .043)) &&
        !(x < 1530 && y > 324 && y < 346) &&
        Math.abs(y - (94 - (x - 1156) * .089)) > 11
      const sky = glass && y < 306 && r > 181 && blue > 75 && g > 76
      const lit = y > 350 && r > 225 && g > 127
      b[i + 3] = 255
      if (sky) {
        // Shade the painted clouds, letting the original sun fade into the sky.
        const cloud = Math.max(0, Math.min(1, (240 - r) / 36))
        a[i] = 122 + y * .42 + cloud * 56
        a[i + 1] = 186 + y * .16 + cloud * 29
        a[i + 2] = 222 - y * .12 + cloud * 21
        b[i] = 30 + y * .21 + cloud * 27
        b[i + 1] = 26 + y * .13 + cloud * 9
        b[i + 2] = 72 + y * .21 + cloud * 18
      } else if (glass && !lit) {
        a[i + 1] += r * .18
        a[i + 2] += r * .15
        b[i] = r * .41
        b[i + 1] = g * .55 + 5
        b[i + 2] = blue * .83 + 23
      } else {
        const windowLight = Math.max(0, 1 - Math.abs(x - 1300) / 1250)
        a[i] += 28 * windowLight
        a[i + 1] += 33 * windowLight
        a[i + 2] += 21 * windowLight
        const lamp = Math.max(0, 1 - Math.hypot(x - 683, y - 486) / 560)
        const glow = lit ? 1 : .62 + lamp * .4
        b[i] = r * glow
        b[i + 1] = g * glow
        b[i + 2] = blue + (1 - glow) * 26
      }
    }
  }
  sun.putImageData(morning, 0, 0)
  moon.putImageData(evening, 0, 0)
  // Leave the tabby in the lamplight, matching the moving head and paws.
  const cat = new Path2D('M1548 570L1559 535L1557 510L1580 523Q1630 476 1722 501Q1772 523 1767 576Q1764 615 1624 601L1614 594Q1555 605 1548 570')
  for (const context of [sun, moon]) {
    context.save()
    context.clip(cat)
    context.drawImage(scene, 0, 0)
    context.restore()
  }

  // Pixel crescent and stars in the open part of the right window.
  moon.fillStyle = '#ffedbd'
  for (let y = -9; y <= 9; y++) {
    for (let x = -9; x <= 9; x++) {
      if (x*x + y*y <= 81 && (x-4)**2 + (y+3)**2 > 65) {
        moon.fillRect(1720 + x * 3, 145 + y * 3, 3, 3)
      }
    }
  }
  for (const [x, y, size] of [[1630,109,3],[1667,138,2],[1780,93,2],[1806,158,3],
    [1859,197,2],[1591,201,2],[1703,212,1],[1764,186,1],[1669,81,1],[1902,184,1]]) {
    moon.fillRect(x - size, y, size * 3, size)
    moon.fillRect(x, y - size, size, size * 3)
  }
  lights.append(day, night)
  for (let i = 0; i < 8; i++) {
    const mote = document.createElement('i')
    mote.className = 'mote'
    mote.style.left = (59 + Math.random() * 37) + '%'
    mote.style.top = (25 + Math.random() * 40) + '%'
    mote.style.animationDelay = -i * 1.8 + 's'
    lights.append(mote)
  }
}
