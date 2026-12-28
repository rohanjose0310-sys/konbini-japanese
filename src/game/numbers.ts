// The Numbers course: how prices are put together, the six lessons, and paying in cash.
import { IZAKAYA_LINES, KONBINI_LINES, STORE_LINES, SUSHI_LINES } from './lines.ts'
import { weight, type Progress } from './progress.ts'
import { pick, pickWeighted, shuffle } from './random.ts'
import { ODD, parts, spoken, type NumberLine } from './reading.ts'
import type { Rng, StaffId } from './types.ts'
export { parts, romajiOf } from './reading.ts'

const range = (from: number, to: number, step: number) => Array.from({ length: (to - from) / step + 1 }, (_, i) => from + i * step)

export const BLOCKS = [...range(1, 10, 1), ...range(20, 90, 10), ...range(100, 900, 100), ...range(1000, 9000, 1000), 10000]
export const PRICES = [120, 150, 180, 260, 330, 480, 550, 620, 680, 780, 860, 930, 1080, 1130, 1360, 1650, 1800, 2380, 2750, 3300, 3680, 4600, 5830, 6200, 7920, 8360, 9800, 10800, 12600]
/** The engine reads a bare 八百 as "yao", so that one is written out. */
export const BLOCK_LINES = BLOCKS.map((n) => ({ ...spoken(`n-${n}`, n, ['。', '', '']), ...(n === 800 ? { jp: 'はっぴゃく。' } : {}) }))
export const PRICE_LINES = PRICES.map((n) => spoken(`p-${n}`, n, ['円です。', 'エンデス', ' en desu.']))
/** Cashiers hand back notes first, then coins, so change is spoken in two halves. */
export const CASH_LINES: NumberLine[] = [
  ...range(1000, 15000, 1000).map((n) => spoken(`gave-${n}`, n, ['円、お預かりします。', 'エンオアズカリシマス', ' en, oazukari shimasu.'])),
  { id: 'gave', jp: 'お預かりします。', kana: 'オアズカリシマス', romaji: 'Oazukari shimasu.' },
  { id: 'exact', jp: 'ちょうど、お預かりします。', kana: 'チョオドオアズカリシマス', romaji: 'Choudo, oazukari shimasu.' },
  { id: 'short', jp: 'すみません、少し足りないです。', kana: 'スミマセンスコシタリナイデス', romaji: 'Sumimasen, sukoshi tarinai desu.' },
  ...range(1000, 9000, 1000).map((n) => { const l = spoken(`notes-${n}`, n, ['円と', 'エント', ' en to...']); return { ...l, jp: `お先に、${l.jp}`, kana: `オサキニ${l.kana}`, romaji: `Osaki ni, ${l.romaji.toLowerCase()}` } }),
  ...[...range(1000, 9000, 1000), ...range(10, 990, 10)].map((n) => spoken(`back-${n}`, n, ['円の、お返しです。', 'エンノオカエシデス', ' en no, okaeshi desu.'])),
]
export const cashLine = Object.fromEntries(CASH_LINES.map((l) => [l.id, l])) as Record<string, NumberLine>

/** Takehiro from the konbini is the cashier here too. */
export const NUMBER_CAST: [voice: 'coach' | 'takehiro', lines: NumberLine[]][] = [
  ['coach', [...BLOCK_LINES, ...PRICE_LINES]], ['takehiro', [...PRICE_LINES, ...CASH_LINES]],
]

// ---------- Lessons ----------
export type LessonId = 'digits' | 'sizes' | 'odd' | 'pairs' | 'build' | 'cash'
export type Lesson = { id: LessonId; name: string; blurb: string; tip: string; teach: number[]; questions: number; pass: number }
export const LESSONS: Lesson[] = [
  { id: 'digits', name: 'One to ten', blurb: 'Hear it, tap it', tip: 'Every price is made from these. Tap each one until it feels familiar.', teach: range(1, 10, 1), questions: 10, pass: 8 },
  { id: 'sizes', name: 'Tens, hundreds, thousands', blurb: 'Juu, hyaku and sen', tip: 'Juu is 10, hyaku is 100, sen is 1,000. Put a digit in front: ni + juu is 20, ni + hyaku is 200, ni + sen is 2,000.', teach: [10, 100, 1000, 20, 200, 2000, 50, 500, 5000], questions: 10, pass: 8 },
  { id: 'odd', name: 'The five odd ones', blurb: 'They change sound', tip: 'These five change sound to be easier to say. Every other hundred and thousand follows the pattern, even rokusen (6,000).', teach: [300, 600, 800, 3000, 8000, 6000], questions: 10, pass: 8 },
  { id: 'pairs', name: 'Easy to mix up', blurb: 'Which one was it?', tip: 'Listen to each pair a few times. Catch the size word: 330 starts with sanbyaku, but 3,300 starts with sanzen.', teach: [600, 800, 300, 3000, 1000, 3000], questions: 10, pass: 9 },
  { id: 'build', name: 'Build the price', blurb: 'Fill it in as you hear it', tip: 'Prices go from big to small. Fill in one box at a time. If you hear nothing for a box, it is 0.', teach: [2000, 300, 80], questions: 8, pass: 6 },
  { id: 'cash', name: 'Pay in cash', blurb: 'Notes, coins and change', tip: 'Catch the first part and pay with the next note up. If you hear nisen, hand over ¥3,000. Then listen for your change: notes are said first, then coins.', teach: [1000, 5000, 10000], questions: 6, pass: 5 },
]
export const PAIRS: [number, number][] = [[1, 7], [1, 8], [9, 10], [100, 800], [600, 800], [300, 3000], [1000, 3000], [180, 1800], [330, 3300], [680, 860]]

export type Question = { id: string; n: number; audio: string } & ({ kind: 'pick'; options: number[] } | { kind: 'build' } | { kind: 'cash'; big: boolean })
const isPrice = (n: number) => PRICES.includes(n) && !BLOCKS.includes(n)
export const clipFor = (n: number, voice: 'coach' | 'takehiro' = 'coach') => (isPrice(n) ? `${voice}/p-${n}` : `coach/n-${n}`)

/** Real prices from the shops, in the voices of the people who say them there. */
const SHOP: { n: number; audio: string }[][] = ([[KONBINI_LINES, ['sora', 'takehiro']], [IZAKAYA_LINES, ['ryusei', 'tsumugi']], [STORE_LINES, ['shiro', 'akashi']], [SUSHI_LINES, ['jii', 'itako']]] as [typeof STORE_LINES, StaffId[]][])
  .map(([lines, staff]) => lines.filter((l) => l.topic === 'total' || l.topic === 'price').flatMap((l) => staff.map((s) => ({ n: Number(l.id.split('-')[1]), audio: `${s}/${l.id}.normal` }))))

/** Draws from a pool, favouring what the player knows least and not repeating too soon. */
function draw<T>(pool: T[], count: number, id: (x: T) => string, p: Progress, rng: Rng): T[] {
  const out: T[] = [], gap = Math.min(pool.length - 1, count)
  while (out.length < count) out.push(pickWeighted(pool.filter((x) => !out.slice(-gap).includes(x)), (x) => weight(p, id(x)), rng))
  return out
}
const nid = (n: number) => `${isPrice(n) ? 'p' : 'n'}-${n}`

export function makeRound(lesson: Lesson, p: Progress, rng: Rng = Math.random): Question[] {
  const numbers = (pool: number[], options: (n: number) => number[]): Question[] =>
    draw(pool, lesson.questions, nid, p, rng).map((n) => ({ id: nid(n), n, audio: clipFor(n), kind: 'pick', options: options(n) }))
  switch (lesson.id) {
    case 'digits': return numbers(lesson.teach, () => lesson.teach)
    case 'sizes': return numbers(BLOCKS.filter((n) => n >= 10 && n < 10000 && !ODD[n]), (n) => {
      const { size, digit } = parts(n)[0]
      const swaps = [10, 100, 1000].filter((s) => s !== size).map((s) => digit * s)
      return shuffle([n, ...swaps, pick([1, 2, 4, 5, 6, 7, 9].filter((d) => d !== digit), rng) * size], rng)
    })
    case 'odd': return numbers(lesson.teach, () => [...lesson.teach].sort((a, b) => a - b))
    case 'pairs': return draw(PAIRS, lesson.questions, ([a, b]) => `pair-${a}-${b}`, p, rng).map((pair) => {
      const n = pick(pair, rng)
      return { id: `pair-${pair[0]}-${pair[1]}`, n, audio: clipFor(n), kind: 'pick', options: pair }
    })
    case 'build': case 'cash': {
      const kind = lesson.id, chosen = draw(PRICES, lesson.questions, nid, p, rng)
      if (kind === 'cash') return chosen.map((n, i) => ({ id: nid(n), n, audio: clipFor(n, 'takehiro'), kind, big: n >= 1000 && n < 10000 && i % 3 === 2 }))
      return chosen.map((n, i) => {
        // Half of the building round uses prices from the shops, so you hear many voices
        const shop = i % 2 ? pick(pick(SHOP, rng), rng) : undefined
        return shop ? { id: `p-${shop.n}`, n: shop.n, audio: shop.audio, kind } : { id: nid(n), n, audio: clipFor(n, rng() < 0.5 ? 'takehiro' : 'coach'), kind }
      })
    }
  }
}

// ---------- Cash ----------
export const WALLET: [value: number, count: number][] = [[10000, 1], [5000, 1], [1000, 4], [500, 1], [100, 4], [50, 1], [10, 4]]
/** Some days the cash machine only gave you a big note. */
export const WALLET_BIG: typeof WALLET = [[10000, 1], [500, 1], [100, 4], [50, 1], [10, 4]]
/** Enough, and no more than a note too many, shows the price was understood. */
export const judge = (price: number, given: number, big = false) => (given < price ? 'short' : !big && given - price > 1000 ? 'much' : 'fine')
/** The clips a cashier plays when taking the money, then when handing back the change. */
export const takingClips = (price: number, given: number) => (given === price ? ['exact'] : [cashLine[`gave-${given}`] ? `gave-${given}` : 'gave'])
export function changeClips(change: number) {
  const notes = Math.floor(change / 1000) * 1000, coins = change - notes
  return notes && coins ? [`notes-${notes}`, `back-${coins}`] : [`back-${change}`]
}
export function inMoney(amount: number): number[] {
  return [10000, 5000, 1000, 500, 100, 50, 10].flatMap((v) => { const k = Math.floor(amount / v); amount -= k * v; return Array<number>(k).fill(v) })
}
