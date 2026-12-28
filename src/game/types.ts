export type Mode = 'listen' | 'reply'
export type ScenarioId = 'konbini' | 'izakaya' | 'ramen' | 'store' | 'sushi' | 'meet'
export type StaffId = 'sora' | 'takehiro' | 'ryusei' | 'tsumugi' | 'sorin' | 'himari' | 'shiro' | 'akashi' | 'jii' | 'itako' | 'kota' | 'aoi' | 'yumi' | 'master'

/** `jp` drives the voice generator, `kana` is the reading the audio is checked against. */
export type StaffLine = {
  id: string; topic: string; jp: string; kana: string; romaji: string; en: string
  /** The word that gives the sentence away, shown after answering. */
  key: [romaji: string, meaning: string]
  /** Recorded at normal speed only; the slow replay is slowed down in the browser. */
  oneSpeed?: boolean
  /** Set when only one person says this. */
  by?: StaffId
}
export type ReplyLine = { id: string; jp: string; kana: string; romaji: string; en: string }

/** What a question needs, before its options are shuffled. */
export type StepSpec = {
  chapter: string
  /** No "certainly" afterwards, because their real answer comes next. */
  quiet?: boolean
  /** What the staff say. Left out when the player speaks first. */
  heard?: StaffLine
  /** The situation, when the player speaks first. */
  cue?: { id: string; text: string; then: string }
  /** Reply ids: the right one, then wrong ones with what they lead to. */
  say?: { right: string; wrong: [id: string, outcome: string][] }
  /** A real choice: any of `ways` is fine and leads somewhere different. `wrong` ones make no sense here. */
  choose?: { ways: string[]; wrong?: [id: string, outcome: string][] }
  /** Options for things to catch inside a sentence, such as a price or a dish. */
  catch?: { prompt: string; right: string; wrong: string[]; big?: boolean }
}
export type Option = { id: string; label: string; sub?: string; audio?: string; correct: boolean; outcome?: string }
export type Step = { id: string; spec: StepSpec; kind: 'meaning' | 'catch' | 'reply' | 'start' | 'choose'; prompt: string; options: Option[]; retry: boolean }

export type BillItem = { jp: string; en: string; qty: number; price: number; reducedTax?: boolean }
export type Pay = 'card' | 'cash' | 'suica'
export type Plan = {
  id: string
  note: { label: string; value: string }[]
  intro: string
  bill: BillItem[]; total: number; pay: Pay; people: number
  /** Store only: the tax comes back at the airport. */
  taxFree?: boolean
  steps: StepSpec[]
  /** Places with a menu to talk about: what has been talked about and ordered so far. */
  tab?: Tab
  /** Meeting people only: who it is, what you have asked, and what they still want to ask. */
  chat?: Chat
  /** Ramen only: which broth is on which big button. */
  corners?: Record<string, string>
}
export type Chat = { who: StaffId; asked: string[]; toAsk: string[] }
export type Tab = { heardOf: string[]; asked: string[]; dishes: { id: string; qty: number }[]; soldOut: boolean; settled: boolean; compared?: boolean; pool?: string[] }
export type Visit = { scenario: ScenarioId; mode: Mode; staff: StaffId; plan: Plan; steps: Step[] }

/** Things on the counter that change as the visit goes on. */
export type World = Record<string, boolean>

export type Rng = () => number
/** Picks one line for a topic, favouring the ones the player knows least. */
export type PickLine = (topic: string, only?: (l: StaffLine) => boolean) => StaffLine

/** `next` comes straight after this answer; `total` replaces the price question once the bill is known, and `swap` a later step on the same topic. */
export type Follow = { plan: Plan; next: StepSpec[]; total?: StepSpec; swap?: StepSpec }

export type Scenario = {
  id: ScenarioId; name: string; blurb: string
  staff: StaffId[]
  lines: StaffLine[]
  /** Replaces the shop phrases said in passing, such as "welcome". */
  speech?: Record<string, string>
  /** English for each topic, used as the wrong answers in listening questions. */
  meanings: Record<string, string>
  /** The mix-ups a beginner is most likely to make, offered first. */
  confused: Record<string, string[]>
  plan(mode: Mode, line: PickLine, rng: Rng, last: Plan | undefined, staff: StaffId): Plan
  world(plan: Plan): World
  /** Where the conversation goes next, for visits that branch. */
  follow?(plan: Plan, step: Step, picked: Option, line: PickLine, rng: Rng): Follow | undefined
  /** How the counter changes after an answer. */
  react(world: World, step: Step, picked: Option, plan: Plan): World
}
