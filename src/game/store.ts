import { PAY_MIX } from './konbini.ts'
import { STORE_LINES } from './lines.ts'
import { pick, shuffle, yen } from './random.ts'
import { asBill, STORE_MENU } from './menu.ts'
import { addBought, emptyTab, sum, totalStep, upsell } from './talk.ts'
import type { BillItem, Pay, Scenario, StepSpec } from './types.ts'

const item = (jp: string, en: string, price: number, qty = 1): BillItem => ({ jp, en, qty, price })
const PAPER_BAG = item('紙袋', 'Paper bag', 20)
/** What you came for, something small to go with it, and prices that sound close to the real ones. */
const SHOPPING = [
  { id: 'shirt', name: 'T-shirt', wear: true, items: [item('Tシャツ', 'T-shirt', 2900), item('靴下', 'Socks', 550)], total: 3450, near: [3550, 4450, 3150], nearPrice: [2800, 3900, 1900] },
  { id: 'knit', name: 'jumper', wear: true, items: [item('セーター', 'Jumper', 4950), item('手ぬぐい', 'Cotton hand towel', 880), PAPER_BAG], total: 5850, near: [5650, 6850, 5150], nearPrice: [4550, 5950, 4150] },
  { id: 'cups', name: 'teacup', wear: false, items: [item('湯のみ', 'Teacup', 1650, 2), item('お箸', 'Chopsticks', 990), PAPER_BAG], total: 4310, near: [4110, 3310, 4610], nearPrice: [1550, 2650, 1350] },
  { id: 'yukata', name: 'yukata', wear: true, items: [item('浴衣', 'Yukata', 6600), item('扇子', 'Folding fan', 1320)], total: 7920, near: [7820, 6920, 7520], nearPrice: [6800, 8600, 3600] },
]
/** Shops only offer tax-free shopping from 5,000 yen before tax. */
export const TAX_FREE_FROM = 5500
const gifts = upsell(STORE_MENU, 'none')
const PAY_LABEL: Record<Pay, string> = { card: 'card', cash: 'cash', suica: 'Suica' }

export const store: Scenario = {
  id: 'store', name: 'Store', blurb: 'Try it on, wrap it up, pay',
  staff: ['shiro', 'akashi'],
  lines: STORE_LINES,
  meanings: {
    look: 'Are you looking for something?', tryok: "You're welcome to try it on.", colour: 'It comes in other colours too.', lastone: 'This is the last one.',
    price: 'This one is on sale.', room: 'The fitting room is this way.', shoes: 'Please take your shoes off first.', size: 'How is the size?',
    bring: "I'll bring you a different size.", gift: 'Is it for yourself, or a gift?', ribbon: 'Which colour ribbon would you like?', fragile: "It's fragile, so I'll wrap it up.",
    taxfree: 'Would you like to shop tax-free?', passport: 'Your passport, please.', refund: 'You get the tax back at the airport.',
    storebag: 'Bags cost extra. Would you like one?', pay: 'How would you like to pay?', times: 'How many payments?', pin: 'Please enter your PIN.',
    returns: 'Bring the receipt for returns.', soldout: "Sorry, it's sold out today.", carry: "I'll carry it to the exit for you.",
  },
  confused: {
    look: ['size', 'gift'], tryok: ['room', 'colour'], colour: ['lastone', 'bring'], lastone: ['colour', 'price'],
    room: ['shoes', 'carry'], shoes: ['room', 'size'], size: ['bring', 'colour'], bring: ['size', 'carry'],
    gift: ['ribbon', 'storebag'], ribbon: ['colour', 'gift'], fragile: ['ribbon', 'carry'], taxfree: ['refund', 'storebag'],
    passport: ['pin', 'taxfree'], refund: ['taxfree', 'returns'], storebag: ['fragile', 'gift'], pay: ['times', 'pin'],
    times: ['pay', 'pin'], pin: ['passport', 'times'], returns: ['refund', 'carry'], carry: ['bring', 'returns'], soldout: ['lastone', 'bring'],
  },
  follow: gifts.follow,
  plan(mode, line, rng, last) {
    const o = pick(SHOPPING.filter((x) => x.id !== last?.id), rng), main = o.items[0], speakFirst = mode === 'reply'
    const taxed = o.total >= TAX_FREE_FROM
    const bag = o.items.includes(PAPER_BAG)
    const fit = pick(['justright', 'bigger', 'smaller'] as const, rng)
    const taxFree = taxed && rng() < 0.75
    const gift = !taxed && rng() < 0.6, ribbon = pick(['red', 'blue'] as const, rng)
    const pay: Pay = pick(PAY_MIX, rng)
    const steps: StepSpec[] = []
    const add = (chapter: string, s: Omit<StepSpec, 'chapter'>) => steps.push({ chapter, ...s })

    // On the shop floor
    if (rng() < (speakFirst ? 0.4 : 0.7)) add('Browsing', { heard: line('look'), say: { right: 'look', wrong: [
      ['bill', 'They look for something to ring up. You have not picked anything yet.'], ['thatsall', 'They wonder what "all" is. Your hands are empty.'], ['cash', 'They asked what you are after, not how you will pay.']] } })
    if (speakFirst && rng() < 0.6) add('Browsing', { cue: { id: 'say-howmuch', text: `You found a ${o.name} you like, but there's no price tag. Ask how much it is.`, then: 'wait' },
      say: { right: 'howmuch', wrong: [['kudasai', 'They take it to the register before you know the price.'], ['trythis', 'They point you to the fitting room.'], ['change', 'They think you need smaller notes.']] } })
    add('Browsing', { heard: line('price', (l) => l.id === `price-${main.price}`),
      catch: { prompt: `How much is the ${o.name}?`, right: yen(main.price), wrong: o.nearPrice.map(yen), big: true } })
    if (!speakFirst || rng() < 0.4) add('Browsing', { heard: line(pick(['colour', 'lastone'], rng)) })

    if (o.wear) {
      if (speakFirst) add('Trying it on', { cue: { id: 'say-try', text: `Ask if you can try the ${o.name} on.`, then: 'go-ahead' },
        say: { right: 'trythis', wrong: [['kudasai', 'They start ringing it up. You have not tried it on yet.'], ['look', 'They leave you to browse.'], ['howmuch', 'They tell you the price again.']] } })
      else add('Trying it on', { heard: line('tryok') })
      add('Trying it on', { heard: line(pick(['room', 'shoes'], rng)) })
      const result = { justright: 'They take it straight to the register, in the wrong size.', bigger: 'They bring an even bigger one.', smaller: 'They bring an even smaller one.' }
      add('Trying it on', { heard: line('size'), say: { right: fit, wrong: [
        ...(['justright', 'bigger', 'smaller'] as const).filter((f) => f !== fit).map((f): [string, string] => [f, fit === 'justright' ? 'They go to find another size. This one was fine.' : result[f]]),
        ['two', 'They wonder who else is in the fitting room.']] } })
      if (fit !== 'justright') add('Trying it on', { heard: line('bring', (l) => l.id === (fit === 'bigger' ? 'bring-l' : 'bring-s')) })
    } else if (speakFirst) add('Browsing', { cue: { id: 'say-buy', text: "You've decided. Tell them you'll take these.", then: 'ack' },
      say: { right: 'kudasai', wrong: [['look', 'They leave you to browse.'], ['howmuch', 'They tell you the price again.'], ['notyet', 'They wait for you to make up your mind.']] } })

    // A small present. Nothing already in the basket, and nothing that would tip a small shop into tax-free
    const pool = STORE_MENU.filter((d) => !o.items.some((i) => i.jp === d.jp) && (taxed || o.total + d.price < TAX_FREE_FROM)).map((d) => d.id), items = [...o.items]
    let tab = { ...emptyTab(), pool }
    if (speakFirst) {
      const first = gifts.recommend(tab, line)
      tab = { ...tab, ...first.tab }
      add('Browsing', { cue: { id: 'say-present', text: 'You want a small present for someone at home. Ask what they recommend.', then: 'ack' },
        say: { right: 'recommend', wrong: [['trythis', 'They point you to the fitting room.'], ['thatsall', 'They take everything to the register.'], ['look', 'They leave you to browse.']] } })
      steps.push(first.step)
    } else if (rng() < 0.6) {
      const c = gifts.choose(tab, line)
      tab = { ...tab, ...c.tab }
      steps.push(gifts.named(c.dish, line, rng), gifts.explain(c.dish, line, rng))
      if (rng() < 0.2) add('Browsing', { heard: line('soldout') })
      else if (rng() < 0.6) { tab = { ...tab, dishes: [{ id: c.dish.id, qty: 1 }] }; items.push(asBill(c.dish, 1)) }
    }
    const total = sum(items)

    // At the register
    if (!taxed) {
      add('At the register', { heard: line('gift'), say: gift
        ? { right: 'forgift', wrong: [['forme', 'It goes in a plain bag. No wrapping.'], ['one', 'They already know how many you are.'], ['look', 'They wonder why you are at the register.']] }
        : { right: 'forme', wrong: [['forgift', 'They start wrapping it with a bow.'], ['one', 'They already know how many you are.'], ['look', 'They wonder why you are at the register.']] } })
      if (gift) add('At the register', { heard: line('ribbon'), say: { right: ribbon, wrong: [
        ribbon === 'red' ? ['blue', 'It comes with a blue ribbon.'] : ['red', 'It comes with a red ribbon.'], ['yes', 'Yes to which one?'], ['forme', 'They stop wrapping and look at the ribbon.']] } })
      if (!o.wear) add('At the register', { heard: line('fragile') })
    } else {
      add('At the register', { heard: line('taxfree'), say: taxFree
        ? { right: 'yes', wrong: [['no', 'You pay the tax and never get it back.'], ['cash', 'They asked about tax, not how you will pay.']] }
        : { right: 'no', wrong: [['yes', 'They get the tax-free paperwork going.'], ['cash', 'They asked about tax, not how you will pay.']] } })
      if (taxFree) {
        add('At the register', { heard: line('passport'), say: { right: 'here', wrong: [
          ['none', 'No passport, no tax-free shopping.'], ['cash', 'They need to see your passport, not your money.'], ['notyet', 'They wait. The queue behind you grows.']] } })
        if (!speakFirst || rng() < 0.6) add('At the register', { heard: line('refund') })
      }
    }
    add('At the register', { heard: line('storebag'), say: bag
      ? { right: 'yes', wrong: [['no', 'You carry everything out in your arms.'], ['none', 'They wonder what you do not have.']] }
      : { right: 'no', wrong: [['yes', 'You pay for a bag you did not want.'], ['one', 'They already know how many you are.']] } })
    if (total !== o.total) steps.push(totalStep(total, line, rng))
    else add('Paying', { heard: line('total', (l) => l.id.startsWith(`total-${total}-`)), catch: { prompt: 'How much is it?', right: yen(total), wrong: o.near.map(yen), big: true } })
    const payResult = { card: 'They turn the card reader towards you.', cash: 'They slide over the tray for your cash.', suica: 'They set the reader to train cards.' }
    add('Paying', { heard: line('pay'), say: { right: pay, wrong: [
      ...(['card', 'cash', 'suica'] as const).filter((p) => p !== pay).map((p): [string, string] => [p, payResult[p]]), ['none', 'They look worried. No money?']] } })
    if (pay === 'card') {
      const card = shuffle(['times', 'pin'] as const, rng)[0]
      if (card === 'times') add('Paying', { heard: line('times'), say: { right: 'ikkatsu', wrong: [
        ['nikai', 'They split the charge into two payments.'], ['cash', 'They put the card reader away.'], ['separate', 'They start ringing each item up on its own.']] } })
      else add('Paying', { heard: line('pin') })
    }
    if (!speakFirst || rng() < 0.5) add('Leaving', { heard: line(pick(['returns', 'carry'], rng)) })
    if (speakFirst) add('Leaving', { cue: { id: 'say-arigatou', text: 'They hand over your things with both hands and a bow. Thank them.', then: 'ack' },
      say: { right: 'thanks', wrong: [['gochisou', 'That is for after a meal. They try not to laugh.'], ['itadaki', 'That is what you say before eating.'], ['look', 'They wonder if you want to keep shopping.']] } })

    return {
      id: o.id, pay, people: 1, total, bill: items, steps, taxFree, tab,
      intro: `Wooden shelves, folded shirts, rows of teacups. You're after a ${o.name}.`,
      note: [
        ...(o.wear ? [{ label: 'Fit', value: { justright: 'just right', bigger: 'too small', smaller: 'too big' }[fit] }] : []),
        ...(taxed ? [{ label: 'Tax-free', value: taxFree ? 'yes' : 'no' }] : [{ label: 'Who for', value: gift ? 'a gift' : 'yourself' }]),
        ...(gift ? [{ label: 'Ribbon', value: ribbon }] : []),
        { label: 'Bag', value: bag ? 'yes' : 'no' },
        { label: 'Pay with', value: pay === 'card' ? 'card, all at once' : PAY_LABEL[pay] },
      ],
    }
  },
  world: (plan) => ({ [plan.id]: true }),
  react(before, step, picked, plan) {
    if (step.retry) return before // you have left the shop by then
    const world = { ...before, ...addBought(step, plan) }
    const wants = (label: string) => plan.note.find((n) => n.label === label)?.value
    const said = step.kind === 'reply' ? picked.id : undefined
    switch (step.spec.heard?.topic) {
      case 'gift': return { ...world, gift: said ? said === 'forgift' : wants('Who for') === 'a gift' }
      case 'ribbon': { const c = said ?? wants('Ribbon'); return { ...world, red: c === 'red', blue: c === 'blue' } }
      case 'passport': return { ...world, passport: !said || said === 'here' }
      case 'refund': return { ...world, passport: false }
      case 'storebag': return { ...world, passport: false, bag: said ? said === 'yes' : wants('Bag') === 'yes' }
      case 'total': return { ...world, priced: true }
      case 'pay': { const p = said ?? plan.pay; return { ...world, cash: p === 'cash', card: p === 'card' } }
      default: return world
    }
  },
}
