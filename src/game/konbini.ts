import { KONBINI_LINES } from './lines.ts'
import { pick, shuffle, yen } from './random.ts'
import { asBill, KONBINI_MENU } from './menu.ts'
import { addBought, emptyTab, sum, totalStep, upsell } from './talk.ts'
import type { BillItem, Pay, Scenario, StepSpec } from './types.ts'

const GOODS = {
  bento: { jp: '幕の内弁当', en: 'Bento', price: 500, reducedTax: true },
  tea: { jp: '緑茶 500ml', en: 'Green tea', price: 150, reducedTax: true },
  onigiri: { jp: 'おにぎり ツナマヨ', en: 'Tuna mayo onigiri', price: 180, reducedTax: true },
  ramen: { jp: 'カップ麺 シーフード', en: 'Seafood cup ramen', price: 240, reducedTax: true },
  nikuman: { jp: '肉まん', en: 'Steamed pork bun', price: 180, reducedTax: true },
  beer: { jp: '缶ビール 350ml', en: 'Can of beer', price: 300 }, // alcohol is taxed at the full 10%
  tiramisu: { jp: 'とろけるティラミス', en: 'Tiramisu cup', price: 330, reducedTax: true },
} satisfies Record<string, Omit<BillItem, 'qty'>>
export type Good = keyof typeof GOODS

type Basket = { id: string; items: Good[]; total: number; near: number[]; asks: string[] }
/** `near` holds prices that sound like the real one, so guessing is hard. */
export const BASKETS: Basket[] = [
  { id: 'lunch', items: ['bento', 'tea'], total: 650, near: [560, 950, 605], asks: ['heat', 'chopsticks'] },
  { id: 'snack', items: ['onigiri', 'ramen'], total: 420, near: [720, 240, 402], asks: ['chopsticks'] },
  { id: 'evening', items: ['nikuman', 'beer'], total: 480, near: [840, 780, 408], asks: ['age'] },
  { id: 'dinner', items: ['bento', 'beer', 'tiramisu'], total: 1130, near: [1310, 1103, 1830], asks: ['heat', 'chopsticks', 'age'] },
]
/** Half of all visits are paid in cash. */
export const PAY_MIX: Pay[] = ['cash', 'cash', 'card', 'suica']
export const PAY_LABEL: Record<Pay, string> = { card: 'Credit card', cash: 'Cash', suica: 'Suica (train card)' }

export function payStep(pay: Pay, heard: StepSpec['heard'], chapter: string): StepSpec {
  const ready = { cash: 'cash', card: 'a card', suica: 'Suica' }
  return { chapter, heard, say: { right: pay, wrong: (['card', 'cash', 'suica'] as const).filter((p) => p !== pay)
    .map((p) => [p, `They get ready for ${ready[p]} instead.`]) } }
}
const list = (names: string[]) => (names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join(' and '))

const snacks = upsell(KONBINI_MENU, 'extra', { reducedTax: true })

export const konbini: Scenario = {
  id: 'konbini', name: 'Konbini', blurb: 'Buy lunch at a convenience store',
  staff: ['sora', 'takehiro'],
  lines: KONBINI_LINES,
  meanings: {
    points: 'Do you have a point card?', heat: 'Would you like it heated up?', bag: 'Do you need a bag?',
    chopsticks: 'Do you need chopsticks?', pay: 'How would you like to pay?', receipt: 'Do you need the receipt?',
    extra: 'Would you like a rice ball or a hot snack with that?', soldout: "Sorry, it's sold out today.",
    age: 'Please touch the screen.', tap: 'Please tap your card here.',
  },
  confused: {
    points: ['pay', 'receipt'], heat: ['chopsticks', 'bag'], bag: ['chopsticks', 'receipt'], chopsticks: ['bag', 'heat'],
    pay: ['points', 'receipt'], receipt: ['bag', 'points'], age: ['tap', 'pay'], tap: ['age', 'pay'], extra: ['heat', 'chopsticks'], soldout: ['age', 'receipt'],
  },
  follow: snacks.follow,
  plan(mode, line, rng, last) {
    const basket = pick(BASKETS.filter((b) => b.id !== last?.id), rng)
    const pay = pick(PAY_MIX, rng)
    const want = { bag: rng() < 0.4, heat: rng() < 0.6, chopsticks: rng() < 0.6, receipt: rng() < 0.4 }
    const yesNo = (yes: boolean, gotIt: string, missedIt: string): StepSpec['say'] => (yes
      ? { right: 'yes', wrong: [['no', missedIt]] }
      : { right: 'no', wrong: [['yes', gotIt], ['none', `They think you're without one. ${gotIt}`]] })
    const specs: Record<string, () => StepSpec> = {
      points: () => ({ chapter: 'At the register', heard: line('points'), say: { right: 'none', wrong: [
        ['yes', "They wait for a point card you don't have."], ['card', 'They reach for the card machine too early.']] } }),
      bag: () => ({ chapter: 'At the register', heard: line('bag'), say: yesNo(want.bag, 'You get a bag you did not want.', 'No bag. You juggle it all out the door.') }),
      heat: () => ({ chapter: 'At the register', heard: line('heat'), say: yesNo(want.heat, 'Your food goes in the microwave.', 'Your bento stays cold.') }),
      chopsticks: () => ({ chapter: 'At the register', heard: line('chopsticks'), say: yesNo(want.chopsticks, 'You get chopsticks you did not want.', 'No chopsticks. Lunch gets messy.') }),
      age: () => ({ chapter: 'At the register', heard: line('age') }),
    }
    // Shops ask these in any order, so the player cannot learn the sequence instead of the words.
    const asked: StepSpec[] = shuffle(['points', 'bag', ...basket.asks], rng).map((t) => specs[t]())
    const steps: StepSpec[] = [], bill: BillItem[] = basket.items.map((i) => ({ qty: 1, ...GOODS[i] }))
    let tab = emptyTab()
    // Replying branches from this offer; listening hears about one thing, and sometimes buys it
    if (mode === 'reply') steps.push({ chapter: 'At the register', heard: line('extra'), choose: { ways: ['recommend', 'no'], wrong: [['none', 'They wonder what you do not have.'], ['cash', 'They reach for the till. They were offering you a snack.']] } })
    else if (rng() < 0.7) {
      const c = snacks.choose(tab, line)
      steps.push({ chapter: 'At the register', heard: line('extra') }, snacks.named(c.dish, line, rng), snacks.explain(c.dish, line, rng))
      tab = c.tab
      if (rng() < 0.2) steps.push({ chapter: 'At the register', heard: line('soldout') })
      else if (rng() < 0.6) { tab = { ...tab, dishes: [{ id: c.dish.id, qty: 1 }] }; bill.push({ ...asBill(c.dish, 1), reducedTax: true }) }
    }
    steps.push(...asked)
    const total = sum(bill)
    steps.push(
      total === basket.total ? { chapter: 'Paying', heard: line('total', (l) => l.id.startsWith(`total-${total}-`)),
        catch: { prompt: 'How much is it?', right: yen(total), wrong: basket.near.map(yen), big: true } } : totalStep(total, line, rng),
      payStep(pay, line('pay'), 'Paying'),
      ...(pay === 'cash' ? [] : [{ chapter: 'Paying', heard: line('tap') }]),
      { chapter: 'Paying', heard: line('receipt'), say: yesNo(want.receipt, 'You get a receipt you did not want.', 'The receipt goes in the bin.') })
    const answer = (b: boolean) => (b ? 'yes' : 'no')
    return {
      id: basket.id, pay, people: 1, total, steps, tab,
      intro: `You put down: ${list(basket.items.map((i) => GOODS[i].en.toLowerCase()))}.`,
      bill,
      note: [
        { label: 'Point card', value: 'no' }, { label: 'Bag', value: answer(want.bag) },
        ...(basket.asks.includes('heat') ? [{ label: 'Heat it up', value: answer(want.heat) }] : []),
        ...(basket.asks.includes('chopsticks') ? [{ label: 'Chopsticks', value: answer(want.chopsticks) }] : []),
        { label: 'Pay with', value: PAY_LABEL[pay] }, { label: 'Receipt', value: answer(want.receipt) },
      ],
    }
  },
  world: (plan) => Object.fromEntries(BASKETS.find((b) => b.id === plan.id)!.items.map((i) => [i, true])),
  react(before, step, picked, plan) {
    const world = { ...before, ...addBought(step, plan) }
    const topic = step.spec.heard?.topic
    const thing = { bag: 'bag', heat: 'heating', chopsticks: 'chopsticks' }[topic ?? '']
    if (thing) {
      // Listening visits follow the note; replying visits follow what was actually said.
      const label = { bag: 'Bag', heating: 'Heat it up', chopsticks: 'Chopsticks' }[thing]
      const got = step.kind === 'reply' ? picked.id === 'yes' || picked.id === 'none' : plan.note.find((n) => n.label === label)?.value === 'yes'
      return { ...world, [thing]: got }
    }
    return topic === 'total' ? { ...world, priced: true } : world
  },
}

