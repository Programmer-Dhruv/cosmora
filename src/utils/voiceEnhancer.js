/**
 * voiceEnhancer.js
 * ADDITIVE ONLY — helper utility for AIAssistant.jsx.
 * Provides best-voice selection, sentence chunking, and ElevenLabs optional layer.
 */

// ─── Voice Selection ───────────────────────────────────────────────────────────

const PREFERRED_VOICE_NAMES = [
  'Google UK English Female',
  'Google US English',
  'Microsoft Aria Online (Natural) - English (United States)',
  'Microsoft Jenny Online (Natural) - English (United States)',
  'Microsoft Zira - English (United States)',
  'Samantha',
  'Kate',
  'Victoria'
]

let _cachedVoice = null

/**
 * Returns the best available SpeechSynthesis voice.
 */
export function getBestVoice() {
  if (_cachedVoice) return _cachedVoice

  const voices = window.speechSynthesis?.getVoices() || []
  if (!voices.length) return null

  for (const name of PREFERRED_VOICE_NAMES) {
    const found = voices.find(v => v.name === name)
    if (found) { _cachedVoice = found; return found }
  }

  for (const name of PREFERRED_VOICE_NAMES) {
    const found = voices.find(v => v.name.toLowerCase().includes(name.toLowerCase()))
    if (found) { _cachedVoice = found; return found }
  }

  const engFemale = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
  if (engFemale) { _cachedVoice = engFemale; return engFemale }

  const eng = voices.find(v => v.lang.startsWith('en'))
  if (eng) { _cachedVoice = eng; return eng }

  return voices[0] || null
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { _cachedVoice = null }
}

// ─── Sentence Chunking ─────────────────────────────────────────────────────────

export function chunkText(text, maxLen = 180) {
  if (!text || text.length <= maxLen) return [text]

  const sentences = text.match(/[^.!?•\n]+[.!?\n]*/g) || [text]
  const chunks = []
  let current = ''

  for (const sentence of sentences) {
    const trimmed = sentence.trim().replace(/^•\s*/, '')
    if (!trimmed) continue

    if ((current + ' ' + trimmed).trim().length <= maxLen) {
      current = (current + ' ' + trimmed).trim()
    } else {
      if (current) chunks.push(current)
      current = trimmed
    }
  }
  if (current) chunks.push(current)

  return chunks.length ? chunks : [text]
}

// ─── Enhanced Speak ────────────────────────────────────────────────────────────

export function enhancedSpeak(text, { onStart, onEnd, rate = 0.88, pitch = 1.0, volume = 0.85 } = {}) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()

  const chunks = chunkText(text)
  let startFired = false

  const speakChunk = (index) => {
    if (index >= chunks.length) {
      onEnd?.()
      return
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index])
    utterance.rate   = rate
    utterance.pitch  = pitch
    utterance.volume = volume

    const voice = getBestVoice()
    if (voice) utterance.voice = voice

    utterance.onstart = () => {
      if (!startFired) { startFired = true; onStart?.() }
    }
    utterance.onend = () => speakChunk(index + 1)
    utterance.onerror = (e) => {
      if (e.error !== 'interrupted') speakChunk(index + 1)
      else onEnd?.()
    }

    window.speechSynthesis.speak(utterance)
  }

  speakChunk(0)
}

// ─── ElevenLabs Optional Layer ─────────────────────────────────────────────────

const ELEVENLABS_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY || ''
const ELEVENLABS_VOICE_ID = import.meta.env.VITE_ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL'

export async function premiumSpeak(text, callbacks = {}) {
  if (!ELEVENLABS_KEY) {
    enhancedSpeak(text, callbacks)
    return
  }

  try {
    callbacks.onStart?.()
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}/stream`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_turbo_v2',
          voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true }
        })
      }
    )

    if (!response.ok) throw new Error(`ElevenLabs HTTP ${response.status}`)

    const blob  = await response.blob()
    const url   = URL.createObjectURL(blob)
    const audio = new Audio(url)

    audio.onended = () => { callbacks.onEnd?.(); URL.revokeObjectURL(url) }
    audio.onerror = () => { callbacks.onEnd?.(); URL.revokeObjectURL(url) }
    await audio.play()
  } catch (err) {
    console.warn('[COSMORA] ElevenLabs fallback to Web Speech:', err.message)
    enhancedSpeak(text, callbacks)
  }
}

// ─── Hover / Click Audio ───────────────────────────────────────────────────────

let _audioCtx = null

function getAudioCtx() {
  if (!_audioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext
    if (AudioCtor) _audioCtx = new AudioCtor()
  }
  return _audioCtx
}

function playNote(freq, duration, type = 'sine', vol = 0.04) {
  try {
    const ctx = getAudioCtx()
    if (!ctx) return
    const osc  = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(vol, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch (_) { /* silent */ }
}

export function playHoverSound() {
  playNote(900, 0.08, 'sine', 0.025)
}

export function playClickSound() {
  playNote(1400, 0.05, 'sine', 0.018)
  setTimeout(() => playNote(1800, 0.04, 'sine', 0.012), 40)
}
