import { useEffect, useRef, type ReactNode } from 'react'
import { replyById, VOICES } from '../game/lines.ts'
import { yen } from '../game/random.ts'
import { playVoice } from '../game/sound.ts'
import type { BillItem, Mode, Plan } from '../game/types.ts'
import type { Game } from '../game/useVisit.ts'
import { Speaker } from './Counter.tsx'

type Props = { game: Game; mode: Mode; home: () => void; switchMode: () => void }
const two = (n: number) => String(n).padStart(2, '0')
/** Prices on receipts already include tax, so this works out the part that is tax. */
const taxIn = (sum: number, rate: number) => Math.floor((sum * rate) / (100 + rate))
const sumOf = (items: BillItem[]) => items.reduce((n, i) => n + i.qty * i.price, 0)
const cashFor = (plan: Plan) => Math.ceil(plan.total / 1000) * 1000

/** Japanese as printed, with a small English gloss beside it. */
const J = ({ jp, en }: { jp: string; en: string }) => <><span lang="ja">{jp}</span> <small>{en}</small></>
const Line = ({ jp, en, value, big }: { jp: string; en: string; value: string; big?: boolean }) => (
  <div className={big ? 'big' : ''}><dt><J jp={jp} en={en} /></dt><dd>{value}</dd></div>
)

export function Receipt(props: Props) {
  const { game, mode, home, switchMode } = props
  const paper = useRef<HTMLHeadingElement>(null)
  useEffect(() => paper.current?.focus(), [])
  const place = game.visit.scenario
  const Paper = { konbini: TillReceipt, izakaya: OrderSlip, ramen: MealTickets }[place]
  return (
    <section className={`receipt ${{ konbini: 'till', izakaya: 'slip', ramen: 'tickets' }[place]}`} aria-label="Your results">
      <div className="paper">
        <Paper game={game} title={paper} />
      </div>
      <div className="leave">
        <button className="go" onClick={game.again}>Next visit</button>
        <div className="pair"><button className="small" onClick={switchMode}>{mode === 'listen' ? 'Try replying' : 'Practise listening'}</button><button className="small" onClick={home}>Leave</button></div>
      </div>
    </section>
  )
}

/** Marked the Japanese way: a circle for right, a cross for wrong. */
function Results({ game }: { game: Game }) {
  return (
    <ul className="results">
      {game.results.map((r) => (
        <li key={r.id} className={r.right ? '' : 'missed'}>
          <button onClick={() => game.hear(r)} aria-label={`Hear: ${r.romaji}`}><Speaker /></button>
          <div><b>{r.romaji}</b><span>{r.en}</span>
            {r.reply && <span>You say: <button className="link" onClick={() => void playVoice(`you/${r.reply}`)}>{replyById[r.reply].romaji}</button></span>}
          </div>
          <em role="img" aria-label={r.right ? 'Right first time' : 'Missed'}>{r.right ? '○' : '×'}</em>
        </li>
      ))}
    </ul>
  )
}
const score = (game: Game) => ({ right: game.results.filter((r) => r.right).length, of: game.results.length })

type TitleRef = React.RefObject<HTMLHeadingElement | null>

/** Konbini: a narrow thermal till receipt. */
function TillReceipt({ game, title }: { game: Game; title: TitleRef }) {
  const { plan, staff } = game.visit, d = game.finished!, { right, of } = score(game)
  const low = sumOf(plan.bill.filter((i) => i.reducedTax)), full = plan.total - low
  return (
    <>
      <h1 ref={title} tabIndex={-1}><span lang="ja">まちかどマート</span><small>Machikado Mart</small></h1>
      <p className="mid" lang="ja">駅前店</p>
      <p className="ends"><span lang="ja">{d.getFullYear()}年{two(d.getMonth() + 1)}月{two(d.getDate())}日({'日月火水木金土'[d.getDay()]})</span><span>{two(d.getHours())}:{two(d.getMinutes())}</span></p>
      <p className="ends" lang="ja"><span>レジ#1</span><span>責:{VOICES[staff].slip}</span></p>
      <p className="mid wide" lang="ja">【領収証】</p>
      <dl>
        {plan.bill.map((i) => <Line key={i.jp} jp={i.jp} en={i.en} value={`${yen(i.price)}${i.reducedTax ? '軽' : '　'}`} />)}
      </dl>
      <dl>
        <Line jp="合計" en="Total" value={yen(plan.total)} big />
        {full > 0 && <Line jp="(10%対象" en="incl. tax" value={`${yen(full)} 内税${yen(taxIn(full, 10))})`} />}
        {low > 0 && <Line jp="( 8%対象" en="incl. tax" value={`${yen(low)} 内税${yen(taxIn(low, 8))})`} />}
        {plan.pay === 'cash' ? <><Line jp="お預り" en="You gave" value={yen(cashFor(plan))} /><Line jp="お釣" en="Change" value={yen(cashFor(plan) - plan.total)} /></>
          : <Line jp={plan.pay === 'card' ? 'クレジット支払' : '交通系IC支払'} en={plan.pay === 'card' ? 'Credit card' : 'Train card'} value={yen(plan.total)} />}
      </dl>
      <p className="fine"><span lang="ja">「軽」は軽減税率対象です。</span> Food is taxed at 8%, not 10%.</p>
      <h2 className="mid wide"><span lang="ja">＊ 本日の会話 ＊</span><small>Today's conversation</small></h2>
      <dl><Line jp="正解" en="Right first time" value={`${right}/${of}点`} big /></dl>
      <Results game={game} />
      <p className="mid" lang="ja">ありがとうございました<br />またお越しくださいませ</p>
      <p className="mid fine">Arigatou gozaimashita. Mata okoshi kudasai.<br />Thank you. Please come again.</p>
      <div className="barcode" aria-hidden />
    </>
  )
}

/** Izakaya: a printed order slip, filled in by hand. */
function OrderSlip({ game, title }: { game: Game; title: TitleRef }) {
  const { plan, staff } = game.visit, d = game.finished!, { right, of } = score(game)
  const Cell = ({ jp, en, children }: { jp: string; en: string; children: ReactNode }) => <div><dt><J jp={jp} en={en} /></dt><dd className="pen">{children}</dd></div>
  return (
    <>
      <p className="number">No.{two(d.getDate())}{two(d.getMinutes())}</p>
      <h1 ref={title} tabIndex={-1}><span lang="ja">お会計票</span><small>Your bill, Machikado Sakaba</small></h1>
      <dl className="grid">
        <Cell jp="月日" en="Date">{d.getMonth() + 1}/{d.getDate()}</Cell>
        <Cell jp="卓番" en="Seat"><span lang="ja">カ{plan.people === 2 ? '3・4' : '3'}</span></Cell>
        <Cell jp="人数" en="People">{plan.people}<span lang="ja">名</span></Cell>
        <Cell jp="係" en="Server"><span lang="ja">{VOICES[staff].slip}</span></Cell>
      </dl>
      <table>
        <thead><tr><th><J jp="品名" en="Item" /></th><th><J jp="数量" en="Qty" /></th><th><J jp="金額" en="Price" /></th></tr></thead>
        <tbody>
          {plan.bill.map((i) => <tr key={i.jp}><td><span className="pen" lang="ja">{i.jp}</span> <small>{i.en}</small></td><td className="pen">{i.qty}</td><td className="pen">{(i.qty * i.price).toLocaleString('en-US')}</td></tr>)}
          <tr className="blank" aria-hidden><td><span className="stamp" lang="ja">会計済</span></td><td /><td /></tr>
        </tbody>
        <tfoot><tr><th colSpan={2}><J jp="合計" en="Total, tax included" /></th><td className="pen total">{yen(plan.total)}</td></tr></tfoot>
      </table>
      <h2><span><span lang="ja">本日の会話</span> <small>Today's conversation</small></span><span className="pen">{right}/{of}<span lang="ja">点</span></span></h2>
      <Results game={game} />
      <p className="mid" lang="ja">毎度ありがとうございます</p>
      <p className="mid fine">Maido arigatou gozaimasu.<br />Thank you for coming, as always.</p>
    </>
  )
}

/** Ramen shop: one ticket per button pressed, then the machine's receipt. */
function MealTickets({ game, title }: { game: Game; title: TitleRef }) {
  const { plan } = game.visit, d = game.finished!, { right, of } = score(game)
  const date = `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`, first = 100 + d.getMinutes()
  return (
    <>
      <h1 ref={title} tabIndex={-1} className="hidden">Your meal tickets</h1>
      {plan.bill.map((i, n) => (
        <article key={i.jp} className={`ticket t${n}`}>
          <p className="ends"><span><J jp="お食事券" en="Meal ticket" /></span><span>No.{two(first + n)}</span></p>
          <p className="dish" lang="ja">{i.jp}</p>
          <p className="ends"><span>{i.en}</span><b>{yen(i.price)}</b></p>
          <p className="ends stub"><span lang="ja">まちかど軒</span><span>{date}</span></p>
        </article>
      ))}
      <div className="stubs">
        <h2><span lang="ja">領収書</span><small>Receipt, Machikado-ken</small></h2>
        <dl>
          <Line jp="合計" en="Total" value={yen(plan.total)} big />
          <Line jp="お預り" en="You put in" value={yen(cashFor(plan))} />
          <Line jp="お釣" en="Change" value={yen(cashFor(plan) - plan.total)} />
        </dl>
        <dl><Line jp="正解" en="Right first time" value={`${right}/${of}点`} big /></dl>
        <h2><span lang="ja">本日の会話</span><small>Today's conversation</small></h2>
        <Results game={game} />
        <p className="mid" lang="ja">またのご来店をお待ちしております</p>
        <p className="mid fine">Mata no goraiten o omachi shite orimasu.<br />We look forward to your next visit.</p>
      </div>
    </>
  )
}
