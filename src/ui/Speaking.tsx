import { useEffect, useRef, useState } from 'react'
import { replyById } from '../game/lines.ts'
import { playVoice, sfx, stopVoice } from '../game/sound.ts'
import { canListen, listen, match, problemText, staysOnDevice, type Phrase } from '../game/speech.ts'
import { Speaker } from './Counter.tsx'

/** Short, long, numbers and near-twins, so the test finds what is hard. */
const ALSO: Record<string, string[]> = { nihon: ['日本ください'], ippon: ['いっぽんください'], bill: ['会計お願いします'], trythis: ['試着していいですか'] }
const PHRASES: Phrase[] = ['yes', 'no', 'recommend', 'whatis', 'ippon', 'nihon', 'bill', 'cash', 'howmuch', 'trythis'].map((id) => ({ ...replyById[id], also: ALSO[id] }))
type Try = { heard: string; ok: boolean; took?: string; ms?: number }
const GOOD = 8

export function Speaking({ close }: { close: () => void }) {
  const [stage, setStage] = useState<'intro' | 'test' | 'done'>('intro')
  const [onDevice, setOnDevice] = useState(false)
  const [at, setAt] = useState(0)
  const [first, setFirst] = useState<(Try | null)[]>([]) // only the first go at each phrase counts
  const [now, setNow] = useState<Try | null>(null)
  const [live, setLive] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [copied, setCopied] = useState('')
  const ear = useRef<ReturnType<typeof listen> | null>(null)
  useEffect(() => { void staysOnDevice().then(setOnDevice); return () => { ear.current?.cancel(); stopVoice() } }, [])

  const phrase = PHRASES[at]
  const speak = async () => {
    if (busy) { ear.current?.stop(); return }
    stopVoice(); setProblem(''); setNow(null); setLive(''); setBusy(true)
    const mine = ear.current = listen({ onDevice, interim: setLive })
    const h = await mine.result
    if (ear.current !== mine) return
    ear.current = null; setBusy(false)
    if ('problem' in h) { if (h.problem !== 'cancelled') setProblem(problemText(h.problem)); return }
    const m = match(h.guesses, PHRASES), ok = m.closest?.id === phrase.id
    const result: Try = { heard: m.heard, ok, took: ok ? undefined : m.closest?.en, ms: h.ms }
    if (ok) sfx.right(); else sfx.wrong()
    setNow(result); setFirst((f) => (f[at] ? f : Object.assign([...f], { [at]: result })))
  }
  const next = () => {
    const mine = ear.current; ear.current = null; mine?.cancel(); stopVoice()
    setBusy(false); setNow(null); setLive(''); setProblem('')
    setFirst((f) => (f[at] ? f : Object.assign([...f], { [at]: null })))
    if (at + 1 < PHRASES.length) setAt(at + 1); else setStage('done')
  }
  const begin = () => { setAt(0); setFirst([]); setNow(null); setCopied(''); setStage('test') }
  const right = first.filter((t) => t?.ok).length

  return (
    <main className="sheet numbers">
      <header><h1>Speaking test</h1><button className="small" onClick={close}>Close</button></header>
      {stage === 'intro' && (canListen() ? <>
        <p className="tip">Say ten phrases and see if this browser understands you. It decides whether speaking can become part of the game.</p>
        <p>{onDevice ? 'This browser can understand Japanese on your device, so your voice stays here.' : 'Your browser may send your voice to its maker to understand it: Google for Chrome, Apple for Safari. The game itself never records or keeps it.'}</p>
        <p>Your browser will ask to use the microphone. Find somewhere quiet, and try it on both your computer and your phone. On an iPhone, use Safari itself, not a home screen shortcut.</p>
        <button className="go" autoFocus onClick={begin}>Start</button>
      </> : <><p className="tip">This browser can't listen to speech.</p><p>Try Chrome or Edge on a computer, or Safari on an iPhone or Mac. Firefox doesn't support it yet.</p></>)}

      {stage === 'test' && <>
        <p className="progress">Phrase {at + 1} of {PHRASES.length}<span className="dots" aria-hidden>{PHRASES.map((p, i) => <i key={p.id} className={first[i] === undefined ? '' : first[i]?.ok ? 'on' : 'off'} />)}</span></p>
        <div className="say-this"><p className="ask">{phrase.romaji}</p><p>{phrase.en}</p></div>
        <div className="replay"><button className="small" disabled={busy} onClick={() => void playVoice(`you/${phrase.id}`)}><Speaker /> Hear it</button></div>
        <button className={busy ? 'go listening' : 'go'} onClick={() => void speak()}>{busy ? 'Listening... tap when finished' : now || problem ? 'Try again' : 'Tap, then speak'}</button>
        <div className="heard" role="status">
          {busy && <p lang="ja">{live || '...'}</p>}
          {problem && <p>{problem}</p>}
          {now && <div className={now.ok ? 'verdict' : 'verdict missed'}><p><b>{now.ok ? 'Understood' : 'Not understood'}</b> It heard <span lang="ja">「{now.heard}」</span>{!now.ok && now.took ? `, which is closer to "${now.took}"` : ''}.</p></div>}
        </div>
        <button className="small" onClick={next}>{now ? (at + 1 < PHRASES.length ? 'Next phrase' : 'See results') : 'Skip'}</button>
      </>}

      {stage === 'done' && <>
        <p className="score"><b>{right}/{PHRASES.length}</b> {right >= GOOD ? 'This browser understands you well enough to play by speaking.' : right >= 5 ? 'It understands some of what you say. Try again somewhere quieter, or in another browser.' : "It didn't understand enough. Try another browser or device."}</p>
        <ul className="spoken">{PHRASES.map((p, i) => <li key={p.id}><em aria-label={first[i]?.ok ? 'Understood' : 'Not understood'} role="img">{first[i]?.ok ? '○' : '×'}</em><div><b>{p.romaji}</b><span>{first[i] ? <>It heard <span lang="ja">「{first[i]!.heard}」</span></> : 'Skipped'}</span></div></li>)}</ul>
        <div className="pair"><button className="go" autoFocus onClick={begin}>Test again</button>
          <button className="small" onClick={() => {
            const text = [`Speaking test: ${right}/${PHRASES.length}${onDevice ? ' (on device)' : ''}`, navigator.userAgent, ...PHRASES.map((p, i) => `${first[i]?.ok ? 'O' : 'X'} ${p.romaji} | ${first[i] ? `${first[i]!.heard} (${((first[i]!.ms ?? 0) / 1000).toFixed(1)}s)` : 'skipped'}`)].join('\n')
            navigator.clipboard.writeText(text).then(() => setCopied('Copied. Paste it wherever you like.'), () => setCopied("Couldn't copy. Take a screenshot instead."))
          }}>Copy results</button></div>
        <p className="hint" role="status">{copied || 'Your results stay here unless you copy them. The copy includes your browser version.'}</p>
      </>}
    </main>
  )
}
