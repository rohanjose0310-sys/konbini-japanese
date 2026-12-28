// Turning speech into one of the replies. The browser does the listening; this decides which phrase it was.
import type { ReplyLine } from './types.ts'

const DIGITS: Record<string, string> = { 一: '1', 二: '2', 三: '3', 四: '4', 五: '5', 六: '6', 七: '7', 八: '8', 九: '9', 十: '10' }
/** Browsers write the same words in different ways, so spacing, punctuation, digits and kana are evened out. */
export const plain = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '').replace(/[一二三四五六七八九十]/g, (d) => DIGITS[d]).replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96))

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) row = row.reduce<number[]>((next, up, j) => [...next, j === 0 ? i : Math.min(up + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))], [])
  return row[b.length]
}
/** 1 is identical, 0 is nothing alike. */
export function alike(a: string, b: string) {
  const x = plain(a), y = plain(b)
  return x && y ? 1 - distance(x, y) / Math.max(x.length, y.length) : 0
}
export type Phrase = Pick<ReplyLine, 'id' | 'jp' | 'kana' | 'romaji' | 'en'> & { also?: string[] }
const closeness = (heard: string, p: Phrase) => Math.max(...[p.jp, p.kana, ...(p.also ?? [])].filter(Boolean).map((form) => alike(heard, form)))

/** Below this, the browser heard something, but not one of the phrases. */
export const ENOUGH = 0.6
export type Match = { heard: string; closest: Phrase | null; score: number }
/** Finds the phrase nearest to any of the browser's guesses. */
export function match(guesses: string[], phrases: Phrase[]): Match {
  let best: Match = { heard: guesses[0] ?? '', closest: null, score: 0 }
  for (const heard of guesses) for (const p of phrases) { const score = closeness(heard, p); if (score > best.score) best = { heard, closest: p, score } }
  return best.score >= ENOUGH ? best : { ...best, heard: guesses[0] ?? '', closest: null }
}

// ---------- The browser's side ----------
type Recogniser = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean; processLocally?: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null
  start(): void; stop(): void; abort(): void
}
type RecogniserClass = { new (): Recogniser; available?(o: { langs: string[]; processLocally: boolean }): Promise<string> }
const find = (): RecogniserClass | undefined => {
  const g = globalThis as unknown as Record<string, RecogniserClass | undefined>
  return g.SpeechRecognition ?? g.webkitSpeechRecognition
}
export const canListen = () => !!find()
/** Whether Japanese can be understood without sending audio anywhere. */
export async function staysOnDevice() {
  try { return (await find()?.available?.({ langs: ['ja-JP'], processLocally: true })) === 'available' } catch { return false }
}

export type Heard = { guesses: string[]; ms: number } | { problem: string }
const PROBLEMS: Record<string, string> = {
  'not-allowed': 'The microphone is blocked. Allow it for this page in your browser settings, then try again.', 'service-not-allowed': 'This browser has speech recognition turned off. On an iPhone or Mac, check that Dictation is on in Settings.',
  'audio-capture': 'No microphone was found.', network: "The browser couldn't reach its speech service. Check your connection.", 'language-not-supported': "This browser can't understand Japanese speech.",
  'no-speech': 'Nothing was heard. Speak a little louder or closer.', silent: 'Nothing was heard. Speak a little louder or closer.', failed: "Listening didn't start. Reload the page and try again.",
}
export const problemText = (code: string) => PROBLEMS[code] ?? `Listening stopped (${code}). Try again.`

/** Listens for one phrase. A new listener each time, and a time limit, because Safari can stop without saying so. */
export function listen(opts: { onDevice: boolean; interim: (text: string) => void; limit?: number }): { result: Promise<Heard>; stop: () => void; cancel: () => void } {
  const Listener = find()
  if (!Listener) return { result: Promise.resolve({ problem: 'failed' }), stop: () => {}, cancel: () => {} }
  const r = new Listener(), began = performance.now()
  let guesses: string[] = [], last = began, settle: (h: Heard) => void = () => {}
  r.lang = 'ja-JP'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false
  if (opts.onDevice) r.processLocally = true
  let done = false
  const finish = (h: Heard) => { if (done) return; done = true; clearTimeout(timer); r.onresult = r.onerror = r.onend = null; try { r.abort() } catch { /* already stopped */ } settle(h) }
  const wrapUp = () => finish(guesses.length ? { guesses, ms: Math.round(last - began) } : { problem: 'silent' })
  const timer = setTimeout(wrapUp, opts.limit ?? 9000)
  const result = new Promise<Heard>((resolve) => { settle = resolve })
  r.onresult = (e) => {
    const parts = Array.from(e.results), first = parts.map((p) => p[0].transcript).join('')
    // Several guesses only make sense while there is a single stretch of speech
    guesses = parts.length === 1 ? Array.from(parts[0]).map((a) => a.transcript).filter(Boolean) : [first].filter(Boolean)
    last = performance.now(); opts.interim(first)
    if (parts.at(-1)?.isFinal) wrapUp()
  }
  r.onerror = (e) => finish(guesses.length ? { guesses, ms: Math.round(last - began) } : { problem: e.error })
  r.onend = wrapUp
  try { r.start() } catch { finish({ problem: 'failed' }) }
  return { result, stop: () => { try { r.stop() } catch { wrapUp() } }, cancel: () => finish({ problem: 'cancelled' }) }
}
