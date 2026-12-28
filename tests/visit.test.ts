import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { CAST, REPLIES, lineById, replyById } from '../src/game/lines.ts'
import { record, weight } from '../src/game/progress.ts'
import { loadCard } from '../src/game/people.ts'
import { TAX_FREE_FROM } from '../src/game/store.ts'
import type { ScenarioId, Visit } from '../src/game/types.ts'
import { IZAKAYA_MENU, KONBINI_MENU, RAMEN_MENU, STORE_MENU, SUSHI_MENU } from '../src/game/menu.ts'
import { branch, makeVisit, retryStep, SCENARIOS } from '../src/game/visit.ts'

const rngFrom = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
/** Plays a branching visit to the end, picking at random where there is a choice. `slip` sometimes answers wrongly. */
function playOut(v: Visit, rng: () => number, slip = 0): Visit {
  let visit = v, queue = v.steps
  for (let at = 0; at < queue.length; at++) {
    assert.ok(queue.length < 200, 'the conversation ends')
    const s = queue[at], ok = s.options.filter((o) => o.correct), no = s.options.filter((o) => !o.correct)
    const from = no.length && rng() < slip ? no : ok
    ;({ visit, queue } = branch(visit, queue, at, from[Math.floor(rng() * from.length)], {}, rng))
  }
  return { ...visit, steps: queue }
}
const visits: Visit[] = []
for (const id of ['konbini', 'izakaya', 'ramen', 'store', 'sushi', 'meet'] as const) {
  let last: Visit | undefined
  for (let i = 0; i < 2000; i++) visits.push(last = playOut(makeVisit(id, i % 2 ? 'reply' : 'listen', {}, rngFrom(i * 7919), last), rngFrom(i * 31 + 7), i % 3 ? 0 : 0.3))
}
const of = (id: ScenarioId, mode: string) => visits.filter((v) => v.scenario === id && v.mode === mode)
const note = (v: Visit, label: string) => v.plan.note.find((n) => n.label === label)?.value

test('every question has four different options and exactly one right answer', () => {
  for (const v of visits) for (const s of [...v.steps, ...v.steps.map((x) => retryStep(v, x))]) {
    if (s.kind === 'choose') { assert.ok(s.options.length >= 1 && s.options.length <= 5, s.id); assert.ok(s.options.every((o) => o.correct || o.outcome)); continue }
    assert.equal(s.options.length, 4, `${s.id} ${s.options.map((o) => o.label)}`)
    assert.equal(new Set(s.options.map((o) => o.label)).size, 4, `${s.id}: ${s.options.map((o) => o.label)}`)
    assert.equal(s.options.filter((o) => o.correct).length, 1, s.id)
    if (s.kind === 'reply' || s.kind === 'start') assert.ok(s.options.every((o) => o.correct || o.outcome), 'wrong replies explain what happens')
  }
})

test('konbini: the right reply always matches the note', () => {
  const label: Record<string, string> = { bag: 'Bag', heat: 'Heat it up', chopsticks: 'Chopsticks', receipt: 'Receipt' }
  for (const v of of('konbini', 'reply')) for (const s of v.steps.filter((x) => x.kind === 'reply')) {
    const right = s.options.find((o) => o.correct)!.id, topic = s.spec.heard!.topic
    if (topic === 'points') { assert.equal(right, 'none'); assert.ok(!s.options.some((o) => o.id === 'no'), '"no thank you" would also be fine here') }
    else if (topic === 'pay') assert.equal(right, v.plan.pay)
    else assert.equal(right, note(v, label[topic]), s.id)
  }
})

test('izakaya: the right reply always matches the note', () => {
  for (const v of of('izakaya', 'reply')) for (const s of v.steps.filter((x) => x.kind === 'reply')) {
    const right = replyById[s.options.find((o) => o.correct)!.id], people = Number(note(v, 'People'))
    switch (s.spec.heard!.topic) {
      case 'party': assert.equal(right.id, people === 1 ? 'one' : 'two'); break
      case 'drink': assert.equal(right.id, `${note(v, 'Drinks')!.includes('beer') ? 'beer' : 'tea'}${people}`); break
      case 'food': assert.equal(right.id, note(v, 'Food') === 'not decided yet' ? 'notyet' : 'recommend'); break
      case 'sauce': assert.equal(right.id, { 'with sauce': 'tare', 'with salt': 'shio', 'let them choose': 'omakase' }[note(v, 'Skewers')!]); break
      case 'refill': assert.equal(right.id, note(v, 'Another drink') === 'no' ? 'no' : 'refill'); break
      case 'split': assert.equal(right.id, note(v, 'Bill')); break
      case 'pay': assert.equal(right.id, v.plan.pay); break
      case 'cashonly': assert.equal(v.plan.pay, 'cash'); break
    }
  }
})

test('ramen: the right reply always matches the note', () => {
  const yesNo = (v: Visit, label: string, yes: string, no: string) => (note(v, label) === 'yes' ? yes : no)
  for (const v of of('ramen', 'reply')) {
    for (const s of v.steps.filter((x) => x.kind === 'reply')) {
      const right = s.options.find((o) => o.correct)!.id
      const expected = { firm: note(v, 'Noodles'), rich: note(v, 'Soup'), garlic: yesNo(v, 'Garlic', 'yes', 'nogarlic'), rice: yesNo(v, 'Rice', 'yes', 'no'), bib: yesNo(v, 'Paper bib', 'yes', 'no'), more: yesNo(v, 'Extra noodles', 'kaedama', 'no') }[s.spec.heard!.topic]
      assert.equal(right, expected, s.id)
      if (right === 'nogarlic') assert.ok(!s.options.some((o) => o.id === 'no'), '"no thank you" would also be fine here')
      if (right === 'kaedama') assert.ok(!s.options.some((o) => o.id === 'yes'), '"yes please" would also be fine here')
    }
  }
})

test('ramen: the button, the ticket and the bowl all match what you chose', () => {
  for (const v of visits.filter((x) => x.scenario === 'ramen')) {
    const [broth, top, ...rest] = v.plan.tab!.dishes, heard = (topic: string) => v.steps.filter((s) => s.spec.heard?.topic === topic).map((s) => s.id.split('-')[1])
    assert.equal(rest.length, 0)
    assert.equal(RAMEN_MENU.find((d) => d.id === broth.id)!.group, 'broth')
    if (top) assert.equal(RAMEN_MENU.find((d) => d.id === top.id)!.group, 'topping')
    assert.deepEqual(heard('bring'), [broth.id])
    assert.deepEqual(heard('button').map((c) => v.plan.corners![c]), [broth.id])
    assert.equal(new Set(Object.values(v.plan.corners!)).size, 4)
    for (const d of v.plan.tab!.dishes) assert.ok(v.plan.bill.some((b) => b.jp === RAMEN_MENU.find((x) => x.id === d.id)!.jp))
    assert.equal(v.plan.bill.some((b) => b.en === 'Extra noodles'), note(v, 'Extra noodles') === 'yes')
  }
})

test('ramen: turning everything down still gets you a bowl', () => {
  for (let i = 0; i < 200; i++) {
    const rng = rngFrom(i * 977)
    let visit = makeVisit('ramen', 'reply', {}, rng), queue = visit.steps
    for (let at = 0; at < queue.length; at++) {
      const s = queue[at], p = ['others', 'notforme', 'recommend'].map((id) => s.kind === 'choose' && s.options.find((o) => o.id === id)).find(Boolean) || s.options.find((o) => o.correct)!
      ;({ visit, queue } = branch(visit, queue, at, p, {}, rng))
    }
    assert.ok(visit.plan.tab!.dishes.length >= 1)
  }
})

test('store: the right reply always matches the note', () => {
  for (const v of of('store', 'reply')) {
    for (const s of v.steps.filter((x) => x.kind === 'reply')) {
      const right = s.options.find((o) => o.correct)!.id, ids = s.options.map((o) => o.id), topic = s.spec.heard!.topic
      const expected = { look: 'look', size: { 'just right': 'justright', 'too small': 'bigger', 'too big': 'smaller' }[note(v, 'Fit')!], gift: note(v, 'Who for') === 'a gift' ? 'forgift' : 'forme', ribbon: note(v, 'Ribbon'),
        taxfree: note(v, 'Tax-free'), passport: 'here', storebag: note(v, 'Bag'), pay: v.plan.pay, times: 'ikkatsu' }[topic]
      assert.equal(right, expected, s.id)
      if (['gift', 'times', 'passport'].includes(topic)) assert.ok(!ids.includes('yes') && !ids.includes('fine'), 'a plain yes would also be fine here')
      if (topic === 'look') assert.ok(!ids.includes('recommend'), 'asking for a recommendation would also be fine here')
    }
    assert.equal(v.plan.bill.some((b) => b.en === 'Paper bag'), note(v, 'Bag') === 'yes')
    if (v.plan.taxFree) assert.ok(v.plan.total >= TAX_FREE_FROM)
  }
})

test('store: the price asked about is the price of the item', () => {
  for (const v of visits.filter((x) => x.scenario === 'store')) assert.ok(v.steps.some((s) => s.id === `price-${v.plan.bill[0].price}`))
})

for (const [id, menu, offer] of [['konbini', KONBINI_MENU, 'extra'], ['store', STORE_MENU, '']] as const) {
  test(`${id}: something extra goes on the bill only if you take it`, () => {
    let took = 0
    for (const v of visits.filter((x) => x.scenario === id)) {
      const extra = v.plan.tab!.dishes, onBill = v.plan.bill.filter((b) => menu.some((d) => d.jp === b.jp && b.en.includes(', ')))
      assert.ok(extra.length <= 1); took += extra.length
      assert.deepEqual(onBill.map((b) => b.jp), extra.map((e) => menu.find((d) => d.id === e.id)!.jp))
      assert.equal(new Set(v.plan.bill.map((b) => b.jp)).size, v.plan.bill.length, 'nothing is on the bill twice')
      if (id === 'store' && !v.plan.note.some((n) => n.label === 'Tax-free')) assert.ok(v.plan.total < TAX_FREE_FROM)
    }
    assert.ok(took > 200)
  })

  test(`${id}: refusing everything is fine`, () => {
    for (let i = 0; i < 200; i++) {
      const rng = rngFrom(i * 613)
      let visit = makeVisit(id, 'reply', {}, rng), queue = visit.steps
      const before = visit.plan.total
      for (let at = 0; at < queue.length; at++) {
        const s = queue[at], p = s.spec.heard?.topic === offer && s.options.find((o) => o.id === 'recommend') || s.kind === 'choose' && (s.options.find((o) => o.id === 'others') ?? s.options.find((o) => o.id === 'no')) || s.options.find((o) => o.correct)!
        ;({ visit, queue } = branch(visit, queue, at, p, {}, rng))
      }
      assert.equal(visit.plan.total, before)
    }
  })
}

test('listening visits never ask the player to speak first', () => {
  for (const v of visits.filter((x) => x.mode === 'listen')) assert.ok(v.steps.every((s) => s.spec.heard && s.kind !== 'start' && s.kind !== 'choose'))
})

test('the bill adds up to the price the staff say', () => {
  for (const v of visits) {
    assert.equal(v.plan.bill.reduce((sum, i) => sum + i.qty * i.price, 0), v.plan.total, v.plan.id)
    if (v.scenario === 'ramen' || v.scenario === 'meet') continue // paid at the machine, so nobody says a price
    const said = v.steps.find((s) => s.spec.heard?.topic === 'total')!
    assert.equal(Number(said.id.split('-')[1]), v.plan.total)
    assert.equal(said.options.find((o) => o.correct)!.label, said.spec.heard!.en)
  }
})

for (const [id, menu, most] of [['izakaya', IZAKAYA_MENU, 3], ['sushi', SUSHI_MENU, 4]] as const) {
  test(`${id}: everything ordered arrives once and is on the bill`, () => {
    for (const v of visits.filter((x) => x.scenario === id)) {
      const { dishes, heardOf } = v.plan.tab!, brought = v.steps.filter((s) => s.spec.heard?.topic === 'bring').map((s) => s.id.split('-')[1])
      assert.ok(dishes.length >= 1 && dishes.length <= most, `${dishes.length} dishes`)
      assert.deepEqual(brought, dishes.map((d) => d.id))
      assert.equal(new Set(heardOf).size, heardOf.length, 'nothing is recommended twice')
      for (const d of dishes) { const m = menu.find((x) => x.id === d.id)!; assert.ok(v.plan.bill.some((b) => b.jp === m.jp && b.qty === d.qty && b.price === m.price)) }
    }
  })

  test(`${id}: turning everything down still ends with a meal`, () => {
    for (let i = 0; i < 200; i++) {
      const rng = rngFrom(i * 271)
      let visit = makeVisit(id, 'reply', {}, rng), queue = visit.steps
      for (let at = 0; at < queue.length; at++) {
        const s = queue[at], pick = s.options.find((o) => o.id === 'others') ?? s.options.find((o) => o.id === 'notforme') ?? s.options.find((o) => o.correct)!
        ;({ visit, queue } = branch(visit, queue, at, pick, {}, rng))
      }
      assert.equal(visit.plan.tab!.heardOf.length, menu.length)
      assert.ok(visit.plan.tab!.dishes.length >= 1)
    }
  })

  test(`${id}: asking about something gets an answer about that dish, then it is your turn`, () => {
    for (const v of of(id, 'reply')) v.steps.forEach((s, i) => {
      const topic = s.spec.heard?.topic
      if (topic !== 'explain' && topic !== 'cost' && topic !== 'flavour') return
      const about = menu.find((m) => m.id === v.steps.slice(0, i).findLast((x) => x.spec.heard?.topic === 'open')!.id.split('-')[1])!
      assert.equal(s.id.split('-')[1], topic === 'flavour' ? about.flavour : about.id)
      assert.ok(v.steps[i + 1].spec.choose)
    })
  })
}

test('meet: people only say their own lines, and never hear the same question twice', () => {
  for (const v of visits.filter((x) => x.scenario === 'meet')) {
    for (const s of v.steps) if (s.spec.heard?.by) assert.equal(s.spec.heard.by, v.staff)
    for (const ids of [v.plan.chat!.asked, v.steps.filter((s) => s.spec.heard && !s.spec.heard.by).map((s) => s.spec.heard!.topic)]) assert.equal(new Set(ids).size, ids.length, ids.join())
  }
})

test('meet: your answers match your card', () => {
  const card = loadCard(), kind: Record<string, string> = { from: card.from, job: card.job, hobby: card.hobby, food: card.food, long: card.stay, first: card.first }
  for (const v of of('meet', 'reply')) for (const s of v.steps.filter((x) => x.kind === 'reply' && kind[x.spec.heard!.topic])) assert.equal(s.options.find((o) => o.correct)!.id, kind[s.spec.heard!.topic])
})

test('sushi: the right reply always matches the note', () => {
  for (const v of of('sushi', 'reply')) for (const s of v.steps.filter((x) => x.kind === 'reply')) {
    const right = s.options.find((o) => o.correct)!.id, ids = s.options.map((o) => o.id)
    switch (s.spec.heard!.topic) {
      case 'party': assert.equal(right, note(v, 'People') === '1' ? 'one' : 'two'); break
      case 'allergy': assert.equal(right, note(v, 'Allergies') === 'prawns' ? 'prawns' : 'noallergy'); assert.ok(!ids.includes('no') && !ids.includes('none')); break
      case 'wasabi': assert.equal(right, note(v, 'Wasabi') === 'yes' ? 'fine' : 'nowasabi'); break
      case 'split': assert.equal(right, note(v, 'Bill')); break
      case 'pay': assert.equal(right, v.plan.pay); break
    }
  }
})

test('sushi: otoro costs more than chutoro, and chutoro more than akami', () => {
  const [akami, chuutoro, ootoro] = ['akami', 'chuutoro', 'ootoro'].map((id) => SUSHI_MENU.find((d) => d.id === id)!.price)
  assert.ok(akami < chuutoro && chuutoro < ootoro)
})

test('every line is reachable, and so is every reply', () => {
  const heard = new Set(visits.flatMap((v) => v.steps.map((s) => s.id))), said = new Set(visits.flatMap((v) => v.steps.flatMap((s) => s.options.map((o) => o.id))))
  for (const sc of Object.values(SCENARIOS)) for (const l of sc.lines) if (!(sc.follow && l.topic === 'total')) assert.ok(heard.has(l.id), l.id)
  for (const r of REPLIES) if (!['again', 'slowly'].includes(r.id)) assert.ok(said.has(r.id), r.id)
  for (const v of visits) for (const s of v.steps) if (s.spec.cue) assert.ok(lineById[s.spec.cue.then])
})

test('missed lines come back more often than learned ones', () => {
  let p = {}
  for (let i = 0; i < 5; i++) p = record(p, 'bag-a', true)
  p = record(p, 'bag-b', false)
  assert.ok(weight(p, 'bag-b') > weight(p, 'bag-a') * 10)
  const n = { 'bag-a': 0, 'bag-b': 0 } as Record<string, number>
  for (let i = 0; i < 500; i++) n[makeVisit('konbini', 'listen', p, rngFrom(i * 104729)).steps.find((s) => s.spec.heard?.topic === 'bag')!.id]++
  assert.ok(n['bag-b'] > n['bag-a'] * 5, JSON.stringify(n))
})

test('the right answer is spread evenly over the four positions, retries included', () => {
  const at = [0, 0, 0, 0]
  for (const v of visits) for (const s of v.steps) { if (s.kind === 'choose') continue; at[s.options.findIndex((o) => o.correct)]++; at[retryStep(v, s).options.findIndex((o) => o.correct)]++ }
  const total = at.reduce((a, b) => a + b)
  for (const n of at) assert.ok(Math.abs(n / total - 0.25) < 0.02, at.join())
})

test('every line has its audio files', () => {
  const missing: string[] = []
  const need = (f: string) => { if (!existsSync(new URL(`../public/audio/${f}.m4a`, import.meta.url))) missing.push(f) }
  for (const [staff, lines] of CAST) for (const who of staff) for (const l of lines) for (const s of l.oneSpeed ? ['normal'] : ['normal', 'slow']) need(`${who}/${l.id}.${s}`)
  for (const r of REPLIES) need(`you/${r.id}`)
  assert.deepEqual(missing, [])
})
