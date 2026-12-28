import { PAY_LABEL, payStep } from './konbini.ts'
import { IZAKAYA_LINES, replyById } from './lines.ts'
import { pick, shuffle, yen } from './random.ts'
import type { BillItem, Scenario, StepSpec } from './types.ts'

const MENU = {
  otoshi: { jp: 'お通し', en: 'Starter', price: 400 },
  beer: { jp: '生ビール', en: 'Draft beer', price: 550 },
  tea: { jp: 'ウーロン茶', en: 'Oolong tea', price: 350 },
  yakitori: { jp: '焼き鳥 盛合せ', en: 'Yakitori', price: 880 },
  tamago: { jp: 'だし巻き卵', en: 'Rolled omelette', price: 650 },
  takoyaki: { jp: 'たこ焼き', en: 'Takoyaki', price: 680 },
} satisfies Record<string, Omit<BillItem, 'qty'>>

type Dish = 'yakitori' | 'tamago' | 'takoyaki'
type Order = { id: string; people: 1 | 2; drink: 'beer' | 'tea'; refill: boolean; best: Dish; extra?: Dish; total: number; near: number[] }
export const ORDERS: Order[] = [
  { id: 'solo-beer', people: 1, drink: 'beer', refill: true, best: 'yakitori', total: 2380, near: [2830, 3280, 2308] },
  { id: 'pair-beer', people: 2, drink: 'beer', refill: false, best: 'tamago', extra: 'yakitori', total: 3430, near: [4330, 3340, 3130] },
  { id: 'solo-tea', people: 1, drink: 'tea', refill: false, best: 'takoyaki', extra: 'tamago', total: 2080, near: [2800, 3080, 2008] },
  { id: 'pair-tea', people: 2, drink: 'tea', refill: false, best: 'yakitori', extra: 'takoyaki', total: 3060, near: [3600, 2060, 3016] },
]
const DISH: Record<Dish, string> = { yakitori: 'Yakitori (grilled chicken skewers)', tamago: 'Dashimaki tamago (rolled omelette)', takoyaki: 'Takoyaki (octopus balls)' }
const OTHER_DISH = 'Karaage (fried chicken)'

export function billFor(o: Order): BillItem[] {
  return [
    { ...MENU.otoshi, qty: o.people },
    { ...MENU[o.drink], qty: o.people + (o.refill ? 1 : 0) },
    ...[o.best, o.extra].filter((d) => d !== undefined).map((d) => ({ ...MENU[d], qty: 1 })),
  ]
}

export const izakaya: Scenario = {
  id: 'izakaya', name: 'Izakaya', blurb: 'Eat and drink at the counter',
  staff: ['ryusei', 'tsumugi'],
  lines: IZAKAYA_LINES,
  meanings: {
    party: 'How many people?', seat: 'Is a counter seat okay?', guide: 'This way, please.', drink: 'Have you decided on drinks?',
    otoshi: 'Here is your starter (added to the bill).', food: 'Have you decided what to order?', sauce: 'Sauce or salt, which would you like?',
    confirm: 'Is that everything?', refill: 'Would you like another drink?', clear: 'May I clear these plates?',
    last: "It's last orders. Would you like anything?", split: 'Paying together, or separately?', pay: 'How would you like to pay?',
    cashonly: "It's cash only. Is that okay?",
  },
  confused: {
    party: ['seat', 'drink'], seat: ['party', 'guide'], guide: ['otoshi', 'seat'], drink: ['food', 'refill'], otoshi: ['guide', 'clear'],
    food: ['drink', 'confirm'], sauce: ['split', 'food'], confirm: ['food', 'clear'], refill: ['clear', 'last'], clear: ['confirm', 'refill'],
    last: ['refill', 'confirm'], split: ['pay', 'party'], pay: ['split', 'cashonly'], cashonly: ['pay', 'split'],
  },
  plan(mode, line, rng, last) {
    const o = pick(ORDERS.filter((x) => x.id !== last?.id), rng)
    const pay = pick(['card', 'cash', 'suica'] as const, rng)
    const seasoning = pick(['tare', 'shio', 'omakase'] as const, rng)
    const split = pick(['together', 'separate'] as const, rng)
    const browsing = rng() < 0.5 // still reading the menu when they first ask
    const dishes = [o.best, o.extra]
    const steps: StepSpec[] = []
    const add = (chapter: string, s: Omit<StepSpec, 'chapter'>) => steps.push({ chapter, ...s })
    const speakFirst = mode === 'reply'

    add('Arriving', { heard: line('party'), say: o.people === 1
      ? { right: 'one', wrong: [['two', 'They lay out a second pair of chopsticks.'], ['tea1', 'They wanted to know how many you are, not your drink.']] }
      : { right: 'two', wrong: [['one', 'They set just one place.'], ['tea2', 'They wanted to know how many you are, not your drink.']] } })
    if (rng() < 0.6) add('Arriving', { heard: line('seat'), say: { right: 'fine', wrong: [
      ['none', 'They look around for another table.'], ['notyet', 'They wait. You stand by the door.']] } })
    else add('Arriving', { heard: line('guide') })

    const [right, half, swap] = o.drink === 'beer'
      ? (o.people === 1 ? ['beer1', 'beer2', 'tea1'] : ['beer2', 'beer1', 'tea2'])
      : (o.people === 1 ? ['tea1', 'tea2', 'beer1'] : ['tea2', 'tea1', 'beer2'])
    add('Ordering', { heard: line('drink'), say: { right, wrong: [
      [half, o.people === 1 ? 'Two drinks arrive. You only have two hands.' : 'One drink arrives. Your friend looks thirsty.'],
      [swap, o.drink === 'beer' ? 'Tea arrives instead of beer.' : 'Beer arrives instead of tea.'], ['notyet', 'They go away again. You stay thirsty.']] } })
    add('Ordering', { heard: line('otoshi') })

    add('Ordering', { heard: line('food'), say: browsing
      ? { right: 'notyet', wrong: [['thatsall', 'They think you only came for drinks.'], ['bill', 'They start adding up your bill.'], ['gochisou', 'They think you are leaving.']] }
      : { right: 'recommend', wrong: [['thatsall', 'They think you only came for drinks.'], ['bill', 'They start adding up your bill.'], ['gochisou', 'They think you are leaving.']] } })
    if (browsing && speakFirst) {
      add('Ordering', { cue: { id: 'say-call', text: "You've read the menu. Get their attention so you can order.", then: 'go-ahead' },
        say: { right: 'call', wrong: [['bill', 'They bring the bill.'], ['gochisou', 'They think you are leaving.'], ['notyet', 'They nod and walk away again.']] } })
      add('Ordering', { cue: { id: 'say-recommend', text: "You can't decide. Ask what's good.", then: 'ack' },
        say: { right: 'recommend', wrong: [['thatsall', 'They think your order is finished.'], ['itadaki', 'They smile, but there is no food yet.'], ['fine', 'They wait for you to order.']] } })
    }
    add('Ordering', { heard: line('recommend', (l) => l.id === `rec-${o.best}`), catch: {
      prompt: 'What do they recommend?', right: DISH[o.best], wrong: [...Object.values(DISH).filter((d) => d !== DISH[o.best]), OTHER_DISH] } })
    if (o.extra && speakFirst)
      add('Ordering', { cue: { id: 'say-this', text: `You'll take that. Now point at the ${MENU[o.extra].en.toLowerCase()} on the menu and order it.`, then: 'ack' },
        say: { right: 'this', wrong: [['bill', 'They bring the bill.'], ['notyet', 'They think you need more time.'], ['gochisou', 'They think you are leaving.']] } })
    if (dishes.includes('yakitori'))
      add('Ordering', { heard: line('sauce'), say: { right: seasoning, wrong: (['tare', 'shio', 'omakase'] as const).filter((x) => x !== seasoning)
        .map((x) => [x, { tare: 'It comes covered in sweet soy sauce.', shio: 'It comes with salt.', omakase: 'They choose for you.' }[x]] as [string, string]).concat([['yes', 'Yes to which one?']]) } })
    add('Ordering', { heard: line('confirm'), say: { right: 'thatsall', wrong: [['notyet', 'They wait for you to add more.'], ['call', 'They get ready to take another order.'], ['one', 'They already know how many you are.']] } })

    const middle: Record<string, () => void> = {
      refill: () => add('Eating', { heard: line('refill'), say: o.refill
        ? { right: 'refill', wrong: [['no', 'No second beer for you.'], ['bill', 'They bring the bill.'], ['fine', 'Said to an offer, this sounds like "no thanks". No beer for you.']] }
        : { right: 'no', wrong: [['refill', 'A beer you did not want is on its way.'], ['one', 'They already know how many you are.'], ['itadaki', 'They smile, but wait for an answer.']] } }),
      clear: () => add('Eating', { heard: line('clear'), say: { right: 'yes', wrong: [['notyet', 'They leave the empty plates in front of you.'], ['this', 'They look for something to bring you.'], ['two', 'They already know how many you are.']] } }),
      last: () => add('Eating', { heard: line('last'), say: { right: 'no', wrong: [['refill', 'A beer you did not want is on its way.'], ['call', 'They wait for an order you do not have.'], ['one', 'They already know how many you are.']] } }),
    }
    // Replying visits already include the lines you start yourself, so they get fewer interruptions.
    const extras = shuffle(o.refill ? ['clear', 'last'] : ['refill', 'clear', 'last'], rng).slice(0, speakFirst ? 1 : 2)
    for (const t of ['refill', 'clear', 'last']) if (extras.includes(t) || (t === 'refill' && o.refill)) middle[t]()

    if (speakFirst) add('Paying', { cue: { id: 'say-bill', text: "You're finished eating. Ask for the bill.", then: 'ack' },
      say: { right: 'bill', wrong: [['call', 'They come over to take another order.'], ['refill', 'Another beer arrives.'], ['itadaki', 'You say it as if you were about to start eating.']] } })
    if (o.people === 2) add('Paying', { heard: line('split'), say: split === 'together'
      ? { right: 'together', wrong: [['separate', 'They split the bill in two.'], ['two', 'They already know there are two of you.'], ['notyet', 'They wait, holding the bill.']] }
      : { right: 'separate', wrong: [['together', 'They hand you the whole bill.'], ['two', 'They already know there are two of you.'], ['notyet', 'They wait, holding the bill.']] } })
    add('Paying', { heard: line('total', (l) => l.id.startsWith(`total-${o.total}-`)),
      catch: { prompt: 'How much is it?', right: yen(o.total), wrong: o.near.map(yen), big: true } })
    if (pay === 'cash' && rng() < 0.6) add('Paying', { heard: line('cashonly'), say: { right: 'fine', wrong: [
      ['card', "They point at the sign: they can't take cards."], ['none', 'They look worried. No money?']] } })
    else steps.push(payStep(pay, line('pay'), 'Paying'))
    if (speakFirst) add('Leaving', { cue: { id: 'say-thanks', text: 'You get up to leave. Thank them for the meal.', then: 'ack' },
      say: { right: 'gochisou', wrong: [['itadaki', 'That is what you say before eating.'], ['call', 'They think you want to order again.'], ['yes', 'They wait. Yes to what?']] } })

    return {
      id: o.id, pay, people: o.people, total: o.total, steps, bill: billFor(o),
      intro: 'You slide the door open. The grill is smoking and every seat but the counter is taken.',
      note: [
        { label: 'People', value: String(o.people) },
        { label: 'Drinks', value: `${o.people} ${o.drink === 'beer' ? 'draft beer' : 'oolong tea'}` },
        { label: 'Food', value: browsing ? 'not decided yet' : "ask what's good" },
        ...(dishes.includes('yakitori') ? [{ label: 'Yakitori', value: { tare: 'sauce', shio: 'salt', omakase: 'they choose' }[seasoning] }] : []),
        { label: 'Another drink', value: o.refill ? 'yes, beer' : 'no' },
        ...(o.people === 2 ? [{ label: 'Bill', value: split }] : []),
        { label: 'Pay with', value: PAY_LABEL[pay] },
      ],
    }
  },
  world: (plan) => ({ pair: plan.people === 2 }),
  react(world, step, picked, plan) {
    if (step.retry) return world // the evening has moved on by then
    const o = ORDERS.find((x) => x.id === plan.id)!
    const replied = step.kind === 'reply' ? replyById[picked.id].id : undefined
    switch (step.spec.heard?.topic) {
      case 'drink': { // you get what you asked for, right or wrong
        const order = replied ?? `${o.drink}${o.people}`
        return { ...world, beer: order.startsWith('beer'), tea: order.startsWith('tea'), twoDrinks: order.endsWith('2') }
      }
      case 'otoshi': return { ...world, otoshi: true }
      case 'confirm': return { ...world, [o.best]: true, ...(o.extra ? { [o.extra]: true } : {}) }
      case 'refill': return { ...world, refill: replied ? replied === 'refill' : o.refill }
      case 'clear': return replied && replied !== 'yes' ? world : { ...world, otoshi: false, yakitori: false, tamago: false, takoyaki: false }
      case 'split': case 'total': return { ...world, slip: true }
      default: return world
    }
  },
}
