import { useCallback, useEffect, useRef, useState } from 'react'
import { lineById, replyById } from './lines.ts'
import { loadProgress, record, saveProgress } from './progress.ts'
import { playVoice, sfx, stopVoice } from './sound.ts'
import type { Mode, Option, ScenarioId, StaffId, Step, Visit, World } from './types.ts'
import { branch, isFree, makeVisit, retryStep, SCENARIOS } from './visit.ts'

/** One row on the receipt. `play` is what its speaker button plays. */
export type Result = { id: string; romaji: string; en: string; play: string; right: boolean; reply?: string }
type State = {
  visit: Visit; queue: Step[]; at: number
  phase: 'arrive' | 'ask' | 'answered' | 'done'
  picked: Option | null; results: Result[]; world: World; finished: Date | null
}
const begin = (visit: Visit): State => ({
  visit, queue: visit.steps, at: 0, phase: 'arrive', picked: null, results: [],
  world: SCENARIOS[visit.scenario].world(visit.plan), finished: null,
})

export function useVisit(place: ScenarioId, mode: Mode) {
  const [s, setS] = useState<State>(() => begin(makeVisit(place, mode, loadProgress())))
  const [talking, setTalking] = useState(false)
  const turn = useRef(0) // bumps whenever something new starts, so stale audio callbacks are ignored
  const askedForHelp = useRef<Set<string>>(new Set())
  const step = s.queue[s.at]
  const { staff } = s.visit

  const speech = SCENARIOS[place].speech
  const say = useCallback(async (said: string, speed: 'normal' | 'slow' = 'normal') => {
    const id = speech?.[said] ?? said
    setTalking(true)
    const mine = ++turn.current
    const ok = await (lineById[id]?.oneSpeed && speed === 'slow' ? playVoice(`${staff}/${id}.normal`, 0.67) : playVoice(`${staff}/${id}.${speed}`))
    if (mine === turn.current) setTalking(false)
    return ok && mine === turn.current
  }, [staff, speech])

  useEffect(() => () => { turn.current++; stopVoice() }, [])

  // Greeting on arrival, goodbye at the end, the question whenever a new step starts.
  useEffect(() => {
    if (s.phase === 'arrive') { sfx.door(); const t = setTimeout(() => void say('greet'), 650); return () => clearTimeout(t) }
    if (s.phase === 'done') { void say('bye'); return }
    const { heard } = step.spec
    if (s.phase === 'ask' && heard) { const t = setTimeout(() => void say(heard.id), 300); return () => clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.at, s.visit])

  const start = () => setS((p) => ({ ...p, phase: 'ask' }))

  /** The first time on each question you hear yourself ask for the repeat, in Japanese. */
  const repeat = async (how: 'again' | 'slowly') => {
    if (!step.spec.heard) return
    const key = `${s.at}-${how}`
    if (s.phase === 'ask' && !askedForHelp.current.has(key)) {
      askedForHelp.current.add(key)
      setTalking(false)
      const mine = ++turn.current
      await playVoice(`you/${how}`)
      if (mine !== turn.current) return
    }
    await say(step.spec.heard.id, how === 'slowly' ? 'slow' : 'normal')
  }

  const answer = async (o: Option) => {
    if (s.phase !== 'ask') return
    const { heard, cue } = step.spec
    const free = isFree(step)
    if (!step.retry && !free) saveProgress(record(loadProgress(), step.id, o.correct))
    const rightReply = step.kind === 'choose' && o.correct ? replyById[o.id] : step.kind === 'reply' || step.kind === 'start' || step.kind === 'choose' ? replyById[step.options.find((x) => x.correct)!.id] : undefined
    const row: Result = heard
      ? { id: step.id, romaji: heard.romaji, en: heard.en, play: `${staff}/${heard.id}.normal`, right: o.correct, reply: rightReply?.id }
      : { id: step.id, romaji: rightReply!.romaji, en: rightReply!.en, play: rightReply!.id === 'myname' ? '' : `you/${rightReply!.id}`, right: o.correct }
    const went = branch(s.visit, s.queue, s.at, o, loadProgress())
    setS((p) => ({
      ...p, phase: 'answered', picked: o, visit: went.visit,
      queue: o.correct ? went.queue : [...went.queue, retryStep(p.visit, step)],
      results: step.retry || free ? p.results : [...p.results, row],
      world: SCENARIOS[p.visit.scenario].react(p.world, step, o, went.visit.plan),
    }))
    turn.current++; setTalking(false); stopVoice()
    const mine = turn.current
    if (o.correct) sfx.right(); else sfx.wrong()
    if (o.audio) { await new Promise((r) => setTimeout(r, 200)); if (mine === turn.current) await playVoice(o.audio) }
    if (mine !== turn.current) return
    if (!rightReply) await say(heard!.id)
    else if (!o.correct) await say('confused')
    else if (step.spec.quiet) return
    else if (step.kind === 'choose' && ['whatis', 'flavour', 'cost', 'others', 'omakase'].includes(o.id)) return // their answer is the next question
    else await say(cue ? cue.then : heard!.topic === 'heat' && o.id === 'yes' ? 'wait' : 'ack')
  }

  const next = () => {
    if (s.phase !== 'answered') return
    turn.current++; stopVoice(); setTalking(false)
    setS((p) => (p.at + 1 < p.queue.length ? { ...p, at: p.at + 1, phase: 'ask', picked: null } : { ...p, phase: 'done', picked: null, finished: new Date() }))
  }
  /** Starts over with a chosen person, picking up any change to your card. */
  const meet = (who: StaffId) => { stopVoice(); setS(begin(makeVisit(place, mode, loadProgress(), Math.random, undefined, who))) }
  const again = () => {
    askedForHelp.current.clear(); stopVoice()
    setS((p) => begin(makeVisit(place, mode, loadProgress(), Math.random, p.visit)))
  }
  /** Replays a row of the receipt. Staff lines also move the staff's mouth. */
  const hear = (r: Result) => {
    if (!r.play) return
    const id = r.play.split('/')[1].split('.')[0]
    if (lineById[id] && r.play.startsWith(staff)) void say(id)
    else { turn.current++; setTalking(false); void playVoice(r.play) }
  }

  return { ...s, step, talking, start, meet, answer, next, repeat, again, hear }
}
export type Game = ReturnType<typeof useVisit>
