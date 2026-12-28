import { izakaya } from './izakaya.ts'
import { konbini } from './konbini.ts'
import { ramen } from './ramen.ts'
import { replyById } from './lines.ts'
import { weight, type Progress } from './progress.ts'
import { pick, pickWeighted, shuffle } from './random.ts'
import type { Mode, Option, Rng, Scenario, ScenarioId, Step, StepSpec, Visit } from './types.ts'

export const SCENARIOS: Record<ScenarioId, Scenario> = { konbini, izakaya, ramen }

/** Replies that fit almost no question, used to fill up to four options. */
const OFF_TOPIC = ['notyet', 'one', 'recommend', 'gochisou']

function options(spec: StepSpec, kind: Step['kind'], scenario: Scenario, rng: Rng): Option[] {
  if (kind === 'catch') {
    const { right, wrong } = spec.catch!
    return shuffle([right, ...wrong.slice(0, 3)].map((label) => ({ id: label, label, correct: label === right })), rng)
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
  const toOption = (id: string, correct: boolean, outcome?: string): Option =>
    ({ id, label: replyById[id].romaji, sub: replyById[id].en, audio: `you/${id}`, correct, outcome })
  return shuffle([toOption(right, true), ...all.slice(0, 3).map(([id, why]) => toOption(id, false, why))], rng)
}

export function makeStep(spec: StepSpec, mode: Mode, scenario: Scenario, rng: Rng, retry = false): Step {
  const kind = spec.cue ? 'start' : mode === 'reply' && spec.say ? 'reply' : spec.catch ? 'catch' : 'meaning'
  const prompt = { start: spec.cue?.text, reply: 'What do you say?', catch: spec.catch?.prompt, meaning: 'What did they say?' }[kind]!
  return { id: spec.heard?.id ?? spec.cue!.id, spec, kind, prompt, options: options(spec, kind, scenario, rng), retry }
}

export function makeVisit(id: ScenarioId, mode: Mode, progress: Progress, rng: Rng = Math.random, last?: Visit): Visit {
  const scenario = SCENARIOS[id]
  const plan = scenario.plan(mode, (topic, only = () => true) =>
    pickWeighted(scenario.lines.filter((l) => l.topic === topic && only(l)), (l) => weight(progress, l.id), rng), rng, last?.plan)
  return {
    scenario: id, mode, plan,
    staff: pick(scenario.staff.filter((s) => s !== last?.staff), rng),
    steps: plan.steps.map((s) => makeStep(s, mode, scenario, rng)),
  }
}

/** A missed line comes back at the end of the visit with its answers reshuffled. */
export const retryStep = (v: Visit, s: Step, rng: Rng = Math.random) => makeStep(s.spec, v.mode, SCENARIOS[v.scenario], rng, true)
