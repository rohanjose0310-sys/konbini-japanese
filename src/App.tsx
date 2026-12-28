import { useCallback, useEffect, useMemo, useState } from 'react'
import { useVisit } from './game/useVisit.ts'
import type { Mode, ScenarioId } from './game/types.ts'
import { SCENARIOS } from './game/visit.ts'
import { Shop, type SceneState } from './scene/Shop.tsx'
import { Counter } from './ui/Counter.tsx'
import { Credits, Phrasebook, Title } from './ui/Menus.tsx'
import { Numbers } from './ui/Numbers.tsx'
import { Speaking } from './ui/Speaking.tsx'

type Screen = 'title' | 'numbers' | 'speaking' | 'phrases' | 'credits' | Mode
const portrait = () => innerWidth < innerHeight
/** What each place looks like behind the title. */
const idle = (place: ScenarioId): SceneState => ({
  place, staff: SCENARIOS[place].staff[0], mood: 'calm', talking: false, display: 'OPEN', lift: portrait() ? 0.17 : 0.02,
  world: place === 'konbini' ? { onigiri: true, ramen: true } : place === 'izakaya' ? { beer: true, otoshi: true, 'dish-0-negima-3': true } : place === 'ramen' ? { shouyu: true, ajitama: true, water: true } : place === 'store' ? { gift: true, red: true } : place === 'meet' ? {} : { agari: true, 'dish-0-ootoro-2': true, 'dish-1-akami-2': true },
})

export function App() {
  const [screen, setScreen] = useState<Screen>('title')
  const [place, setPlace] = useState<ScenarioId>('konbini')
  const [scene, setScene] = useState<SceneState>(() => idle('konbini'))
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const home = () => { setScene(idle(place)); setScreen('title') }
  const visitPlace = (p: ScenarioId) => { setPlace(p); setScene(idle(p)) }
  const shop = useMemo(() => <Shop state={scene} onReady={onReady} />, [scene, onReady])
  return (
    <>
      {shop}
      {!ready && <p className="loading" role="status">Opening the shop...</p>}
      {screen === 'title' && <Title place={place} setPlace={visitPlace} go={setScreen} />}
      {screen === 'numbers' && <Numbers close={home} />}
      {screen === 'speaking' && <Speaking close={home} />}
      {screen === 'phrases' && <Phrasebook start={place} close={home} />}
      {screen === 'credits' && <Credits close={home} />}
      {(screen === 'listen' || screen === 'reply') && <Play key={place + screen} place={place} mode={screen} setScene={setScene} home={home} switchTo={setScreen} />}
    </>
  )
}

function Play({ place, mode, setScene, home, switchTo }: { place: ScenarioId; mode: Mode; setScene: (s: SceneState) => void; home: () => void; switchTo: (s: Screen) => void }) {
  const game = useVisit(place, mode)
  const { visit: { staff, plan }, talking, phase, picked, step, world } = game
  const mood = phase === 'answered' ? (picked?.correct ? 'happy' : 'confused') : phase === 'done' ? 'happy' : 'calm'
  // The register must not give the price away before it has been answered.
  const display = phase === 'done' ? 'THANKS' : world.priced ? `¥${plan.total}` : phase === 'ask' && step.spec.heard?.topic === 'total' ? '¥???' : 'レジ'
  useEffect(() => {
    setScene({ place, staff, mood, talking, world, display, lift: portrait() ? 0.15 : place === 'konbini' ? 0.2 : 0.255 })
  }, [setScene, place, staff, mood, talking, world, display])
  return <Counter game={game} mode={mode} home={home} switchMode={() => switchTo(mode === 'listen' ? 'reply' : 'listen')} />
}
