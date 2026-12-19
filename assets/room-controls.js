import { setupDream } from './dream'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const explorer = document.querySelector('#explorer')
const journal = document.querySelector('#journal')
const letter = document.querySelector('#letter')
const phases = { dawn: '清晨', light: '白天', sunset: '黄昏', dark: '夜晚', midnight: '深夜' }

function read(key) {
  try { return localStorage.getItem('kenio-' + key) } catch { return null }
}

function save(key, value) {
  try { localStorage.setItem('kenio-' + key, value) } catch {}
}

function prepareLetter() {
  const last = Number(read('last-visit'))
  const phase = phases[read('last-light')]
  const greeting = last > 0 && last <= Date.now() && phase
    ? '又见面啦。上次你来的时候是' + new Date(last).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' }) + '，阁楼里还是' + phase + '的光。'
    : '欢迎你第一次推开阁楼的门。能在橡果后面找到这封信，你一定很善于发现小秘密。'
  letter.querySelector('#welcome').textContent = greeting
  save('last-visit', Date.now())
  save('last-light', document.documentElement.dataset.phase)
}

function prepareJournal(dream) {
  const pages = [...journal.querySelectorAll('article')]
  const previous = journal.querySelector('#previous')
  const next = journal.querySelector('#next')
  const bookmark = journal.querySelector('#bookmark')
  let marked = Number(read('bookmark') || -1)
  if (!Number.isInteger(marked) || marked < 0 || marked >= pages.length - 1) marked = -1
  let page = 0
  let total = pages.length - 1
  function show(index) {
    if (!pages[index] || index >= total) return
    const direction = Math.sign(index - page)
    page = index
    pages.forEach((entry, i) => { entry.hidden = i !== page })
    previous.disabled = page === 0
    total = dream.collect(page, marked) ? pages.length : pages.length - 1
    next.disabled = page === total - 1
    bookmark.hidden = page === pages.length - 1
    bookmark.setAttribute('aria-pressed', marked === page)
    bookmark.lastChild.textContent = marked === page ? '取下枫叶' : '夹上枫叶'
    journal.querySelector('#folio').textContent = (page + 1) + ' / ' + total
    if (direction && !reduced.matches) {
      pages[page].animate([
        { opacity: .3, transform: 'perspective(600px) rotateY(' + direction * -60 + 'deg)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 320, easing: 'ease-out' })
    }
  }
  bookmark.onclick = () => {
    marked = marked === page ? -1 : page
    save('bookmark', marked)
    show(page)
  }
  next.onclick = () => show(page + 1)
  previous.onclick = () => show(page - 1)
  journal.onkeydown = event => {
    if (event.key === 'ArrowLeft') previous.click()
    if (event.key === 'ArrowRight') next.click()
  }
  let startX
  journal.ontouchstart = event => { startX = event.touches[0].clientX }
  journal.ontouchend = event => {
    const delta = event.changedTouches[0].clientX - startX
    if (Math.abs(delta) > 50) show(page - Math.sign(delta))
  }
  return () => {
    journal.showModal()
    show(pages[marked] ? marked : 0)
  }
}

export function setupControls(attic, effects) {
  const room = attic.querySelector('.room')
  const explore = attic.querySelector('#explore')
  const mobile = matchMedia('(max-width: 539px), (max-width: 680px) and (max-aspect-ratio: 4/3)')
  const dream = setupDream(room, effects, deskView)
  const openJournal = prepareJournal(dream)
  prepareLetter()
  const weatherButtons = [...explorer.querySelectorAll('.weather-options button')]
  const weatherTitle = explorer.querySelector('h3')
  let weather = read('weather')
  if (!weatherButtons.some(button => button.value === weather)) weather = 'auto'

  function updateWeather() {
    const now = new Date()
    const hour = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours()) / 3600000)
    const climate = ['sun', 'wind', 'rain', 'fog', 'sun', 'snow', 'wind']
    const actual = weather === 'auto' ? climate[hour % climate.length] : weather
    for (const button of weatherButtons) {
      button.setAttribute('aria-pressed', weather === button.value)
      if (actual === button.value) {
        weatherTitle.textContent = '窗外 · ' + button.textContent
        document.querySelector('#weather-label').textContent = ' · ' + button.textContent
      }
    }
    effects.setWeather(actual)
  }

  function deskView(on) {
    on = on && mobile.matches
    attic.classList.toggle('desk-view', on)
    explore.querySelector('span').textContent = on ? '回到窗边' : '探索阁楼'
    explore.setAttribute('aria-haspopup', on ? 'false' : 'dialog')
    effects.refreshStill()
  }
  mobile.addEventListener('change', () => deskView(false))

  for (const button of weatherButtons) {
    button.onclick = () => {
      weather = button.value
      save('weather', weather)
      updateWeather()
      deskView(false)
      explorer.close()
    }
  }
  updateWeather()
  setInterval(updateWeather, 60000)
  document.addEventListener('visibilitychange', updateWeather)
  explore.hidden = false
  document.querySelector('#forecast').hidden = false
  document.querySelector('#theme').setAttribute('aria-describedby', 'weather-label')
  explore.onclick = () => {
    if (attic.classList.contains('desk-view')) deskView(false)
    else explorer.showModal()
  }
  for (const dialog of [journal, letter, explorer]) {
    dialog.querySelector('.shut').onclick = () => dialog.close()
    dialog.onclick = event => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
    }
  }

  function toggle(action, active, label) {
    const object = room.querySelector('[data-action=' + action + ']')
    object.setAttribute('aria-pressed', active)
    object.setAttribute('aria-label', label)
    explorer.querySelector('[data-action=' + action + ']').textContent = label
  }
  for (const button of document.querySelectorAll('[data-action]')) {
    button.hidden = false
    const action = button.dataset.action
    button.onclick = event => {
      if (event.defaultPrevented) return
      if (explorer.open) {
        explorer.close()
        deskView(['lamp', 'coffee'].includes(action))
      }
      switch (action) {
        case 'lamp':
          effects.lamp = !effects.lamp
          room.classList.toggle('unlit', !effects.lamp)
          effects.refreshStill()
          if (!reduced.matches) {
            room.querySelector('.lamplight').animate(
              [0, .85, .15, .7, .08, 1].map(value => ({ opacity: effects.lamp ? 1 - value : value })),
              { duration: 720, easing: 'ease-out' }
            )
          }
          toggle(action, effects.lamp, effects.lamp ? '关灯' : '开灯')
          break
        case 'window':
          effects.openWindow()
          toggle(action, effects.open, effects.open ? '关窗' : '开窗')
          break
        case 'coffee': effects.coffee(); dream.coffee(); break
        case 'journal': openJournal(); break
        case 'letter':
          if (button.closest('#explorer') || !dream.launch()) letter.showModal()
          break
        case 'walk': effects.walk(); break
      }
      dream.sync()
    }
  }
  return () => deskView(false)
}
