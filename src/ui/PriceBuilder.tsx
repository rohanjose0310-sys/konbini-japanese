import { useEffect, useState } from 'react'
import { parts } from '../game/numbers.ts'
import { playVoice, sfx } from '../game/sound.ts'

const NAMES: Record<number, string> = { 10000: '10,000s', 1000: '1,000s', 100: '100s', 10: '10s' }
/** Yen prices in the game always end in 0, so the last place is filled in already. */
const placesFor = (n: number) => (n >= 10000 ? [10000, 1000, 100, 10] : [1000, 100, 10])

/** Fill in a price one place at a time. Two wrong tries on a box fill it in for you. */
export function PriceBuilder({ n, done }: { n: number; done: (clean: boolean) => void }) {
  const places = placesFor(n)
  const [at, setAt] = useState(0)
  const [tries, setTries] = useState(0)
  const [clean, setClean] = useState(true)
  const [message, setMessage] = useState('')
  const size = places[at], finished = at >= places.length
  const partAt = (s: number) => parts(n).find((p) => p.size === s)

  const hear = () => {
    const part = partAt(size)
    if (part) { setMessage(''); void playVoice(`coach/n-${part.value}`) } else setMessage('Nothing is said for this box.')
  }
  const enter = (digit: number) => {
    if (finished) return
    const right = Math.floor(n / size) % 10, ok = digit === right
    if (!ok && tries === 0) {
      sfx.wrong(); setTries(1); setClean(false); hear()
      setMessage(right ? 'Not that one. Listen to just this part.' : 'Not that one. Nothing is said for this box.')
      return
    }
    if (ok) sfx.beep(); else sfx.wrong()
    setMessage(ok ? '' : `It was ${right}.`); setTries(0); setAt(at + 1)
    if (at + 1 === places.length) done(clean && ok)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && /^[0-9]$/.test(e.key)) enter(Number(e.key)) }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <div className="builder">
      <div className="boxes">
        <span className="yen" aria-hidden>¥</span>
        {places.map((s, i) => {
          const part = partAt(s), filled = i < at
          return (
            <div key={s} className={`box ${i === at ? 'now' : ''} ${filled ? 'filled' : ''}`} aria-label={`${NAMES[s]}: ${filled ? Math.floor(n / s) % 10 : 'empty'}`} role="group">
              <small>{NAMES[s]}</small><b>{filled ? Math.floor(n / s) % 10 : i === at ? '?' : ''}</b><span>{filled ? part?.word[2] ?? 'silent' : ''}</span>
            </div>
          )
        })}
        <div className="box filled last" aria-hidden><small>1s</small><b>0</b><span /></div>
      </div>
      {!finished && <div className="keys">
        <div className="pad" role="group" aria-label={`Digit for the ${NAMES[size]}`}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => enter(d)}>{d}</button>)}</div>
        <button className="part" onClick={hear}>Hear just this part</button>
      </div>}
      <p className="hint" role="status">{message || (finished ? '' : at === 0 ? 'Start with the biggest part. Enter 0 if nothing is said for a box.' : ' ')}</p>
    </div>
  )
}
