import { icon } from './pixels'

// Station painting coordinates. The wheels run towards the viewer along
// the rails, so the engine grows about their vanishing point as it arrives.
const train = new Path2D('M978 396L995 355L988 346L1001 340V322H1011L1019 291Q1010 258 1047 235V227L1061 222V199L1056 192V182H1096V195H1091V228H1113V208L1129 191L1154 204V228L1162 221L1171 200L1178 210L1192 206L1198 195L1208 196V208Q1240 210 1259 225L1292 233L1308 231L1536 282V361L1252 395L1131 418L1105 411Z')

// Continue the trees, fence and platform behind the moving cutout. Only
// the thin strip ahead of the locomotive becomes visible during the dolly.
function stationPlate(image, night) {
  const plate = document.createElement('canvas')
  plate.width = image.naturalWidth
  plate.height = image.naturalHeight
  const ctx = plate.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.save()
  // Extend each band separately so the moving train never uncovers a
  // second sun, the silhouette of a chimney or its original cowcatcher.
  ctx.clip(new Path2D('M976 396L984 341L998 320L1011 260L1022 232L1044 219V186H1224L1245 249L1192 397L1120 418Z'))
  ctx.translate(1044, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(image, 936, 176, 108, 66, -230, 176, 257, 66)
  ctx.drawImage(image, 829, 242, 181, 80, -224, 242, 258, 80)
  ctx.drawImage(image, 744, 322, 234, 98, -168, 322, 234, 98)
  ctx.restore()
  // Let the fresh puffs blend into the painted steam higher up.
  ctx.save()
  const fade = ctx.createLinearGradient(1080, 180, 1185, 95)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(1, 'transparent')
  ctx.fillStyle = fade
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillRect(1044, 75, 195, 111)
  ctx.globalCompositeOperation = 'destination-over'
  ctx.translate(1044, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(image, 918, 75, 126, 111, -195, 75, 195, 111)
  ctx.restore()
  ctx.save()
  ctx.clip(new Path2D('M1043 220L1064 211L1080 211L1095 207L1101 199L1104 204L1129 199L1132 195L1135 197L1156 193L1163 195L1189 187L1193 188L1227 180L1255 174V212L1157 236L1104 249Z'))
  ctx.translate(1255, 0)
  ctx.transform(-1, .34, 0, 1, 0, 0)
  ctx.drawImage(image, -1255, 0)
  ctx.restore()

  if (night) {
    ctx.drawImage(image, 936, 182, 60, 40, 874, 182, 60, 40)
    // Keep lanterns, windows and the warm pools of light on the platform.
    const stars = ctx.getImageData(0, 0, plate.width, plate.height)
    const pixels = stars.data
    for (let i = 0; i < pixels.length; i += 4) {
      const x = (i / 4) % plate.width
      const y = Math.floor(i / 4 / plate.width)
      const sky = x > 687 && y < 248 && (pixels[i+2] > 65 || pixels[i] > 184)
      const warm = pixels[i] > 208 && pixels[i+1] > 116
      const shade = sky ? .17 : warm ? .95 : .54
      pixels[i] *= shade
      pixels[i+1] *= shade + .055
      pixels[i+2] = pixels[i+2] * .85 + (sky ? 32 : 14)
    }
    ctx.putImageData(stars, 0, 0)
  }
  return plate
}

export function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(1, 'transparent')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function engine(ctx, image, t, guests, night) {
  ctx.save()
  ctx.clip(train)
  ctx.drawImage(image, 0, 0)
  if (night) {
    ctx.fillStyle = '#10113452'
    ctx.fillRect(970, 175, 334, 250)
  }
  ctx.restore()
  // Linked driving wheels and the reciprocating side rod.
  const elapsed = Math.min(t, 1.18)
  const angle = -8 * (2 * elapsed - elapsed * elapsed / 1.18)
  ctx.fillStyle = '#792521'
  ctx.fillRect(1181, 352, 68, 14)
  for (const x of [1182, 1212, 1241]) {
    ctx.save()
    ctx.translate(x, 360 - (x - 1182) * .06)
    ctx.scale(.58, 1)
    ctx.rotate(angle)
    ctx.fillStyle = '#2a1122'
    ctx.beginPath()
    ctx.arc(0, 0, 21, 0, Math.PI * 2)
    ctx.fill()
    for (let j = 0; j < 10; j++) {
      ctx.rotate(Math.PI / 5)
      ctx.fillStyle = '#bd3f29'
      ctx.fillRect(-1.4, 0, 3, 20)
    }
    ctx.restore()
  }
  ctx.save()
  ctx.translate(1180 + 5 * Math.cos(angle), 359 + 9 * Math.sin(angle))
  ctx.rotate(-.06)
  ctx.fillStyle = '#552022'
  ctx.fillRect(-5, -3, 72, 7)
  ctx.fillStyle = '#ffa445'
  ctx.fillRect(-5, -2, 72, 2)
  for (const x of [2, 32, 61]) ctx.fillRect(x - 2, -3, 5, 5)
  ctx.restore()

  if (guests) {
    for (const [i, name] of ['rabbit', 'owl', 'fox'].entries()) {
      const x = 1324 + i * 32
      const y = 276 + i * 3
      ctx.fillStyle = '#3b111e'
      ctx.fillRect(x, y, 31, 46 - i * 2)
      ctx.fillStyle = '#ffb44b'
      ctx.fillRect(x + 2, y + 2, 27, 40 - i * 2)
      icon(ctx, name, x + 6, y + 23 - i * 2 + Math.sin(i + t * 8) * 2, 2)
      ctx.fillStyle = '#fff0ac'
      ctx.fillRect(x + 3, y + 3, 24, 3)
    }
  }
  for (let i = 0; i < 25; i++) {
    const p = (t * .8 + i / 25) % 1
    const x = 1076 + 182 * p * p + Math.sin(i * 7 + 3 * p) * p * 37
    const y = 181 - 109 * Math.sin(p * 1.6) + Math.cos(i * 11) * p * 36
    const size = 9 + 25 * p
    ctx.globalAlpha = .55 * (1 - p)
    ctx.fillStyle = i % 2 ? '#ffdeb0' : '#ffafa0'
    ctx.fillRect(x - size / 2, y - size / 2, size, size)
    ctx.fillRect(x - size * .75, y - size / 4, size * 1.5, size * .5)
  }
  ctx.globalAlpha = 1
  glow(ctx, 1053, 278, 62 + 9 * Math.sin(t * 14), '#ffbd3282')
  ctx.fillStyle = '#fffecc'
  ctx.fillRect(1046, 270, 15, 15)
}

function air(ctx, t, weather, night) {
  if (night) {
    for (let i = 0; i < 86; i++) {
      const x = 780 + (i * 127 % 600), y = (i * i * 43) % 198
      ctx.globalAlpha = .56 + .42 * Math.sin(3 * t + i)
      ctx.fillStyle = '#ffe5bb'
      ctx.fillRect(x, y, 2.5, 2.5)
    }
    ctx.globalAlpha = 1
    glow(ctx, 897, 94, 69, '#b0b9ff4d')
    for (let j = -8; j <= 8; j++) {
      const r = Math.round(Math.sqrt(66 - j*j))
      const h = Math.abs(j + 3) > 8 ? r : Math.min(r, 4 - Math.sqrt(64 - (j+3)**2))
      ctx.fillStyle = '#fff2bf'
      ctx.fillRect(897 - r * 3, 94 + j * 3, (r + h) * 3, 3)
    }
  }
  const snow = weather === 'snow'
  const rain = weather === 'rain'
  if (snow || rain || weather === 'fog') {
    ctx.fillStyle = snow ? '#becff323' : rain ? '#28295438' : '#f2dfd14d'
    ctx.fillRect(0, 0, 1536, 512)
  }
  for (let i = 0; i < (rain || snow ? 215 : 32); i++) {
    const x = ((i * 227 + 1620 - t * (weather === 'wind' ? 146 : 62)) % 1540) + Math.sin(i + 5*t) * 8
    const y = (i * 133 + t * (rain ? 677 : snow ? 60 : 36) * (1 + i % 4 / 4)) % 520
    ctx.fillStyle = rain ? '#ccdafa6b' : snow ? '#fff9e9cf' : '#ffca668c'
    const size = 2 + i % 4
    ctx.fillRect(x, y, rain ? 1.5 : size, rain ? 15 : size)
  }
}

export function makeStation(image, night, guests) {
  const plate = stationPlate(image, night)
  return (ctx, t, width, height, focus, weather) => {
    const u = Math.min(1, t / 1.18)
    const speed = (1 - u) ** 2
    const z = 1 - .17 * speed
    const lampX = 1053 + (1840 - 1053) * (1 - z)
    const lampY = 278 + (320 - 278) * (1 - z)
    // Keep the carriage windows in frame a little longer on a return trip.
    const scale = height / 512 * (1 + .12 * u * u)
    const left = Math.min(0, Math.max(width - 1536 * scale,
      width * focus.x - lampX * scale + (guests ? -215 : 90) * speed * scale))
    const top = Math.min(0, Math.max(height - 512 * scale, height * focus.y - lampY * scale))
    ctx.save()
    ctx.translate(left, top)
    ctx.scale(scale, scale)
    ctx.drawImage(plate, 0, 0)
    if (document.documentElement.dataset.theme === 'light') {
      ctx.fillStyle = '#ffecae25'
      ctx.fillRect(0, 0, 1536, 512)
    }
    glow(ctx, 445, 109, 90 + 6 * Math.sin(t * 10), '#ffba424d')
    ctx.save()
    ctx.translate(lampX, lampY)
    ctx.scale(z, z)
    ctx.translate(-1053, -278)
    engine(ctx, image, t, guests, night)
    ctx.restore()
    air(ctx, t, weather, night)
    ctx.restore()
    return { x: left + lampX * scale, y: top + lampY * scale }
  }
}
