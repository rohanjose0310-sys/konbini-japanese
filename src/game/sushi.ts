import { PAY_LABEL, PAY_MIX, payStep } from './konbini.ts'
import { SUSHI_LINES } from './lines.ts'
import { asBill, dishById, SUSHI_MENU, type Dish } from './menu.ts'
import { pick } from './random.ts'
import { askForBill, byId, cashOnlyStep, emptyTab, partyStep, seatStep, servedKey, splitStep, sum, talk, tasteStep, thankThem, totalStep } from './talk.ts'
import type { PickLine, Rng, Scenario, StepSpec } from './types.ts'

/** Akami, chutoro and otoro are easy to muddle, so the chef sometimes compares them. */
const COMPARE: Record<string, { prompt: string; right: string; wrong: string[] }> = {
  ootoro: { prompt: 'Which one is fattier?', right: 'Otoro', wrong: ['Chutoro', 'Akami', "They're the same"] },
  chuutoro: { prompt: 'Which one is more expensive?', right: 'Chutoro', wrong: ['Akami', 'Otoro', "They're the same"] },
  akami: { prompt: 'Which one is cheaper?', right: 'Akami', wrong: ['Otoro', 'Chutoro', "They're the same"] },
}
const compare = (d: Dish, line: PickLine): StepSpec => ({ chapter: 'Eating', heard: line('compare', byId(`compare-${d.id}`)), catch: COMPARE[d.id] })
const wasabiStep = (likes: boolean, line: PickLine): StepSpec => ({ chapter: 'Ordering', heard: line('wasabi'), say: likes
  ? { right: 'fine', wrong: [['nowasabi', 'They leave the wasabi out.'], ['noallergy', 'They look puzzled. They asked about wasabi.']] }
  : { right: 'nowasabi', wrong: [['fine', 'They put wasabi in. Your eyes water.'], ['yes', 'They put wasabi in. Your eyes water.']] } })

const menu = talk({
  menu: SUSHI_MENU, questions: ['whatis', 'flavour', 'cost'], most: 4, elseTopic: 'next', chefPicks: true, straightAway: true,
  elseWrong: [['one', 'They already know how many you are.']],
  settle: (_, plan, line) => [wasabiStep(plan.note.find((n) => n.label === 'Wasabi')!.value === 'yes', line)],
  after(d, tab, line, rng) {
    if (d.group === 'tuna' && !tab.compared && rng() < 0.7) return { tab: { ...tab, compared: true }, steps: [compare(d, line)] }
    return { tab, steps: tab.dishes.length === 1 && rng() < 0.4 ? [{ chapter: 'Eating', heard: line('asis') }] : [] }
  },
  closing: (line, rng) => (rng() < 0.5 ? [tasteStep(line)] : []),
  bill: (_, dishes) => dishes.map((d) => asBill(dishById[d.id], d.qty)),
})

export const sushi: Scenario = {
  id: 'sushi', name: 'Sushi counter', blurb: 'Ask the chef, piece by piece',
  staff: ['jii', 'itako'],
  lines: SUSHI_LINES,
  meanings: {
    party: 'How many people?', seat: 'Is a counter seat okay?', guide: 'This way, please.', allergy: 'Do you have any allergies?', agari: 'Here is your green tea.',
    start: 'What shall I make first?', next: 'What shall I make next?', howmany: 'How many pieces would you like?', wasabi: 'Is wasabi okay?',
    asis: 'Please eat it just as it is, without soy sauce.', soldout: "Sorry, it's sold out today.", taste: 'How does it taste?',
    split: 'Paying together, or separately?', pay: 'How would you like to pay?', cashonly: "It's cash only. Is that okay?",
  },
  confused: {
    party: ['seat', 'howmany'], seat: ['party', 'guide'], guide: ['agari', 'seat'], allergy: ['wasabi', 'party'], agari: ['asis', 'guide'], start: ['howmany', 'taste'], next: ['howmany', 'taste'],
    howmany: ['party', 'next'], wasabi: ['allergy', 'asis'], asis: ['agari', 'wasabi'], soldout: ['cashonly', 'asis'], taste: ['next', 'wasabi'], split: ['pay', 'party'], pay: ['split', 'cashonly'], cashonly: ['pay', 'split'],
  },
  plan(mode, line, rng: Rng, last) {
    const speakFirst = mode === 'reply', people = last?.people === 1 ? 2 : last ? 1 : pick([1, 2], rng)
    const pay = pick(PAY_MIX, rng), wasabi = rng() < 0.6, allergic = rng() < 0.4, split = pick(['together', 'separate'] as const, rng)
    const asksAllergy = rng() < 0.6
    const steps: StepSpec[] = [partyStep(people, line), seatStep(line, rng)]
    const add = (chapter: string, s: Omit<StepSpec, 'chapter'>) => steps.push({ chapter, ...s })
    if (asksAllergy) add('Arriving', { heard: line('allergy'), say: allergic
      ? { right: 'prawns', wrong: [['noallergy', 'A prawn arrives on the house. You have to push it away.'], ['nowasabi', 'They leave out the wasabi, but not the prawns.'], ['notyet', 'They wait, looking a little worried.']] }
      : { right: 'noallergy', wrong: [['prawns', 'They put the prawns away. You were looking forward to those.'], ['nowasabi', 'They leave the wasabi out.'], ['notyet', 'They wait, looking a little worried.']] } })
    if (rng() < 0.5) add('Arriving', { heard: line('agari') })
    add('Ordering', { heard: line('start'), say: { right: 'recommend', wrong: [
      ['thatsall', 'They look at your empty plate. You have not ordered yet.'], ['bill', 'They look surprised. You only just sat down.'], ['gochisou', 'They think you are leaving.']] } })

    let tab = emptyTab()
    if (speakFirst) { const first = menu.recommend(tab, line); tab = first.tab; steps.push(first.step) } // branches from here: see `follow`
    else {
      const gone = rng() < 0.2
      for (const n of [0, 1]) {
        const { tab: now, dish: d } = menu.choose(tab, line)
        tab = now
        steps.push(menu.named(d, line, rng), menu.explain(d, line, rng))
        if (n === 0 && gone) { add('Ordering', { heard: line('soldout') }); continue }
        if (rng() < 0.5) steps.push(menu.flavour(d, line, rng))
        const qty = pick([1, 2], rng)
        if (rng() < 0.4) add('Ordering', { heard: line('howmany') })
        if (!tab.dishes.length && rng() < 0.4) steps.push(wasabiStep(wasabi, line))
        tab = { ...tab, dishes: [...tab.dishes, { id: d.id, qty }] }
        steps.push(menu.bring(d, line, rng))
        if (d.group === 'tuna' && !tab.compared) { steps.push(compare(d, line)); tab = { ...tab, compared: true } }
        else if (rng() < 0.25) add('Eating', { heard: line('asis') })
        if (n === 0 && rng() < 0.5) add('Ordering', { heard: line('next') })
      }
      if (rng() < 0.3) add('Eating', { heard: line('taste') })
    }

    if (speakFirst) steps.push(askForBill)
    if (people === 2) steps.push(splitStep(split, line))
    // A branching visit has no bill yet; the real one replaces this as you order
    const bill = tab.dishes.length ? tab.dishes.map((d) => asBill(dishById[d.id], d.qty)) : [asBill(SUSHI_MENU[0], 1)], total = sum(bill)
    steps.push(totalStep(total, line, rng), pay === 'cash' && rng() < 0.5 ? cashOnlyStep(line) : payStep(pay, line('pay'), 'Paying'))
    if (speakFirst) steps.push(thankThem)
    return {
      id: `sushi-${people}`, pay, people, total, steps, bill, tab,
      intro: 'A pale wooden counter, a glass case of fish, and a chef waiting for you to say something.',
      note: [
        { label: 'People', value: String(people) },
        ...(asksAllergy ? [{ label: 'Allergies', value: allergic ? 'prawns' : 'none' }] : []),
        { label: 'Food', value: "ask what's good" }, { label: 'Wasabi', value: wasabi ? 'yes' : 'no' },
        ...(people === 2 ? [{ label: 'Bill', value: split }] : []), { label: 'Pay with', value: PAY_LABEL[pay] },
      ],
    }
  },
  world: (plan) => ({ pair: plan.people === 2 }),
  follow: menu.follow,
  react(world, step, _picked, plan) {
    if (step.retry) return world
    switch (step.spec.heard?.topic) {
      case 'agari': case 'start': return { ...world, agari: true }
      case 'bring': return { ...world, [servedKey(step, plan)]: true }
      case 'split': case 'total': return { ...world, slip: true }
      default: return world
    }
  },
}
