import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cashLine, changeClips, clipFor, inMoney, judge, LESSONS, makeRound, PAIRS, romajiOf, takingClips, WALLET, WALLET_BIG, type Lesson, type LessonId, type Question } from '../game/numbers.ts'
import { loadProgress, loadScores, record, saveProgress, saveScore } from '../game/progress.ts'
import { yen } from '../game/random.ts'
import { playVoice, sfx, stopVoice } from '../game/sound.ts'
import { Speaker } from './Counter.tsx'
import { PriceBuilder } from './PriceBuilder.tsx'

const show = (n: number) => n.toLocaleString('en-US')
/** Plays clips one after another, stopping if something else starts. */
async function playAll(clips: string[]) { for (const c of clips) if (!(await playVoice(c))) return }

export function Numbers({ close }: { close: () => void }) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [scores, setScores] = useState(loadScores)
  useEffect(() => stopVoice, [])
  const back = () => { stopVoice(); setScores(loadScores()); setLesson(null) }
  const after = (id: LessonId) => LESSONS[LESSONS.findIndex((l) => l.id === id) + 1]
  if (lesson) return <Play key={lesson.id} lesson={lesson} next={after(lesson.id)} back={back} go={(l) => { stopVoice(); setLesson(l) }} />
  const upNext = LESSONS.find((l) => (scores[l.id] ?? 0) < l.pass)
  return (
    <main className="sheet numbers">
      <header><h1>Numbers</h1><button className="small" autoFocus onClick={close}>Close</button></header>
      <p>Learn to hear prices, then pay in cash. Take the steps in order, or jump to any of them.</p>
      <ol className="lessons">
        {LESSONS.map((l, i) => {
          const best = scores[l.id], passed = (best ?? 0) >= l.pass
          return (
            <li key={l.id}><button className={l === upNext ? 'next' : ''} onClick={() => setLesson(l)}>
              <span className="step">{i + 1}</span><span><b>{l.name}</b><span>{l.blurb}</span></span>
              <span className={passed ? 'stat passed' : 'stat'}>{passed ? `Passed, best ${best}/${l.questions}` : best !== undefined ? `Best ${best}/${l.questions}` : l === upNext ? 'Start here' : ''}</span>
            </button></li>
          )
        })}
      </ol>
      <p className="soft">Until you pass step 5, the shops let you fill in prices box by box too.</p>
    </main>
  )
}

function Play({ lesson, next, back, go }: { lesson: Lesson; next?: Lesson; back: () => void; go: (l: Lesson) => void }) {
  const [round, setRound] = useState<Question[] | null>(null)
  const [at, setAt] = useState(0)
  const [marks, setMarks] = useState<boolean[]>([])
  const start = () => { stopVoice(); setRound(makeRound(lesson, loadProgress())); setAt(0); setMarks([]) }
  const mark = (right: boolean) => {
    const q = round![at], all = [...marks, right]
    saveProgress(record(loadProgress(), q.id, right)); setMarks(all)
    if (all.length === round!.length) saveScore(lesson.id, all.filter(Boolean).length)
  }
  const step = () => { stopVoice(); setAt(at + 1) }
  const right = marks.filter(Boolean).length, over = round && at >= round.length
  return (
    <main className="sheet numbers">
      <header><h1>{lesson.name}</h1><button className="small" onClick={back}>All steps</button></header>
      {!round ? <Teach lesson={lesson} start={start} /> : over ? (
        <Done lesson={lesson} next={next} right={right} missed={round.filter((_, i) => !marks[i])} again={start} go={go} back={back} />
      ) : (
        <>
          <p className="progress">Question {at + 1} of {round.length}<span className="dots" aria-hidden>{round.map((_, i) => <i key={i} className={i >= marks.length ? '' : marks[i] ? 'on' : 'off'} />)}</span></p>
          {round[at].kind === 'cash' ? <Cash key={at} q={round[at]} mark={mark} next={step} /> : <Hear key={at} q={round[at]} mark={mark} next={step} />}
        </>
      )}
    </main>
  )
}

const Chip = ({ n }: { n: number }) => <button className="chip" onClick={() => void playVoice(clipFor(n))}><b>{show(n)}</b><span>{romajiOf(n)}</span></button>

function Teach({ lesson, start }: { lesson: Lesson; start: () => void }) {
  return (
    <>
      <p className="tip">{lesson.tip}</p>
      {lesson.id === 'pairs' ? <div className="chips">{PAIRS.map(([a, b]) => <span key={`${a}-${b}`} className="pair-up"><Chip n={a} /><Chip n={b} /></span>)}</div>
        : lesson.id === 'cash' ? <><p>What the cashier says:</p><div className="chips">{['gave-3000', 'exact', 'short', 'notes-2000', 'back-320'].map((id) => <button key={id} className="chip" onClick={() => void playVoice(`takehiro/${id}`)}><b>{CASH_EN[id]}</b><span>{cashLine[id].romaji}</span></button>)}</div></>
        : <div className="chips">{lesson.teach.map((n) => <Chip key={n} n={n} />)}
          {lesson.id === 'build' && <button className="chip" onClick={() => void playVoice(clipFor(2380))}><b>¥2,380</b><span>all together</span></button>}</div>}
      <button className="go" onClick={start}>Start</button>
      <p className="soft">{lesson.questions} questions. {lesson.pass} right to pass.</p>
    </>
  )
}
const CASH_EN: Record<string, string> = { 'gave-3000': 'Out of ¥3,000', exact: 'Exactly right, thank you', short: "Sorry, that's a little short", 'notes-2000': 'First, ¥2,000 and...', 'back-320': '¥320 is your change' }

/** Replay buttons shared by every question. R and S work here as they do in the shops. */
function Replay({ clips }: { clips: string[] }) {
  const key = clips.join()
  const slowly = useCallback(async () => { for (const c of key.split(',')) if (!(await playVoice(c, 0.7))) return }, [key])
  const again = useCallback(() => playAll(key.split(',')), [key])
  useEffect(() => { const t = setTimeout(() => void again(), 250); return () => clearTimeout(t) }, [again])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key.toLowerCase() === 'r') void again(); if (e.key.toLowerCase() === 's') void slowly() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [again, slowly])
  return <div className="replay"><button className="small" onClick={() => void again()}><Speaker /> Again <kbd>R</kbd></button><button className="small" onClick={() => void slowly()}><Speaker /> Slowly <kbd>S</kbd></button></div>
}

function After({ right, text, next }: { right: boolean; text: string; next: () => void }) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => button.current?.focus({ preventScroll: true }), [])
  return <div className={right ? 'verdict' : 'verdict missed'} role="status"><p><b>{right ? 'Right' : 'Not quite'}</b> {text}</p><button ref={button} className="go" onClick={next}>Next</button></div>
}

function Hear({ q, mark, next }: { q: Question; mark: (right: boolean) => void; next: () => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const [built, setBuilt] = useState<boolean | null>(null)
  const answer = (n: number) => {
    if (picked !== null) return
    setPicked(n); mark(n === q.n)
    if (n === q.n) sfx.right(); else sfx.wrong()
    setTimeout(() => void playVoice(q.audio), 250)
  }
  const finish = (clean: boolean) => { setBuilt(clean); mark(clean); if (clean) sfx.right(); setTimeout(() => void playVoice(q.audio), 350) }
  return (
    <>
      <p className="ask">{q.kind === 'pick' ? 'Which number did you hear?' : 'How much is it?'}</p>
      <Replay clips={[q.audio]} />
      {q.kind === 'pick' ? <div className={`choices c${q.options.length}`}>{q.options.map((n) => (
        <button key={n} disabled={picked !== null} className={picked === null ? '' : n === q.n ? 'right' : n === picked ? 'wrong' : 'dim'} onClick={() => answer(n)}>{show(n)}</button>
      ))}</div> : <PriceBuilder n={q.n} done={finish} />}
      {picked !== null && <After right={picked === q.n} text={`${show(q.n)} is ${romajiOf(q.n)}.`} next={next} />}
      {built !== null && <After right={built} text={`${yen(q.n)} is ${romajiOf(q.n)} en.`} next={next} />}
    </>
  )
}

const Money = ({ v }: { v: number }) => <span className={`money m${v}`}>{show(v)}</span>

function Cash({ q, mark, next }: { q: Question; mark: (right: boolean) => void; next: () => void }) {
  const wallet = q.kind === 'cash' && q.big ? WALLET_BIG : WALLET
  const [tray, setTray] = useState<number[]>([])
  const [clean, setClean] = useState(true)
  const [paid, setPaid] = useState(false)
  const [busy, setBusy] = useState(false) // the cashier is taking the money
  const [verdict, setVerdict] = useState<boolean | null>(null)
  const [message, setMessage] = useState('')
  const given = tray.reduce((a, b) => a + b, 0), change = given - q.n
  const left = wallet.map(([v, count]) => [v, count - tray.filter((t) => t === v).length] as const)
  const clips = useMemo(() => (paid && change > 0 ? changeClips(change).map((c) => `takehiro/${c}`) : [q.audio]), [paid, change, q.audio])
  const settle = (right: boolean) => { setVerdict(right); mark(right); if (right) sfx.right() }
  const hand = async () => {
    const how = judge(q.n, given, q.kind === 'cash' && q.big)
    if (how === 'short') { sfx.wrong(); setClean(false); setMessage("That's not enough. Listen again, then add some more."); void playVoice('takehiro/short'); return }
    if (how === 'much') { sfx.wrong(); setClean(false); setMessage("That covers it, but it's more than you need. Listen for the first part, then use the next note up."); void playVoice(q.audio); return }
    setMessage(''); setBusy(true)
    const clips = takingClips(q.n, given).map((c) => `takehiro/${c}`)
    if (given === q.n) { setPaid(true); settle(clean); void playAll(clips); return }
    await playAll(clips)
    setPaid(true)
  }
  return (
    <>
      <p className="ask">{!paid ? 'Listen to the price, then put the money on the tray.' : change > 0 ? 'How much change do you get?' : 'You paid the exact amount.'}</p>
      {verdict === null && <Replay clips={clips} />}
      <div className="tray" role="group" aria-label="Tray">
        {!paid ? <>{tray.length === 0 ? <p>Tap your money to put it here.</p> : tray.map((v, i) => <button key={i} disabled={busy} aria-label={`Take back ${yen(v)}`} onClick={() => setTray(tray.filter((_, k) => k !== i))}><Money v={v} /></button>)}</>
          : verdict !== null && change > 0 ? inMoney(change).map((v, i) => <Money key={i} v={v} />) : <p>{change > 0 ? 'Your change is on its way.' : 'No change to come.'}</p>}
      </div>
      {!paid && <>
        <div className="handover"><p>On the tray: <b>{yen(given)}</b></p><button className="go" disabled={!given || busy} onClick={() => void hand()}>Pay</button></div>
        <p className="hint" role="status">{message}</p>
        <div className="wallet" role="group" aria-label="Your wallet">{left.map(([v, count]) => <button key={v} disabled={!count || busy} aria-label={`${yen(v)}, ${count} left`} onClick={() => setTray([...tray, v].sort((a, b) => b - a))}><Money v={v} /><small>× {count}</small></button>)}</div>
      </>}
      {paid && change > 0 && <PriceBuilder n={change} done={(ok) => settle(clean && ok)} />}
      {verdict !== null && <After right={verdict} text={change > 0 ? `The price was ${yen(q.n)}. You gave ${yen(given)} and got ${yen(change)} back.` : `The price was ${yen(q.n)}, ${romajiOf(q.n)} en.`} next={next} />}
    </>
  )
}

function Done({ lesson, next, right, missed, again, go, back }: { lesson: Lesson; next?: Lesson; right: number; missed: Question[]; again: () => void; go: (l: Lesson) => void; back: () => void }) {
  const passed = right >= lesson.pass, seen = missed.filter((q, i) => missed.findIndex((m) => m.n === q.n) === i)
  return (
    <>
      <p className="score"><b>{right}/{lesson.questions}</b> {passed ? 'Passed!' : `You need ${lesson.pass} to pass. Listen to the ones you missed, then try again.`}</p>
      {passed && lesson.id === 'build' && <p>The shops will now ask you to pick prices by ear, without the boxes.</p>}
      {seen.length > 0 && <><h2>Listen again</h2><ul className="chips">{seen.map((q) => <li key={q.n}><button className="chip" onClick={() => void playVoice(q.audio)}><b>{show(q.n)}</b><span>{romajiOf(q.n)}</span></button></li>)}</ul></>}
      <div className="pair">
        {passed && next ? <button className="go" autoFocus onClick={() => go(next)}>Next: {next.name}</button> : <button className="go" autoFocus onClick={passed ? back : again}>{passed ? 'Finish' : 'Try again'}</button>}
        {passed && <button className="small" onClick={again}>Practise again</button>}
      </div>
    </>
  )
}
