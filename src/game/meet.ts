import { BIOS, CARD_CHOICES, CARD_KINDS, CARD_LABEL, loadCard, MEET_LINES, PEOPLE, QUESTIONS, THEY_ASK, type Card, type PersonId } from './people.ts'
import { pick, shuffle } from './random.ts'
import { byId } from './talk.ts'
import type { Chat, Follow, PickLine, Rng, Scenario, StepSpec } from './types.ts'

const other = (kind: keyof Card, card: Card, rng: Rng) => pick(CARD_CHOICES[kind].filter((c) => c.id !== card[kind]), rng)
/** Answers to their questions. The right one is whatever is true for you. */
function reply(topic: string, card: Card, rng: Rng): Pick<StepSpec, 'say' | 'choose'> {
  const any = (kind: keyof Card) => pick(CARD_CHOICES[kind], rng).id
  const mine = (kind: 'from' | 'job' | 'hobby' | 'food' | 'stay', misses: [string, string][]): Pick<StepSpec, 'say'> => {
    const o = other(kind, card, rng)
    return { say: { right: card[kind], wrong: [[o.id, `Now they think: "${o.line.en}".`], ...misses] } }
  }
  switch (topic) {
    case 'name': return { say: { right: 'myname', wrong: [[any('from'), 'They wanted your name, not your country.'], ['trip', 'They wonder if your name is Ryokou.'], ['madamada', 'You turn down a compliment they never gave.']] } }
    case 'from': return mine('from', [[any('job'), 'They asked where, not what you do.'], ['trip', 'They nod, but still want to know where from.']])
    case 'job': return mine('job', [[any('from'), 'They asked about work, not your country.'], [any('stay'), 'They wonder what kind of job that is.']])
    case 'hobby': return mine('hobby', [[any('stay'), 'They wonder what kind of hobby that is.'], [any('from'), 'They asked about hobbies, not your country.']])
    case 'food': return mine('food', [[any('job'), 'They look alarmed. They asked what you like to eat.'], [any('stay'), 'They wonder how long you plan to eat for.']])
    case 'long': return mine('stay', [[any('from'), 'They asked how long, not where from.'], [any('food'), 'They laugh. They asked how long you are staying.']])
    case 'first': return { say: { right: card.first, wrong: [[other('first', card, rng).id, card.first === 'first-yes' ? 'Now they think you have been before.' : 'Now they think this is your first visit.'], [any('job'), 'They asked if you had been here before.'], [any('food'), 'They asked if you had been here before.']] } }
    case 'why': return { say: { right: 'trip', wrong: [[any('stay'), 'That is how long, not why.'], ['madamada', 'You turn down a compliment they never gave.'], ['secret', 'They raise an eyebrow and look around for the police.']] } }
    case 'good': return { say: { right: 'madamada', wrong: [['secret', 'They wonder what you are hiding.'], [any('stay'), 'They were praising your Japanese.'], ['trip', 'They were praising your Japanese.']] } }
    case 'natto': return { choose: { ways: ['likeit', 'notforme'], wrong: [[any('from'), 'They asked about sticky soybeans.'], [any('stay'), 'They wonder how anyone could eat natto for that long.']] } }
    case 'age': return { choose: { ways: ['twenties', 'thirties', 'secret'], wrong: [[any('stay'), 'They laugh. You look older than that.']] } }
    default: throw new Error(`No answer for ${topic}`)
  }
}
const theyAsk = (topic: string, line: PickLine, rng: Rng): StepSpec => ({ chapter: 'Talking', heard: line(topic), ...reply(topic, loadCard(), rng) })

function theySay(who: PersonId, ask: string, line: PickLine): StepSpec {
  const heard = line(`bio-${ask}`, byId(`bio-${who}-${ask}`))
  return { chapter: 'Talking', heard, catch: { prompt: `You asked about ${QUESTIONS.find((q) => q.ask === ask)!.about}. What did they say?`, right: heard.en, wrong: BIOS.filter((b) => b.topic === heard.topic && b !== heard).map((b) => b.en) } }
}
/** Reactions that suit each kind of answer. */
const REACTIONS: Record<string, string[]> = { name: ['hajime'], from: ['hee', 'nice'], job: ['wow', 'hee'], dayoff: ['nice', 'metoo'], tip: ['nice', 'really'], pets: ['metoo', 'hee'], karaoke: ['nice', 'metoo', 'wow'], fail: ['really', 'metoo'] }
const react = (ask: string): StepSpec => ({ chapter: 'Talking', quiet: true, cue: { id: `react-${ask}`, text: 'Keep the chat going. How do you react?', then: 'ack' },
  choose: { ways: REACTIONS[ask], wrong: [['madamada', 'That is for when someone praises you.'], ['going', 'They think you want to leave already.'], ...(ask === 'name' ? [['metoo', 'You both have the same name? They look amazed.'] as [string, string]] : [])] } })

/** Your turn: a few questions to pick from, and a way out once you have asked a few. */
function yourTurn(chat: Chat, rng: Rng): StepSpec {
  const left = QUESTIONS.filter((q) => !chat.asked.includes(q.ask)).map((q) => q.line.id)
  // Safe questions come first; the funny ones open up once you have warmed up
  const warm = chat.asked.length >= 2 ? shuffle(left, rng) : left.slice(0, 4)
  return { chapter: 'Talking', quiet: true, cue: { id: `turn-${chat.asked.length}`, text: 'Your turn. What do you want to ask?', then: 'ack' },
    choose: { ways: [...warm.slice(0, chat.asked.length >= 3 ? 3 : 4), ...(chat.asked.length >= 3 ? ['going'] : [])] } }
}
const goodbye = (line: PickLine): StepSpec[] => [
  { chapter: 'Leaving', heard: line('fun'), say: { right: 'wasfun', wrong: [['gochisou', 'They look around for the food.'], ['hajime', 'You already met. They laugh.'], ['notforme', 'Ouch. They look a little hurt.']] } },
  { chapter: 'Leaving', quiet: true, cue: { id: 'say-photo', text: "You'd like a photo to remember this. Ask if you can take one together.", then: 'ack' },
    say: { right: 'photo', wrong: [['whatis', 'They look around to see what you mean.'], ['kudasai', 'They hold on to their phone a little tighter.'], ['secret', 'They wonder what the secret is.']] } },
  { chapter: 'Leaving', heard: line('photo') }, { chapter: 'Leaving', heard: line('meetagain') },
]

export const meet: Scenario = {
  id: 'meet', name: 'Meet people', blurb: 'Chat with someone new',
  staff: ['kota', 'aoi', 'yumi', 'master'],
  lines: MEET_LINES,
  speech: { greet: 'meet-greet', ack: 'meet-ack', confused: 'meet-huh', bye: 'meet-bye' },
  meanings: {
    ...Object.fromEntries(THEY_ASK.map((q) => [q.topic, q.en])), from: 'Where are you from?',
    hello: 'Nice to meet you.', fun: 'It was fun talking to you.', photo: "Of course! Let's take one.", meetagain: "Let's meet again.", cheers: "Let's have a toast!",
  },
  confused: {
    name: ['from', 'age'], from: ['name', 'long'], first: ['why', 'long'], long: ['why', 'first'], why: ['long', 'first'], job: ['hobby', 'why'], hobby: ['job', 'food'], food: ['natto', 'hobby'],
    natto: ['food', 'good'], age: ['name', 'long'], good: ['hello', 'natto'], hello: ['meetagain', 'fun'], fun: ['meetagain', 'good'], photo: ['cheers', 'meetagain'], meetagain: ['hello', 'fun'], cheers: ['photo', 'fun'],
  },
  plan(mode, line, rng, _last, staff) {
    const who = staff as PersonId, card = loadCard(), bar = who === 'yumi' || who === 'master'
    const [opener, ...rest] = ['from', ...shuffle(['first', 'long', 'why', 'job', 'hobby', 'food', 'natto', 'age', 'good'], rng)]
    const steps: StepSpec[] = [{ chapter: 'Meeting', heard: line('hello'), say: { right: 'hajime', wrong: [['gochisou', 'That is for after a meal.'], ['going', 'You only just met.'], ['bill', 'They laugh. They do not work here.']] } }]
    if (bar) steps.push({ chapter: 'Meeting', heard: line('cheers'), say: { right: 'kanpai', wrong: [['itadaki', 'Close, but that is for eating.'], ['madamada', 'They keep their glass in the air, waiting.'], ['going', 'They lower their glass, disappointed.']] } })
    const chat: Chat = { who, asked: [], toAsk: rest }
    if (mode === 'reply') steps.push(theyAsk('name', line, rng), theyAsk(opener, line, rng), yourTurn(chat, rng), ...goodbye(line)) // branches from "your turn": see `follow`
    else {
      const asks = shuffle(QUESTIONS.map((q) => q.ask).filter((a) => a !== 'name'), rng).slice(0, 5)
      steps.push(theyAsk('name', line, rng), theySay(who, 'name', line), theyAsk('from', line, rng))
      asks.forEach((a, i) => { steps.push(theySay(who, a, line)); if (i < 4) steps.push(theyAsk(rest[i], line, rng)) })
      steps.push(...goodbye(line).filter((s) => s.heard))
      chat.asked = ['name', ...asks]
    }
    return {
      id: who, pay: 'cash', people: 1, total: 0, bill: [], steps, chat, intro: PEOPLE[who].intro,
      note: CARD_KINDS.map((k) => ({ label: CARD_LABEL[k], value: CARD_CHOICES[k].find((c) => c.id === card[k])!.label })),
    }
  },
  world: () => ({}),
  follow(plan, step, picked, line, rng): Follow | undefined {
    const id = step.spec.cue?.id
    if (step.retry || !id?.startsWith('turn-') || picked.id === 'going') return
    const ask = picked.id.slice(4), chat: Chat = { ...plan.chat!, asked: [...plan.chat!.asked, ask], toAsk: plan.chat!.toAsk.slice(1) }
    const next = [theySay(chat.who as PersonId, ask, line), react(ask)]
    // They ask something back, then it is your turn again
    if (plan.chat!.toAsk.length) next.push(theyAsk(plan.chat!.toAsk[0], line, rng))
    if (chat.asked.length < QUESTIONS.length) next.push(yourTurn(chat, rng))
    return { plan: { ...plan, chat }, next }
  },
  react: (world, step) => (step.spec.heard?.topic === 'cheers' ? { ...world, cheers: true } : world),
}
