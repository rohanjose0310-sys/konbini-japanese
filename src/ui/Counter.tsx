import { useEffect, useRef, useState } from 'react'
import type { Mode } from '../game/types.ts'
import type { Game } from '../game/useVisit.ts'
import { isFree, SCENARIOS } from '../game/visit.ts'
import { LESSONS } from '../game/numbers.ts'
import { CARD_CHOICES, CARD_KINDS, CARD_LABEL, loadCard, PEOPLE, saveCard, type PersonId } from '../game/people.ts'
import { loadScores } from '../game/progress.ts'
import { PriceBuilder } from './PriceBuilder.tsx'
import { Receipt } from './Receipt.tsx'

export function Counter({ game, mode, home, switchMode }: { game: Game; mode: Mode; home: () => void; switchMode: () => void }) {
  const { phase, step, picked, visit, queue, at } = game
  const [byEar] = useState(() => (loadScores().build ?? 0) >= LESSONS.find((l) => l.id === 'build')!.pass)
  // Prices are filled in box by box until the player has passed "Build the price"
  const boxes = !byEar && step.kind === 'catch' && !!step.spec.catch?.big
  const nextButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (phase === 'answered') nextButton.current?.focus({ preventScroll: true }) }, [phase])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (phase === 'ask' && !boxes && /^[1-9]$/.test(e.key) && step.options[Number(e.key) - 1]) void game.answer(step.options[Number(e.key) - 1])
      else if ((phase === 'ask' || phase === 'answered') && e.key.toLowerCase() === 'r') void game.repeat('again')
      else if ((phase === 'ask' || phase === 'answered') && e.key.toLowerCase() === 's') void game.repeat('slowly')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const total = queue.filter((s) => !s.retry).length, free = isFree(step), open = mode === 'reply' && !!SCENARIOS[visit.scenario].follow
  const { heard } = step.spec, said = (step.kind === 'choose' && picked?.correct ? picked : undefined) ?? step.options.find((o) => o.correct)!
  return (
    <main className={`counter ${visit.scenario}`}>
      <header className="top">
        <button className="small" onClick={home}>Leave</button>
        {phase !== 'done' && phase !== 'arrive' && (
          <p className="count">{!step.retry ? (open ? `Question ${at + 1}` : `Question ${at + 1} of ${total}`) : `Trying again, ${queue.length - at} left`}</p>
        )}
      </header>

      {mode === 'reply' && (phase === 'ask' || phase === 'answered') && <Note game={game} compact />}
      {phase === 'arrive' && <Arrive game={game} mode={mode} />}
      {phase === 'done' && <Receipt game={game} mode={mode} home={home} switchMode={switchMode} />}

      {(phase === 'ask' || phase === 'answered') && (
        <section className="desk" aria-label="Conversation">
          <div className="speech" aria-live="polite">
            {phase === 'ask' ? (
              <><p className="hidden-line">{!heard ? (step.kind === 'choose' ? 'Your turn' : 'Your turn to speak first') : game.talking ? 'Speaking...' : 'Listen'}</p><p className="prompt">{step.prompt}</p></>
            ) : heard ? (
              <><p className="romaji">{heard.romaji}</p>
                <p className="meaning">{heard.en} <span className="key">Listen for <b>{heard.key[0]}</b> = {heard.key[1]}</span></p></>
            ) : (
              <><p className="romaji">{said.label}</p><p className="meaning">{said.sub}</p></>
            )}
          </div>

          <div className="repeat">
            <button disabled={!heard} onClick={() => void game.repeat('again')}><b>Mou ichido onegaishimasu</b><span>Once more, please <kbd>R</kbd></span></button>
            <button disabled={!heard} onClick={() => void game.repeat('slowly')}><b>Yukkuri onegaishimasu</b><span>Slowly, please <kbd>S</kbd></span></button>
          </div>

          {boxes ? <PriceBuilder key={at} n={Number(said.label.replace(/\D/g, ''))} done={(clean) => void game.answer(clean ? said
            : { id: 'boxes', label: '', correct: false, outcome: 'You needed help with part of it. This one comes back at the end.' })} /> : <ol className="tags" key={at}>
            {step.options.map((o, i) => {
              const state = phase === 'ask' ? '' : step.kind === 'choose' && picked?.correct ? (o === picked ? 'right' : 'dim') : o.correct ? 'right' : o === picked ? 'wrong' : 'dim'
              return (
                <li key={o.id}>
                  <button className={`tag ${state} ${step.spec.catch?.big && step.kind === 'catch' ? 'price' : ''}`} disabled={phase !== 'ask'} onClick={() => void game.answer(o)}>
                    <span className="num">{i + 1}</span>
                    <span className="label">{o.label}{(phase === 'answered' || free) && o.sub && <small>{o.sub}</small>}</span>
                    {state === 'right' && <span className="mark">{free ? 'You said' : picked?.correct ? 'Correct' : 'Answer'}</span>}
                    {state === 'wrong' && <span className="mark">You chose</span>}
                  </button>
                </li>
              )
            })}
          </ol>}

          {/* Always present, so the panel keeps its height and nothing jumps under the pointer */}
          {phase === 'ask' ? <div className="after"><p className="hint">{{ choose: free ? 'Say whatever you like. It decides what happens next.' : 'More than one answer works here.', start: 'Pick what you would say.', reply: 'Check your note, then answer.', catch: boxes ? 'Want a lesson first? Try Numbers on the title screen.' : 'Pick what you heard.', meaning: 'Pick the English meaning.' }[step.kind]}</p></div> : (
            <div className="after">
              <p>{free ? '' : picked?.correct ? (step.retry ? 'Got it this time.' : 'Right first time.') : (picked?.outcome ?? 'Not quite. This one comes back at the end.')}</p>
              <button ref={nextButton} className="go" onClick={game.next}>Next</button>
            </div>
          )}
        </section>
      )}
    </main>
  )
}

function Note({ game, compact }: { game: Game; compact?: boolean }) {
  return (
    <aside className={compact ? 'note compact' : 'note'} aria-label="Your note">
      <h2>{game.visit.scenario === 'meet' ? 'About you' : 'What you want'}</h2>
      <dl>{game.visit.plan.note.map((n) => <div key={n.label}><dt>{n.label}</dt><dd>{n.value}</dd></div>)}</dl>
    </aside>
  )
}

function Arrive({ game, mode }: { game: Game; mode: Mode }) {
  const { plan, scenario } = game.visit
  return (
    <section className="arrive">
      {scenario === 'meet' ? <><p className="romaji">Konnichiwa!</p><p className="meaning">“Hello!” Who would you like to meet?</p>
        <div className="places" role="group" aria-label="Who to meet">{(Object.keys(PEOPLE) as PersonId[]).map((p) => <button key={p} className="meet" aria-pressed={p === game.visit.staff} onClick={() => game.meet(p)}><b>{PEOPLE[p].name}</b></button>)}</div></>
        : <><p className="romaji">Irasshaimase!</p><p className="meaning">“Welcome!” Everyone hears this. You don't need to reply.</p></>}
      <p>{plan.intro}</p>
      {scenario === 'meet' && mode === 'reply' ? <CardForm changed={() => game.meet(game.visit.staff)} /> : mode === 'reply' ? <><p>{{ konbini: 'Answer the clerk so you end up with exactly this:', izakaya: 'Answer the staff so your evening goes exactly like this:', ramen: 'Answer the staff so your meal goes like this. The broth is up to you:', store: 'Answer the staff so your shopping goes exactly like this:', sushi: 'Answer the chef so your meal goes like this. The fish is up to you:', meet: '' }[scenario]}</p><Note game={game} /></>
        : <p>Listen to each question and pick what it means.</p>}
      <button className="go" autoFocus onClick={game.start}>{{ konbini: 'Go to the register', izakaya: 'Step inside', ramen: 'Go to the machine', store: 'Look around', sushi: 'Take a seat', meet: 'Say hello' }[scenario]}</button>
    </section>
  )
}

/** Your answers are true, so you practise what you will really say. */
function CardForm({ changed }: { changed: () => void }) {
  const [card, setCard] = useState(loadCard)
  return (
    <fieldset className="card-form"><legend>Your card. Fill it in once, and it stays on this device.</legend>
      {CARD_KINDS.map((k) => <label key={k}>{CARD_LABEL[k]}<select value={card[k]} onChange={(e) => { const c = { ...card, [k]: e.target.value }; setCard(c); saveCard(c); changed() }}>
        {CARD_CHOICES[k].map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>)}
    </fieldset>
  )
}

export const Speaker = () => (
  <svg viewBox="0 0 12 12" width="24" height="24" shapeRendering="crispEdges" aria-hidden><path fill="currentColor" d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5zM8 4h1v4H8zM10 2h1v8h-1z" /></svg>
)
