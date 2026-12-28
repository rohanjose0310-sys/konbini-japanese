import { useState } from 'react'
import { AMBIENT, REPLIES, VOICES } from '../game/lines.ts'
import { IZAKAYA_MENU, KONBINI_MENU, RAMEN_MENU, STORE_MENU, SUSHI_MENU, type Dish } from '../game/menu.ts'
import { MEET_REPLIES } from '../game/people.ts'
import { loadProgress, MAX_LEVEL } from '../game/progress.ts'
import { capital } from '../game/reading.ts'
import { playVoice } from '../game/sound.ts'
import type { ScenarioId } from '../game/types.ts'
import { SCENARIOS } from '../game/visit.ts'
import { Speaker } from './Counter.tsx'

const PLACES = Object.values(SCENARIOS)
const MENUS: Partial<Record<ScenarioId, Dish[]>> = { izakaya: IZAKAYA_MENU, sushi: SUSHI_MENU, ramen: RAMEN_MENU, konbini: KONBINI_MENU, store: STORE_MENU }
/** Where each reply is used. Anything missing from here is useful everywhere. */
const USED_IN: Record<string, ScenarioId[]> = {}
const useIn = (places: ScenarioId[], ids: string) => ids.split(' ').forEach((id) => { USED_IN[id] = places })
useIn(['konbini', 'store'], 'none')
useIn(['konbini', 'izakaya', 'store', 'sushi'], 'card cash suica')
useIn(['meet'], MEET_REPLIES.map((r) => r.id).join(' '))
useIn(['store'], 'look howmuch trythis justright bigger smaller kudasai forme forgift red blue here ikkatsu nikai')
useIn(['izakaya', 'ramen', 'sushi'], 'gochisou itadaki')
useIn(['izakaya', 'sushi'], 'one two fine omakase thatsall bill together separate oishii')
useIn(['konbini', 'izakaya', 'sushi', 'ramen', 'store'], 'recommend whatis cost takeit others')
useIn(['izakaya', 'sushi', 'ramen'], 'notforme')
useIn(['sushi', 'ramen'], 'flavour')
useIn(['izakaya'], 'notyet beer1 beer2 tea1 tea2 call this tare shio refill ippon nihon sanbon')
useIn(['sushi'], 'ikkan nikan nowasabi noallergy prawns')
useIn(['ramen'], 'change howto firm soft regular strong light nogarlic kaedama')

const PlacePicker = ({ place, setPlace, blurbs }: { place: ScenarioId; setPlace: (p: ScenarioId) => void; blurbs?: boolean }) => (
  <div className="places" role="group" aria-label="Where to go">
    {PLACES.map((p) => <button key={p.id} className={p.id} aria-pressed={p.id === place} onClick={() => setPlace(p.id)}><b>{p.name}</b>{blurbs && <span>{p.blurb}</span>}</button>)}
  </div>
)

export function Title({ place, setPlace, go }: { place: ScenarioId; setPlace: (p: ScenarioId) => void; go: (s: 'listen' | 'reply' | 'numbers' | 'speaking' | 'phrases' | 'credits') => void }) {
  return (
    <main className="title">
      <h1>Machikado</h1>
      <p>Get around Japan, one conversation at a time.</p>
      <PlacePicker place={place} setPlace={setPlace} blurbs />
      <nav>
        <button className="mode" onClick={() => go('listen')}><b>Listen</b><span>Hear the staff, pick what it means</span></button>
        <button className="mode reply" onClick={() => go('reply')}><b>Reply</b><span>Hear the staff, pick what to say back</span></button>
        <button className="mode count-up" onClick={() => go('numbers')}><b>Numbers</b><span>Learn prices, then pay in cash</span></button>
      </nav>
      <div className="pair"><button className="small" onClick={() => go('speaking')}>Speaking test</button><button className="small" onClick={() => go('phrases')}>Phrasebook</button><button className="small" onClick={() => go('credits')}>Credits</button></div>
    </main>
  )
}

export function Phrasebook({ start, close }: { start: ScenarioId; close: () => void }) {
  const [place, setPlace] = useState(start)
  const [voice, setVoice] = useState(0)
  const [slow, setSlow] = useState(false)
  const progress = loadProgress(), { staff, lines } = SCENARIOS[place], who = staff[voice % staff.length]
  return (
    <main className="sheet">
      <header><h1>Phrasebook</h1><button className="small" autoFocus onClick={close}>Close</button></header>
      <PlacePicker place={place} setPlace={setPlace} />
      <div className="pair">
        <button className="small" onClick={() => setVoice((voice + 1) % staff.length)}>Voice: {VOICES[who].label.split(', ')[1]}</button>
        <button className="small" aria-pressed={slow} onClick={() => setSlow(!slow)}>Speed: {slow ? 'slow' : 'normal'}</button>
      </div>
      <h2>You say</h2>
      <ul>{REPLIES.filter((r) => USED_IN[r.id]?.includes(place) ?? true).map((r) => <Row key={r.id} romaji={r.romaji} en={r.en} play={() => playVoice(`you/${r.id}`)} />)}</ul>
      {MENUS[place] && <><h2>On the menu</h2>
        <ul>{MENUS[place].map((d) => <Row key={d.id} romaji={`${capital(d.romaji)}: ${d.is.toLowerCase()}`} en={d.explain[1]} level={progress[`explain-${d.id}`]?.level ?? 0}
          play={async () => { if (await playVoice(`${who}/open-${d.id}.normal`, slow ? 0.67 : 1)) await playVoice(`${who}/explain-${d.id}.normal`, slow ? 0.67 : 1) }} />)}</ul></>}
      <h2>You hear</h2>
      <ul>{(place === 'meet' ? lines.filter((l) => !l.by || l.by === who) : [...lines.filter((l) => !l.oneSpeed), ...AMBIENT]).map((l) => <Row key={l.id} romaji={l.romaji} en={l.en} level={l.topic === 'ambient' ? undefined : progress[l.id]?.level ?? 0}
        play={() => (l.oneSpeed ? playVoice(`${who}/${l.id}.normal`, slow ? 0.67 : 1) : playVoice(`${who}/${l.id}.${slow ? 'slow' : 'normal'}`))} />)}</ul>
    </main>
  )
}
const Row = ({ romaji, en, level, play }: { romaji: string; en: string; level?: number; play: () => void }) => (
  <li><button onClick={play} aria-label={`Hear: ${romaji}`}><Speaker /></button><div><b>{romaji}</b><span>{en}</span></div>
    {level !== undefined && <i className="pips" role="img" aria-label={`Learned ${level} of ${MAX_LEVEL}`}>{Array.from({ length: MAX_LEVEL }, (_, i) => <i key={i} className={i < level ? 'on' : ''} />)}</i>}</li>
)

export function Credits({ close }: { close: () => void }) {
  return (
    <main className="sheet">
      <header><h1>Credits</h1><button className="small" autoFocus onClick={close}>Close</button></header>
      <h2>Voices</h2>
      <p>Synthetic voices made with <a href="https://voicevox.hiroshiba.jp/">VOICEVOX</a>.</p>
      <p>{[...new Set(Object.values(VOICES).map((v) => v.credit))].join(' / ')}</p>
      <h2>Models</h2>
      <p>Mini Shop and Food Kit by <a href="https://kenney.nl">Kenney</a> (CC0).</p>
      <p>Konbini and Restaurant Items by <a href="https://vintage-japes.itch.io/konbini-and-restaurant-items">Vintage Japes</a>, textures edited.</p>
      <h2>Font</h2>
      <p>DotGothic16 by Fontworks (SIL Open Font License 1.1).</p>
    </main>
  )
}
