import { engine, icon, rect } from './pixels'

const ink = '#37131a'
const bronze = '#a35020'
const brass = '#ef9c39'
const shine = '#ffe396'

function shadow(ctx, x, y, width) {
  rect(ctx, x - 4, y - 3, width + 12, 6, '#310b1666')
  rect(ctx, x, y - 4, width + 3, 5, '#250b14bb')
}

// The lid, brass bands and feet follow the angle of the book cover.
export function drawChest(ctx) {
  ctx.save()
  ctx.transform(1, .08, 0, 1, 14, 82)
  shadow(ctx, 0, 0, 106)
  rect(ctx, 0, -53, 94, 53, ink)
  rect(ctx, 3, -43, 88, 39, '#80351f')
  rect(ctx, 4, -37, 85, 25, '#ae4d21')
  for (const y of [-30, -19, -9]) {
    rect(ctx, 4, y, 84, 2, '#68231a')
    rect(ctx, 5, y + 2, 69, 1, '#dc7931')
  }
  for (let i = 0; i < 8; i++) {
    rect(ctx, 93 + i * 2, -57 - i, 2, 57, ink)
    rect(ctx, 93 + i * 2, -52 - i, 2, 9, '#803019')
    rect(ctx, 93 + i * 2, -39 - i, 2, 35, '#652220')
    rect(ctx, 93 + i * 2, -44 - i, 2, 2, bronze)
  }
  rect(ctx, 4, -61, 90, 15, ink)
  rect(ctx, 10, -66, 95, 11, ink)
  rect(ctx, 5, -56, 84, 13, '#c16028')
  rect(ctx, 9, -60, 84, 6, '#ed8e38')
  rect(ctx, 14, -63, 89, 3, '#a3421d')
  rect(ctx, 94, -60, 12, 5, '#74251a')
  rect(ctx, 0, -44, 93, 6, ink)
  rect(ctx, 2, -44, 89, 2, brass)
  for (const x of [9, 74]) {
    rect(ctx, x - 2, -57, 13, 55, ink)
    rect(ctx, x, -55, 9, 51, bronze)
    rect(ctx, x, -55, 6, 48, brass)
    rect(ctx, x + 3, -61, 10, 7, shine)
    for (const y of [-50, -32, -10]) rect(ctx, x + 2, y, 3, 3, ink)
  }
  rect(ctx, 35, -48, 22, 24, ink)
  rect(ctx, 38, -46, 16, 19, brass)
  rect(ctx, 38, -46, 16, 4, shine)
  rect(ctx, 43, -40, 6, 6, ink)
  rect(ctx, 44, -34, 4, 4, ink)
  ctx.restore()
}

// Each local origin is a point of contact in the 1983 × 793 attic painting.
function model(ctx) {
  shadow(ctx, -55, 0, 110)
  rect(ctx, -56, -9, 112, 9, ink)
  rect(ctx, -54, -8, 108, 3, brass)
  rect(ctx, -52, -4, 104, 2, '#8b3217')
  ctx.scale(1.8, 1.8)
  engine(ctx, -25, -5, 0, [], false)
}

function bottle(ctx) {
  shadow(ctx, -19, 0, 38)
  rect(ctx, -11, -56, 22, 12, ink)
  rect(ctx, -9, -54, 18, 8, bronze)
  rect(ctx, -9, -54, 14, 3, brass)
  rect(ctx, -10, -45, 20, 14, '#396275')
  rect(ctx, -13, -45, 26, 5, '#ffe3a2')
  rect(ctx, -7, -40, 11, 9, '#93c8bf')
  rect(ctx, -15, -35, 30, 35, ink)
  rect(ctx, -20, -30, 40, 26, ink)
  rect(ctx, -13, -33, 26, 30, '#74bdc7')
  rect(ctx, -18, -28, 36, 22, '#44778b')
  rect(ctx, -12, -31, 8, 3, '#d4f0dc')
  rect(ctx, 6, -33, 6, 5, '#44778b')
  rect(ctx, -15, -23, 30, 16, '#324672')
  rect(ctx, -15, -28, 4, 12, '#fff2c1')
  rect(ctx, 12, -25, 3, 10, '#8cd4db')
  rect(ctx, -11, -6, 20, 2, '#b1e0d7')
  icon(ctx, 'star', -9, -26, 2)
}

function brooch(ctx) {
  // The pin sits on the vertical fold, below the cat's moving paws.
  for (const [r, y, color] of [[20, 0, '#41111bbd'], [18, -3, ink], [16, -3, brass], [13, -3, '#702435']]) {
    for (let i = -r; i <= r; i += 2) {
      const w = Math.round(Math.sqrt(r * r - i * i))
      rect(ctx, -w, i + y, w * 2, 2, color)
    }
  }
  rect(ctx, -7, -19, 12, 2, shine)
  icon(ctx, 'paw', -9, -10, 2)
}

function musicBox(ctx) {
  shadow(ctx, -31, 0, 60)
  rect(ctx, -30, -62, 58, 37, ink)
  rect(ctx, -27, -59, 52, 30, brass)
  rect(ctx, -25, -57, 48, 26, '#872934')
  rect(ctx, -22, -54, 42, 20, '#531d2b')
  icon(ctx, 'note', -10, -52, 2)
  rect(ctx, 28, -18, 12, 3, brass)
  rect(ctx, 38, -25, 3, 10, bronze)
  rect(ctx, 36, -27, 8, 5, shine)
  rect(ctx, -33, -30, 65, 30, ink)
  rect(ctx, -30, -28, 59, 5, bronze)
  for (let x = -23; x < 23; x += 6) rect(ctx, x, -27, 3, 6, shine)
  rect(ctx, -30, -20, 59, 16, '#a23a20')
  rect(ctx, -32, -21, 63, 3, brass)
  rect(ctx, -30, -7, 59, 3, bronze)
  for (const x of [-26, -4, 20]) rect(ctx, x, -17, 5, 10, brass)
  rect(ctx, -4, -16, 5, 4, shine)
}

export function drawSouvenirs(ctx, prizes) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  function place(bit, draw, x, y, slope = 0) {
    if (!(prizes & bit)) return
    ctx.save()
    ctx.transform(1, slope, 0, 1, x, y)
    draw(ctx)
    ctx.restore()
  }
  place(1, model, 843, 525, .02)
  place(2, bottle, 1108, 656)
  place(4, brooch, 1503, 629)
  place(8, musicBox, 1416, 588, .06)
}
