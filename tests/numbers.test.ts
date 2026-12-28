import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { lineById, replyById } from '../src/game/lines.ts'
import { changeClips, inMoney, judge, LESSONS, makeRound, NUMBER_CAST, parts, PRICES, romajiOf, takingClips, WALLET, WALLET_BIG } from '../src/game/numbers.ts'
import { makeVisit } from '../src/game/visit.ts'

const rngFrom = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
const clip = (f: string) => existsSync(new URL(`../public/audio/${f}.m4a`, import.meta.url))
const rounds = LESSONS.flatMap((l) => Array.from({ length: 300 }, (_, i) => ({ l, qs: makeRound(l, {}, rngFrom(i * 7919)) })))

test('numbers are spelled the way the shop staff say them', () => {
  const prices = Object.values(lineById).filter((l) => /^(total|price)-\d/.test(l.id))
  assert.ok(prices.length > 20)
  for (const l of prices) assert.equal(romajiOf(Number(l.id.split('-')[1])), l.key[0], l.id)
  for (let n = 1; n < 100000; n += 37) assert.equal(parts(n).reduce((sum, p) => sum + p.value, 0), n)
  assert.equal(romajiOf(18360), 'ichiman hassen sanbyaku rokujuu')
})

test('every round has the right length, one right answer and audio for each question', () => {
  for (const { l, qs } of rounds) {
    assert.equal(qs.length, l.questions)
    for (const q of qs) {
      assert.ok(clip(q.audio), q.audio)
      if (q.kind === 'pick') { assert.equal(q.options.filter((o) => o === q.n).length, 1); assert.equal(new Set(q.options).size, q.options.length, `${l.id} ${q.options}`) }
      else { assert.equal(q.n % 10, 0); for (const p of parts(q.n)) assert.ok(clip(`coach/n-${p.value}`), `part ${p.value}`) }
    }
  }
})

test('the same number never comes up twice in a row', () => {
  for (const { l, qs } of rounds) if (l.id !== 'build') qs.forEach((q, i) => i && assert.notEqual(q.id, qs[i - 1].id))
})

test('every price can be paid, and any change has audio', () => {
  for (const [wallet, big] of [[WALLET, false], [WALLET_BIG, true]] as const) {
    let sums = new Set([0])
    for (const [v, count] of wallet) sums = new Set([...sums].flatMap((s) => Array.from({ length: count + 1 }, (_, k) => s + k * v)))
    for (const n of PRICES.filter((p) => !big || (p >= 1000 && p < 10000))) {
      const ways = [...sums].filter((s) => judge(n, s, big) === 'fine')
      assert.ok(ways.length, `${n}`)
      for (const given of ways) {
        for (const c of takingClips(n, given)) assert.ok(clip(`takehiro/${c}`), c)
        if (given > n) { for (const c of changeClips(given - n)) assert.ok(clip(`takehiro/${c}`), `${c} for ${given - n}`); assert.equal(inMoney(given - n).reduce((a, b) => a + b), given - n) }
      }
    }
  }
})

test('about half of visits are paid in cash', () => {
  for (const id of ['konbini', 'izakaya', 'store'] as const) {
    let cash = 0
    for (let i = 0; i < 1000; i++) if (makeVisit(id, 'reply', {}, rngFrom(i * 104729)).plan.pay === 'cash') cash++
    assert.ok(Math.abs(cash / 1000 - 0.5) < 0.08, `${id} ${cash}`)
  }
  assert.ok(replyById.cash)
})

test('every number line has its audio', () => {
  for (const [who, lines] of NUMBER_CAST) for (const l of lines) assert.ok(clip(`${who}/${l.id}`), `${who}/${l.id}`)
})
