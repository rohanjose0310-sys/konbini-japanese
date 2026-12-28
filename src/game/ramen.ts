import { RAMEN_LINES } from './lines.ts'
import { pick, shuffle } from './random.ts'
import type { BillItem, Scenario, StepSpec } from './types.ts'

const MENU = {
  shoyu: { jp: '醤油ラーメン', en: 'Soy sauce ramen', price: 850 },
  miso: { jp: '味噌ラーメン', en: 'Miso ramen', price: 950 },
  tonkotsu: { jp: 'とんこつラーメン', en: 'Pork bone ramen', price: 900 },
  shio: { jp: '塩ラーメン', en: 'Salt ramen', price: 850 },
  egg: { jp: '味玉', en: 'Marinated egg', price: 120 },
  kaedama: { jp: '替え玉', en: 'Extra noodles', price: 150 },
} satisfies Record<string, Omit<BillItem, 'qty'>>

export type Soup = 'shoyu' | 'miso' | 'tonkotsu' | 'shio'
export const SOUPS: Soup[] = ['shoyu', 'miso', 'tonkotsu', 'shio']
const SOUP_NAME: Record<Soup, string> = { shoyu: 'Shouyu (soy sauce)', miso: 'Miso', tonkotsu: 'Tonkotsu (pork bone)', shio: 'Shio (salt)' }
/** The ticket machine's corner buttons. You buy whichever one they say is popular. */
export const CORNERS = { tl: 'Top left', tr: 'Top right', bl: 'Bottom left', br: 'Bottom right' }
type Corner = keyof typeof CORNERS
export const SOUP_AT: Record<Corner, Soup> = { tl: 'shoyu', tr: 'miso', bl: 'tonkotsu', br: 'shio' }
const cornerOf = (id: string) => id.split('-')[1] as Corner

export const ramen: Scenario = {
  id: 'ramen', name: 'Ramen shop', blurb: 'Buy a ticket, slurp your noodles',
  staff: ['sorin', 'himari'],
  lines: RAMEN_LINES,
  meanings: {
    ticket: 'Please buy a meal ticket first.', notes: 'This machine only takes 1,000 yen notes.', how: 'Put your money in, then press a button.',
    sit: 'Sit anywhere you like.', take: "I'll take your meal ticket.", firm: 'How firm would you like your noodles?',
    rich: 'How strong would you like the soup?', garlic: 'Would you like garlic in it?', rice: 'Rice is free. Would you like some?',
    bib: 'Would you like a paper bib?', water: 'Water is self-service.', hot: 'Careful, the bowl is hot.', more: 'Would you like extra noodles?',
  },
  confused: {
    ticket: ['take', 'notes'], notes: ['ticket', 'how'], how: ['ticket', 'notes'], sit: ['take', 'water'], take: ['ticket', 'sit'],
    firm: ['rich', 'more'], rich: ['firm', 'garlic'], garlic: ['rich', 'rice'], rice: ['more', 'water'], bib: ['rice', 'garlic'],
    water: ['rice', 'hot'], hot: ['water', 'bib'], more: ['rice', 'firm'],
  },
  plan(mode, line, rng, last) {
    const speakFirst = mode === 'reply'
    const popular = line('popular', (l) => SOUP_AT[cornerOf(l.id)] !== last?.id)
    const corner = cornerOf(popular.id), soup = SOUP_AT[corner]
    const firmness = pick(['firm', 'regular', 'soft'] as const, rng)
    const strength = pick(['strong', 'regular', 'light'] as const, rng)
    const want = { garlic: rng() < 0.5, rice: rng() < 0.5, bib: rng() < 0.5, more: rng() < 0.6, egg: rng() < 0.5 }
    const asksStrength = rng() < 0.6
    const extras = shuffle(['rice', 'bib', 'water'] as const, rng).slice(0, speakFirst ? 1 : 2)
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
    add('Ticket machine', { heard: popular, catch: {
      prompt: 'Which button is the popular one?', right: CORNERS[corner], wrong: Object.values(CORNERS).filter((c) => c !== CORNERS[corner]) } })

    // At the counter
    add('Ordering', { heard: line('sit') })
    if (rng() < 0.5) add('Ordering', { heard: line('take') })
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
    add('Eating', { heard: line('serve', (l) => l.id === `serve-${soup}`), catch: {
      prompt: 'Which ramen is this?', right: SOUP_NAME[soup], wrong: SOUPS.filter((s) => s !== soup).map((s) => SOUP_NAME[s]) } })
    if (rng() < 0.6) add('Eating', { heard: line('hot') })
    if (speakFirst && want.more && rng() < 0.5)
      add('Eating', { cue: { id: 'say-kaedama', text: 'The noodles are gone but there is soup left. Order extra noodles.', then: 'ack' },
        say: { right: 'kaedama', wrong: [['refill', 'They look around for a beer.'], ['firm', 'Firm what?'], ['gochisou', 'They think you are leaving.']] } })
    else add('Eating', { heard: line('more'), say: want.more
      ? { right: 'kaedama', wrong: [['no', 'No extra noodles for you.'], ['nogarlic', 'They were not asking about garlic this time.']] }
      : { right: 'no', wrong: [['kaedama', 'Another round of noodles lands in your soup.'], ['firm', 'They take that as an order for firm extra noodles.']] } })
    if (speakFirst) add('Leaving', { cue: { id: 'say-thanks', text: 'You get up to leave. Thank them for the meal.', then: 'ack' },
      say: { right: 'gochisou', wrong: [['itadaki', 'That is what you say before eating.'], ['bill', 'You already paid at the machine.'], ['kaedama', 'They start boiling more noodles.']] } })

    const bill: BillItem[] = [soup, ...(want.egg ? ['egg' as const] : []), ...(want.more ? ['kaedama' as const] : [])].map((k) => ({ ...MENU[k], qty: 1 }))
    const answer = (b: boolean) => (b ? 'yes' : 'no')
    return {
      id: soup, pay: 'cash', people: 1, steps, bill, total: bill.reduce((n, i) => n + i.price, 0),
      intro: 'Steam, slurping and a ticket machine by the door. Every button is in Japanese.',
      note: [
        { label: 'Noodles', value: firmness },
        ...(asksStrength ? [{ label: 'Soup', value: strength }] : []),
        { label: 'Garlic', value: answer(want.garlic) },
        ...(extras.includes('rice') ? [{ label: 'Rice', value: answer(want.rice) }] : []),
        ...(extras.includes('bib') ? [{ label: 'Paper bib', value: answer(want.bib) }] : []),
        { label: 'Extra noodles', value: answer(want.more) },
      ],
    }
  },
  world: () => ({ machine: true }),
  react(world, step, picked, plan) {
    if (step.retry) return world // the meal has moved on by then
    const wants = (label: string) => plan.note.find((n) => n.label === label)?.value === 'yes'
    const said = step.kind === 'reply' || step.kind === 'start' ? picked.id : undefined
    if (step.id === 'say-kaedama') return { ...world, kaedama: said === 'kaedama' }
    switch (step.spec.heard?.topic) {
      // The popular button lights up and drops your tickets
      case 'popular': return { ...world, [`lit-${cornerOf(step.id)}`]: true, tickets: true }
      case 'sit': return { water: true, tickets: true }
      case 'take': case 'firm': return { ...world, tickets: false }
      case 'garlic': return { ...world, garlic: said ? said === 'yes' : wants('Garlic') }
      case 'rice': return { ...world, rice: said ? said === 'yes' : wants('Rice') }
      case 'bib': return { ...world, bib: said ? said === 'yes' : wants('Paper bib') }
      case 'serve': return { ...world, [plan.id]: true, egg: plan.bill.some((b) => b.en === MENU.egg.en) }
      case 'more': return { ...world, kaedama: said ? said === 'kaedama' || said === 'firm' : wants('Extra noodles') }
      default: return world
    }
  },
}
