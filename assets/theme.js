// Run before the stylesheet so a reload starts with the right light.
const root = document.documentElement
const phases = ['dawn', 'light', 'sunset', 'dark', 'midnight']
let preference = 'auto'
try {
  const saved = localStorage.getItem('kenio-theme')
  if (phases.includes(saved)) preference = saved
} catch {}

// Local hour, morning light, daylight, moonlight, deep night.
const lightKeys = [
  [0, 0, 0, 1, 1], [5, 0, 0, 1, 1],
  [6, .55, .25, .3, 0], [7, 1, .7, 0, 0],
  [11, 0, 1, 0, 0], [14, 0, 1, 0, 0],
  [17.5, 0, 0, 0, 0], [18, 0, 0, 0, 0],
  [20, 0, 0, 1, 0], [22, 0, 0, 1, 0], [24, 0, 0, 1, 1]
]

function updateLight() {
  const now = new Date()
  const hour = preference === 'auto'
    ? now.getHours() + now.getMinutes() / 60
    : [7, 12, 17.5, 20, 0][phases.indexOf(preference)]
  const next = lightKeys.findIndex(key => key[0] > hour)
  const start = lightKeys[next - 1]
  const end = lightKeys[next]
  const progress = (hour - start[0]) / (end[0] - start[0])
  const [, dawn, day, night, deep] = start.map((value, i) => value + (end[i] - value) * progress)
  const phase = hour < 5.5 || hour >= 23 ? 'midnight'
    : hour < 9 ? 'dawn' : hour < 16 ? 'light' : hour < 19 ? 'sunset' : 'dark'
  root.dataset.phase = phase
  root.dataset.theme = hour >= 6 && hour < 16.75 ? 'light' : 'dark'
  root.style.setProperty('--day', day)
  root.style.setProperty('--dawn', dawn)
  root.style.setProperty('--night', night)
  root.style.setProperty('--deep', deep)
  root.style.setProperty('--warmth', Math.max(dawn, 1 - day - night))

  const button = document.querySelector('#theme')
  if (!button) return
  const options = document.querySelectorAll('#lights button[value]')
  for (const option of options) {
    option.setAttribute('aria-pressed', option.value === preference)
    if (option.value === phase) {
      document.querySelector('#phase-label').textContent = option.textContent
      const label = '阁楼光线：' + (preference === 'auto' ? '跟随时间 · ' : '') + option.textContent
      button.setAttribute('aria-label', label)
      button.title = label
    }
  }
}

updateLight()
document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('#theme')
  const menu = document.querySelector('#lights')
  button.hidden = false
  function toggle(open) {
    button.setAttribute('aria-expanded', open)
    menu.hidden = !open
  }
  button.addEventListener('click', () => toggle(menu.hidden))
  menu.addEventListener('click', event => {
    const option = event.target.closest('button')
    if (!option) return
    if (option.id === 'forecast') {
      toggle(false)
      button.focus()
      document.querySelector('#explorer').showModal()
      document.querySelector('.weather-options [aria-pressed=true]').focus()
      return
    }
    preference = option.value
    try { localStorage.setItem('kenio-theme', preference) } catch {}
    updateLight()
    toggle(false)
    button.focus()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      toggle(false)
      button.focus()
    }
  })
  function dismiss(event) {
    if (!button.parentElement.contains(event.target)) toggle(false)
  }
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
  updateLight()
  setInterval(updateLight, 60000)
  document.addEventListener('visibilitychange', updateLight)
})
