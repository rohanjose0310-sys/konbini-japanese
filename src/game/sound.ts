// Voice clips play one at a time; effects are synthesised so no sound files are needed.
let current: { audio: HTMLAudioElement; finish: (played: boolean) => void } | null = null

export function stopVoice() {
  current?.audio.pause()
  current?.finish(false)
  current = null
}

/** Resolves true when the clip finishes, false if it was cut off or could not play. */
export function playVoice(path: string, rate = 1): Promise<boolean> {
  stopVoice()
  return new Promise((resolve) => {
    const audio = new Audio(`${import.meta.env.BASE_URL}audio/${path}.m4a`)
    audio.playbackRate = rate // browsers keep the pitch when slowing down
    const me = { audio, finish: resolve }
    const end = (ok: boolean) => { if (current === me) current = null; resolve(ok) }
    current = me
    audio.onended = () => end(true)
    audio.onerror = () => end(false)
    audio.play().catch(() => end(false))
  })
}

let ctx: AudioContext | null = null
function tones(notes: [freq: number, at: number, len: number][], type: OscillatorType, volume: number) {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    for (const [freq, at, len] of notes) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at
      o.type = type; o.frequency.value = freq
      g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len)
    }
  } catch { /* no audio device: effects are optional */ }
}
export const sfx = {
  door: () => tones([[659, 0, 0.35], [523, 0.18, 0.35], [784, 0.36, 0.6]], 'triangle', 0.12),
  right: () => tones([[880, 0, 0.09], [1319, 0.08, 0.18]], 'square', 0.035),
  wrong: () => tones([[196, 0, 0.14], [156, 0.12, 0.22]], 'square', 0.04),
  beep: () => tones([[1760, 0, 0.07]], 'square', 0.03),
}
