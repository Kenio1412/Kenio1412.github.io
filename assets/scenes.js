const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function sparkle(layer, night) {
  const count = night ? 27 : 13
  for (let i = 0; i < count; i++) {
    const speck = document.createElement('i')
    const star = night && i % 3 !== 0
    speck.className = star ? 'gleam' : 'firefly'
    speck.style.left = 28 + i * 17 % 69 + '%'
    speck.style.top = (star ? 4 + i * 5 % 25 : 27 + i * 29 % 69) + '%'
    speck.style.animationDelay = -.61 * i + 's'
    layer.append(speck)
  }
}

function playOnce(parent, name, frames) {
  if (parent.querySelector('.' + name)) return
  const sprite = document.createElement('i')
  sprite.className = name
  parent.append(sprite)
  if (!reduced.matches) {
    sprite.animate(frames, { duration: 1550, fill: 'forwards', easing: 'ease-out' })
  }
  setTimeout(() => sprite.remove(), 1600)
}

let audio
let nextWhistle = 0
function whistle() {
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return
  if (!audio) audio = new Context()
  if (audio.state === 'suspended') audio.resume()
  const t = audio.currentTime
  if (t < nextWhistle) return
  nextWhistle = t + 1.35
  // A short and a long whistle on the same three pipes.
  const envelope = [[0, 0], [.09, .042], [.24, .024], [.32, .001], [.42, .046], [.78, .034], [1.3, 0]]
  for (const hz of [392, 494, 588]) {
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    tone.frequency.setValueAtTime(hz * .94, t)
    tone.frequency.linearRampToValueAtTime(hz, t + .08)
    tone.frequency.linearRampToValueAtTime(hz * .965, t + 1.36)
    for (const [seconds, volume] of envelope) gain.gain.linearRampToValueAtTime(volume, t + seconds)
    tone.connect(gain).connect(audio.destination)
    tone.start(t)
    tone.stop(t + 1.4)
  }
}

export function setupScene(scene) {
  const layer = scene.querySelector('.landscape')
  sparkle(layer, scene.classList.contains('balcony'))

  const cat = scene.querySelector('.journal-cat')
  if (cat) {
    cat.onclick = () => playOnce(cat, 'pulse-heart', [
      { translate: '0 0', opacity: 0, scale: .4 },
      { opacity: 1, scale: 1.16, offset: .2 },
      { opacity: 1, scale: 1, offset: .7 },
      { opacity: 0, translate: '0 -53px', scale: .8 }
    ])
  }
  const tabby = scene.querySelector('.tabby')
  if (tabby) {
    tabby.onclick = () => playOnce(layer, 'comet', [
      { translate: '0 0', opacity: 0 },
      { opacity: 1, offset: .24 },
      { opacity: 1, offset: .63 },
      { translate: '-211% 11vw', opacity: 0 }
    ])
  }
  const train = scene.querySelector('.train')
  if (train) {
    train.onclick = () => {
      if (!reduced.matches) {
        layer.querySelector('.shine').animate([
          { opacity: .5, scale: 1 }, { opacity: 1, scale: 2.15 },
          { opacity: .7, scale: 1.38 }, { opacity: 1, scale: 2.2 },
          { opacity: .6, scale: 1 }
        ], { duration: 1350 })
      }
      whistle()
    }
  }

  const letter = document.querySelector('#letter')
  if (letter) {
    for (const button of scene.querySelectorAll('[data-letter]')) {
      button.onclick = () => letter.showModal()
    }
    letter.onclick = event => {
      if (event.target === letter) letter.close()
    }
  }
  for (const button of scene.querySelectorAll('.secret, [data-letter]')) button.hidden = false
}
