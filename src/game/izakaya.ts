import { PAY_LABEL, PAY_MIX, payStep } from './konbini.ts'
import { IZAKAYA_LINES, replyById } from './lines.ts'
import { asBill, dishById, IZAKAYA_MENU } from './menu.ts'
import { pick, shuffle } from './random.ts'
import { askForBill, cashOnlyStep, emptyTab, partyStep, seatStep, servedKey, splitStep, sum, talk, tasteStep, thankThem, totalStep } from './talk.ts'
import type { BillItem, PickLine, Scenario, StepSpec, Tab } from './types.ts'

const DRINKS = {
  otoshi: { jp: 'お通し', en: 'Starter', price: 400 },
  beer: { jp: '生ビール', en: 'Draft beer', price: 550 },
  tea: { jp: 'ウーロン茶', en: 'Oolong tea', price: 350 },
} satisfies Record<string, Omit<BillItem, 'qty'>>

type Evening = { id: string; people: 1 | 2; drink: 'beer' | 'tea'; refill: boolean }
const EVENINGS: Evening[] = [
  { id: 'solo-beer', people: 1, drink: 'beer', refill: true }, { id: 'pair-beer', people: 2, drink: 'beer', refill: false },
  { id: 'solo-tea', people: 1, drink: 'tea', refill: false }, { id: 'pair-tea', people: 2, drink: 'tea', refill: false },
]
const billFor = (o: Evening, dishes: Tab['dishes']): BillItem[] => [
  { ...DRINKS.otoshi, qty: o.people }, { ...DRINKS[o.drink], qty: o.people + (o.refill ? 1 : 0) },
  ...dishes.map((d) => asBill(dishById[d.id], d.qty)),
]
const SEASONING = { tare: 'with sauce', shio: 'with salt', omakase: 'let them choose' }
const sauceStep = (seasoning: string, line: PickLine): StepSpec => ({ chapter: 'Ordering', heard: line('sauce'), say: { right: seasoning, wrong: (['tare', 'shio', 'omakase'] as const).filter((x) => x !== seasoning)
  .map((x): [string, string] => [x, { tare: 'It comes covered in sweet soy sauce.', shio: 'It comes with salt.', omakase: 'They choose for you.' }[x]]).concat([['yes', 'Yes to which one?']]) } })

const menu = talk({
  menu: IZAKAYA_MENU, questions: ['whatis', 'cost'], most: 3, elseTopic: 'confirm', straightAway: false,
  elseWrong: [['oishii', 'They smile. You have not eaten anything yet.'], ['one', 'They already know how many you are.']],
  settle: (d, plan, line) => (d.unit === 'stick' ? [sauceStep(Object.entries(SEASONING).find(([, v]) => v === plan.note.find((n) => n.label === 'Skewers')!.value)![0], line)] : []),
  closing: (line, rng) => (rng() < 0.5 ? [tasteStep(line)] : []),
  bill: (plan, dishes) => billFor(EVENINGS.find((x) => x.id === plan.id)!, dishes),
})

export const izakaya: Scenario = {
  id: 'izakaya', name: 'Izakaya', blurb: 'Eat and drink at the counter',
  staff: ['ryusei', 'tsumugi'],
  lines: IZAKAYA_LINES,
  meanings: {
    party: 'How many people?', seat: 'Is a counter seat okay?', guide: 'This way, please.', drink: 'Have you decided on drinks?',
    otoshi: 'Here is your starter (added to the bill).', food: 'Have you decided what to order?', sauce: 'Sauce or salt, which would you like?',
    confirm: 'Is that everything?', refill: 'Would you like another drink?', clear: 'May I clear these plates?',
    last: "It's last orders. Would you like anything?", split: 'Paying together, or separately?', pay: 'How would you like to pay?',
    cashonly: "It's cash only. Is that okay?", howmany: 'How many sticks would you like?', soldout: "Sorry, it's sold out today.", taste: 'How does it taste?',
  },
  confused: {
    party: ['seat', 'drink'], seat: ['party', 'guide'], guide: ['otoshi', 'seat'], drink: ['food', 'refill'], otoshi: ['guide', 'clear'],
    food: ['drink', 'confirm'], sauce: ['split', 'food'], confirm: ['food', 'clear'], refill: ['clear', 'last'], clear: ['confirm', 'refill'],
    last: ['refill', 'confirm'], split: ['pay', 'party'], pay: ['split', 'cashonly'], cashonly: ['pay', 'split'], howmany: ['party', 'sauce'], soldout: ['last', 'cashonly'], taste: ['refill', 'confirm'],
  },
  plan(mode, line, rng, last) {
    const o = pick(EVENINGS.filter((x) => x.id !== last?.id), rng)
    const pay = pick(PAY_MIX, rng)
    const seasoning = pick(['tare', 'shio', 'omakase'] as const, rng)
    const split = pick(['together', 'separate'] as const, rng)
    const speakFirst = mode === 'reply'
    const browsing = rng() < 0.4 // still reading the menu when they first ask
    const steps: StepSpec[] = []
    const add = (chapter: string, s: Omit<StepSpec, 'chapter'>) => steps.push({ chapter, ...s })
    let tab = emptyTab()

    steps.push(partyStep(o.people, line), seatStep(line, rng))

    const [right, half, swap] = o.drink === 'beer'
      ? (o.people === 1 ? ['beer1', 'beer2', 'tea1'] : ['beer2', 'beer1', 'tea2'])
      : (o.people === 1 ? ['tea1', 'tea2', 'beer1'] : ['tea2', 'tea1', 'beer2'])
    add('Ordering', { heard: line('drink'), say: { right, wrong: [
      [half, o.people === 1 ? 'Two drinks arrive. You only have two hands.' : 'One drink arrives. Your friend looks thirsty.'],
      [swap, o.drink === 'beer' ? 'Tea arrives instead of beer.' : 'Beer arrives instead of tea.'], ['notyet', 'They go away again. You stay thirsty.']] } })
    if (rng() < 0.5) add('Ordering', { heard: line('otoshi') })

    add('Ordering', { heard: line('food'), say: browsing
      ? { right: 'notyet', wrong: [['thatsall', 'They think you only came for drinks.'], ['bill', 'They start adding up your bill.'], ['gochisou', 'They think you are leaving.']] }
      : { right: 'recommend', wrong: [['thatsall', 'They think you only came for drinks.'], ['bill', 'They start adding up your bill.'], ['gochisou', 'They think you are leaving.']] } })
    if (browsing && speakFirst) {
      add('Ordering', { cue: { id: 'say-call', text: "You've read the menu. Get their attention so you can order.", then: 'go-ahead' },
        say: { right: 'call', wrong: [['bill', 'They bring the bill.'], ['gochisou', 'They think you are leaving.'], ['notyet', 'They nod and walk away again.']] } })
      add('Ordering', { cue: { id: 'say-recommend', text: "You can't decide. Ask what's good.", then: 'ack' },
        say: { right: 'recommend', wrong: [['thatsall', 'They think your order is finished.'], ['itadaki', 'They smile, but there is no food yet.'], ['fine', 'They wait for you to order.']] } })
    }
    if (speakFirst) {
      // From here the conversation branches: see `follow`
      const first = menu.recommend(tab, line)
      tab = first.tab; steps.push(first.step)
    } else {
      // Listening visits hear about two things, then have to recognise them when they arrive
      const gone = rng() < 0.2
      for (const n of [0, 1]) {
        const { tab: now, dish: d } = menu.choose(tab, line)
        tab = now
        steps.push(menu.named(d, line, rng), menu.explain(d, line, rng))
        if (n === 0 && gone) { add('Ordering', { heard: line('soldout') }); continue }
        const qty = d.unit === 'stick' ? pick([1, 2], rng) : 1
        if (d.unit === 'stick' && rng() < 0.4) add('Ordering', { heard: line('howmany') })
        tab = { ...tab, dishes: [...tab.dishes, { id: d.id, qty }] }
      }
      if (tab.dishes.some((d) => dishById[d.id].unit === 'stick') && rng() < 0.4) steps.push(sauceStep(seasoning, line))
      if (rng() < 0.4) add('Ordering', { heard: line('confirm') })
      for (const d of tab.dishes) steps.push(menu.bring(dishById[d.id], line, rng))
      if (rng() < 0.3) add('Eating', { heard: line('taste') })
    }

    const middle: Record<string, () => void> = {
      refill: () => add('Eating', { heard: line('refill'), say: o.refill
        ? { right: 'refill', wrong: [['no', 'No second beer for you.'], ['bill', 'They bring the bill.'], ['fine', 'Said to an offer, this sounds like "no thanks". No beer for you.']] }
        : { right: 'no', wrong: [['refill', 'A beer you did not want is on its way.'], ['one', 'They already know how many you are.'], ['itadaki', 'They smile, but wait for an answer.']] } }),
      clear: () => add('Eating', { heard: line('clear'), say: { right: 'yes', wrong: [['notyet', 'They leave the empty plates in front of you.'], ['this', 'They look for something to bring you.'], ['two', 'They already know how many you are.']] } }),
      last: () => add('Eating', { heard: line('last'), say: { right: 'no', wrong: [['refill', 'A beer you did not want is on its way.'], ['call', 'They wait for an order you do not have.'], ['one', 'They already know how many you are.']] } }),
    }
    // Replying visits already include the lines you start yourself, so they get fewer interruptions.
    const extras = shuffle(o.refill ? ['clear', 'last'] : ['refill', 'clear', 'last'], rng).slice(0, 1)
    for (const t of ['refill', 'clear', 'last']) if (extras.includes(t) || (t === 'refill' && o.refill)) middle[t]()

    if (speakFirst) steps.push(askForBill)
    if (o.people === 2) steps.push(splitStep(split, line))
    const bill = billFor(o, tab.dishes), total = sum(bill)
    steps.push(totalStep(total, line, rng))
    steps.push(pay === 'cash' && rng() < 0.6 ? cashOnlyStep(line) : payStep(pay, line('pay'), 'Paying'))
    if (speakFirst) steps.push(thankThem)

    return {
      id: o.id, pay, people: o.people, total, steps, bill, tab,
      intro: 'You slide the door open. The grill is smoking and every seat but the counter is taken.',
      note: [
        { label: 'People', value: String(o.people) },
        { label: 'Drinks', value: `${o.people} ${o.drink === 'beer' ? 'draft beer' : 'oolong tea'}` },
        { label: 'Food', value: browsing ? 'not decided yet' : "ask what's good" },
        { label: 'Skewers', value: SEASONING[seasoning] },
        { label: 'Another drink', value: o.refill ? 'yes, beer' : 'no' },
        ...(o.people === 2 ? [{ label: 'Bill', value: split }] : []),
        { label: 'Pay with', value: PAY_LABEL[pay] },
      ],
    }
  },
  world: (plan) => ({ pair: plan.people === 2 }),
  follow: menu.follow,
  react(world, step, picked, plan) {
    if (step.retry) return world // the evening has moved on by then
    const o = EVENINGS.find((x) => x.id === plan.id)!
    const replied = step.kind === 'reply' ? replyById[picked.id].id : undefined
    switch (step.spec.heard?.topic) {
      case 'drink': { // you get what you asked for, right or wrong
        const order = replied ?? `${o.drink}${o.people}`
        return { ...world, otoshi: true, beer: order.startsWith('beer'), tea: order.startsWith('tea'), twoDrinks: order.endsWith('2') }
      }
      case 'otoshi': return { ...world, otoshi: true }
      case 'bring': return { ...world, [servedKey(step, plan)]: true }
      case 'refill': return { ...world, refill: replied ? replied === 'refill' : o.refill }
      case 'clear': return replied && replied !== 'yes' ? world : Object.fromEntries(Object.entries(world).filter(([k]) => k !== 'otoshi' && !k.startsWith('dish-')))
      case 'split': case 'total': return { ...world, slip: true }
      default: return world
    }
  },
}
