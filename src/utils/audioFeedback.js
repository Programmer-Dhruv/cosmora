const AudioCtx = window.AudioContext || window.webkitAudioContext
let ctx = null

function getCtx() {
  if (!ctx) ctx = new AudioCtx()
  return ctx
}

function playTone(freq, duration, type = 'sine', volume = 0.08) {
  try {
    const c = getCtx()
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, c.currentTime)
    gain.gain.setValueAtTime(volume, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration)
    osc.connect(gain)
    gain.connect(c.destination)
    osc.start(c.currentTime)
    osc.stop(c.currentTime + duration)
  } catch (e) {
    // Silently fail if audio context not available
  }
}

export function playListeningStart() {
  playTone(880, 0.12, 'sine', 0.06)
  setTimeout(() => playTone(1100, 0.1, 'sine', 0.05), 80)
}

export function playListeningStop() {
  playTone(660, 0.15, 'sine', 0.05)
}

export function playResponseStart() {
  playTone(520, 0.08, 'triangle', 0.04)
  setTimeout(() => playTone(660, 0.08, 'triangle', 0.04), 60)
  setTimeout(() => playTone(780, 0.1, 'triangle', 0.04), 120)
}

export function playNavigation() {
  playTone(400, 0.06, 'sine', 0.03)
  setTimeout(() => playTone(600, 0.08, 'sine', 0.04), 50)
}

export function playError() {
  playTone(300, 0.15, 'sawtooth', 0.03)
}

export function playClick() {
  playTone(1200, 0.04, 'sine', 0.02)
}
