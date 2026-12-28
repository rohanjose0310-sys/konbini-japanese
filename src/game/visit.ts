import { izakaya } from './izakaya.ts'
import { konbini } from './konbini.ts'
import { meet } from './meet.ts'
import { ramen } from './ramen.ts'
import { store } from './store.ts'
import { sushi } from './sushi.ts'
import { replyById } from './lines.ts'
import { weight, type Progress } from './progress.ts'
import { pick, pickWeighted, shuffle } from './random.ts'
import type { Mode, Option, PickLine, Rng, Scenario, ScenarioId, StaffId, Step, StepSpec, Visit } from './types.ts'

export const SCENARIOS: Record<ScenarioId, Scenario> = { konbini, izakaya, sushi, ramen, store, meet }

/** Replies that fit almost no question, used to fill up to four options. */
const OFF_TOPIC = ['notyet', 'one', 'recommend', 'gochisou']

const toOption = (id: string, correct: boolean, outcome?: string): Option =>
  ({ id, label: replyById[id].romaji, sub: replyById[id].en, audio: id === 'myname' ? undefined : `you/${id}`, correct, outcome })

function options(spec: StepSpec, kind: Step['kind'], scenario: Scenario, rng: Rng): Option[] {
  if (kind === 'catch') {
    const { right, wrong } = spec.catch!
    return shuffle([right, ...wrong.slice(0, 3)].map((label) => ({ id: label, label, correct: label === right })), rng)
  }
  if (kind === 'choose') {
    const { ways, wrong = [] } = spec.choose!
    const all = [...ways.map((id) => toOption(id, true)), ...wrong.map(([id, why]) => toOption(id, false, why))]
    return wrong.length ? shuffle(all, rng) : all
  }
  if (kind === 'meaning') {
    const { topic, en } = spec.heard!, close = scenario.confused[topic] ?? []
    const rest = shuffle(Object.keys(scenario.meanings).filter((t) => t !== topic && !close.includes(t)), rng)
    return shuffle([{ id: topic, label: en, correct: true },
      ...[...close, ...rest].slice(0, 3).map((t) => ({ id: t, label: scenario.meanings[t], correct: false }))], rng)
  }
  const { right, wrong } = spec.say!
  const all = [...wrong]
  for (const id of shuffle(OFF_TOPIC, rng))
    if (all.length < 3 && id !== right && !all.some(([w]) => w === id)) all.push([id, 'That answers a different question. They look puzzled.'])
  return shuffle([toOption(right, true), ...all.slice(0, 3).map(([id, why]) => toOption(id, false, why))], rng)
}

export function makeStep(spec: StepSpec, mode: Mode, scenario: Scenario, rng: Rng, retry = false): Step {
  const kind = spec.choose && mode === 'reply' ? 'choose' : spec.cue ? 'start' : mode === 'reply' && spec.say ? 'reply' : spec.catch ? 'catch' : 'meaning'
  const prompt = { choose: spec.cue?.text ?? 'What do you say?', start: spec.cue?.text, reply: 'What do you say?', catch: spec.catch?.prompt, meaning: 'What did they say?' }[kind]!
  return { id: spec.heard?.id ?? spec.cue!.id, spec, kind, prompt, options: options(spec, kind, scenario, rng), retry }
}

const picker = (scenario: Scenario, progress: Progress, rng: Rng): PickLine => (topic, only = () => true) =>
  pickWeighted(scenario.lines.filter((l) => l.topic === topic && only(l)), (l) => weight(progress, l.id), rng)

/** Some answers open up new questions, and ordering changes the bill at the end. */
export function branch(visit: Visit, queue: Step[], at: number, picked: Option, progress: Progress, rng: Rng = Math.random): { visit: Visit; queue: Step[] } {
  const scenario = SCENARIOS[visit.scenario], f = scenario.follow?.(visit.plan, queue[at], picked, picker(scenario, progress, rng), rng)
  if (!f) return { visit, queue }
  const step = (s: StepSpec) => makeStep(s, visit.mode, scenario, rng)
  const later = queue.slice(at + 1).map((s) => {
    const fresh = s.retry ? undefined : [f.total, f.swap].find((x) => x && x.heard!.topic === s.spec.heard?.topic)
    return fresh ? step(fresh) : s
  })
  return { visit: { ...visit, plan: f.plan }, queue: [...queue.slice(0, at + 1), ...f.next.map(step), ...later] }
}
/** Nothing to get wrong here, so it is not marked. */
export const isFree = (s: Step) => s.kind === 'choose' && s.options.every((o) => o.correct)

export function makeVisit(id: ScenarioId, mode: Mode, progress: Progress, rng: Rng = Math.random, last?: Visit, who?: StaffId): Visit {
  const scenario = SCENARIOS[id]
  const staff = who ?? pick(scenario.staff.filter((s) => s !== last?.staff), rng)
  const plan = scenario.plan(mode, picker(scenario, progress, rng), rng, last?.plan, staff)
  return {
    scenario: id, mode, plan, staff,
    steps: plan.steps.map((s) => makeStep(s, mode, scenario, rng)),
  }
}

/** A missed line comes back at the end of the visit with its answers reshuffled. */
export const retryStep = (v: Visit, s: Step, rng: Rng = Math.random) => makeStep(s.spec, v.mode, SCENARIOS[v.scenario], rng, true)
