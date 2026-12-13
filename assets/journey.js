import { railway, sea, kingdom, music, tune } from './worlds'
import { engine, icon, rect, village } from './pixels'
import { prizes } from './ticket'

const titles = ['午夜列车', '星空海洋', '猫咪王国', '雨夜音乐小镇']
const descriptions = [
  '天亮前，去三座小站接白兔、猫头鹰和狐狸。每站先收集四颗橡果，再换到乘客所在的轨道。',
  '乘一片枫叶，从杯沿驶向灯塔，带回六颗星星和两封海上的信。',
  '桌子有山那么高，书架一直通到天花板。替橘猫找回五件失物。',
  '还记得下雨时的声音吗？听完一小段，就照着弹一遍。'
]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function createAudio() {
  let audio
  let silent = false
  let background
  const melody = document.querySelector('#melody')
  const sound = document.querySelector('#sound')
  function enable() {
    if (silent || !window.AudioContext) return
    audio ||= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
  }
  function chime(i) {
    if (!audio || silent) return
    const note = audio.createOscillator()
    const gain = audio.createGain()
    const now = audio.currentTime
    note.frequency.value = [392, 493.88, 587.33, 659.25][i]
    gain.gain.setValueAtTime(.001, now)
    gain.gain.exponentialRampToValueAtTime(.1, now + .015)
    gain.gain.exponentialRampToValueAtTime(.001, now + .72)
    note.connect(gain).connect(audio.destination)
    note.start()
    note.stop(now + .74)
  }
  function stop() {
    clearInterval(background)
    background = null
    melody.textContent = '播放音乐盒'
  }
  sound.onclick = () => {
    silent = !silent
    sound.textContent = silent ? '开启声音' : '静音'
    enable()
  }
  sound.textContent = '静音'
  melody.onclick = () => {
    if (background) return stop()
    silent = false
    sound.textContent = '静音'
    enable()
    let index = 0
    const phrase = [...tune, 3, 2, 1, 0, 2, 1, 0, null]
    function play() {
      if (document.hidden) return
      const pitch = phrase[index++ % phrase.length]
      if (pitch !== null) chime(pitch)
    }
    play()
    background = setInterval(play, 490)
    melody.textContent = '停下音乐盒'
  }
  return { enable, chime, stop }
}

export function createJourney(album) {
  const dialog = document.querySelector('#dream')
  const title = dialog.querySelector('h2')
  const canvas = dialog.querySelector('#world')
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  const board = dialog.querySelector('#interlude')
  const pad = dialog.querySelector('#pad')
  const guide = dialog.querySelector('#guide')
  const stats = dialog.querySelector('#score')
  const pause = dialog.querySelector('#pause')
  const audio = createAudio()
  const held = new Set()
  const games = [railway, sea, kingdom, music]
  let current, running, paused, frame, last, elapsed
  let earned = false

  function message(heading, body, actions) {
    running = null
    held.clear()
    cancelAnimationFrame(frame)
    pause.hidden = true
    pad.replaceChildren()
    board.hidden = false
    board.querySelector('strong').textContent = heading
    board.querySelector('p').textContent = body
    guide.textContent = '阁楼入梦之后'
    stats.textContent = ''
    const choices = board.querySelector('div')
    choices.replaceChildren()
    for (const [text, action] of actions) {
      const button = document.createElement('button')
      button.textContent = text
      button.onclick = action
      choices.append(button)
    }
    choices.firstChild.focus({ preventScroll: true })
  }

  function hub() {
    title.textContent = '橡果站'
    village(ctx, 1, 300, true)
    engine(ctx, 224, 237, 0, ['rabbit', 'owl', 'fox'])
    const choices = [1, 2, 3].map(i => [
      (album.state.prizes & (1 << i) ? '★ ' : '') + titles[i], () => intro(i)
    ])
    choices.push(['再乘列车', () => intro(0)])
    message('三条岔路', '白兔去海边，狐狸爬书架，猫头鹰去听雨。你呢？', choices)
  }

  function intro(index) {
    current = index
    title.textContent = titles[index]
    const options = [['出发', () => start(index)]]
    if (album.state.prizes) options.push(['回车站', hub])
    village(ctx, 0, 0)
    engine(ctx, 212, 239, 0)
    const checkpoint = index === 0 && album.state.stops % 3 ? '已接到 ' + album.state.stops + ' 位乘客。' : ''
    message(titles[index], checkpoint + descriptions[index], options)
  }

  function win() {
    const first = !(album.state.prizes & (1 << current))
    album.state.prizes |= 1 << current
    album.save()
    earned ||= first
    audio.chime(3)
    const complete = album.state.prizes === 15
    const text = complete
      ? '火车在窗外鸣了两声。日记第六页的背面，多了一段橘猫写给你的结局。'
      : ['乘客们都到站了。日记后面那摞书上，多了一辆小火车。', '灯塔亮了。两封信和星星一起住进了咖啡杯旁的瓶子。', '橘猫送你一枚爪印徽章，已经别在窗台的毯子上了。', '雨停了。窗台上的音乐盒记住了你的旋律，打开收藏盒就能再听一遍。'][current]
    message((first ? '获得' : '再遇') + prizes[current], text, [['去橡果站', hub], ['带回阁楼', () => dialog.close()]])
  }

  function press(i) {
    if (!running || paused || held.has(i) || !pad.children[i]) return
    held.add(i)
    running.down?.(i)
  }
  function controls(labels, explanation) {
    guide.textContent = explanation
    pad.replaceChildren()
    for (const [i, label] of labels.entries()) {
      const button = document.createElement('button')
      button.textContent = label
      button.onpointerdown = event => {
        button.setPointerCapture(event.pointerId)
        press(i)
      }
      button.onlostpointercapture = () => held.delete(i)
      button.onclick = event => {
        if (!event.detail) {
          press(i)
          held.delete(i)
        }
      }
      pad.append(button)
    }
  }
  function tick(now) {
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000))
    last = now
    elapsed += dt
    running.step(dt, elapsed)
    if (!running || paused) return
    running.draw(elapsed)
    frame = requestAnimationFrame(tick)
  }
  function start(index) {
    audio.enable()
    board.hidden = true
    pause.hidden = false
    pause.textContent = '暂停'
    paused = false
    elapsed = 0
    last = performance.now()
    running = games[index]({
      album, ctx, controls, held, buttons: pad.children, chime: audio.chime, win,
      score(text) { if (stats.textContent !== text) stats.textContent = text },
      retry(heading, text) { message(heading, text, [['再试一次', () => start(index)]]) }
    })
    dialog.focus({ preventScroll: true })
    frame = requestAnimationFrame(tick)
  }
  function togglePause() {
    if (!running) return
    paused = !paused
    held.clear()
    pause.textContent = paused ? '继续' : '暂停'
    if (paused) cancelAnimationFrame(frame)
    else {
      dialog.focus({ preventScroll: true })
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  pause.onclick = togglePause
  dialog.querySelector('#leave').onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    held.clear()
    running = null
    if (earned) album.open()
    earned = false
  }
  function onBlur() {
    if (running && !paused) togglePause()
  }
  window.addEventListener('blur', onBlur)
  document.addEventListener('visibilitychange', () => { if (document.hidden) onBlur() })
  function keyIndex(event) {
    if (current === 3) return ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyR'].indexOf(event.code)
    if (current === 0) return ['Space', 'ArrowRight'].indexOf(event.code)
    return ['ArrowLeft', 'ArrowRight', 'Space'].indexOf(event.code)
  }
  dialog.onkeydown = event => {
    if (!running) return
    if (event.code === 'KeyP' && !event.repeat) togglePause()
    const index = keyIndex(event)
    if (index < 0 || (event.code === 'Space' && event.target.closest('header button'))) return
    event.preventDefault()
    if (!event.repeat) press(index)
  }
  dialog.onkeyup = event => held.delete(keyIndex(event))
  function position(event) {
    const bounds = canvas.getBoundingClientRect()
    return { x: (event.clientX - bounds.left) * 480 / bounds.width, y: (event.clientY - bounds.top) * 270 / bounds.height }
  }
  canvas.onpointerdown = event => {
    if (running && !paused) running.tap?.(position(event))
  }
  canvas.onpointermove = event => {
    if (running && !paused) running.move?.(position(event))
  }

  return function boardTrain() {
    audio.stop()
    audio.enable()
    dialog.showModal()
    if (album.state.prizes) hub()
    else intro(0)
  }
}

// The platform starts inside the tapestry before the camera follows the train.
export function depart(room, board) {
  const canvas = room.querySelector('#departure')
  if (!canvas.hidden) return
  if (reduced.matches) return board()
  const attic = room.closest('.attic')
  attic.classList.add('dreaming')
  canvas.hidden = false
  const ctx = canvas.getContext('2d')
  const start = performance.now()
  function animate(now) {
    const t = (now - start) / 1000
    ctx.clearRect(0, 0, 660, 264)
    rect(ctx, 0, 0, 660, 264, 'rgba(17,8,35,' + Math.min(.76, t * .45) + ')')
    const end = Math.min(551, 343 + Math.max(0, t - .55) * 118)
    for (let x = 340; x < end; x += 4) {
      const y = 76 + 101 * Math.sin((x - 340) / 211 * Math.PI / 2)
      rect(ctx, x, y, 4, 5, '#ac5841')
      rect(ctx, x - 1, y, 6, 2, '#ffdd74')
    }
    const glow = ctx.createRadialGradient(343, 66, 4, 343, 66, 53)
    glow.addColorStop(0, '#ffef9b')
    glow.addColorStop(1, '#ffbd4100')
    rect(ctx, 290, 13, 106, 106, glow)
    icon(ctx, 'acorn', 330 + Math.sin(t * 23) * 2, 51, 3)
    if (t > 1.25) {
      const progress = Math.min(1, (t - 1.25) / 2.6)
      const angle = progress * Math.PI / 2
      ctx.save()
      ctx.translate(343 + 208 * progress, 76 + 101 * Math.sin(angle))
      ctx.rotate(Math.atan(.75 * Math.cos(angle)))
      const scale = .16 + progress * 1.25
      ctx.scale(scale, scale)
      engine(ctx, -23, 0, t)
      ctx.restore()
    }
    if (t < 4) requestAnimationFrame(animate)
    else {
      attic.classList.remove('dreaming')
      canvas.hidden = true
      board()
    }
  }
  requestAnimationFrame(animate)
}
