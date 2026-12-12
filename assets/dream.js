import { createAlbum } from './ticket'
import { createJourney, depart } from './journey'
import { icon } from './pixels'

const clues = [
  ['feather', '羽毛', '晴天的晨曦里，麻雀才肯露面。'],
  ['note', '音符', '下雨的时候，试着把窗户打开。'],
  ['maple', '枫叶', '微风吹过，给这一页夹上枫叶。'],
  ['heart', '爱心', '黄昏，碰一碰咖啡杯再来读。'],
  ['star', '星星', '等到深夜，替小猫关掉台灯。']
]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function stamp(name) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 11
  canvas.setAttribute('aria-hidden', 'true')
  icon(canvas.getContext('2d'), name, 1, 1)
  return canvas
}

export function setupDream(room, effects, deskView) {
  const journal = document.querySelector('#journal')
  const letter = document.querySelector('#letter')
  const hint = document.querySelector('#letter-hint')
  const acorn = document.querySelector('#letter-acorn')
  const tapestry = room.querySelector('.tapestry')
  const imprint = journal.querySelector('#imprint')
  const sixth = journal.querySelector('#sixth')
  const next = journal.querySelector('#next')
  const puzzle = journal.querySelector('#riddle')
  const secret = journal.querySelector('#secret')
  const album = createAlbum(sync)
  const { state, save } = album
  const board = createJourney(album)
  let coffeeAtSunset = false
  let bookmark = -1
  try { bookmark = Number(localStorage.getItem('kenio-bookmark') || -1) } catch {}
  let page = 0
  let answer = []
  const phase = () => document.documentElement.dataset.phase
  const ready = () => state.boarded || (state.key && phase() === 'midnight' && effects.open && !effects.lamp && bookmark === 4)

  function sparkle(element) {
    if (reduced.matches) return
    element.animate([
      { filter: 'brightness(1)' },
      { filter: 'brightness(1.4) drop-shadow(0 0 10px #ffbf40)' },
      { filter: 'brightness(1)' }
    ], { duration: 1050 })
  }

  function sync() {
    const canBoard = Boolean(ready())
    tapestry.classList.toggle('ready', canBoard)
    acorn.classList.toggle('ready', canBoard)
    tapestry.setAttribute('aria-label', canBoard ? '用金钥匙打开橡果' : '打开橡果挂毯上的信')
    hint.hidden = !state.key
    hint.textContent = canBoard ? '橡果在发光。碰一碰它。' : '第五页夹上枫叶，深夜开窗、关灯，橡果就会亮。'
    puzzle.hidden = Boolean(state.key)
    secret.hidden = !state.key
    if (state.prizes === 15) {
      journal.querySelector('#route-hint').textContent = '列车驶过最后一个弯。我在窗台醒来，枕边有一粒带着海盐的橡果。原来你也记得这个梦。下一次，换我来接你。'
    } else if (state.boarded) {
      journal.querySelector('#route-hint').textContent = '挂毯里的橡果一直亮着。下一班车等你来。'
    }
    if (state.clues === 31 && page === 4) {
      next.disabled = false
      next.classList.add('revealed')
    }
  }

  function collect(index, marked) {
    page = index
    bookmark = marked
    imprint.replaceChildren()
    next.classList.remove('revealed')
    if (index < 5) {
      const match = [
        phase() === 'dawn' && effects.weather === 'sun',
        effects.weather === 'rain' && effects.open,
        effects.weather === 'wind' && marked === 2,
        phase() === 'sunset' && coffeeAtSunset,
        phase() === 'midnight' && !effects.lamp
      ][index]
      const [symbol, name, tip] = clues[index]
      const bit = 1 << index
      if (match && !(state.clues & bit)) {
        state.clues |= bit
        save()
        sparkle(imprint)
        if (state.clues === 31) sparkle(next)
      }
      const found = Boolean(state.clues & bit)
      imprint.classList.toggle('found', found)
      if (found) {
        imprint.append(stamp(symbol), name + '印记　' + (state.clues === 31 ? '第五页后面有光。' : '纸上留下了一点金粉。'))
      } else imprint.textContent = tip
    }
    sync()
    return state.clues === 31
  }

  const order = [4, 1, 0, 3, 2]
  const seals = puzzle.querySelector('#seals')
  const lock = puzzle.querySelector('#lock')
  for (const [index, [symbol, name]] of clues.entries()) {
    const button = document.createElement('button')
    button.append(stamp(symbol), name)
    button.onclick = () => {
      if (order[answer.length] !== index) {
        answer = []
        for (const item of seals.children) item.disabled = false
        lock.textContent = '门轻轻响了一下。再从星星开始吧。'
        return
      }
      answer.push(index)
      button.disabled = true
      lock.textContent = answer.map(i => clues[i][1]).join(' · ')
      if (answer.length !== order.length) return
      state.key = 1
      save()
      sync()
      if (!reduced.matches) {
        for (const [i, [name]] of clues.entries()) {
          const mark = stamp(name)
          sixth.append(mark)
          mark.className = 'flying-seal'
          const animation = mark.animate([
            { transform: 'translate(' + (i - 2) * 37 + 'px,80px)' },
            { transform: 'translate(0,-25px) rotate(360deg)', opacity: 0 }
          ], { duration: 850, fill: 'forwards' })
          animation.onfinish = () => mark.remove()
        }
        sparkle(secret)
      }
      secret.querySelector('button').focus()
    }
    seals.append(button)
  }
  icon(secret.querySelector('canvas').getContext('2d'), 'key', 2, 3, 3)
  journal.querySelector('#find-acorn').onclick = () => {
    journal.close()
    deskView(matchMedia('(max-width: 680px)').matches)
    sparkle(tapestry)
    tapestry.focus({ preventScroll: true })
  }
  function launch() {
    if (!ready()) return false
    if (letter.open) letter.close()
    if (!state.boarded) {
      state.boarded = 1
      save()
    }
    deskView(matchMedia('(max-width: 680px)').matches)
    depart(room, () => {
      deskView(false)
      board()
    })
    return true
  }
  acorn.onclick = () => { if (!launch()) sparkle(acorn) }
  const watcher = new MutationObserver(() => {
    if (phase() !== 'sunset') coffeeAtSunset = false
    sync()
  })
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-phase'] })
  sync()
  return {
    collect, launch, sync,
    coffee() { coffeeAtSunset = phase() === 'sunset' }
  }
}
