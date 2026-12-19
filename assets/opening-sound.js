// Synthesise the four cues locally. No audio context until an explicit click.
export function createScore(button) {
  const Context = window.AudioContext || window.webkitAudioContext
  button.hidden = !Context
  let audio, channel

  function stop() {
    if (!channel) return
    channel.gain.setTargetAtTime(0, audio.currentTime, .01)
    channel = null
  }

  function play(t, caught) {
    stop()
    if (!audio || button.getAttribute('aria-pressed') !== 'true') return
    audio.resume().catch(() => {
      stop()
      button.setAttribute('aria-pressed', 'false')
    })
    channel = audio.createGain()
    channel.gain.value = .65
    channel.connect(audio.destination)
    const start = audio.currentTime - t + .02
    function voice(at, duration, attack, level, hz, bend = 1, noise = false) {
      if (at < t - .02) return
      const begin = start + at
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, begin)
      gain.gain.linearRampToValueAtTime(level, begin + attack)
      gain.gain.exponentialRampToValueAtTime(.0001, begin + duration)
      gain.connect(channel)
      let source
      if (noise) {
        source = audio.createBufferSource()
        const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate)
        const row = buffer.getChannelData(0)
        for (let k = 0; k < row.length; k++) row[k] = Math.random() * 2 - 1
        source.buffer = buffer
        const filter = audio.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.setValueAtTime(hz, begin)
        filter.frequency.exponentialRampToValueAtTime(hz * bend, begin + duration)
        source.connect(filter).connect(gain)
      } else {
        source = audio.createOscillator()
        source.frequency.setValueAtTime(hz, begin)
        source.frequency.linearRampToValueAtTime(hz * bend, begin + duration)
        source.connect(gain)
      }
      source.start(begin)
      source.stop(begin + duration + .01)
    }
    if (t < .92) {
      for (const hz of [392, 493.88, 587.33]) voice(Math.max(t, .08), 1.44 - t, .19, .043, hz, .957)
    }
    voice(.35, 2.1, .82, .128, 510, 2.6, true)
    voice(1.33, 1.3, .48, .085, 2330, .39, true)
    if (caught) {
      voice(t, .42, .012, .08, 988, 1.3)
    } else {
      voice(2.82, .16, .006, .15, 315, .42)
      voice(2.82, .14, .012, .22, 1180, .64, true)
    }
    for (const [at, hz] of [[3.56, 659.26], [3.93, 880]]) {
      voice(at, .86, .008, .09, hz)
      voice(at, .42, .004, .028, hz * 2.01)
      voice(at, .28, .003, .008, hz * 3)
    }
  }
  return {
    play, stop,
    toggle(t, caught) {
      if (!audio) {
        try { audio = new Context() }
        catch { button.hidden = true; return }
      }
      button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true')
      play(t, caught)
    },
    destroy() {
      stop()
      button.setAttribute('aria-pressed', 'false')
      audio?.close()
    }
  }
}
