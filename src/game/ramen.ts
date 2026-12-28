import { RAMEN_LINES } from './lines.ts'
import { asBill, dishById, RAMEN_MENU } from './menu.ts'
import { pick, shuffle } from './random.ts'
import { byId, emptyTab, optionalWays, sum, talk } from './talk.ts'
import type { BillItem, PickLine, Plan, Scenario, StepSpec, Tab } from './types.ts'

/** The ticket machine's corner buttons. Which broth is where changes every visit. */
export const CORNERS = { tl: 'Top left', tr: 'Top right', bl: 'Bottom left', br: 'Bottom right' }
export type Corner = keyof typeof CORNERS
const KEYS = Object.keys(CORNERS) as Corner[]
const BROTHS = RAMEN_MENU.filter((d) => d.group === 'broth').map((d) => d.id), TOPPINGS = RAMEN_MENU.filter((d) => d.group === 'topping').map((d) => d.id)
const KAEDAMA: BillItem = { jp: '替え玉', en: 'Extra noodles', qty: 1, price: 150 }
const billFor = (dishes: Tab['dishes'], more: boolean) => [...dishes.map((d) => asBill(dishById[d.id], d.qty)), ...(more ? [KAEDAMA] : [])]
const wantsMore = (plan: Plan) => plan.note.find((n) => n.label === 'Extra noodles')!.value === 'yes'

const buttonStep = (corner: Corner, line: PickLine): StepSpec => ({ chapter: 'Ticket machine', heard: line('button', byId(`button-${corner}`)), catch: {
  prompt: 'Which button do you press?', right: CORNERS[corner], wrong: Object.values(CORNERS).filter((c) => c !== CORNERS[corner]) } })
const toppingStep = (line: PickLine): StepSpec => ({ chapter: 'Ticket machine', heard: line('topping'), choose: { ways: ['recommend', 'no'],
  wrong: [['gochisou', 'They think you are leaving already.'], ['one', 'They already know how many you are.']] } })

const menu = talk({
  menu: RAMEN_MENU, questions: ['whatis', 'flavour', 'cost'], most: 1, elseTopic: 'topping', elseWrong: [], straightAway: false,
  settle: () => [], closing: () => [], bill: (plan, dishes) => billFor(dishes, wantsMore(plan)),
  // Toppings are optional, so there is always a polite way out
  ways: (tab, more) => (tab.dishes.length ? optionalWays(tab, more) : undefined), tight: true,
  first(plan, step, picked, line) {
    const tab = plan.tab!, topic = step.spec.heard?.topic
    if (topic === 'topping' && picked.id === 'recommend') { const r = menu.recommend(tab, line); return { plan: { ...plan, tab: r.tab }, next: [r.step] } }
    // No topping, or a wrong answer: they move on
    if (topic === 'topping' || (step.kind === 'choose' && picked.id === 'no')) return { plan, next: [] }
  },
  chosen(d, plan, tab, line, rng) {
    const dishes = [...tab.dishes, { id: d.id, qty: 1 }], bill = billFor(dishes, wantsMore(plan)), next = { ...plan, bill, total: sum(bill) }
    if (d.group === 'topping') return { plan: { ...next, tab: { ...tab, dishes } }, next: [] }
    // The broth decides which button to press, and what arrives later
    return { plan: { ...next, tab: { ...tab, dishes, heardOf: [], asked: [], pool: TOPPINGS } }, swap: menu.bring(d, line, rng),
      next: [buttonStep(KEYS[tab.pool!.indexOf(d.id)], line), toppingStep(line)] }
  },
})

export const ramen: Scenario = {
  id: 'ramen', name: 'Ramen shop', blurb: 'Buy a ticket, slurp your noodles',
  staff: ['sorin', 'himari'],
  lines: RAMEN_LINES,
  meanings: {
    ticket: 'Please buy a meal ticket first.', notes: 'This machine only takes 1,000 yen notes.', how: 'Put your money in, then press a button.',
    sit: 'Sit anywhere you like.', take: "I'll take your meal ticket.", firm: 'How firm would you like your noodles?',
    rich: 'How strong would you like the soup?', garlic: 'Would you like garlic in it?', rice: 'Rice is free. Would you like some?',
    bib: 'Would you like a paper bib?', topping: 'Would you like a topping?', soldout: "Sorry, it's sold out today.", water: 'Water is self-service.', hot: 'Careful, the bowl is hot.', more: 'Would you like extra noodles?',
  },
  confused: {
    ticket: ['take', 'notes'], notes: ['ticket', 'how'], how: ['ticket', 'notes'], sit: ['take', 'water'], take: ['ticket', 'sit'],
    firm: ['rich', 'more'], rich: ['firm', 'garlic'], garlic: ['rich', 'rice'], rice: ['more', 'water'], bib: ['rice', 'garlic'],
    water: ['rice', 'hot'], hot: ['water', 'bib'], more: ['rice', 'firm'], topping: ['garlic', 'more'], soldout: ['notes', 'take'],
  },
  plan(mode, line, rng, last) {
    const speakFirst = mode === 'reply'
    const pool = shuffle(BROTHS.filter((b) => b !== last?.id), rng).slice(0, 4)
    let tab: Tab = { ...emptyTab(), pool }
    const firmness = pick(['firm', 'regular', 'soft'] as const, rng)
    const strength = pick(['strong', 'regular', 'light'] as const, rng)
    const want = { garlic: rng() < 0.5, rice: rng() < 0.5, bib: rng() < 0.5, more: rng() < 0.6 }
    const asksStrength = rng() < 0.35
    const extras = shuffle(['rice', 'bib', 'water'] as const, rng).slice(0, 1)
    const steps: StepSpec[] = []
    const add = (chapter: string, s: Omit<StepSpec, 'chapter'>) => steps.push({ chapter, ...s })
    const yesNo = (yes: boolean, gotIt: string, missedIt: string): StepSpec['say'] => (yes
      ? { right: 'yes', wrong: [['no', missedIt]] } : { right: 'no', wrong: [['yes', gotIt]] })

    // At the machine, before you sit down
    add('Ticket machine', { heard: line('ticket') })
    const trouble = pick(['notes', 'how', 'none'] as const, rng)
    if (trouble === 'notes') {
      add('Ticket machine', { heard: line('notes') })
      if (speakFirst) add('Ticket machine', { cue: { id: 'say-change', text: 'You only have a ¥10,000 note. Ask them to change it.', then: 'wait' },
        say: { right: 'change', wrong: [['cash', 'They nod. The machine still refuses your note.'], ['bill', 'You have not eaten anything yet.'], ['this', 'They look at the note, unsure what you want.']] } })
    }
    if (trouble === 'how') {
      if (speakFirst) add('Ticket machine', { cue: { id: 'say-howto', text: "You're stuck at the machine. Say you don't know how to use it.", then: 'ack' },
        say: { right: 'howto', wrong: [['notyet', 'They leave you to it.'], ['call', 'They point back at the machine.'], ['fine', 'They think you are managing. You are not.']] } })
      add('Ticket machine', { heard: line('how') })
    }
    if (speakFirst) add('Ticket machine', { cue: { id: 'say-popular', text: "You can't read the buttons. Ask what's good.", then: 'ack' },
      say: { right: 'recommend', wrong: [['this', 'You point at a button at random. They shrug.'], ['fine', 'They leave you to it.'], ['gochisou', 'They think you are leaving already.']] } })
    if (speakFirst) { const first = menu.recommend(tab, line); tab = first.tab; steps.push(first.step) } // branches from here: see `menu`
    else {
      const talkAbout = () => { const c = menu.choose(tab, line); tab = c.tab; steps.push(menu.named(c.dish, line, rng), menu.explain(c.dish, line, rng)); return c.dish }
      let d = talkAbout()
      if (rng() < 0.25) { add('Ticket machine', { heard: line('soldout') }); d = talkAbout() }
      if (rng() < 0.6) steps.push(menu.flavour(d, line, rng))
      steps.push(buttonStep(KEYS[pool.indexOf(d.id)], line))
      tab = { ...tab, dishes: [{ id: d.id, qty: 1 }], heardOf: [], pool: TOPPINGS }
      if (rng() < 0.6) { add('Ticket machine', { heard: line('topping') }); const top = talkAbout(); tab = { ...tab, dishes: [...tab.dishes, { id: top.id, qty: 1 }] } }
    }

    // At the counter
    add('Ordering', { heard: line('sit') })
    if (rng() < 0.3) add('Ordering', { heard: line('take') })
    const firmResult = { firm: 'Your noodles come out firm.', regular: 'Your noodles come out regular.', soft: 'Your noodles come out soft.' }
    add('Ordering', { heard: line('firm'), say: { right: firmness, wrong: [
      ...(['firm', 'regular', 'soft'] as const).filter((f) => f !== firmness).map((f): [string, string] => [f, firmResult[f]]),
      ['strong', "That's for the soup. They asked about the noodles."]] } })
    if (asksStrength) {
      const soupResult = { strong: 'The soup comes out very salty.', regular: 'The soup comes out regular.', light: 'The soup comes out light.' }
      add('Ordering', { heard: line('rich'), say: { right: strength, wrong: [
        ...(['strong', 'regular', 'light'] as const).filter((f) => f !== strength).map((f): [string, string] => [f, soupResult[f]]),
        ['firm', "That's for the noodles. They asked about the soup."]] } })
    }
    add('Ordering', { heard: line('garlic'), say: want.garlic
      ? { right: 'yes', wrong: [['nogarlic', 'No garlic for you.'], ['kaedama', 'You have not started the first noodles yet.']] }
      : { right: 'nogarlic', wrong: [['yes', 'A big spoon of garlic goes in.'], ['strong', 'They wonder if you mean strong garlic.']] } })
    const extra = {
      rice: () => add('Ordering', { heard: line('rice'), say: yesNo(want.rice, 'You get a bowl of rice you did not want.', 'No rice for you.') }),
      bib: () => add('Ordering', { heard: line('bib'), say: yesNo(want.bib, 'You get a bib you did not want.', 'No bib. Your shirt gets the soup.') }),
      water: () => add('Ordering', { heard: line('water') }),
    }
    for (const e of extras) extra[e]()

    // Eating
    // A branching visit replaces this with whatever you ordered
    steps.push(menu.bring(dishById[tab.dishes[0]?.id ?? pool[0]], line, rng))
    if (rng() < 0.3) add('Eating', { heard: line('hot') })
    if (speakFirst && want.more && rng() < 0.5)
      add('Eating', { cue: { id: 'say-kaedama', text: 'The noodles are gone but there is soup left. Order extra noodles.', then: 'ack' },
        say: { right: 'kaedama', wrong: [['refill', 'They look around for a beer.'], ['firm', 'Firm what?'], ['gochisou', 'They think you are leaving.']] } })
    else add('Eating', { heard: line('more'), say: want.more
      ? { right: 'kaedama', wrong: [['no', 'No extra noodles for you.'], ['nogarlic', 'They were not asking about garlic this time.']] }
      : { right: 'no', wrong: [['kaedama', 'Another round of noodles lands in your soup.'], ['firm', 'They take that as an order for firm extra noodles.']] } })
    if (speakFirst) add('Leaving', { cue: { id: 'say-thanks', text: 'You get up to leave. Thank them for the meal.', then: 'ack' },
      say: { right: 'gochisou', wrong: [['itadaki', 'That is what you say before eating.'], ['bill', 'You already paid at the machine.'], ['kaedama', 'They start boiling more noodles.']] } })

    const bill = billFor(tab.dishes.length ? tab.dishes : [{ id: pool[0], qty: 1 }], want.more)
    const answer = (b: boolean) => (b ? 'yes' : 'no')
    return {
      id: pool[0], pay: 'cash', people: 1, steps, bill, total: sum(bill), tab, corners: Object.fromEntries(pool.map((b, i) => [KEYS[i], b])),
      intro: 'Steam, slurping and a ticket machine by the door. Every button is in Japanese.',
      note: [
        { label: 'Ramen', value: "ask what's good" }, { label: 'Noodles', value: firmness },
        ...(asksStrength ? [{ label: 'Soup', value: strength }] : []),
        { label: 'Garlic', value: answer(want.garlic) },
        ...(extras.includes('rice') ? [{ label: 'Rice', value: answer(want.rice) }] : []),
        ...(extras.includes('bib') ? [{ label: 'Paper bib', value: answer(want.bib) }] : []),
        { label: 'Extra noodles', value: answer(want.more) },
      ],
    }
  },
  world: (plan) => ({ machine: true, ...Object.fromEntries(Object.entries(plan.corners!).map(([c, b]) => [`at-${c}-${b}`, true])) }),
  follow: menu.follow,
  react(world, step, picked, plan) {
    if (step.retry) return world // the meal has moved on by then
    const wants = (label: string) => plan.note.find((n) => n.label === label)?.value === 'yes'
    const said = step.kind === 'reply' || step.kind === 'start' ? picked.id : undefined
    if (step.id === 'say-kaedama') return { ...world, kaedama: said === 'kaedama' }
    switch (step.spec.heard?.topic) {
      // The right button lights up and drops your ticket
      case 'button': return { ...world, [`lit-${step.id.split('-')[1]}`]: true, tickets: true }
      case 'sit': return { water: true, tickets: true }
      case 'take': case 'firm': return { ...world, tickets: false }
      case 'garlic': return { ...world, garlic: said ? said === 'yes' : wants('Garlic') }
      case 'rice': return { ...world, rice: said ? said === 'yes' : wants('Rice') }
      case 'bib': return { ...world, bib: said ? said === 'yes' : wants('Paper bib') }
      case 'bring': return { ...world, ...Object.fromEntries(plan.tab!.dishes.map((d) => [d.id, true])) }
      case 'more': return { ...world, kaedama: said ? said === 'kaedama' || said === 'firm' : wants('Extra noodles') }
      default: return world
    }
  },
}
