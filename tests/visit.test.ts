import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { CAST, REPLIES, lineById, replyById } from '../src/game/lines.ts'
import { record, weight } from '../src/game/progress.ts'
import { SOUP_AT } from '../src/game/ramen.ts'
import type { ScenarioId, Visit } from '../src/game/types.ts'
import { makeVisit, retryStep, SCENARIOS } from '../src/game/visit.ts'

const rngFrom = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
const visits: Visit[] = []
for (const id of ['konbini', 'izakaya', 'ramen'] as const) {
  let last: Visit | undefined
  for (let i = 0; i < 2000; i++) visits.push(last = makeVisit(id, i % 2 ? 'reply' : 'listen', {}, rngFrom(i * 7919), last))
}
const of = (id: ScenarioId, mode: string) => visits.filter((v) => v.scenario === id && v.mode === mode)
const note = (v: Visit, label: string) => v.plan.note.find((n) => n.label === label)?.value

test('every question has four different options and exactly one right answer', () => {
  for (const v of visits) for (const s of [...v.steps, ...v.steps.map((x) => retryStep(v, x))]) {
    assert.equal(s.options.length, 4, s.id)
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
      case 'sauce': assert.equal(right.id, { sauce: 'tare', salt: 'shio', 'they choose': 'omakase' }[note(v, 'Yakitori')!]); break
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

test('ramen: you are served the soup on the popular button', () => {
  for (const v of visits.filter((x) => x.scenario === 'ramen')) {
    const corner = v.steps.find((s) => s.spec.heard?.topic === 'popular')!.id.split('-')[1] as keyof typeof SOUP_AT
    assert.ok(v.steps.some((s) => s.id === `serve-${SOUP_AT[corner]}`))
    assert.equal(v.plan.id, SOUP_AT[corner])
  }
})

test('listening visits never ask the player to speak first', () => {
  for (const v of visits.filter((x) => x.mode === 'listen')) assert.ok(v.steps.every((s) => s.spec.heard && s.kind !== 'start'))
})

test('the bill adds up to the price the staff say', () => {
  for (const v of visits) {
    assert.equal(v.plan.bill.reduce((sum, i) => sum + i.qty * i.price, 0), v.plan.total, v.plan.id)
    if (v.scenario === 'ramen') continue // paid at the machine, so nobody says a price
    const said = v.steps.find((s) => s.spec.heard?.topic === 'total')!
    assert.ok(said.id.includes(`-${v.plan.total}-`))
    assert.equal(said.options.find((o) => o.correct)!.label, said.spec.heard!.en)
  }
})

test('a recommended dish is always on the bill', () => {
  const dish = { 'rec-yakitori': 'Yakitori', 'rec-tamago': 'Rolled omelette', 'rec-takoyaki': 'Takoyaki' } as Record<string, string>
  for (const v of of('izakaya', 'reply')) assert.ok(v.plan.bill.some((b) => b.en === dish[v.steps.find((s) => s.spec.heard?.topic === 'recommend')!.id]))
})

test('every line is reachable, and so is every reply', () => {
  const heard = new Set(visits.flatMap((v) => v.steps.map((s) => s.id))), said = new Set(visits.flatMap((v) => v.steps.flatMap((s) => s.options.map((o) => o.id))))
  for (const sc of Object.values(SCENARIOS)) for (const l of sc.lines) assert.ok(heard.has(l.id), l.id)
  for (const r of REPLIES) if (!['again', 'slowly', 'thanks'].includes(r.id)) assert.ok(said.has(r.id), r.id)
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
  for (const v of visits) for (const s of v.steps) { at[s.options.findIndex((o) => o.correct)]++; at[retryStep(v, s).options.findIndex((o) => o.correct)]++ }
  const total = at.reduce((a, b) => a + b)
  for (const n of at) assert.ok(Math.abs(n / total - 0.25) < 0.02, at.join())
})

test('every line has its audio files', () => {
  const missing: string[] = []
  const need = (f: string) => { if (!existsSync(new URL(`../public/audio/${f}.m4a`, import.meta.url))) missing.push(f) }
  for (const [staff, lines] of CAST) for (const who of staff) for (const l of lines) for (const s of ['normal', 'slow']) need(`${who}/${l.id}.${s}`)
  for (const r of REPLIES) need(`you/${r.id}`)
  assert.deepEqual(missing, [])
})
