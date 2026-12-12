import { rect, sky, engine, icon, village } from './pixels'

const clamp = (x, low, high) => Math.max(low, Math.min(high, x))

export function railway(game) {
  const { ctx, album } = game
  const passengers = ['rabbit', 'owl', 'fox']
  const stops = ['红枫林', '山谷桥', '初雪镇']
  const animals = ['白兔', '猫头鹰', '狐狸']
  let stop = album.state.stops % 3
  let lane = 0
  let trainY = 172
  let distance = 0
  let deadline = 180
  let nuts = 0
  let passed = 0
  let notice = ''
  let noticeTime = 0
  let track
  function newTrack() {
    track = Array.from({ length: 8 }, (_, i) => ({
      x: 438 + 264 * i,
      lane: i === 7 ? stop % 2 : Math.floor(Math.random() * 2)
    }))
    distance = nuts = passed = 0
  }
  newTrack()
  game.controls(['切换轨道', '按住加速'], '接住至少 4 颗橡果，再驶入乘客站台。点画面或按空格换轨。')
  function step(dt) {
    deadline -= dt
    if (deadline <= 0) {
      game.retry('天亮了', '已保留抵达的车站。再搭一班夜车吧。')
      return
    }
    distance += dt * (game.held.has(1) ? 190 : 74)
    trainY += clamp(172 + lane * 52 - trainY, -dt * 205, dt * 205)
    noticeTime -= dt
    const target = track[passed]
    const y = 172 + target.lane * 52
    if (target.x - distance <= 135) {
      const aligned = Math.abs(y - trainY) < 22
      passed++
      if (passed < track.length) {
        if (aligned) {
          nuts++
          game.chime(2)
        }
      } else {
        if (aligned && nuts >= 4) {
          stop++
          album.state.stops = Math.max(album.state.stops, stop)
          if (stop === 3) {
            game.win()
            return
          }
          album.save()
          game.chime(3)
          notice = animals[stop - 1] + '上车了'
        } else notice = nuts < 4 ? '橡果不够，绕行一圈' : '错过站台，绕行一圈'
        noticeTime = 2.3
        newTrack()
      }
    }
    game.score(stops[stop] + '　橡果 ' + nuts + (nuts >= 4 ? ' ✓　' : '/4　') + (noticeTime > 0 ? notice :
      '接' + animals[stop] + '　天亮前 ' + Math.ceil(deadline) + ' 秒'))
  }
  function draw(t) {
    village(ctx, t, distance, stop === 2, clamp(1 - deadline / 60, 0, 1))
    if (stop === 1) {
      for (let i = 0; i < 6; i++) rect(ctx, i * 103 - distance % 103, 177, 15, 93, '#704052')
    }
    if (stop === 0) {
      for (let i = 0; i < 6; i++) {
        const x = (i * 117 + 702 - distance * .72 % 702) % 702 - 68
        rect(ctx, x, 113, 5, 55, '#42182e')
        for (let j = 0; j < 8; j++) {
          const w = 7 + j * 3
          rect(ctx, x + 2 - w, 82 + j * 7 + Math.sin(i) * 7, w * 2, 9,
            ['#ee8532', '#d9662c', '#be4425', '#92273a'][Math.floor(j / 2)])
        }
      }
      for (let i = 0; i < 20; i++) {
        rect(ctx, 480 - (i * 53 + distance * .6) % 490, (i * 21 + t * 15) % 240, 5, 3, '#fa953a')
      }
    }
    for (const y of [172, 224]) {
      for (let i = 0; i < 43; i++) rect(ctx, i * 12 - distance % 12, y - 1, 6, 9, '#a46041')
      rect(ctx, 0, y, 480, 2, '#ebaf78')
      rect(ctx, 0, y + 6, 480, 2, '#754654')
      rect(ctx, 0, y + 8, 480, 3, '#1b112e')
    }
    for (let i = passed; i < track.length; i++) {
      const x = track[i].x - distance
      if (x > 510) break
      const y = 172 + track[i].lane * 52
      if (i === 7) {
        rect(ctx, x - 21, y - 3, 43, 4, '#f9b45a')
        rect(ctx, x - 19, y - 39, 4, 36, '#ad5434')
        rect(ctx, x - 24, y - 40, 47, 6, '#f97843')
        icon(ctx, passengers[stop], x - 9, y - 25, 2)
      } else icon(ctx, 'acorn', x - 9, y - 24 + Math.sin(t * 4) * 2, 2)
    }
    engine(ctx, 89, trainY, t, passengers.slice(0, stop))
    rect(ctx, 16, 251, 448, 3, '#623850')
    rect(ctx, 16, 251, 448 * (stop + distance / 2151) / 3, 3, '#ffc463')
  }
  return { step, draw, down(i) { if (i === 0) lane = 1 - lane }, tap() { lane = 1 - lane } }
}

export function sea(game) {
  const { ctx } = game
  let x = 240, aim = 240, stars = 0, bottles = 0, drift = 0, splash = 0
  let message = 0, arrival = 0
  let item = 0
  const drops = []
  const letters = ['“海的尽头，有盏灯在等你。”', '“今晚捞到的星光，分给窗台一半。”']
  game.controls(['向左吹', '向右吹'], '拖动控风，或按住左右键。收集 6 颗星和 2 个瓶子，绕开漩涡。')
  function step(dt) {
    drift += dt
    splash -= dt
    message -= dt
    if (arrival) {
      arrival += dt
      x += (240 - x) * dt * 3
      if (arrival >= 2.4) game.win()
      return
    }
    const direction = Number(game.held.has(1)) - Number(game.held.has(0))
    if (direction) aim = clamp(aim + direction * 215 * dt, 24, 456)
    x += clamp(aim - x, -dt * 192, dt * 192)
    if (drift >= item * 1.65) {
      const needsBottle = bottles < 2 && (item % 4 === 2 || stars >= 6)
      const type = item % 4 === 3 ? 'whirl' : needsBottle ? 'bottle' : 'star'
      drops.push({ type, x: 44 + Math.random() * 392, y: 92 })
      item++
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i]
      drop.y += dt * 52
      if (drop.y > 280) { drops.splice(i, 1); continue }
      if (Math.hypot(x - drop.x, drop.y - 218) > 24) continue
      drops.splice(i, 1)
      if (drop.type === 'whirl') {
        splash = 1
        aim = x > 240 ? x - 95 : x + 95
        stars = Math.max(0, stars - 1)
        game.chime(0)
      } else {
        if (drop.type === 'star') stars = Math.min(6, stars + 1)
        else { bottles++; message = 2.8 }
        game.chime(3)
      }
    }
    game.score('星星 ' + stars + '/6　漂流瓶 ' + bottles + '/2' +
      (message > 0 ? '　' + letters[bottles - 1] : splash > 0 ? '　卷进漩涡了' : ''))
    if (stars === 6 && bottles === 2) {
      drops.length = 0
      arrival = dt
      game.score('灯塔亮了，船靠岸了。　' + letters[1])
    }
  }
  function draw(t) {
    sky(ctx, t, 0)
    rect(ctx, 0, 91, 480, 180, '#162349')
    for (let i = 0; i < 45; i++) {
      const width = 10 + Math.sin(i * 7 + t * 4) * 9 + i * .44
      const x = 365 + Math.cos(i * 5 + t * 2) * 10 - width / 2
      rect(ctx, x, 93 + i * 4, width, 1, i < 11 ? '#f9c98e9c' : '#9596e55c')
    }
    for (let i = 0; i < 122; i++) {
      const y = (i * 29 + t * 24) % 180
      rect(ctx, (i * 73 + Math.sin(i + t) * 7) % 480, y + 91, 3 + y / 8, 1, i % 3 ? '#355083' : '#576497')
    }
    rect(ctx, 222, 86, 36, 7, '#513653')
    rect(ctx, 235, 58, 12, 30, '#ffd398')
    rect(ctx, 235, 69, 12, 6, '#bc5040')
    rect(ctx, 231, 52, 20, 6, '#e06c35')
    rect(ctx, 235, 47, 12, 5, '#fff499')
    rect(ctx, 233, 45, 16, 3, '#611f39')
    if (arrival) {
      const beacon = ctx.createRadialGradient(241, 50, 3, 241, 50, 65)
      beacon.addColorStop(0, '#fffac2')
      beacon.addColorStop(1, '#ffb24600')
      rect(ctx, 176, 0, 130, 115, beacon)
    }
    for (let j = 0; j < 80; j++) {
      const offset = Math.sin(t * 1.4) * j * 3
      rect(ctx, 240 + offset, 49 - j * .08, 4, 3 + j * .15, '#ffd7901a')
    }
    for (const drop of drops) {
      if (drop.type !== 'whirl') icon(ctx, drop.type, drop.x - 9, drop.y - 8, 2)
      else {
        for (let i = 0; i < 45; i++) {
          const a = i * .38 + t * 4
          rect(ctx, drop.x + Math.cos(a) * i * .48, drop.y + Math.sin(a) * i * .27, 4, 2, '#a289be')
        }
      }
    }
    const bob = Math.sin(t * 3) * (splash > 0 ? 8 : 2)
    ctx.save()
    const progress = Math.min(1, arrival / 2.2)
    ctx.translate(x, 220 - 120 * progress)
    ctx.scale(1 - progress * .6, 1 - progress * .6)
    ctx.translate(-x, -220)
    for (let j = 0; j < 8; j++) {
      const w = 19 + Math.sin(j + t * 5) * 6 + j * 2
      for (const side of [-1, 1]) rect(ctx, x + side * w - 4, 225 + j * 3, 8, 1, '#85b5ce88')
    }
    for (let i = 0; i < 10; i++) rect(ctx, x - 21 + i, 221 + bob + i, 42 - i * 2, 1, i < 3 ? '#ffbf4c' : '#c75130')
    icon(ctx, 'cat', x - 12, 203 + bob, 2)
    rect(ctx, x - 9, 201 + bob, 18, 5, '#f4f4d7')
    rect(ctx, x - 7, 206 + bob, 14, 2, '#27273a')
    rect(ctx, x - 25, 222 + bob, 5, 4, '#ff742c')
    rect(ctx, x + 21, 222 + bob, 6, 3, '#ff742c')
    rect(ctx, x + 14, 199 + bob, 2, 23, '#d47332')
    icon(ctx, 'maple', x + 7, 188 + bob, 2)
    ctx.restore()
  }
  const steer = point => { aim = clamp(point.x, 24, 456) }
  return { step, draw, move: steer, tap: steer }
}

export function kingdom(game) {
  const { ctx } = game
  const ledges = [
    [0,246,480], [94,207,67], [199,165,64], [314,128,58],
    [385,82,62], [204,59,84]
  ]
  const treasures = ['maple', 'key', 'feather', 'bottle', 'paw']
  const collected = new Set()
  let x = 33, y = 246, vy = 0, standing = 0, buffered = 0
  game.controls(['左移', '右移', '跳跃'], '左右移动，空格跳跃。找齐 5 件失物，搭枫叶去够最高的书架。')
  function step(dt, time) {
    const prev = ledges[3][0]
    ledges[3][0] = 307 + Math.sin(time * 1.4) * 28
    if (standing === 3) x += ledges[3][0] - prev
    x = clamp(x + (Number(game.held.has(1)) - Number(game.held.has(0))) * 172 * dt, 12, 468)
    if (standing >= 0 && buffered > 0) {
      vy = -259
      buffered = 0
      standing = -1
      game.chime(1)
    }
    buffered -= dt
    const before = y
    vy += 477 * dt
    y += vy * dt
    standing = -1
    for (const [i, [left, top, width]] of ledges.entries()) {
      if (x < left - 7 || x > left + width + 7 || before > top || y < top) continue
      y = top
      vy = 0
      standing = i
      if (i && !collected.has(i) && Math.abs(x - left - width / 2) < 23) {
        collected.add(i)
        game.chime(3)
      }
    }
    game.score('书架上的失物　' + collected.size + ' / 5')
    if (collected.size === 5) game.win()
  }
  function draw(t) {
    rect(ctx, 0, 0, 480, 270, '#32182b')
    for (let i = 0; i < 18; i++) {
      rect(ctx, i * 29, 0, 26, 270, i % 2 ? '#452133' : '#3e1a2b')
      rect(ctx, i * 29, 0, 2, 270, '#532337')
    }
    rect(ctx, 19, 80, 104, 76, '#774036')
    rect(ctx, 24, 85, 94, 66, '#343162')
    for (let i = 0; i < 16; i++) rect(ctx, 27 + i * 37 % 90, 89 + i * 23 % 59, 1, 1, '#ffdc9f')
    rect(ctx, 68, 85, 5, 66, '#774036')
    rect(ctx, 24, 118, 94, 4, '#774036')
    rect(ctx, 14, 154, 114, 6, '#9b583d')
    icon(ctx, 'star', 85, 96, 2)
    for (let i = 0; i < 8; i++) {
      const left = 375 + (i % 3) * 4, top = 237 - i * 15
      rect(ctx, left, top, 100, 14, ['#9d3039','#3f6560','#a54e2b'][i % 3])
      rect(ctx, left + 1, top + 1, 99, 2, '#ffcb734d')
      rect(ctx, left + 30, top + 6, 38, 2, '#ffcb73a8')
      for (const dx of [7,11,87,91]) rect(ctx, left + dx, top, 2, 14, '#f4bc799c')
    }
    for (let i = 0; i < 25; i++) {
      const x = 7 + i * 19
      const y = 12 + Math.sin(i * Math.PI / 8) * 8
      rect(ctx, x - 9, y, 20, 1, '#865347')
      if (i % 2) {
        rect(ctx, x, y, 3, 4, '#eda85b')
        rect(ctx, x - 2, y + 4, 7, 5, '#ffb23c44')
        rect(ctx, x, y + 4, 3, 3, '#ffe893')
      }
    }
    for (const [i, [left, top, width]] of ledges.entries()) {
      if (i === 3) {
        for (let j = 0; j < 3; j++) icon(ctx, 'maple', left + 18 * j, top - 3, 3)
      } else {
        rect(ctx, left, top, width, 13, '#884336')
        rect(ctx, left, top, width, 3, '#f4ae5c')
        rect(ctx, left + 7, top + 13, width - 14, 4, '#240e21')
      }
      if (i && !collected.has(i)) icon(ctx, treasures[i - 1], left + width / 2 - 9, top - 24 + Math.sin(t * 3) * 3, 2)
    }
    rect(ctx, x - 10, y - 10, 20, 10, '#e28332')
    rect(ctx, x - 16, y - 9, 8, 4, '#e28332')
    rect(ctx, x - 17, y - 14, 4, 7, '#ffbd64')
    icon(ctx, 'cat', x - 12, y - 25, 2)
  }
  return { step, draw, down(i) { if (i === 2) buffered = .14 } }
}

export const tune = [0, 2, 1, 3, 2, 0, 1, 2]

export function music(game) {
  const { ctx } = game
  const scene = document.querySelector('.scene')
  const objects = [[961,546,125,125], [571,359,198,198], [626,516,291,291], [1368,86,405,405]]
  const names = ['咖啡', '台灯', '日记', '窗户']
  let length = 3, count = 0, playing = true, timer = .35, active = -1
  game.controls([...names, '重听'], '记住亮起的顺序，依次轻触物件。也可用数字键 1 到 4。')
  function replay() {
    count = 0
    timer = .6
    active = -1
    playing = true
  }
  function play(i) {
    active = i
    game.chime(i)
    timer = .62
  }
  function down(i) {
    if (i === 4) return replay()
    if (playing) return
    if (i !== tune[count]) {
      replay()
      timer = 1.5
      return
    }
    play(i)
    count++
    if (count === length) {
      if (length === tune.length) return game.win()
      length++
      replay()
      timer = 1.2
    }
  }
  function step(dt) {
    timer -= dt
    if (timer < .22) active = -1
    if (playing && timer <= 0) {
      if (count < length) play(tune[count++])
      else { playing = false; count = 0 }
    }
    game.score('第 ' + (length - 2) + ' / 6 段　' + (playing ? (timer > 1.2 ? '再听一次' : '听雨声') : '轮到你了') + '　' + count + ' / ' + length)
    for (let i = 0; i < 4; i++) game.buttons[i].classList.toggle('lit', i === active)
  }
  function draw(t) {
    village(ctx, t, 0)
    for (let i = 0; i < 40; i++) rect(ctx, i * 67 % 480, (i * 19 + t * 135) % 270, 1, 8, '#efeeff77')
    objects.forEach(([x, y, w, h], i) => {
      const left = 36 + i * 106
      rect(ctx, left - 4, 85, 96, 112, active === i ? '#ffdc73' : '#82403e')
      rect(ctx, left, 89, 88, 104, '#321929')
      ctx.drawImage(scene, x, y, w, h, left + 4, 93, 80, 80)
      if (active === i) {
        rect(ctx, left + 4, 93, 80, 80, '#ffdf6760')
        icon(ctx, 'note', left + 36, 57, 2)
      }
      rect(ctx, left + 8, 180, 72, 5, active === i ? '#ffeaa0' : '#ac5840')
    })
    for (let i = 0; i < length; i++) rect(ctx, 240 - 10 * length + 20 * i, 222, 13, 6, i < count ? '#ffd36d' : '#705071')
  }
  return { step, draw, down, tap({x,y}) {
    const i = Math.floor((x - 27) / 106)
    if (i >= 0 && i < 4 && y > 80 && y < 200) down(i)
  } }
}
