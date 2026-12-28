import { useEffect, useRef } from 'react'
import type { Mode } from '../game/types.ts'
import type { Game } from '../game/useVisit.ts'
import { Receipt } from './Receipt.tsx'

export function Counter({ game, mode, home, switchMode }: { game: Game; mode: Mode; home: () => void; switchMode: () => void }) {
  const { phase, step, picked, visit, queue, at } = game
  const nextButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (phase === 'answered') nextButton.current?.focus({ preventScroll: true }) }, [phase])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (phase === 'ask' && /^[1-4]$/.test(e.key)) void game.answer(step.options[Number(e.key) - 1])
      else if ((phase === 'ask' || phase === 'answered') && e.key.toLowerCase() === 'r') void game.repeat('again')
      else if ((phase === 'ask' || phase === 'answered') && e.key.toLowerCase() === 's') void game.repeat('slowly')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const total = visit.steps.length
  const { heard } = step.spec, said = step.options.find((o) => o.correct)!
  return (
    <main className={`counter ${visit.scenario}`}>
      <header className="top">
        <button className="small" onClick={home}>Leave</button>
        {phase !== 'done' && phase !== 'arrive' && (
          <p className="count">{at < total ? `Question ${at + 1} of ${total}` : `Trying again, ${queue.length - at} left`}</p>
        )}
      </header>

      {mode === 'reply' && (phase === 'ask' || phase === 'answered') && <Note game={game} compact />}
      {phase === 'arrive' && <Arrive game={game} mode={mode} />}
      {phase === 'done' && <Receipt game={game} mode={mode} home={home} switchMode={switchMode} />}

      {(phase === 'ask' || phase === 'answered') && (
        <section className="desk" aria-label="Conversation">
          <div className="speech" aria-live="polite">
            {phase === 'ask' ? (
              <><p className="hidden-line">{!heard ? 'Your turn to speak first' : game.talking ? 'Speaking...' : 'Listen'}</p><p className="prompt">{step.prompt}</p></>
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

          <ol className="tags" key={at}>
            {step.options.map((o, i) => {
              const state = phase === 'ask' ? '' : o.correct ? 'right' : o === picked ? 'wrong' : 'dim'
              return (
                <li key={o.id}>
                  <button className={`tag ${state} ${step.spec.catch?.big && step.kind === 'catch' ? 'price' : ''}`} disabled={phase !== 'ask'} onClick={() => void game.answer(o)}>
                    <span className="num">{i + 1}</span>
                    <span className="label">{o.label}{phase === 'answered' && o.sub && <small>{o.sub}</small>}</span>
                    {state === 'right' && <span className="mark">{picked?.correct ? 'Correct' : 'Answer'}</span>}
                    {state === 'wrong' && <span className="mark">You chose</span>}
                  </button>
                </li>
              )
            })}
          </ol>

          {/* Always present, so the panel keeps its height and nothing jumps under the pointer */}
          {phase === 'ask' ? <div className="after"><p className="hint">{{ start: 'Pick what you would say.', reply: 'Check your note, then answer.', catch: 'Pick what you heard.', meaning: 'Pick the English meaning.' }[step.kind]}</p></div> : (
            <div className="after">
              <p>{picked?.correct ? (step.retry ? 'Got it this time.' : 'Right first time.') : (picked?.outcome ?? 'Not quite. This one comes back at the end.')}</p>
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
      <h2>What you want</h2>
      <dl>{game.visit.plan.note.map((n) => <div key={n.label}><dt>{n.label}</dt><dd>{n.value}</dd></div>)}</dl>
    </aside>
  )
}

function Arrive({ game, mode }: { game: Game; mode: Mode }) {
  const { plan, scenario } = game.visit
  return (
    <section className="arrive">
      <p className="romaji">Irasshaimase!</p>
      <p className="meaning">“Welcome!” Everyone hears this. You don't need to reply.</p>
      <p>{plan.intro}</p>
      {mode === 'reply' ? <><p>{{ konbini: 'Answer the clerk so you end up with exactly this:', izakaya: 'Answer the staff so your evening goes exactly like this:', ramen: 'Answer the staff so your ramen comes exactly like this:' }[scenario]}</p><Note game={game} /></>
        : <p>Listen to each question and pick what it means.</p>}
      <button className="go" autoFocus onClick={game.start}>{{ konbini: 'Go to the register', izakaya: 'Step inside', ramen: 'Go to the machine' }[scenario]}</button>
    </section>
  )
}

export const Speaker = () => (
  <svg viewBox="0 0 12 12" width="24" height="24" shapeRendering="crispEdges" aria-hidden><path fill="currentColor" d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5zM8 4h1v4H8zM10 2h1v8h-1z" /></svg>
)
