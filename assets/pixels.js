// A shared, low-resolution palette keeps the tiny objects legible on the shelf and in the dream.
const ink = '#281629'
const palette = {
  '#': ink, o: '#eb8232', r: '#ae4330', p: '#ffaca0', w: '#fff0c6',
  y: '#ffc663', b: '#599aba', B: '#333057', c: '#acede2', g: '#5ca888', t: '#90452c'
}
const tiles = {
  feather: ['       ww','     wwcw','    wwcwc','   wwccw','  wwccww','  wccww',' wcc w',' wcw',' y'],
  note: ['   yyyyww','   yyyyyy','   y    y','   y    y','   y  yyy',' yyy yyyy','yyyy  yy',' yy'],
  maple: ['    y','   yoy',' o roo o',' yooooryy','  oorooy',' rooryoor','   rt','    t'],
  heart: [' pp   pp','pwwp pppp','pwp ppprr','pppppprrr',' pppprrr','  pporr','   prr','    r'],
  star: ['    w','   wyw','   wyw','wwwyyywww',' yyyyyyy','  yyyyy','  yyoyy',' yo   oy'],
  key: [' yyy','yw wy','y   y',' oyooyyyyyyyyy','  yy      y y','          y y'],
  acorn: ['    t','   tt','  ttttt',' trrrrtt','ttttttttt',' owyooo#',' oyoorr#','  ooor#','   or#'],
  bottle: ['  tt','  cc','  cb',' cwwb','cwwybb','cbyybb','cbbbbB',' bbbB'],
  paw: ['  o   o','  y   y','o   o   o','y  oyo  y','  oyyyo',' oyyyyyo','  oo oo'],
  cat: ['#o        o#','#oo######oo#','#poorooroop#','#oooooooooo#','#o#oooooo#o#','#o#oowwoo#o#','#owwwppwwwo#',' #wwwwwwww#','  ########'],
  rabbit: [' #w  #w',' #wp #wp',' #wp #wp',' #wwwww#','#wwwwwww#','#w#www#w#','#wwwpwww#',' #wwwww#'],
  owl: ['#       #','#ttooot t#','#ottttto#','#wwtttww#','w#wwtww#w',' wwoyoow','  twwwt','   ttt'],
  fox: ['#       #','#o     o#','#pooooop#','#oororoo#',' o#ooo#o',' wwo#oww','  wwwww','   ###'],
  chest: ['  ###########',' #yyyyyyyyyyy#','#yotttttttttoy#','#yotttttttttoy#','###############','#t#tttyyyttt#t#','#o#rrry#yrrr#o#','#o#rrryyyrrr#o#','#y#ttttttttt#y#',' #############'],
  box: ['  y       y',' yyyyyyyyyyy',' #rrryyyrrr#',' #tyyy#yyyt#',' #rrryyyrrr#',' #ttyyyyttt#','  #########']
}

export function rect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
}

export function icon(ctx, name, x, y, scale = 1) {
  tiles[name].forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (palette[row[i]]) rect(ctx, x + i * scale, y + j * scale, scale, scale, palette[row[i]])
    }
  })
}

export function engine(ctx, x, y, t, passengers = []) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  for (let i = 0; i < 5; i++) {
    const age = (t * 1.35 + i / 5) % 1
    ctx.globalAlpha = (1 - age) * .78
    rect(ctx, 39 - age * 36, -37 - age * 19, 5 + 8 * age, 5 + 6 * age, '#ffdab6')
  }
  ctx.globalAlpha = 1
  passengers.forEach((animal, i) => {
    const left = -36 * (i + 1)
    rect(ctx, left, -23, 34, 20, ink)
    rect(ctx, left + 2, -20, 29, 14, '#45848a')
    rect(ctx, left + 4, -18, 25, 8, '#ffbf60')
    icon(ctx, animal, left + 11, -19)
    rect(ctx, left - 1, -25, 36, 4, '#b44c35')
    for (const k of [5, 23]) rect(ctx, left + k, -6, 6, 6, ink)
  })
  rect(ctx, 0, -26, 24, 22, ink)
  rect(ctx, 3, -24, 18, 16, '#bc4935')
  rect(ctx, 5, -22, 13, 10, '#ffca68')
  icon(ctx, 'cat', 6, -21)
  rect(ctx, -2, -29, 28, 4, '#742738')
  rect(ctx, 0, -29, 24, 1, '#ffa949')
  rect(ctx, 22, -18, 28, 14, ink)
  rect(ctx, 24, -16, 24, 10, '#398088')
  rect(ctx, 24, -16, 24, 2, '#93d1af')
  rect(ctx, 29, -17, 3, 12, '#ffb14a')
  rect(ctx, 39, -27, 6, 10, ink)
  rect(ctx, 37, -30, 10, 4, '#c25636')
  rect(ctx, 0, -8, 53, 3, '#e08b39')
  rect(ctx, 49, -15, 4, 5, '#ffef99')
  for (const left of [5, 20, 37]) {
    rect(ctx, left, -8, 9, 8, ink)
    rect(ctx, left + 2, -6, 5, 4, '#d27d48')
    rect(ctx, left + 3 + Math.sin(t * 12) * 2, -5 + Math.cos(t * 12) * 2, 2, 2, '#ffdf89')
  }
  ctx.restore()
}

export function sky(ctx, t, scroll, dawn = 0, moonX = 365) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 225)
  gradient.addColorStop(0, '#151332')
  gradient.addColorStop(.4, '#40366c')
  gradient.addColorStop(.8, '#ae5066')
  gradient.addColorStop(1, '#ffaf62')
  rect(ctx, 0, 0, 480, 270, gradient)
  if (dawn) {
    ctx.globalAlpha = dawn * .6
    rect(ctx, 0, 0, 480, 270, '#ee8954')
    ctx.globalAlpha = 1
  }
  for (let i = 0; i < 84; i++) {
    const x = (i * 157) % 480, y = (i * i * 13 + 29) % 132
    rect(ctx, x, y, 1, 1, '#ffeac5')
    if (Math.sin(i * 43 + t * 1.5) > .96) {
      rect(ctx, x - 2, y, 5, 1, '#ffdf9c')
      rect(ctx, x, y - 2, 1, 5, '#ffdf9c')
    }
  }
  const moonY = 55 + dawn * 48
  for (let row = -19; row <= 19; row++) {
    const width = Math.round(Math.sqrt(380 - row * row))
    rect(ctx, moonX - width, moonY + row, width * 2, 1, '#ffe2ab')
  }
  for (let i = 0; i < 16; i++) {
    const x = (i * 193 - scroll * .03) % 560
    rect(ctx, x, 70 + i % 6 * 12, 30 + i % 4 * 15, 2, '#e5928c66')
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < 480; x += 3) {
      const d = x + scroll * (layer + 1) * .1 + layer * 73
      const y = 119 + layer * 23 + Math.sin(d / 35) * 13 + Math.cos(d / 19) * 8 + Math.sin(d / 3) * 2
      rect(ctx, x, y, 3, 270 - y, ['#69406b', '#472e55', '#272041'][layer])
    }
  }
}

export function village(ctx, t, scroll, snow = false, dawn = 0) {
  sky(ctx, t, scroll, dawn)
  for (let i = 0; i < 32; i++) {
    const x = (i * 21 - scroll * .54 % 672 + 672) % 672 - 70
    const y = 149 + Math.sin(i * 12) * 9
    if (i % 4) {
      const height = 26 + (i * 17) % 46
      rect(ctx, x, y - height / 2, 3, height, '#221935')
      for (let n = 0; n < height / 3; n++) {
        const w = 1 + n * .8 + n % 5
        rect(ctx, x - w / 2, y - height + n * 3, w, 4, n % 5 === 0 && snow ? '#bbabcf' : '#201930')
      }
    } else {
      rect(ctx, x - 15, y - 28, 30, 33, '#5b3040')
      for (let j = 0; j < 16; j++) rect(ctx, x - 4 - j, y - 43 + j, 8 + j * 2, 1, snow ? '#bfb9d8' : '#b8523e')
      for (const dx of [-9, 4]) rect(ctx, x + dx, y - 22, 5, 8, '#ffb75e')
    }
  }
  if (snow) {
    for (let i = 0; i < 90; i++) rect(ctx, (i * 83 + Math.sin(t + i) * 6) % 480, (i * 43 + t * 22) % 270, 2, 2, '#ffece4')
  }
}
