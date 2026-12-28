export type Mode = 'listen' | 'reply'
export type ScenarioId = 'konbini' | 'izakaya' | 'ramen'
export type StaffId = 'sora' | 'takehiro' | 'ryusei' | 'tsumugi' | 'sorin' | 'himari'

/** `jp` drives the voice generator, `kana` is the reading the audio is checked against. */
export type StaffLine = {
  id: string; topic: string; jp: string; kana: string; romaji: string; en: string
  /** The word that gives the sentence away, shown after answering. */
  key: [romaji: string, meaning: string]
}
export type ReplyLine = { id: string; jp: string; kana: string; romaji: string; en: string }

/** What a question needs, before its options are shuffled. */
export type StepSpec = {
  chapter: string
  /** What the staff say. Left out when the player speaks first. */
  heard?: StaffLine
  /** The situation, when the player speaks first. */
  cue?: { id: string; text: string; then: string }
  /** Reply ids: the right one, then wrong ones with what they lead to. */
  say?: { right: string; wrong: [id: string, outcome: string][] }
  /** Options for things to catch inside a sentence, such as a price or a dish. */
  catch?: { prompt: string; right: string; wrong: string[]; big?: boolean }
}
export type Option = { id: string; label: string; sub?: string; audio?: string; correct: boolean; outcome?: string }
export type Step = { id: string; spec: StepSpec; kind: 'meaning' | 'catch' | 'reply' | 'start'; prompt: string; options: Option[]; retry: boolean }

export type BillItem = { jp: string; en: string; qty: number; price: number; reducedTax?: boolean }
export type Pay = 'card' | 'cash' | 'suica'
export type Plan = {
  id: string
  note: { label: string; value: string }[]
  intro: string
  bill: BillItem[]; total: number; pay: Pay; people: number
  steps: StepSpec[]
}
export type Visit = { scenario: ScenarioId; mode: Mode; staff: StaffId; plan: Plan; steps: Step[] }

/** Things on the counter that change as the visit goes on. */
export type World = Record<string, boolean>

export type Rng = () => number
/** Picks one line for a topic, favouring the ones the player knows least. */
export type PickLine = (topic: string, only?: (l: StaffLine) => boolean) => StaffLine

export type Scenario = {
  id: ScenarioId; name: string; blurb: string
  staff: StaffId[]
  lines: StaffLine[]
  /** English for each topic, used as the wrong answers in listening questions. */
  meanings: Record<string, string>
  /** The mix-ups a beginner is most likely to make, offered first. */
  confused: Record<string, string[]>
  plan(mode: Mode, line: PickLine, rng: Rng, last?: Plan): Plan
  world(plan: Plan): World
  /** How the counter changes after an answer. */
  react(world: World, step: Step, picked: Option, plan: Plan): World
}
