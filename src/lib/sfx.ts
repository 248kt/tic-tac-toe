// Tiny synthesized sound effects via the Web Audio API — no assets to load.
let ctx: AudioContext | null = null
let enabled = localStorage.getItem('ttt-sound') !== 'off'

export function soundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  localStorage.setItem('ttt-sound', on ? 'on' : 'off')
}

function audio(): AudioContext {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

interface ToneOpts {
  type?: OscillatorType
  gain?: number
  delay?: number
}

function tone(freq: number, duration: number, { type = 'sine', gain = 0.12, delay = 0 }: ToneOpts = {}) {
  if (!enabled) return
  try {
    const ac = audio()
    const t = ac.currentTime + delay
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(gain, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(g).connect(ac.destination)
    osc.start(t)
    osc.stop(t + duration)
  } catch {
    // audio unavailable — stay silent
  }
}

export const sfx = {
  placeX: () => tone(540, 0.12, { type: 'triangle' }),
  placeO: () => tone(410, 0.14, { type: 'sine' }),
  win: () => {
    tone(523, 0.15, { type: 'triangle' })
    tone(659, 0.15, { type: 'triangle', delay: 0.12 })
    tone(784, 0.3, { type: 'triangle', delay: 0.24 })
  },
  lose: () => {
    tone(330, 0.2, { type: 'sawtooth', gain: 0.05 })
    tone(262, 0.35, { type: 'sawtooth', gain: 0.05, delay: 0.16 })
  },
  draw: () => {
    tone(392, 0.15)
    tone(392, 0.25, { delay: 0.16 })
  },
  join: () => {
    tone(440, 0.12)
    tone(660, 0.2, { delay: 0.1 })
  },
  chat: () => tone(880, 0.08, { gain: 0.07 }),
  click: () => tone(700, 0.05, { gain: 0.05 }),
}
