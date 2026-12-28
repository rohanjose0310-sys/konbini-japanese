// The branching conversation about a menu, shared by every place where you can ask what is good.
import { dishById, dishOf, type Dish, type Flavour, type Unit } from './menu.ts'
import { shuffle, yen } from './random.ts'
import { capital } from './reading.ts'
import type { BillItem, Follow, Option, PickLine, Plan, Rng, Step, StepSpec, Tab } from './types.ts'

export const emptyTab = (): Tab => ({ heardOf: [], asked: [], dishes: [], soldOut: false, settled: false })
export const sum = (bill: BillItem[]) => bill.reduce((n, i) => n + i.qty * i.price, 0)
export const byId = (id: string) => (l: { id: string }) => l.id === id

/** Three prices that are easy to confuse with the real one. */
function near(n: number, rng: Rng) {
  const s = String(n), swapped = Number(s[1] + s[0] + s.slice(2))
  return shuffle([...new Set([swapped, n + 1000, n - 1000, n + 200, n - 100, n + 50])].filter((x) => x !== n && x >= 200), rng).slice(0, 3)
}
export const totalStep = (total: number, line: PickLine, rng: Rng): StepSpec => ({ chapter: 'Paying', heard: line('total', byId(`total-${total}`)),
  catch: { prompt: 'How much is it?', right: yen(total), wrong: near(total, rng).map(yen), big: true } })

const FLAVOURS: Record<Flavour, string> = { fatty: 'Fatty, it melts', light: 'Light and clean', sweet: 'Sweet and soft', crunchy: 'Crunchy', sour: 'A little sour' }
const COUNT: Record<Unit, { one: string; ways: string[]; wrong: [string, string][] } | null> = {
  stick: { one: 'one stick', ways: ['ippon', 'nihon', 'sanbon'], wrong: [['two', "That's how you count people, not sticks. You get one."]] },
  piece: { one: 'one piece', ways: ['ikkan', 'nikan'], wrong: [['nihon', "That's how you count sticks, not sushi. You get one."], ['two', "That's how you count people, not sushi. You get one."]] },
  plate: null,
}
const QTY: Record<string, number> = { ippon: 1, nihon: 2, sanbon: 3, ikkan: 1, nikan: 2 }

type Place = {
  menu: Dish[]
  /** What you can ask about a dish, in the order it is offered. */
  questions: ('whatis' | 'flavour' | 'cost')[]
  /** The staff stop taking orders after this many different dishes. */
  most: number
  /** The line topic for "anything else?" */
  elseTopic: string
  elseWrong: [string, string][]
  /** Whether "I'll leave it to you" brings you a surprise. */
  chefPicks?: boolean
  /** Sushi comes as you order it; izakaya food comes once you have finished ordering. */
  straightAway: boolean
  /** Asked once, with the first dish it applies to. */
  settle(d: Dish, plan: Plan, line: PickLine): StepSpec[]
  after?(d: Dish, tab: Tab, line: PickLine, rng: Rng): { tab: Tab; steps: StepSpec[] }
  closing(line: PickLine, rng: Rng): StepSpec[]
  bill(plan: Plan, dishes: Tab['dishes']): BillItem[]
}

export function talk(p: Place) {
  const others = (d: Dish, rng: Rng, label: (x: Dish) => string) => {
    const rest = shuffle(p.menu.filter((x) => x !== d), rng), same = rest.filter((x) => x.group === d.group), away = rest.filter((x) => x.group !== d.group)
    return [...same.slice(0, 2), ...away.slice(0, 1), ...same.slice(2), ...away.slice(1)].slice(0, 3).map(label)
  }
  const explain = (d: Dish, line: PickLine, rng: Rng): StepSpec => ({ chapter: 'Ordering', heard: line('explain', byId(`explain-${d.id}`)),
    catch: { prompt: `${capital(d.romaji)}: what is it?`, right: d.is, wrong: others(d, rng, (x) => x.is) } })
  const flavour = (d: Dish, line: PickLine, rng: Rng): StepSpec => ({ chapter: 'Ordering', heard: line('flavour', byId(`flavour-${d.flavour}`)),
    catch: { prompt: `${capital(d.romaji)}: what does it taste like?`, right: FLAVOURS[d.flavour!], wrong: shuffle(Object.values(FLAVOURS).filter((f) => f !== FLAVOURS[d.flavour!]), rng).slice(0, 3) } })
  const prices = [...new Set([100, 200, 1000, ...p.menu.map((d) => d.price)])]
  const cost = (d: Dish, line: PickLine): StepSpec => ({ chapter: 'Ordering', heard: line('cost', byId(`cost-${d.id}`)),
    catch: { prompt: `How much is ${COUNT[d.unit]?.one ?? 'one plate'}?`, right: yen(d.price), wrong: prices.filter((x) => x !== d.price).sort((a, b) => Math.abs(a - d.price) - Math.abs(b - d.price)).slice(0, 3).map(yen), big: true } })
  const bring = (d: Dish, line: PickLine, rng: Rng): StepSpec => ({ chapter: 'Eating', heard: line('bring', byId(`bring-${d.id}`)),
    catch: { prompt: 'Your food is here. What is it?', right: d.is, wrong: others(d, rng, (x) => x.is) } })
  const named = (d: Dish, line: PickLine, rng: Rng): StepSpec => ({ chapter: 'Ordering', heard: line('open', byId(`open-${d.id}`)),
    catch: { prompt: 'What do they recommend?', right: capital(d.romaji), wrong: others(d, rng, (x) => capital(x.romaji)) } })

  const more = (tab: Tab) => tab.heardOf.length < p.menu.length
  /** Up to four things to say: two questions, then ordering it or moving on. */
  const ways = (tab: Tab) => [...p.questions.filter((q) => !tab.asked.includes(q)).slice(0, 2), 'takeit', ...(more(tab) ? ['others', 'notforme'] : [])].slice(0, 4)
  /** The staff pick something you have not talked about yet, favouring what you know least. */
  function choose(tab: Tab, line: PickLine): { tab: Tab; dish: Dish } {
    const dish = dishOf(line('explain', (l) => !tab.heardOf.includes(dishOf(l).id)))
    return { dish, tab: { ...tab, heardOf: [...tab.heardOf, dish.id], asked: [] } }
  }
  function recommend(tab: Tab, line: PickLine): { tab: Tab; step: StepSpec } {
    const { tab: now, dish } = choose(tab, line)
    return { tab: now, step: { chapter: 'Ordering', heard: line('open', byId(`open-${dish.id}`)), choose: { ways: ways(now) } } }
  }
  /** Back to you, after an answer about the same dish. */
  function keepTalking(tab: Tab): StepSpec {
    const d = dishById[tab.heardOf.at(-1)!]
    return { chapter: 'Ordering', choose: { ways: ways(tab) },
      cue: { id: `talk-${d.id}`, text: tab.asked.includes('whatis') ? `${capital(d.romaji)}: ${d.is.toLowerCase()}. What do you say?` : `You still don't know what ${d.romaji} is. What do you say?`, then: 'ack' } }
  }
  const anythingElse = (tab: Tab, line: PickLine): StepSpec => (tab.dishes.length < p.most && more(tab)
    ? { chapter: 'Ordering', heard: line(p.elseTopic), choose: { ways: ['thatsall', 'others', ...(p.chefPicks ? ['omakase'] : [])], wrong: p.elseWrong.slice(0, p.chefPicks ? 1 : 2) } }
    : { chapter: 'Ordering', heard: line(p.elseTopic), say: { right: 'thatsall', wrong: [['notyet', 'They wait for you to add more.'], ['call', 'They get ready to take another order.'], ['one', 'They already know how many you are.']] } })

  /** Every answer about the menu opens the next part of the conversation. */
  function follow(plan: Plan, step: Step, picked: Option, line: PickLine, rng: Rng): Follow | undefined {
    const topic = step.spec.heard?.topic, tab = plan.tab!
    if (step.retry || !(step.kind === 'choose' || (step.kind === 'reply' && topic === p.elseTopic))) return
    const go = (t: Tab, ...next: StepSpec[]): Follow => ({ plan: { ...plan, tab: t }, next })
    const another = (t: Tab, ...before: StepSpec[]) => { const r = recommend(t, line); return go(r.tab, ...before, r.step) }
    const order = (from: Tab, d: Dish, qty: number) => {
      const asks = from.settled ? [] : p.settle(d, plan, line)
      let t: Tab = { ...from, dishes: [...from.dishes, { id: d.id, qty }], settled: from.settled || asks.length > 0 }
      const next = [...asks]
      if (p.straightAway) {
        const then = p.after?.(d, t, line, rng)
        next.push(bring(d, line, rng), ...(then?.steps ?? [])); t = then?.tab ?? t
      }
      return go(t, ...next, anythingElse(t, line))
    }
    const d = dishById[tab.heardOf.at(-1)!]

    if (topic === 'howmany') return order(tab, d, (step.options.find((o) => o.id === picked.id)?.correct && QTY[picked.id]) || 1)
    if (topic === p.elseTopic && picked.id === 'omakase') { const c = choose(tab, line); return order(c.tab, c.dish, 1) }
    if (topic === p.elseTopic && picked.id !== 'others') {
      // That's everything, so the bill is settled
      const bill = p.bill(plan, tab.dishes), total = sum(bill)
      return { plan: { ...plan, bill, total }, total: totalStep(total, line, rng),
        next: [...(p.straightAway ? [] : tab.dishes.map((x) => bring(dishById[x.id], line, rng))), ...p.closing(line, rng)] }
    }
    const ask = (q: string, answer: StepSpec) => { const t = { ...tab, asked: [...tab.asked, q] }; return go(t, answer, keepTalking(t)) }
    switch (picked.id) {
      case 'whatis': return ask('whatis', explain(d, line, rng))
      case 'flavour': return ask('flavour', flavour(d, line, rng))
      case 'cost': return ask('cost', cost(d, line))
      case 'takeit': {
        if (!tab.soldOut && more(tab) && rng() < 0.15) return another({ ...tab, soldOut: true }, { chapter: 'Ordering', heard: line('soldout') })
        const c = COUNT[d.unit]
        return c ? go(tab, { chapter: 'Ordering', heard: line('howmany'), choose: { ways: c.ways, wrong: c.wrong } }) : order(tab, d, 1)
      }
      default: return another(tab)
    }
  }
  return { choose, recommend, follow, explain, flavour, bring, named }
}

export const tasteStep = (line: PickLine): StepSpec => ({ chapter: 'Eating', heard: line('taste'), say: { right: 'oishii', wrong: [
  ['itadaki', 'That is what you say before eating.'], ['notyet', 'They wonder what is taking you so long.'], ['bill', 'They bring the bill. You were still eating.']] } })

export const partyStep = (people: number, line: PickLine): StepSpec => ({ chapter: 'Arriving', heard: line('party'), say: people === 1
  ? { right: 'one', wrong: [['two', 'They lay out a second pair of chopsticks.'], ['tea1', 'They wanted to know how many you are, not your drink.']] }
  : { right: 'two', wrong: [['one', 'They set just one place.'], ['tea2', 'They wanted to know how many you are, not your drink.']] } })
export const seatStep = (line: PickLine, rng: Rng): StepSpec => (rng() < 0.6
  ? { chapter: 'Arriving', heard: line('seat'), say: { right: 'fine', wrong: [['none', 'They look around for another table.'], ['notyet', 'They wait. You stand by the door.']] } }
  : { chapter: 'Arriving', heard: line('guide') })
export const splitStep = (split: 'together' | 'separate', line: PickLine): StepSpec => ({ chapter: 'Paying', heard: line('split'), say: { right: split, wrong: [
  split === 'together' ? ['separate', 'They split the bill in two.'] : ['together', 'They hand you the whole bill.'], ['two', 'They already know there are two of you.'], ['notyet', 'They wait, holding the bill.']] } })
export const cashOnlyStep = (line: PickLine): StepSpec => ({ chapter: 'Paying', heard: line('cashonly'), say: { right: 'fine', wrong: [
  ['card', "They point at the sign: they can't take cards."], ['none', 'They look worried. No money?']] } })
export const askForBill: StepSpec = { chapter: 'Paying', cue: { id: 'say-bill', text: "You're finished eating. Ask for the bill.", then: 'ack' },
  say: { right: 'bill', wrong: [['call', 'They come over to take another order.'], ['refill', 'They look around for a beer.'], ['itadaki', 'You say it as if you were about to start eating.']] } }
export const thankThem: StepSpec = { chapter: 'Leaving', cue: { id: 'say-thanks', text: 'You get up to leave. Thank them for the meal.', then: 'ack' },
  say: { right: 'gochisou', wrong: [['itadaki', 'That is what you say before eating.'], ['call', 'They think you want to order again.'], ['yes', 'They wait. Yes to what?']] } }
/** Dishes land in the order they were ordered. */
export const servedKey = (step: Step, plan: Plan) => { const id = dishOf(step.spec.heard!).id, slot = plan.tab!.dishes.findIndex((d) => d.id === id); return `dish-${slot}-${id}-${plan.tab!.dishes[slot].qty}` }
